#include "../core/engine.hpp"
#include <codecvt>
#include <locale>

extern "C" bool accepts(unsigned key) { return key<128 && bhasha::accepts(key); }
extern "C" const char *render(const char *keys, unsigned layout) {
    static thread_local std::string text;
    std::wstring_convert<std::codecvt_utf8_utf16<char16_t>,char16_t> utf8;
    text=utf8.to_bytes(bhasha::convert(keys,static_cast<bhasha::Language>(layout)));
    return text.c_str();
}
