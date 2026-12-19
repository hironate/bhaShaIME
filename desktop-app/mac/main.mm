#import "composition.h"

@interface BhashaController : IMKInputController
@end
@implementation BhashaController {
    BhashaComposition *composition;
    NSString *lastTraySelection;
}
- (bhasha::Language)currentLayout {
    NSString *identifier=NSBundle.mainBundle.bundleIdentifier;
    if ([identifier hasSuffix:@"Indic"] ||
        [identifier isEqualToString:[preferences() stringForKey:@"trayInputSource"]]) return selectedLayout();
    return [identifier hasSuffix:@"Hindi"] ? bhasha::Language::Hindi : bhasha::Language::Gujarati;
}
- (BhashaComposition *)typingComposition {
    if (!composition) {
        composition=[BhashaComposition new];
        composition.language=[self currentLayout];
    }
    return composition;
}
- (BOOL)handleEvent:(NSEvent *)event client:(id)sender {
    BhashaComposition *active=[self typingComposition];
    NSString *revision=[preferences() stringForKey:@"traySelection"];
    if (revision && ![revision isEqualToString:lastTraySelection]) {
        [active commitComposition:sender];
        active.english=NO;
        lastTraySelection=revision;
    }
    auto layout=[self currentLayout];
    if (active.language!=layout) {
        [active commitComposition:sender];
        active.language=layout;
    }
    return [active handleEvent:event client:sender];
}
- (NSMenu *)menu {
    NSMenu *menu=[NSMenu new];
    NSString *mode=composition.english ? @"Switch to selected language" : @"Switch to English";
    [menu addItemWithTitle:mode action:@selector(toggleTypingMode:) keyEquivalent:@""];
    [menu addItemWithTitle:@"Bhasha Settings…" action:@selector(showPreferences:) keyEquivalent:@""];
    return menu;
}
- (void)toggleTypingMode:(NSDictionary *)info {
    BhashaComposition *active=[self typingComposition];
    [active commitComposition:info[kIMKCommandClientName] ?: self.client];
    active.english=!active.english;
}
- (void)showPreferences:(id)sender {
    NSURL *pad=[NSURL fileURLWithPath:[NSHomeDirectory() stringByAppendingPathComponent:@"Applications/Bhasha Pad.app"]];
    [NSWorkspace.sharedWorkspace openURL:pad];
}
- (void)commitComposition:(id)sender {
    [composition commitComposition:sender];
}
- (void)activateServer:(id)sender {
    [super activateServer:sender];
    [self typingComposition].english=NO;
}
- (void)deactivateServer:(id)sender {
    [self commitComposition:sender];
    [super deactivateServer:sender];
}
- (NSUInteger)recognizedEvents:(id)sender { return NSEventMaskKeyDown; }
@end

int main(int argc, char **argv) {
    @autoreleasepool {
        [NSApplication sharedApplication];
        NSBundle *bundle = NSBundle.mainBundle;
        IMKServer * __attribute__((objc_precise_lifetime)) server =
            [[IMKServer alloc] initWithName:[bundle objectForInfoDictionaryKey:@"InputMethodConnectionName"]
                          bundleIdentifier:bundle.bundleIdentifier];
        if (!server) return 1;
        [NSApp run];
        return 0;
    }
}
