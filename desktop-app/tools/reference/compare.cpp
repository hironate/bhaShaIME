#include "../../core/engine.hpp"
#include <iostream>
#include <string>

// Expected text is UTF-8. All characters in the Gujarati corpus are in the BMP.
static std::string utf8(const std::u16string &word) {
    std::string encoded;
    for (char16_t ch : word) {
        if (ch < 128) encoded += char(ch);
        else {
            if (ch < 2048) encoded += char(0xc0 | (ch >> 6));
            else {
                encoded += char(0xe0 | (ch >> 12));
                encoded += char(0x80 | ((ch >> 6) & 63));
            }
            encoded += char(0x80 | (ch & 63));
        }
    }
    return encoded;
}
int main() {
    size_t count = 0, errors = 0;
    std::string line;
    while (std::getline(std::cin, line)) {
        auto split = line.find('\t');
        if (split == std::string::npos) return 2;
        auto actual = utf8(bhasha::convert(line.substr(0, split)));
        ++count;
        if (actual != line.substr(split + 1)) {
            ++errors;
            std::cout << line << '\t' << actual << '\n';
        }
    }
    std::cerr << count << " results, " << errors << " differences\n";
    return !count || errors;
}
