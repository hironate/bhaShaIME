#define UNICODE
#define _UNICODE
#include <windows.h>
#include <shellapi.h>
#include <vector>
#include "../core/engine.hpp"

static HWND editor, preview, language, destination, shortcut;
static DWORD selected, binding;
static constexpr UINT trayMessage=WM_APP+1;
static constexpr UINT selectLayoutBase=100;
static UINT taskbarCreated;
static HICON appIcon;
static constexpr DWORD english=DWORD(bhasha::Language::English);
static const wchar_t *settings=L"Software\\Bhasha";
static void save(const wchar_t *name,DWORD value) {
    RegSetKeyValueW(HKEY_CURRENT_USER,settings,name,REG_DWORD,&value,sizeof(value));
}
static DWORD load(const wchar_t *name,DWORD fallback,DWORD limit) {
    DWORD value,size=sizeof(value);
    if (RegGetValueW(HKEY_CURRENT_USER,settings,name,RRF_RT_REG_DWORD,nullptr,&value,&size)==ERROR_SUCCESS && value<limit)
        return value;
    return fallback;
}
static std::u16string result;
static void refresh() {
    wchar_t buffer[2049]{};
    GetWindowTextW(editor,buffer,2049);
    std::string keys;
    for (wchar_t c:buffer) {
        if (!c) break;
        if (c>127) {
            result.clear();
            SetWindowTextW(preview,L"Use Roman letters for input.");
            return;
        }
        keys+=char(c);
    }
    result=bhasha::convert(keys, bhasha::Language(SendMessageW(language,CB_GETCURSEL,0,0)));
    std::wstring display(result.begin(),result.end());
    SetWindowTextW(preview,display.c_str());
}
static void trayIcon(HWND window, DWORD operation) {
    NOTIFYICONDATAW icon{};
    icon.cbSize=sizeof(icon);
    icon.hWnd=window;
    icon.uID=1;
    icon.uFlags=NIF_MESSAGE|NIF_ICON|NIF_TIP;
    icon.uCallbackMessage=trayMessage;
    icon.hIcon=appIcon;
    auto name=bhasha::names[SendMessageW(language,CB_GETCURSEL,0,0)];
    std::wstring tooltip=L"Bhasha · "+std::wstring(name,name+strlen(name));
    lstrcpynW(icon.szTip,tooltip.c_str(),ARRAYSIZE(icon.szTip));
    Shell_NotifyIconW(operation,&icon);
}
static void chooseLayout(HWND window, DWORD layout) {
    if (layout<english) save(L"Layout",selected=layout);
    SendMessageW(language,CB_SETCURSEL,layout,0);
    refresh();
    trayIcon(window,NIM_MODIFY);
}
static void openComposer(HWND window, HWND target) {
    if (target && target!=window) destination=target;
    ShowWindow(window,SW_SHOW);
    SetForegroundWindow(window);
    SetFocus(editor);
}
static void showTrayMenu(HWND window) {
    HWND target=GetForegroundWindow();
    HMENU menu=CreatePopupMenu();
    HMENU layouts=CreatePopupMenu();
    auto current=SendMessageW(language,CB_GETCURSEL,0,0);
    AppendMenuW(menu,MF_STRING|(current==english?MF_CHECKED:0),selectLayoutBase+english,L"English");
    for (DWORD index=0; index<english; ++index) {
        const char *name=bhasha::names[index];
        std::wstring title(name,name+strlen(name));
        AppendMenuW(layouts,MF_STRING|(current==index?MF_CHECKED:0),selectLayoutBase+index,title.c_str());
    }
    AppendMenuW(menu,MF_POPUP,reinterpret_cast<UINT_PTR>(layouts),L"Typing language");
    AppendMenuW(menu,MF_SEPARATOR,0,nullptr);
    AppendMenuW(menu,MF_STRING,6,L"Open composer");
    AppendMenuW(menu,MF_STRING,7,L"Keyboard shortcut…");
    AppendMenuW(menu,MF_STRING,4,L"Quit Bhasha");
    POINT point{};
    GetCursorPos(&point);
    SetForegroundWindow(window);
    UINT command=TrackPopupMenu(menu,TPM_RETURNCMD|TPM_RIGHTBUTTON|TPM_NONOTIFY,point.x,point.y,0,window,nullptr);
    DestroyMenu(menu);
    PostMessageW(window,WM_NULL,0,0);
    if (command>=selectLayoutBase && command<=selectLayoutBase+english)
        chooseLayout(window,command-selectLayoutBase);
    else if (command==6 || command==7) {
        openComposer(window,target);
        if (command==7) {
            SetFocus(shortcut);
            SendMessageW(shortcut,CB_SHOWDROPDOWN,TRUE,0);
        }
        return;
    } else if (command==4) DestroyWindow(window);
    if (target && target!=window) SetForegroundWindow(target);
}
static void finish(HWND win, bool insert) {
    if (insert && result.empty()) return;
    ShowWindow(win,SW_HIDE);
    if (!IsWindow(destination) || !SetForegroundWindow(destination)) {
        MessageBoxW(win,L"Could not restore the original window. Reopen Bhasha to retry.",L"Bhasha",MB_OK);
        return;
    }
    if (!insert) { SetWindowTextW(editor,L""); return; }
    std::vector<INPUT> events;
    for (auto c:result) {
        INPUT key{};
        key.type=INPUT_KEYBOARD;
        key.ki.wScan=c;
        key.ki.dwFlags=KEYEVENTF_UNICODE;
        events.push_back(key);
        key.ki.dwFlags|=KEYEVENTF_KEYUP;
        events.push_back(key);
    }
    if (GetForegroundWindow()==destination &&
        SendInput((UINT)events.size(),events.data(),sizeof(INPUT))==events.size())
        SetWindowTextW(editor,L"");
    else MessageBoxW(win,L"Text could not be fully inserted. Check the target window.",L"Bhasha",MB_OK);
}
static LRESULT CALLBACK handle(HWND win,UINT msg,WPARAM wp,LPARAM lp) {
    if (taskbarCreated && msg==taskbarCreated) { trayIcon(win,NIM_ADD); return 0; }
    switch(msg) {
    case trayMessage:
        if (lp==WM_RBUTTONUP || lp==WM_LBUTTONUP) showTrayMenu(win);
        return 0;
    case WM_HOTKEY:
        openComposer(win,GetForegroundWindow());
        return 0;
    case WM_COMMAND:
        if (LOWORD(wp)==1 && HIWORD(wp)==EN_CHANGE) refresh();
        if (LOWORD(wp)==2 && HIWORD(wp)==CBN_SELCHANGE) {
            DWORD index=DWORD(SendMessageW(language,CB_GETCURSEL,0,0));
            if (index<=english) chooseLayout(win,index);
            SetFocus(editor);
        }
        if (LOWORD(wp)==5 && HIWORD(wp)==CBN_SELCHANGE) {
            save(L"Shortcut",binding=DWORD(SendMessageW(shortcut,CB_GETCURSEL,0,0)));
            SetFocus(editor);
        }
        if (LOWORD(wp)==3) finish(win,true);
        if (LOWORD(wp)==4) DestroyWindow(win);
        return 0;
    case WM_CLOSE: finish(win,false); return 0;
    case WM_DESTROY: trayIcon(win,NIM_DELETE); UnregisterHotKey(win,1); PostQuitMessage(0); return 0;
    }
    return DefWindowProcW(win,msg,wp,lp);
}
int WINAPI WinMain(HINSTANCE instance,HINSTANCE,LPSTR,int) {
    WNDCLASSW wc{};
    appIcon=(HICON)LoadImageW(instance,MAKEINTRESOURCEW(101),IMAGE_ICON,
        GetSystemMetrics(SM_CXSMICON),GetSystemMetrics(SM_CYSMICON),LR_SHARED);
    if (!appIcon) appIcon=LoadIconW(nullptr,IDI_APPLICATION);
    wc.hInstance=instance;
    wc.hIcon=appIcon;
    wc.lpszClassName=L"BhashaComposer";
    wc.lpfnWndProc=handle;
    wc.hbrBackground=(HBRUSH)(COLOR_WINDOW+1);
    wc.hCursor=LoadCursorW(nullptr,IDC_ARROW);
    RegisterClassW(&wc);
    HWND win=CreateWindowW(wc.lpszClassName,L"Bhasha   |   Ctrl + Alt + B",WS_CAPTION|WS_SYSMENU,
        CW_USEDEFAULT,CW_USEDEFAULT,580,265,nullptr,nullptr,instance,nullptr);
    if (!win || !RegisterHotKey(win,1,MOD_CONTROL|MOD_ALT|MOD_NOREPEAT,'B')) {
        MessageBoxW(nullptr,L"Ctrl + Alt + B unavailable.",L"Bhasha",MB_OK); return 1;
    }
    auto control=[&](LPCWSTR cls,LPCWSTR label,DWORD style,int x,int y,int w,int h,int id){
        HWND child=CreateWindowW(cls,label,WS_CHILD|WS_VISIBLE|style,x,y,w,h,win,(HMENU)(INT_PTR)id,instance,nullptr);
        SendMessageW(child,WM_SETFONT,(WPARAM)GetStockObject(DEFAULT_GUI_FONT),TRUE);
        return child;
    };
    language=control(L"COMBOBOX",L"",CBS_DROPDOWNLIST,16,12,155,140,2);
    for (auto name:bhasha::names) {
        std::wstring title(name,name+strlen(name));
        SendMessageW(language,CB_ADDSTRING,0,(LPARAM)title.c_str());
    }
    selected=load(L"Layout",0,english);
    SendMessageW(language,CB_SETCURSEL,selected,0);
    control(L"STATIC",L"Switch",0,178,16,46,24,0);
    shortcut=control(L"COMBOBOX",L"",CBS_DROPDOWNLIST,225,12,75,190,5);
    for (auto key:{L"F6",L"F7",L"F8",L"F9",L"F10",L"F11",L"F12",L"Off"})
        SendMessageW(shortcut,CB_ADDSTRING,0,(LPARAM)key);
    binding=load(L"Shortcut",3,8);
    SendMessageW(shortcut,CB_SETCURSEL,binding,0);
    control(L"STATIC",L"Enter inserts. Esc cancels.",0,315,16,225,24,0);
    editor=control(L"EDIT",L"",WS_BORDER|ES_AUTOHSCROLL,16,52,530,28,1);
    SendMessageW(editor,EM_SETLIMITTEXT,2048,0);
    preview=control(L"STATIC",L"",SS_NOPREFIX,16,94,530,74,0);
    HFONT font=CreateFontW(-24,0,0,0,400,0,0,0,DEFAULT_CHARSET,0,0,0,0,L"Nirmala UI");
    SendMessageW(preview,WM_SETFONT,(WPARAM)font,TRUE);
    control(L"BUTTON",L"Quit Bhasha",0,16,175,110,32,4);
    control(L"BUTTON",L"Insert",BS_DEFPUSHBUTTON,436,175,110,32,3);
    taskbarCreated=RegisterWindowMessageW(L"TaskbarCreated");
    trayIcon(win,NIM_ADD);
    MSG msg{};
    while (GetMessageW(&msg,nullptr,0,0)>0) {
        if (msg.message==WM_KEYDOWN && binding<7 && msg.wParam==VK_F6+binding &&
            !(GetKeyState(VK_CONTROL)&0x8000) && !(GetKeyState(VK_SHIFT)&0x8000)) {
            if (!(msg.lParam & (1L<<30))) {
                auto current=SendMessageW(language,CB_GETCURSEL,0,0);
                chooseLayout(win,current==english?selected:english);
            }
        }
        else if (msg.message==WM_KEYDOWN && (msg.wParam==VK_RETURN || msg.wParam==VK_ESCAPE))
            finish(win,msg.wParam==VK_RETURN);
        else {TranslateMessage(&msg); DispatchMessageW(&msg);}
    }
    DeleteObject(font);
    return 0;
}
