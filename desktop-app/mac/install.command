#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
bash mac/build.sh
exec "build/mac.noindex/installer/Install Bhasha.app/Contents/MacOS/Install" --cli
