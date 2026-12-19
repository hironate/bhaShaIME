#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
mkdir -p build/mac.noindex/BhashaTest.app/Contents/MacOS
echo '<plist version="1.0"><dict><key>CFBundleIdentifier</key><string>org.bhasha.Test</string><key>CFBundleExecutable</key><string>BhashaTest</string><key>CFBundlePackageType</key><string>APPL</string></dict></plist>' > build/mac.noindex/BhashaTest.app/Contents/Info.plist
clang -fobjc-arc tests/mac.m -framework Cocoa -framework Carbon -o build/mac.noindex/BhashaTest.app/Contents/MacOS/BhashaTest
build/mac.noindex/BhashaTest.app/Contents/MacOS/BhashaTest "$@"
