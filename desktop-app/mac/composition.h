#import <InputMethodKit/InputMethodKit.h>
#import <Carbon/Carbon.h>
#include "../core/engine.hpp"

static NSUserDefaults *preferences() {
    static NSUserDefaults *prefs=[[NSUserDefaults alloc] initWithSuiteName:@"org.bhasha.Preferences"];
    return prefs;
}
static constexpr NSEventModifierFlags shortcutModifiers =
    NSEventModifierFlagCommand | NSEventModifierFlagOption |
    NSEventModifierFlagControl | NSEventModifierFlagShift;
static NSDictionary *typingShortcut() {
    NSDictionary *binding=[preferences() dictionaryForKey:@"typingShortcut"];
    if (binding) return binding;
    static const unsigned codes[]={kVK_F9,kVK_F6,kVK_F7,kVK_F8,kVK_F10,kVK_F11,kVK_F12};
    NSArray *names=@[@"F9",@"F6",@"F7",@"F8",@"F10",@"F11",@"F12"];
    NSInteger legacy=[preferences() integerForKey:@"shortcut"];
    if (legacy==7) return @{@"label":@"Off"};
    if (legacy<0 || legacy>=7) legacy=0;
    return @{@"key":@(codes[legacy]),@"flags":@0,@"label":names[legacy]};
}
static BOOL matchesTypingShortcut(NSEvent *event) {
    NSDictionary *binding=typingShortcut();
    return binding[@"key"] && [binding[@"key"] unsignedShortValue]==event.keyCode &&
        [binding[@"flags"] unsignedIntegerValue]==(event.modifierFlags & shortcutModifiers);
}
static bhasha::Language selectedLayout() {
    unsigned i=(unsigned)[preferences() integerForKey:@"layout"];
    return i<unsigned(bhasha::Language::English) ? bhasha::Language(i) : bhasha::Language::Gujarati;
}
@interface BhashaComposition : NSObject
@property bhasha::Language language;
@property BOOL english;
@end
@implementation BhashaComposition {
    std::string keys;
}
- (NSString *)render {
    auto word = bhasha::convert(keys,self.language);
    return [[NSString alloc] initWithCharacters:(const unichar *)word.data() length:word.size()];
}
- (void)commitComposition:(id)sender {
    if (keys.empty()) return;
    NSString *word = [self render];
    keys.clear();
    [(id<IMKTextInput>)sender insertText:word replacementRange:NSMakeRange(NSNotFound,0)];
}
- (BOOL)handleEvent:(NSEvent *)event client:(id)sender {
    if (event.type != NSEventTypeKeyDown) return NO;
    if (matchesTypingShortcut(event)) {
        if (!event.isARepeat) {
            [self commitComposition:sender];
            self.english=!self.english;
        }
        return YES;
    }
    if (self.english) return NO;
    return [self process:event.characters key:event.keyCode modifiers:event.modifierFlags client:sender];
}
- (BOOL)process:(NSString *)text key:(NSInteger)code modifiers:(NSUInteger)flags client:(id)sender {
    id<IMKTextInput> client = sender;
    NSRange range = NSMakeRange(NSNotFound,0);
    if (flags & (NSEventModifierFlagCommand|NSEventModifierFlagControl|NSEventModifierFlagOption)) {
        [self commitComposition:sender];
        return NO;
    }
    if (code==kVK_Delete && !keys.empty()) keys.pop_back();
    else if (code==kVK_Escape && !keys.empty()) {
        NSString *raw = [NSString stringWithUTF8String:keys.c_str()];
        keys.clear();
        [client insertText:raw replacementRange:range];
        return YES;
    } else if (text.length==1 && bhasha::accepts([text characterAtIndex:0])) {
        if (keys.size()>=256) [self commitComposition:sender];
        keys.push_back((char)[text characterAtIndex:0]);
    } else {
        [self commitComposition:sender];
        return NO;
    }
    NSString *word = [self render];
    [client setMarkedText:word selectionRange:NSMakeRange(word.length,0) replacementRange:range];
    return YES;
}
@end
