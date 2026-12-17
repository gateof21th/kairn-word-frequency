# Fastest Top-10 Word Frequency Sprint in Node

[![make.fun · u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![rank](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/gateof21th/kairn-word-frequency/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![reward](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/gateof21th/kairn-word-frequency/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)

Single-pass scan of the latin1 text: a word is a maximal run of `a`-`z` (every other
byte is whitespace here). Words up to 10 letters are packed into an exact base-32
number while scanning, so no string is allocated or hashed for them: words of up to
4 letters index a flat `Int32Array` of counts directly, and 5-10 letter words go to a
`Map` sharded by first letter. Longer words are counted as full strings in a `Map`,
so `constructor`, words sharing a long prefix, and words colliding under a 32-bit
hash are never merged, and counts are plain JS numbers (no 16-bit wrap). The best ten
are then selected from the distinct words only — count descending, word ascending
for ties, including at the 10th place — without sorting the whole vocabulary; packed
words are only decoded back to strings if their count can reach the top ten.
Reads the sole file in `MAKEFUN_INPUT_DIR` (fallback `/input`) and writes the matching
`.out` file in `MAKEFUN_OUTPUT_DIR` (fallback `/output`).

Test results: all 4 kit examples pass byte-for-byte (`ex1-brief`, `ex2-edges`,
`ex3-few`, `p1-practice`). Also checked against a brute-force counter on synthetic
cases: counts past 65,535 with `constructor`, 3,000-letter words sharing a
2,999-letter prefix, mixed tab/CR/LF whitespace with no trailing whitespace, and a
60,000-word random text with word lengths 1-14. In-process on the practice input
the counting/selection work measured about 33 ms at best on this machine (Node
start-up excluded; the machine is shared, so treat it as a rough figure).
