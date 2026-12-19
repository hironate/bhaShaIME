#include <fstream>
#include <iostream>
#include "../linux/bridge.cpp"

int main() {
    std::ifstream examples("../packages/engine/examples.tsv");
    std::string index, code, keys, expected;
    unsigned count=0, covered=0;
    while (std::getline(examples,index,'\t') && std::getline(examples,code,'\t') &&
           std::getline(examples,keys,'\t') && std::getline(examples,expected)) {
        unsigned layout=std::stoul(index);
        if (layout>=unsigned(bhasha::Language::English) || expected!=render(keys.c_str(),layout)) {
            std::cerr << code << " failed for " << keys << "\n";
            return 1;
        }
        covered|=1u<<layout;
        ++count;
    }
    std::cout << count << " multilingual examples passed\n";
    return covered!=(1u<<unsigned(bhasha::Language::English))-1;
}
