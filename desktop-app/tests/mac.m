#import <Cocoa/Cocoa.h>
#import <Carbon/Carbon.h>
static void pump(double seconds) {
    NSDate *until = [NSDate dateWithTimeIntervalSinceNow:seconds];
    while (until.timeIntervalSinceNow>0) {
        NSEvent *event=[NSApp nextEventMatchingMask:NSEventMaskAny untilDate:until inMode:NSDefaultRunLoopMode dequeue:YES];
        if (event) [NSApp sendEvent:event];
    }
}
int main(int argc,char **argv) {
 @autoreleasepool {
    [NSApplication sharedApplication];
    [NSApp setActivationPolicy:NSApplicationActivationPolicyRegular];
    [NSTimer scheduledTimerWithTimeInterval:0.1 repeats:NO block:^(NSTimer *timer){
    NSWindow *win=[[NSWindow alloc] initWithContentRect:NSMakeRect(300,300,460,120) styleMask:NSWindowStyleMaskTitled backing:NSBackingStoreBuffered defer:NO];
    win.title=@"Bhasha typing test";
    NSTextView *view=[[NSTextView alloc] initWithFrame:win.contentView.bounds];
    view.font=[NSFont systemFontOfSize:30];
    [win.contentView addSubview:view];
    [win makeFirstResponder:view];
    [win makeKeyAndOrderFront:nil];
    [NSApp activateIgnoringOtherApps:YES];
    [win makeKeyWindow]; NSLog(@"front %@",NSWorkspace.sharedWorkspace.frontmostApplication.localizedName);
    pump(0.05);
    [view.inputContext activate];
    for (int j=0;j<300 && !win.keyWindow;j++) pump(0.1);
    if(!win.keyWindow) exit(3);
    TISInputSourceRef old=TISCopyCurrentKeyboardInputSource();
    BOOL hindi=argc>1;
    NSString *name=hindi?@"org.bhasha.inputmethod.Hindi":@"org.bhasha.inputmethod.Gujarati";
    NSDictionary *match=@{(__bridge NSString*)kTISPropertyBundleID:name};
    NSArray *items=CFBridgingRelease(TISCreateInputSourceList((__bridge CFDictionaryRef)match,true));
    if (!items.count) {NSLog(@"source unavailable");exit(2);}
    TISInputSourceRef source=(__bridge TISInputSourceRef)items.firstObject;
    pump(0.01);
    TISSelectInputSource(source);
    pump(0.01);
    NSLog(@"active %@",view.inputContext.selectedKeyboardInputSource);
    if (getenv("MANUAL")) { for(int j=0;j<450 && ![view.string hasSuffix:@" "];j++) pump(0.1); } else {
    NSString *input=@"namasx\177te ";
    int codes[]={45,0,46,0,1,7,51,17,14,49};
    for (NSUInteger i=0;i<input.length;i++) {
        NSString *ch=[input substringWithRange:NSMakeRange(i,1)];
        NSEvent *event=[NSEvent keyEventWithType:NSEventTypeKeyDown location:NSZeroPoint modifierFlags:0 timestamp:NSProcessInfo.processInfo.systemUptime windowNumber:win.windowNumber context:nil characters:ch charactersIgnoringModifiers:ch isARepeat:NO keyCode:codes[i]];
        [view.inputContext activate];
        [NSApp postEvent:event atStart:NO];
        pump(0.01);
        NSLog(@"%@ %d active %d key %d %@",view.string, view.hasMarkedText,NSApp.active,win.keyWindow,view.inputContext.selectedKeyboardInputSource);
    }
    }
    NSLog(@"text [%@], marked %d",view.string,view.hasMarkedText);
    TISSelectInputSource(old);
    CFRelease(old);
    pump(0.2);
    exit(![view.string isEqualToString:hindi?@"नमस्ते ":@"નમસ્તે "]);
    }];
    [NSApp run];
 }
}
