#define BHASHA_TEST
#import "../mac/pad.mm"

// Compare each key in the passage with the reference, including intermediate text.
static NSDictionary *reference;
static void typeKeys(Pad *view, NSString *keys) {
    NSUInteger start=0, lineStart=0;
    for (NSUInteger i=0;i<keys.length;i++) {
        NSString *ch=[keys substringWithRange:NSMakeRange(i,1)];
        NSEvent *event=[NSEvent keyEventWithType:NSEventTypeKeyDown location:NSZeroPoint
            modifierFlags:0 timestamp:0 windowNumber:0 context:nil characters:ch
            charactersIgnoringModifiers:ch isARepeat:NO keyCode:[ch isEqual:@"\177"]?kVK_Delete:0];
        [view keyDown:event];
        if (view.composer.english || !reference || i<2) continue;
        if ([ch isEqual:@"\n"]) {
            start=i+1;
            lineStart=view.string.length;
            continue;
        }
        NSString *prefix=[keys substringWithRange:NSMakeRange(MAX(start,2),i+1-MAX(start,2))];
        NSString *actual=[view.string substringFromIndex:lineStart];
        if (![actual isEqual:reference[prefix]]) {
            NSLog(@"Reference mismatch after event %lu, expected [%@] got [%@]",i+1,reference[prefix],actual);
            exit(4);
        }
    }
}

int main() {
    @autoreleasepool {
        [NSApplication sharedApplication];
        Pad *view=[[Pad alloc] initWithFrame:NSMakeRect(0,0,700,900)];
        view.composer=[BhashaComposition new];
        view.richText=NO;
        NSString *keys=[NSString stringWithContentsOfFile:@"tests/passage.keys" encoding:NSUTF8StringEncoding error:nil];
        NSString *expected=[NSString stringWithContentsOfFile:@"tests/passage.expected" encoding:NSUTF8StringEncoding error:nil];
        NSString *english=[NSString stringWithContentsOfFile:@"tests/links.txt" encoding:NSUTF8StringEncoding error:nil];
        if (!keys || !expected || !english) return 2;
        keys=[@"x\177" stringByAppendingString:keys];
        if (getenv("BHASHA_REFERENCE")) {
            NSString *tsv=[NSString stringWithContentsOfFile:@"build/ref/results.tsv" encoding:NSUTF8StringEncoding error:nil];
            if (!tsv) return 5;
            NSMutableDictionary *map=[NSMutableDictionary dictionary];
            for (NSString *row in [tsv componentsSeparatedByString:@"\n"]) {
                NSArray *pair=[row componentsSeparatedByString:@"\t"];
                if (pair.count==2) map[pair[0]]=pair[1];
            }
            reference=map;
        }
        typeKeys(view,keys);
        [view.composer commitComposition:view];
        NSEvent *toggle=[NSEvent keyEventWithType:NSEventTypeKeyDown location:NSZeroPoint
            modifierFlags:NSEventModifierFlagControl|NSEventModifierFlagShift timestamp:0 windowNumber:0 context:nil characters:@"b"
            charactersIgnoringModifiers:@"B" isARepeat:NO keyCode:kVK_ANSI_B];
        [preferences() setVolatileDomain:@{@"typingShortcut":@{@"key":@(kVK_ANSI_B),
            @"flags":@(NSEventModifierFlagControl|NSEventModifierFlagShift),@"label":@"⌃⇧B"}}
            forName:NSArgumentDomain];
        [view keyDown:toggle];
        if (!view.composer.english) return 6;
        typeKeys(view,english);
        expected=[expected stringByAppendingString:english];
        if (![view.string writeToFile:@"build/typed.txt" atomically:YES encoding:NSUTF8StringEncoding error:nil]) return 3;
        NSLog(@"%lu events, %lu UTF-16 units, marked %d",keys.length+english.length,view.string.length,view.hasMarkedText);
        return ![view.string isEqualToString:expected] || view.hasMarkedText;
    }
}
