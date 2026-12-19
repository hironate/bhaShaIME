#import "composition.h"

@interface Pad : NSTextView
@property(strong) BhashaComposition *composer;
@property(strong) NSButton *toggle;
@property(strong) NSPopUpButton *languages;
@end
@implementation Pad
- (void)setMarkedText:(id)text selectionRange:(NSRange)selection replacementRange:(NSRange)replacement {
    [self setMarkedText:text selectedRange:selection replacementRange:replacement];
}
- (void)keyDown:(NSEvent *)event {
    BOOL previous=self.composer.english;
    if (![self.composer handleEvent:event client:self]) [super keyDown:event];
    if (previous!=self.composer.english) [self updateMode];
}
- (void)mouseDown:(NSEvent *)event {
    [self.composer commitComposition:self];
    [super mouseDown:event];
}
- (BOOL)resignFirstResponder {
    [self.composer commitComposition:self];
    return [super resignFirstResponder];
}
- (void)updateMode {
    self.toggle.title=self.composer.english ? @"Use selected language" : @"Switch to English";
    self.window.title=self.composer.english ? @"Bhasha  •  English" :
        [@"Bhasha  •  " stringByAppendingString:@(bhasha::names[unsigned(self.composer.language)])];
}
- (void)toggleMode:(id)sender {
    [self.composer commitComposition:self];
    self.composer.english=!self.composer.english;
    [self updateMode];
    [self.window makeFirstResponder:self];
}
- (void)changeShortcut:(NSButton *)button {
    [self.composer commitComposition:self];
    NSAlert *alert=[NSAlert new];
    alert.messageText=@"Switch typing language";
    alert.informativeText=@"Press a function key or a combination using Control, Option or Command. You can also include Shift.";
    [alert addButtonWithTitle:@"Save"];
    [alert addButtonWithTitle:@"Cancel"];
    [alert addButtonWithTitle:@"Turn Off"];
    [alert addButtonWithTitle:@"Reset to F9"];
    NSButton *save=alert.buttons.firstObject;
    save.enabled=NO;
    save.keyEquivalent=@"";
    NSTextField *preview=[NSTextField labelWithString:typingShortcut()[@"label"]];
    preview.frame=NSMakeRect(0,0,260,25);
    alert.accessoryView=preview;
    __block NSDictionary *recorded=nil;
    id monitor=[NSEvent addLocalMonitorForEventsMatchingMask:NSEventMaskKeyDown handler:^NSEvent *(NSEvent *event) {
        if (event.window!=alert.window || event.isARepeat) return event;
        NSString *characters=event.charactersIgnoringModifiers;
        if (!characters.length) return event;
        unichar key=[characters characterAtIndex:0];
        NSEventModifierFlags flags=event.modifierFlags & shortcutModifiers;
        BOOL function=key>=NSF1FunctionKey && key<=NSF20FunctionKey;
        if (!function && !(flags & (NSEventModifierFlagCommand | NSEventModifierFlagControl | NSEventModifierFlagOption)))
            return event;
        NSString *name=function ? [NSString stringWithFormat:@"F%u",key-NSF1FunctionKey+1] :
            (key==' ' ? @"Space" : characters.uppercaseString);
        NSMutableString *label=[NSMutableString new];
        if (flags & NSEventModifierFlagControl) [label appendString:@"⌃"];
        if (flags & NSEventModifierFlagOption) [label appendString:@"⌥"];
        if (flags & NSEventModifierFlagShift) [label appendString:@"⇧"];
        if (flags & NSEventModifierFlagCommand) [label appendString:@"⌘"];
        [label appendString:name];
        recorded=@{@"key":@(event.keyCode),@"flags":@(flags),@"label":label};
        preview.stringValue=label;
        save.enabled=YES;
        return nil;
    }];
    NSModalResponse result=[alert runModal];
    [NSEvent removeMonitor:monitor];
    if (result==NSAlertFirstButtonReturn && recorded) [preferences() setObject:recorded forKey:@"typingShortcut"];
    if (result==NSAlertThirdButtonReturn) [preferences() setObject:@{@"label":@"Off"} forKey:@"typingShortcut"];
    if (result==NSAlertThirdButtonReturn+1)
        [preferences() setObject:@{@"key":@(kVK_F9),@"flags":@0,@"label":@"F9"} forKey:@"typingShortcut"];
    button.title=[@"Shortcut: " stringByAppendingString:typingShortcut()[@"label"]];
    [self.window makeFirstResponder:self];
}
- (void)changeLanguage:(NSPopUpButton *)control {
    [self.composer commitComposition:self];
    self.composer.english=NO;
    self.composer.language=bhasha::Language(control.indexOfSelectedItem);
    [preferences() setInteger:control.indexOfSelectedItem forKey:@"layout"];
    [self updateMode];
    [self.window makeFirstResponder:self];
}
- (void)copyAll:(id)sender {
    [self.composer commitComposition:self];
    [NSPasteboard.generalPasteboard clearContents];
    [NSPasteboard.generalPasteboard setString:self.string forType:NSPasteboardTypeString];
}
@end

static NSString *inputID(TISInputSourceRef source) {
    return source ? (__bridge NSString *)TISGetInputSourceProperty(source,kTISPropertyInputSourceID) : nil;
}
@interface App : NSObject <NSApplicationDelegate,NSWindowDelegate,NSMenuDelegate>
@property(strong) NSWindow *win;
@property(strong) Pad *pad;
@property(strong) NSStatusItem *status;
@property(copy) NSString *previousKeyboard;
@end
@implementation App
- (void)installStatusMenu {
    self.status=[NSStatusBar.systemStatusBar statusItemWithLength:NSSquareStatusItemLength];
    NSImage *icon=[NSBundle.mainBundle imageForResource:@"Status"];
    icon.size=NSMakeSize(18,18);
    self.status.button.image=icon;
    self.status.button.imagePosition=NSImageOnly;
    self.status.button.toolTip=@"Bhasha language switcher";
    [self.status.button setAccessibilityLabel:@"Bhasha language switcher"];
    NSMenu *menu=[[NSMenu alloc] initWithTitle:@"Bhasha"];
    menu.delegate=self;
    self.status.menu=menu;
}
- (NSString *)currentInputID {
    TISInputSourceRef source=TISCopyCurrentKeyboardInputSource();
    NSString *identifier=inputID(source);
    if (source) CFRelease(source);
    return identifier;
}
- (bhasha::Language)activeSystemLayout {
    NSString *identifier=[self currentInputID];
    if (![identifier hasPrefix:@"org.bhasha.inputmethod."]) return bhasha::Language::English;
    if ([identifier hasSuffix:@"Indic"] ||
        [identifier isEqualToString:[preferences() stringForKey:@"trayInputSource"]]) return selectedLayout();
    return [identifier hasSuffix:@"Hindi"] ? bhasha::Language::Hindi : bhasha::Language::Gujarati;
}
- (void)menuNeedsUpdate:(NSMenu *)menu {
    [menu removeAllItems];
    auto active=[self activeSystemLayout];
    NSMenuItem *english=[menu addItemWithTitle:@"English" action:@selector(useEnglish:) keyEquivalent:@""];
    english.target=self;
    english.state=active==bhasha::Language::English ? NSControlStateValueOn : NSControlStateValueOff;
    [menu addItem:NSMenuItem.separatorItem];
    for (unsigned index=0;index<unsigned(bhasha::Language::English);++index) {
        NSMenuItem *item=[menu addItemWithTitle:@(bhasha::names[index]) action:@selector(useLayout:) keyEquivalent:@""];
        item.target=self;
        item.tag=index;
        item.state=index==unsigned(active) ? NSControlStateValueOn : NSControlStateValueOff;
    }
    [menu addItem:NSMenuItem.separatorItem];
    [menu addItemWithTitle:@"Open Bhasha Pad" action:@selector(openPad:) keyEquivalent:@""].target=self;
    [menu addItemWithTitle:@"Keyboard Shortcut…" action:@selector(openShortcut:) keyEquivalent:@""].target=self;
    [menu addItemWithTitle:@"Quit Bhasha" action:@selector(terminate:) keyEquivalent:@""].target=NSApp;
}
- (BOOL)selectInputID:(NSString *)identifier {
    if (!identifier.length) return NO;
    NSDictionary *filter=@{(__bridge NSString *)kTISPropertyInputSourceID:identifier};
    NSArray *sources=CFBridgingRelease(TISCreateInputSourceList((__bridge CFDictionaryRef)filter,false));
    for (id item in sources) {
        if (TISSelectInputSource((__bridge TISInputSourceRef)item)==noErr &&
            [[self currentInputID] isEqualToString:identifier]) return YES;
    }
    return NO;
}
- (void)showInputError {
    NSAlert *alert=[NSAlert new];
    alert.messageText=@"Bhasha could not switch the Mac input source";
    alert.informativeText=@"Enable Bhasha Indic under System Settings → Keyboard → Text Input. If it is missing, sign out and back in first. You can still type in Bhasha Pad.";
    [alert addButtonWithTitle:@"Open Bhasha Pad"];
    [alert addButtonWithTitle:@"Close"];
    [NSApp activateIgnoringOtherApps:YES];
    if ([alert runModal]==NSAlertFirstButtonReturn) [self openPad:nil];
}
- (void)useLayout:(NSMenuItem *)item {
    NSString *previous=[self currentInputID];
    if (![previous hasPrefix:@"org.bhasha.inputmethod."]) self.previousKeyboard=previous;
    [preferences() setInteger:item.tag forKey:@"layout"];
    [preferences() removeObjectForKey:@"trayInputSource"];
    BOOL switched=NO;
    for (NSString *suffix in @[@"Indic",@"Gujarati",@"Hindi"]) {
        NSString *identifier=[@"org.bhasha.inputmethod." stringByAppendingString:suffix];
        [preferences() setObject:identifier forKey:@"trayInputSource"];
        if ([self selectInputID:identifier]) { switched=YES; break; }
    }
    if (!switched) {
        [preferences() removeObjectForKey:@"trayInputSource"];
        [self showInputError];
    }
    if (switched) [preferences() setObject:NSUUID.UUID.UUIDString forKey:@"traySelection"];
    [self.pad.languages selectItemAtIndex:item.tag];
    [self.pad.composer commitComposition:self.pad];
    self.pad.composer.language=bhasha::Language(item.tag);
    self.pad.composer.english=NO;
    [self.pad updateMode];
}
- (void)useEnglish:(id)sender {
    NSString *current=[self currentInputID];
    if ([current hasPrefix:@"org.bhasha.inputmethod."] &&
        ![self selectInputID:self.previousKeyboard] &&
        ![self selectInputID:@"com.apple.keylayout.ABC"] &&
        ![self selectInputID:@"com.apple.keylayout.US"]) {
        [self showInputError];
        return;
    }
}
- (void)openPad:(id)sender {
    [self.win makeKeyAndOrderFront:nil];
    [NSApp activateIgnoringOtherApps:YES];
}
- (void)openShortcut:(id)sender {
    [self openPad:nil];
    [self.pad changeShortcut:nil];
    NSButton *shortcut=(NSButton *)[self.win.contentView viewWithTag:100];
    shortcut.title=[@"Shortcut: " stringByAppendingString:typingShortcut()[@"label"]];
}
- (void)applicationDidFinishLaunching:(NSNotification *)note {
    NSURL *iconURL=[NSBundle.mainBundle URLForResource:@"Bhasha" withExtension:@"icns"];
    NSImage *appIcon=iconURL ? [[NSImage alloc] initWithContentsOfURL:iconURL] : nil;
    if (appIcon) NSApp.applicationIconImage=appIcon;
    NSMenu *menu=[NSMenu new];
    NSMenu *app=[NSMenu new];
    [app addItemWithTitle:@"Quit Bhasha" action:@selector(terminate:) keyEquivalent:@"q"];
    [menu addItemWithTitle:@"" action:nil keyEquivalent:@""].submenu=app;
    NSMenu *edit=[[NSMenu alloc] initWithTitle:@"Edit"];
    for (NSArray *pair in @[@[@"Undo",@"z"],@[@"Cut",@"x"],@[@"Copy",@"c"],@[@"Paste",@"v"],@[@"Select All",@"a"]]) {
        NSString *action=[pair[1] isEqual:@"a"]?@"selectAll:":[[pair[0] lowercaseString] stringByAppendingString:@":"];
        [edit addItemWithTitle:pair[0] action:NSSelectorFromString(action) keyEquivalent:pair[1]];
    }
    [menu addItemWithTitle:@"Edit" action:nil keyEquivalent:@""].submenu=edit;
    NSMenu *typingMenu=[[NSMenu alloc] initWithTitle:@"System Typing"];
    typingMenu.delegate=self;
    [menu addItemWithTitle:@"System Typing" action:nil keyEquivalent:@""].submenu=typingMenu;
    NSApp.mainMenu=menu;
    self.win=[[NSWindow alloc] initWithContentRect:NSMakeRect(0,0,740,500)
        styleMask:NSWindowStyleMaskTitled|NSWindowStyleMaskClosable|NSWindowStyleMaskMiniaturizable|NSWindowStyleMaskResizable
        backing:NSBackingStoreBuffered defer:NO];
    self.win.title=@"Bhasha  •  Writing pad";
    self.win.minSize=NSMakeSize(740,340);
    self.win.delegate=self;
    self.win.releasedWhenClosed=NO;
    NSView *root=self.win.contentView;
    NSScrollView *scroll=[[NSScrollView alloc] initWithFrame:NSMakeRect(18,52,704,380)];
    scroll.hasVerticalScroller=YES;
    scroll.autoresizingMask=NSViewWidthSizable|NSViewHeightSizable;
    self.pad=[[Pad alloc] initWithFrame:scroll.contentView.bounds];
    self.pad.composer=[BhashaComposition new];
    self.pad.richText=NO;
    self.pad.allowsUndo=YES;
    self.pad.font=[NSFont systemFontOfSize:23];
    self.pad.textContainerInset=NSMakeSize(14,16);
    self.pad.autoresizingMask=NSViewWidthSizable;
    self.pad.verticallyResizable=YES;
    self.pad.textContainer.widthTracksTextView=YES;
    scroll.documentView=self.pad;
    [root addSubview:scroll];
    NSPopUpButton *languages=[[NSPopUpButton alloc] initWithFrame:NSMakeRect(18,449,166,32) pullsDown:NO];
    for (unsigned i=0;i<unsigned(bhasha::Language::English);++i)
        [languages addItemWithTitle:@(bhasha::names[i])];
    self.pad.languages=languages;
    self.pad.composer.language=selectedLayout();
    [languages selectItemAtIndex:unsigned(self.pad.composer.language)];
    languages.target=self.pad;
    languages.action=@selector(changeLanguage:);
    self.pad.toggle=[NSButton buttonWithTitle:@"" target:self.pad action:@selector(toggleMode:)];
    self.pad.toggle.frame=NSMakeRect(188,449,182,32);
    [self.pad updateMode];
    NSButton *shortcut=[NSButton buttonWithTitle:[@"Shortcut: " stringByAppendingString:typingShortcut()[@"label"]]
        target:self.pad action:@selector(changeShortcut:)];
    shortcut.tag=100;
    shortcut.frame=NSMakeRect(375,449,155,32);
    for (NSView *view in @[languages,self.pad.toggle,shortcut]) {
        view.autoresizingMask=NSViewMinYMargin;
        [root addSubview:view];
    }
    NSButton *copy=[NSButton buttonWithTitle:@"Copy all" target:self.pad action:@selector(copyAll:)];
    copy.frame=NSMakeRect(539,448,106,34);
    copy.autoresizingMask=NSViewMinYMargin|NSViewMinXMargin;
    [root addSubview:copy];
    NSButton *quit=[NSButton buttonWithTitle:@"Quit" target:NSApp action:@selector(terminate:)];
    quit.frame=NSMakeRect(647,448,77,34);
    quit.autoresizingMask=NSViewMinYMargin|NSViewMinXMargin;
    [root addSubview:quit];
    NSTextField *hint=[NSTextField labelWithString:@"Try  kem chho?   •   Space finishes a word. Esc keeps the Roman spelling. Copy before closing."];
    hint.frame=NSMakeRect(20,16,700,20);
    hint.textColor=NSColor.secondaryLabelColor;
    hint.font=[NSFont systemFontOfSize:12];
    [root addSubview:hint];
    [self installStatusMenu];
    [self.win center];
    [self.win makeKeyAndOrderFront:nil];
    [self.win makeFirstResponder:self.pad];
    [NSApp activateIgnoringOtherApps:YES];
}
- (BOOL)applicationShouldTerminateAfterLastWindowClosed:(NSApplication *)sender {return YES;}
- (NSApplicationTerminateReply)applicationShouldTerminate:(NSApplication *)sender {
    [self.pad.composer commitComposition:self.pad];
    if (!self.pad.string.length) return NSTerminateNow;
    NSAlert *alert=[NSAlert new];
    alert.messageText=@"Keep a copy before quitting?";
    [alert addButtonWithTitle:@"Copy and Quit"];
    [alert addButtonWithTitle:@"Cancel"];
    [alert addButtonWithTitle:@"Discard"];
    NSModalResponse r=[alert runModal];
    if (r==NSAlertSecondButtonReturn) return NSTerminateCancel;
    if (r==NSAlertFirstButtonReturn) [self.pad copyAll:nil];
    return NSTerminateNow;
}
- (BOOL)windowShouldClose:(NSWindow *)sender { [NSApp terminate:nil]; return NO; }
@end
#ifndef BHASHA_TEST
int main() {
    @autoreleasepool {
        [NSApplication sharedApplication];
        App * __attribute__((objc_precise_lifetime)) delegate=[App new];
        NSApp.delegate=delegate;
        [NSApp run];
    }
}

#endif
