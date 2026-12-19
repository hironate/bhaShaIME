#pragma once
// Header-only kernel shared by native clients and the freestanding browser build.
namespace bhasha {
struct View {
    const char *data;
    unsigned length;
    constexpr View():data(nullptr),length(0){}
    constexpr View(const char *p,unsigned n):data(p),length(n){}
    constexpr View(const char *p):data(p),length(0){while(p[length]) ++length;}
    constexpr unsigned size()const{return length;}
    bool empty()const{return !length;}
    char front()const{return data[0];}
    char operator[](unsigned i)const{return data[i];}
    void remove_prefix(unsigned n){data+=n;length-=n;}
    static constexpr unsigned npos=~0u;
    unsigned find(char c)const{for(unsigned i=0;i<length;i++)if(data[i]==c)return i;return npos;}
    View substr(unsigned start,unsigned n=npos)const{return {data+start,n<length-start?n:length-start};}
    bool operator==(View v)const{
        if(length!=v.length)return false;
        for(unsigned i=0;i<length;i++)if(data[i]!=v.data[i])return false;
        return true;
    }
    bool starts(View v)const{return substr(0,v.length)==v;}
};
enum Kind {Consonant,Vowel,Sign,Symbol};
struct Entry {View key; Kind kind; const char16_t *letter,*joined,*initial,*finalForm;};
struct Pair {View key; const char16_t *value;};
struct Layout {const Entry *entries;unsigned count;const Pair *nasals;const char16_t *virama;bool dead;};
#include "tables.hpp"
inline bool accepts(int key) {
    return (key >= 'a' && key <= 'z') || (key >= 'A' && key <= 'Z') ||
           (key >= '0' && key <= '9') ||
           (key > 0 && key < 128 && View("-.:*|+_@'~\\\"").find(key) != View::npos);
}
template<class Output> void gujarati(View s, Output &out) {
    constexpr int base=0xa80;
    struct Rule { View keys; int letter; int sign = -1; };
    static constexpr Rule rules[] = {
        {"Li-",12,98},{"Lu-",12,98},{"LI-",97,99},{"LU-",97,99},
        {"Ri",11,67},{"Ru",11,67},{"RI",96,68},{"RU",96,68},
        {"aa",6,62},{"A",6,62},{"ai",16,72},{"au",20,76},{"ou",20,76},
        {"a",5,0},{"i",7,63},{"ee",8,64},{"I",8,64},{"u",9,65},{"oo",10,66},
        {"U",10,66},{"E",13,69},{"e",15,71},{"O",17,73},{"o",19,75},
        {"kh",22},{"k",21},{"gh",24},{"g",23},{"NG",25},
        {"chh",27},{"ch",26},{"Ch",27},{"C",26},{"jh",29},{"z",29},{"j",28},{"NY",30},
        {"Th",32},{"T",31},{"Dh",34},{"D",33},{"N",35},{"th",37},{"t",36},
        {"dh",39},{"d",38},{"n",40},{"ph",43},{"f",43},{"p",42},{"bh",45},{"b",44},
        {"m",46},{"y",47},{"r",48},{"R",48},{"l",50},{"L",51},{"v",53},{"w",53},
        {"sh",54},{"Sh",55},{"S",54},{"s",56},{"h",57}
    };

    bool consonant = false, nasalContext = false, separator = false;
    char lastKey = 0;
    auto autoNasal = [](View text) {
        if (text.size()<2) return false;
        if (text[0]=='n')
            return View("kgjzTDtdlsSC").find(text[1])!=View::npos
                || text.substr(1,2)=="ch";
        // Gujarati w and v both type વ but only v triggers the m rule.
        return text[0]=='m' && View("pbvf").find(text[1])!=View::npos;
    };
    auto emit = [&](int offset) { out += char16_t(base + offset); };
    auto starts = [&](View token) { return s.substr(0,token.size()) == token; };
    while (!s.empty()) {
        char c = s.front();
        bool prev = consonant, afterVowel = nasalContext, canSeparate = separator;
        separator = false;
        consonant = nasalContext = false;
        unsigned count = 1;
        if (starts("-_") && !canSeparate) { out+=u'-'; count=2; }
        else if (starts("Rs-")) { emit(113); count=3; }
        else if (starts("Rs")) { out+=u'₹'; count=2; }
        else if (starts("OM") && ((!prev && !afterVowel))) {
            emit(80); count=2; nasalContext=true;
        }
        else if (starts("+-")) { out+=u'卐'; count=2; }
        else if (prev && starts("*---")) { emit(77); out+=u'\u200c'; count=4; }
        else if ((starts("**") || starts("::"))) { out+=c; count=2; }
        else if (starts("*-") || starts(":-") || starts("|-")) { out+=c; count=2; }
        else if (starts("||")) { out+=u'॥'; count=2; }
        else if (c=='|') out+=u'।';
        else if (starts(".a")) { emit(61); count=2; }
        else if (starts(".n") || starts(".m")) { emit(2); count=2; nasalContext=(prev || afterVowel); }
        else if (starts("M-")) { emit(1); count=2; nasalContext=(prev || afterVowel); }
        else if (c=='M' || c=='H' || c==':') {
            emit(c=='M' ? 2 : 3);
            nasalContext=(prev || afterVowel);
        }
        else if (c=='*') { if (prev) emit(60); else out+=u'*'; consonant=prev; }
        else if (c>='0' && c<='9') {
            if (s.size()>1 && s[1]=='-') { out+=c; count=2; }
            else emit(102+c-'0');
        } else if (c=='-') {
            if (prev) emit(77);
            nasalContext=(prev || canSeparate);
            if ((prev) && starts("--")) {
                count=starts("---") ? 3 : 2;
                out+=count==3 ? u'\u200c' : u'\u200d';
            } else if (!prev && !canSeparate) out+=u'-';
        } else if (afterVowel && (autoNasal(s) || (c=='G' && starts("Gn") && autoNasal(s.substr(1))))) {
            // The 4.0.2 keyboard resolves the nasal before completing Gn.
            if (c=='G') count=2;
            emit(lastKey=='O' && c!='G' ? 80 : 2);
        } else if (c=='x' || starts("Gy") || starts("Gn")) {
            if (prev) emit(77);
            emit(c=='x'?21:28); emit(77); emit(c=='x'?55:30);
            consonant=true; count=c=='x'?1:2;
        } else {
            const Rule *match=nullptr;
            for (auto &r:rules)
                if (starts(r.keys) && (!match || match->keys.size()<r.keys.size())) match=&r;
            if (!match) {
                // The Gujarati keyboard consumes incomplete prefixes (c, G) and
                // unmapped letters without inserting Latin text.
                if (View("cqBFGJKPQVWXYZ").find(c)==View::npos)
                    out+=static_cast<unsigned char>(c);
            }
            else {
                count=match->keys.size();
                consonant=match->sign<0;
                bool vowel=!consonant;
                nasalContext=vowel;
                separator = count==1 && (c=='a' || c=='e' || c=='o' || (c=='O'));
                if (prev && consonant) emit(77);
                int offset=prev && vowel ? match->sign : match->letter;
                if (offset) emit(offset);
            }
        }
        lastKey=s[count-1];
        s.remove_prefix(count);
    }
}
inline const Entry *lookup(const Layout &layout, View text, bool standalone=true) {
    if (text.empty()) return nullptr;
    for(unsigned i=0;i<layout.count;i++) {
        const auto &e=layout.entries[i];
        if (e.key.front()!=text.front() || !text.starts(e.key)) continue;
        if (!standalone && e.key=="OM" && lookup(layout,"O")) continue;
        return &e;
    }
    return nullptr;
}
template<class Output> void transliterate(View text,Language language,Output &out) {
    if(language==Language::Gujarati){ gujarati(text,out); return; }
    if(language==Language::English){while(!text.empty()){out+=char16_t(text.front());text.remove_prefix(1);}return;}
    const auto &layout=layouts[unsigned(language)];
    bool vowel=false, joined=false, initial=true;
    View previous;
    while(!text.empty()) {
        const Entry *e=lookup(layout,text,initial);
        if (language==Language::Malayalam && (text.starts("ngh") || text.starts("njh"))) {
            text.remove_prefix(1); e=lookup(layout,text);
        }
        if (language==Language::Meitei && text.starts("a-_")) e=lookup(layout,"a");
        const bool eastern=language==Language::Bengali || language==Language::Assamese || language==Language::Manipuri;
        if (e && eastern && e->key=="ng" && text.size()>2) {
            auto tail=lookup(layout,text.substr(2));
            if (tail && (tail->kind==Vowel || tail->key=="h")) e=lookup(layout,"n");
        }
        if(!e) {
            char c=text.front();
            if(!(c>='a'&&c<='z') && !(c>='A'&&c<='Z')) out+=char16_t(c);
            text.remove_prefix(1); previous={}; vowel=joined=false; initial=true;
            continue;
        }
        View rest=text.substr(e->key.length);
        const Entry *next=lookup(layout,rest,false);
        bool cluster=next && next->kind==Consonant;
        bool matra=next && next->kind==Vowel;
        bool boundary=next && next->key=="-_";
        if (language==Language::Tamil && (previous=="aa" || previous=="e") && e->key=="i") {
            out+=u"ய்"; vowel=joined=false;
        } else if (e->kind==Consonant){
            const char16_t *letter=(initial || (language==Language::Bengali && !vowel)) && e->initial ? e->initial : e->letter;
            if (language==Language::Tamil) {
                if (e->key=="s" && matra && !(next->key=="u")) letter=u"ச";
                if (e->key=="n" && vowel) letter=u"ன";
                if (e->key=="j" && previous=="n") letter=u"ச";
            }
            const char16_t *nasal=nullptr;
            if(vowel && e->key.length==1 && next && next->kind==Consonant) {
                for(auto p=layout.nasals;p->value;p++)
                    if(p->key.length==1+next->key.length && text.starts(p->key)){ nasal=p->value;break; }
            }
            joined=matra || (next && next->kind==Sign);
            bool final=vowel && e->finalForm && !joined && !cluster;
            if (language==Language::Tamil && e->key=="n" && cluster && vowel) {
                if (next->key=="th" || next->key=="dh") nasal=u"ந்";
                if (next->key=="j") nasal=u"ஞ்";
            }
            if (language==Language::Malayalam && cluster && vowel && e->finalForm && !(e->key=="m") && !(e->key=="n")) final=true;
            if (language==Language::Malayalam && cluster && vowel && e->finalForm &&
                next->finalForm && (next->key=="L" || next->key=="N" || (e->key=="n" && next->key=="l") || (e->key=="m" && next->key=="n"))) {
                out+=e->finalForm; joined=false; vowel=true;
            } else if (language==Language::Meitei && vowel && e->finalForm && !matra) {
                out+=e->finalForm; joined=false; vowel=true;
            } else {
                if(nasal)out+=nasal;
                else if (language==Language::Punjabi && vowel && cluster && e->key==next->key) out+=u"ੱ";
                else if(final)out+=e->finalForm;
                else {
                    out+=letter;
                    if(language==Language::Kannada && next && next->key=="Y")out+=layout.virama;
                    if(!joined && !boundary && (layout.dead || cluster) && !(language==Language::Tamil && next && next->key=="Ab"))out+=layout.virama;
                }
                vowel=false;
            }
        } else {
            if (language==Language::Malayalam && e->key=="m*" && !initial) out+=u"ം";
            else if(language==Language::Punjabi && vowel && (e->key==".n" || e->key==".m"))out+=u"ੰ";
            else if(language==Language::Sora && vowel && e->key.front()=='-')out+=e->joined;
            else out+=joined ? e->joined : e->letter;
            if (language==Language::Sanskrit && joined && e->key=="*")out+=layout.virama;
            vowel=e->kind==Vowel && !(language==Language::Sora && joined);
            if (language==Language::Meitei && e->key=="N")vowel=true;
            joined=false;
        }
        initial=e->kind==Symbol;
        previous=e->key;
        text=rest;
    }
}
}
