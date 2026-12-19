from pathlib import Path
from itertools import zip_longest
for k,e,t in zip(*(Path(p).read_text().split() for p in ['tests/passage.keys','tests/passage.expected','build/typed.txt'])):
    if e!=t: print(k,e,t)
