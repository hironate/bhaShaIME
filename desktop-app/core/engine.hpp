#pragma once
#include <string>
#include <string_view>
#include "../../packages/engine/engine.hpp"

namespace bhasha {
inline std::u16string convert(std::string_view text, Language language=Language::Gujarati) {
    std::u16string out;
    if (unsigned(language)<languageCount)
        transliterate(View(text.data(),unsigned(text.size())),language,out);
    return out;
}
}
