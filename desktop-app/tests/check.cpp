#include "../core/engine.hpp"
#include <iostream>
int main() {
    using namespace bhasha;
    std::pair<const char*,const char16_t*> cases[] = {
        {"sanskRuti",u"સંસ્કૃતિ"},{"svaatantrya",u"સ્વાતંત્ર્ય"},{"shraddhaa",u"શ્રદ્ધા"},
        {"kRuShNa",u"કૃષ્ણ"},{"vidyaarthee",u"વિદ્યાર્થી"},{"dRuShTi",u"દૃષ્ટિ"},
        {"aa-i ki-u",u"આ-ઇ કિ-ઉ"},{"an-t",u"અન્ત"},{"sampark",u"સંપર્ક"},
        {"namaste",u"નમસ્તે"},{"gujaraatee",u"ગુજરાતી"},{"suprabhaat",u"સુપ્રભાત"},
        {"shree",u"શ્રી"},{"karm",u"કર્મ"},{"vidyaa",u"વિદ્યા"},{"vid---yaa",u"વિદ્‌યા"},
        {"padm",u"પદ્મ"},{"vidvaan",u"વિદ્વાન"},{"ang",u"અંગ"},{"saanj",u"સાંજ"},
        {"akhanD",u"અખંડ"},{"sant",u"સંત"},{"aambo",u"આંબો"},{"prashn",u"પ્રશ્ન"},
        {"prash--n",u"પ્રશ્‍ન"},{"ann",u"અન્ન"},{"an--n",u"અન્‍ન"},{"ud---ghoSh",u"ઉદ્‌ઘોષ"},
        {"daMDavat-",u"દંડવત્"},{"thai",u"થૈ"},{"tha-i",u"થઇ"},{"dau",u"દૌ"},{"da-u",u"દઉ"},
        {"kem chho?",u"કેમ છો?"},{"k-ha",u"ક્હ"},{"kSh",u"ક્ષ"},{"Gn",u"જ્ઞ"},
        {"0123456789",u"૦૧૨૩૪૫૬૭૮૯"},{"1-2-",u"12"},{"Rs Rs- OM",u"₹ ૱ ૐ"},
        {"aM- aH a.m",u"અઁ અઃ અં"},{"kRu kRU kLu- kLU-",u"કૃ કૄ કૢ કૣ"},
        {"*- :- |-",u"* : |"},{"k",u"ક"},{"kh",u"ખ"},{"khaa",u"ખા"}
    };
    int errors=0;
    for (auto [keys,want]:cases) if (convert(keys)!=want) {std::cerr<<keys<<" failed\n"; errors++;}
    if (convert("namaste bhaarat",Language::Hindi)!=u"नमस्ते भारत") errors++;
    std::cout<<std::size(cases)+1<<" checks, "<<errors<<" failures\n";
    return errors!=0;
}
