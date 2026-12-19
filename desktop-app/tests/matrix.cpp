#include "../core/engine.hpp"
#include <iostream>
#include <vector>
int main() {
    using Entry=std::pair<std::string,std::u16string>;
    const std::vector<Entry> letters={
        {"k",u"ક"},{"kh",u"ખ"},{"g",u"ગ"},{"gh",u"ઘ"},{"NG",u"ઙ"},
        {"ch",u"ચ"},{"chh",u"છ"},{"j",u"જ"},{"jh",u"ઝ"},{"NY",u"ઞ"},
        {"T",u"ટ"},{"Th",u"ઠ"},{"D",u"ડ"},{"Dh",u"ઢ"},{"N",u"ણ"},
        {"t",u"ત"},{"th",u"થ"},{"d",u"દ"},{"dh",u"ધ"},{"n",u"ન"},
        {"p",u"પ"},{"ph",u"ફ"},{"b",u"બ"},{"bh",u"ભ"},{"m",u"મ"},
        {"y",u"ય"},{"r",u"ર"},{"l",u"લ"},{"v",u"વ"},{"sh",u"શ"},
        {"Sh",u"ષ"},{"s",u"સ"},{"h",u"હ"},{"L",u"ળ"},{"x",u"ક્ષ"},{"Gn",u"જ્ઞ"}
    };
    const std::vector<Entry> signs={
        {"a",u""},{"aa",u"ા"},{"i",u"િ"},{"ee",u"ી"},{"u",u"ુ"},{"oo",u"ૂ"},
        {"Ru",u"ૃ"},{"RU",u"ૄ"},{"Lu-",u"ૢ"},{"LU-",u"ૣ"},{"E",u"ૅ"},{"e",u"ે"},
        {"ai",u"ૈ"},{"O",u"ૉ"},{"o",u"ો"},{"au",u"ૌ"},{"aM",u"ં"},{"aM-",u"ઁ"},{"aH",u"ઃ"}
    };
    int total=0, errors=0;
    auto check=[&](std::string keys,std::u16string expected) {
        total++;
        if (bhasha::convert(keys)!=expected) {std::cerr<<"Mismatch "<<keys<<"\n"; errors++;}
    };
    for (auto &[key,letter]:letters) {
        for (auto &[suffix,sign]:signs) check(key+suffix,letter+sign);
        for (auto &[other,next]:letters) check(key+"-"+other,letter+u"્"+next);
    }
    std::cout<<total<<" Gujarati combinations, "<<errors<<" failures\n";
    return errors!=0;
}
