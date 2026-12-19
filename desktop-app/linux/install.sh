#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
mkdir -p build
c++ -std=c++17 -O2 -shared -fPIC linux/bridge.cpp -o build/libbhasha.so
sudo install -Dm755 build/libbhasha.so /usr/local/lib/bhasha/libbhasha.so
sudo install -Dm755 linux/engine.py /usr/local/lib/bhasha/engine.py
sudo install -Dm644 ../chrome-extension/icons/icon48.png /usr/share/icons/hicolor/48x48/apps/bhasha-ime.png
sudo install -Dm644 linux/bhasha.xml /usr/share/ibus/component/bhasha.xml
echo "Restart IBus and add your preferred Bhasha layout in your input settings."
