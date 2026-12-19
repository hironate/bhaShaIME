#import <Cocoa/Cocoa.h>
#import <Carbon/Carbon.h>

static NSArray *sources(NSString *identifier) {
    NSDictionary *match = @{(__bridge NSString*)kTISPropertyBundleID:identifier};
    return CFBridgingRelease(TISCreateInputSourceList((__bridge CFDictionaryRef)match,true));
}

static BOOL installBundle(NSString *name, NSString *directory, NSString *identifier, NSError **error) {
    NSFileManager *fm=NSFileManager.defaultManager;
    NSURL *folder=[NSURL fileURLWithPath:[NSHomeDirectory() stringByAppendingPathComponent:directory]];
    if (![fm createDirectoryAtURL:folder withIntermediateDirectories:YES attributes:nil error:error]) return NO;
    NSURL *target=[folder URLByAppendingPathComponent:name];
    NSURL *source=[NSBundle.mainBundle.resourceURL URLByAppendingPathComponent:name];
    BOOL exists=[fm fileExistsAtPath:target.path];
    if (exists && ![[NSBundle bundleWithURL:target].bundleIdentifier isEqual:identifier]) {
        *error=[NSError errorWithDomain:@"Bhasha" code:1 userInfo:@{NSLocalizedDescriptionKey:
            [@"Another application already exists at " stringByAppendingString:target.path]}];
        return NO;
    }
    NSURL *stage=[folder URLByAppendingPathComponent:NSUUID.UUID.UUIDString];
    if (![fm copyItemAtURL:source toURL:stage error:error]) return NO;
    BOOL ok=exists ? [fm replaceItemAtURL:target withItemAtURL:stage backupItemName:nil options:0 resultingItemURL:nil error:error]
                   : [fm moveItemAtURL:stage toURL:target error:error];
    if (!ok) [fm removeItemAtURL:stage error:nil];
    return ok;
}

static BOOL install(NSError **error) {
    NSString *identifier=@"org.bhasha.inputmethod.Indic";
    if (!installBundle(@"Bhasha Pad.app",@"Applications",@"org.bhasha.Pad",error) ||
        !installBundle(@"Bhasha Indic.app",@"Library/Input Methods",identifier,error)) return NO;
    // Upgrade existing fixed-language sources without adding them on a fresh Mac.
    for (NSString *language in @[@"Gujarati",@"Hindi"]) {
        NSString *name=[NSString stringWithFormat:@"Bhasha %@.app",language];
        NSString *path=[@"Library/Input Methods" stringByAppendingPathComponent:name];
        if ([NSFileManager.defaultManager fileExistsAtPath:[NSHomeDirectory() stringByAppendingPathComponent:path]] &&
            !installBundle(name,@"Library/Input Methods",[@"org.bhasha.inputmethod." stringByAppendingString:language],error)) return NO;
    }
    NSURL *url=[NSURL fileURLWithPath:[NSHomeDirectory() stringByAppendingPathComponent:@"Library/Input Methods/Bhasha Indic.app"]];
    OSStatus status=TISRegisterInputSource((__bridge CFURLRef)url);
    BOOL enabled=NO;
    for (id item in sources(identifier)) {
        TISInputSourceRef source=(__bridge TISInputSourceRef)item;
        TISEnableInputSource(source);
    }
    for (int attempt=0; attempt<10 && !enabled; ++attempt) {
        [[NSRunLoop currentRunLoop] runUntilDate:[NSDate dateWithTimeIntervalSinceNow:0.1]];
        for (id item in sources(identifier))
            enabled |= TISGetInputSourceProperty((__bridge TISInputSourceRef)item,kTISPropertyInputSourceIsEnabled)==kCFBooleanTrue;
    }
    NSLog(@"Bhasha Indic registration %d, enabled %d",status,enabled);
    if (!enabled) return NO;
    for (NSString *legacy in @[@"org.bhasha.inputmethod.Gujarati",@"org.bhasha.inputmethod.Hindi"]) {
        for (id item in sources(legacy)) {
            TISInputSourceRef old=(__bridge TISInputSourceRef)item;
            if (TISGetInputSourceProperty(old,kTISPropertyInputSourceIsSelected)==kCFBooleanTrue &&
                TISSelectInputSource((__bridge TISInputSourceRef)sources(identifier).firstObject)!=noErr) continue;
            if (TISGetInputSourceProperty(old,kTISPropertyInputSourceIsEnabled)==kCFBooleanTrue)
                NSLog(@"Disable %@ returned %d",legacy,TISDisableInputSource(old));
        }
    }
    return YES;
}

int main(int argc, char **argv) {
    @autoreleasepool {
        [NSApplication sharedApplication];
        NSError *error=nil;
        BOOL ok=install(&error);
        if (argc==2 && !strcmp(argv[1],"--cli")) {
            if (error) NSLog(@"%@",error.localizedDescription);
            else if (!ok) NSLog(@"Installed. Sign out and back in, then add Bhasha Indic under Gujarati in Keyboard settings.");
            return error ? 1 : 0;
        }
        [NSApp activateIgnoringOtherApps:YES];
        NSAlert *alert=[NSAlert new];
        alert.messageText=ok ? @"Bhasha is installed" : @"Finish setting up Bhasha";
        alert.informativeText=ok ? @"Open Bhasha Pad to choose a layout. Select Bhasha Indic in the Mac input menu to type in other apps. F9 switches to English and back." :
            error.localizedDescription ?: @"Sign out and back in, then add Bhasha Indic in Keyboard settings under Gujarati.";
        if (ok) [alert addButtonWithTitle:@"Open Bhasha Pad"];
        [alert addButtonWithTitle:@"Close"];
        if ([alert runModal]==NSAlertFirstButtonReturn && ok)
            [NSWorkspace.sharedWorkspace openURL:[NSURL fileURLWithPath:[NSHomeDirectory() stringByAppendingPathComponent:@"Applications/Bhasha Pad.app"]]];
        return error ? 1 : 0;
    }
}
