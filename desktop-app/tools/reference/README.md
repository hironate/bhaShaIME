# Gujarati keyboard comparison

The reference is the user-supplied November 2018 archive, application 3.1.0.0 and keyboard 4.0.2.0. The test checks both SHA-256 digests before using version-specific addresses. All extracted files, decompiler output and generated text stay under the ignored build/ref directory. Keep this directory out of releases. The Bhasha builds have no dependency on these files.

## Results

| Measurement | Result |
|---|---:|
| Distinct input sequences | 13,178 |
| Printable key events sent to the DLL | 63,721 |
| Distinct prefixes compared | 31,813 |
| Prefixes with different text before changes | 2,411 |
| Prefixes with different text after changes | 0 |

The corpus covers all four nonempty Gujarati lines of the supplied author introduction, their intermediate states, all word prefixes, the consonant and vowel matrix, explicit and implicit consonant pairs, punctuation, nasal contexts and a deterministic sample of synthetic syllable strings. Repeated prefixes count once. This is a regression suite used during development, not an independent estimate of accuracy on new writing.

The Mac pad test compares the current line with the DLL result at every printable Gujarati key. It verifies the inserted line breaks and English links against the transcription separately. The Linux bridge also matched the same 31,813 prefixes when compiled on macOS.

## What the binaries do

| Component | Address in this build | Observation |
|---|---|---|
| EXE keyboard callback | 0x00407D70 | Reads keyboard state and translates the key. Calls the keyboard through a function pointer. Applies returned deletions and Unicode insertions. |
| DLL setLanguage | 0x10005890 | Takes a UTF-16 name. The selected record for Gujarati has ID 5. |
| DLL reset | 0x10005870 | Clears pending input. |
| DLL process | 0x100058E0 | Takes a character code, two flags and an output buffer. Both flags are zero in these tests. |
| DLL edit calculation | 0x1000FD00 | Handles printable input, checks flags and has a conditional Backspace path. |
| DLL state transitions | 0x10001670 and 0x10002880 | Update composition and handle the conditional undo path. |

The output begins with three little-endian 16-bit values giving the handled flag, deletion count and insertion length. UTF-16 text starts at byte six. The test applies these edits to a local string and retains the original character when unhandled. The app instead recomputes marked text from Roman input. The comparison checks visible Unicode text, not identical OS events.

For example, entering `ang` yields અ, then અન, then અંગ. On the last key the DLL removes one character and inserts ંગ. Entering `c` produces no visible letter, `ch` produces ચ and `chh` produces છ. The DLL distinguishes `amv` (અંવ) and `amw` (અમ્વ). A standalone `*` stays literal while `k*` produces ક઼. Two dashes are literal outside a joining context.

## Reproduce locally

Run from the project root with Python 3.11, uv and a C++17 compiler. The archive is the only required reference input.

    uv venv --python 3.11 build/ref/env
    uv pip install --python build/ref/env/bin/python -r tools/reference/requirements.txt
    build/ref/env/bin/python tools/reference/verify.py "$REFERENCE_ARCHIVE"
    BHASHA_REFERENCE=1 bash tests/run.sh

The optional command below regenerates the seven pseudocode files using angr. Addresses are the filenames. Decompiled output approximates the original functions and can contain inaccurate local variables and types.

    build/ref/env/bin/python tools/reference/decompile.py

For fast retesting after changing the C++ rules, reuse the generated results.

    c++ -std=c++17 -O2 tools/reference/compare.cpp -o build/ref/compare
    build/ref/compare <build/ref/results.tsv >build/ref/differences.tsv

Results contain the Roman prefix and reference text separated by a tab. Differences add Bhasha text as a third column. An empty differences file and successful exit mean every compared prefix matched.

## Limits

Unicorn runs the DLL's x86 keyboard routines using a private heap, thread data and default locale. File-based preferences are skipped. Unknown OS calls stop the test. No host keyboard hook is installed by the verifier. The original Windows GUI was not run. No custom settings, modifier combinations, native Windows deletion behavior or other languages were verified against the DLL. The separate macOS system-wide input test remains unresolved. The native writing pad uses its own text view.
