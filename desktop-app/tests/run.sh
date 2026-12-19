#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
mkdir -p build
c++ -std=c++17 tests/check.cpp -o build/check
build/check
c++ -std=c++17 tests/matrix.cpp -o build/matrix
build/matrix
c++ -std=c++17 tests/layouts.cpp -o build/layouts
build/layouts
if [[ $(uname) = Darwin ]]; then
  clang++ -std=c++17 -fobjc-arc tests/typing.mm -framework Cocoa -framework Carbon -framework InputMethodKit -o build/typing
  build/typing
  cat tests/passage.expected tests/links.txt | cmp - build/typed.txt
fi
