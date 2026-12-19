#include "engine.hpp"
static char keys[4096];
static char16_t result[65536];
struct Writer {
    unsigned n=0;
    void operator+=(char16_t c){if(n<65536)result[n++]=c;}
    void operator+=(const char16_t *s){while(*s)*this+=*s++;}
};
extern "C" char* buffer(){return keys;}
extern "C" char16_t* output(){return result;}
extern "C" unsigned render(unsigned length,unsigned language){
    if(length>sizeof(keys)||language>=bhasha::languageCount)return 0;
    Writer out;
    bhasha::transliterate({keys,length},bhasha::Language(language),out);
    return out.n;
}
