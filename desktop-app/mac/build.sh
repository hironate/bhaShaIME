#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
mkdir -p build
bash ../scripts/build-icons.sh
flags=(-arch arm64 -arch x86_64 -mmacosx-version-min=12.0)
clang++ "${flags[@]}" -std=c++17 -fobjc-arc -O2 mac/main.mm -framework Cocoa -framework Carbon -framework InputMethodKit -o build/Bhasha
for lang in Indic Gujarati Hindi; do
  tag=gu
  if [[ "$lang" == Hindi ]]; then tag=hi; fi

  root="build/mac.noindex/Bhasha $lang.app/Contents"
  mkdir -p "$root/MacOS" "$root/Resources"
  cp build/Bhasha "$root/MacOS/Bhasha"
  cp build/icons/Bhasha.icns "$root/Resources/"
  cat > "$root/Info.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleIdentifier</key><string>org.bhasha.inputmethod.$lang</string>
<key>CFBundleExecutable</key><string>Bhasha</string>
<key>CFBundleName</key><string>Bhasha $lang</string>
<key>CFBundleDisplayName</key><string>Bhasha $lang</string>
<key>CFBundleIconFile</key><string>Bhasha.icns</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleVersion</key><string>2</string>
<key>CFBundleShortVersionString</key><string>0.2.0</string>
<key>LSBackgroundOnly</key><true/>
<key>InputMethodConnectionName</key><string>Bhasha${lang}_Connection</string>
<key>InputMethodServerControllerClass</key><string>BhashaController</string>
<key>tsInputMethodCharacterRepertoireKey</key><array><string>$tag</string></array>
<key>TISInputSourceID</key><string>org.bhasha.inputmethod.$lang</string>
<key>TISIntendedLanguage</key><string>$tag</string>
</dict></plist>
PLIST
  plutil -lint "$root/Info.plist"
  codesign --force -s - "${root%/Contents}"
done
root="build/mac.noindex/Bhasha Pad.app/Contents"
mkdir -p "$root/MacOS" "$root/Resources"
cp build/icons/Bhasha.icns build/icons/Status*.png "$root/Resources/"
clang++ "${flags[@]}" -std=c++17 -fobjc-arc -O2 mac/pad.mm -framework Cocoa -framework Carbon -framework InputMethodKit -o "$root/MacOS/Pad"
cat > "$root/Info.plist" <<'PLIST'
<plist version="1.0"><dict>
<key>CFBundleIdentifier</key><string>org.bhasha.Pad</string>
<key>CFBundleShortVersionString</key><string>0.2.0</string>
<key>CFBundleName</key><string>Bhasha Pad</string>
<key>CFBundleExecutable</key><string>Pad</string>
<key>CFBundleIconFile</key><string>Bhasha.icns</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleVersion</key><string>3</string>
</dict></plist>
PLIST
codesign --force -s - "${root%/Contents}"
root="build/mac.noindex/installer/Install Bhasha.app/Contents"
mkdir -p "$root/MacOS" "$root/Resources"
cp build/icons/Bhasha.icns "$root/Resources/"
clang "${flags[@]}" -fobjc-arc mac/register.m -framework Carbon -framework Cocoa -o "$root/MacOS/Install"
for name in "Bhasha Indic.app" "Bhasha Pad.app" "Bhasha Gujarati.app" "Bhasha Hindi.app"; do
    ditto "build/mac.noindex/$name" "$root/Resources/$name"
done
cat > "$root/Info.plist" <<'PLIST'
<plist version="1.0"><dict>
<key>CFBundleIdentifier</key><string>org.bhasha.Installer</string>
<key>CFBundleName</key><string>Install Bhasha</string>
<key>CFBundleExecutable</key><string>Install</string>
<key>CFBundleIconFile</key><string>Bhasha.icns</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleVersion</key><string>2</string>
<key>CFBundleShortVersionString</key><string>0.2.0</string>
<key>LSMinimumSystemVersion</key><string>12.0</string>
</dict></plist>
PLIST
codesign --force -s - "${root%/Contents}"
codesign --verify --deep --strict "${root%/Contents}"
