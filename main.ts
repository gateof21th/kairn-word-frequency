import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = readdirSync(inDir)[0];
const text = readFileSync(inDir + '/' + name, 'latin1');
// Words up to 10 letters pack exactly into a base-32 number (digits 1-26, so
// length is implicit in the magnitude and the value stays below 2^53); no
// string is allocated or hashed for them. Short words (<=4) index a flat
// count array directly; 5-10 letters go to a Map sharded by first letter;
// longer words are counted as strings in a Map (full comparison, so words
// sharing a long prefix or a 32-bit hash are never merged).
const shortCounts = new Int32Array(1 << 20);
const shortSeen = [];
const packed = Array.from({ length: 26 }, () => new Map());
const longCounts = new Map();
let start = -1, code = 0, first = 0;
const len = text.length;
for (let i = 0; i < len; i++) {
  const c = text.charCodeAt(i);
  if (c > 96 && c < 123) {
    if (start < 0) { start = i; code = c - 96; first = c - 97; }
    else if (i - start < 10) code = code * 32 + (c - 96);
  } else if (start >= 0) {
    const wlen = i - start;
    if (wlen <= 4) {
      if (shortCounts[code] === 0) shortSeen.push(code);
      shortCounts[code]++;
    } else if (wlen <= 10) {
      const m = packed[first];
      const v = m.get(code);
      m.set(code, v === undefined ? 1 : v + 1);
    } else {
      const w = text.substring(start, i);
      const v = longCounts.get(w);
      longCounts.set(w, v === undefined ? 1 : v + 1);
    }
    start = -1;
  }
}
// A text may end with a word and no whitespace after it.
if (start >= 0) {
  const wlen = len - start;
  if (wlen <= 4) {
    if (shortCounts[code] === 0) shortSeen.push(code);
    shortCounts[code]++;
  } else if (wlen <= 10) {
    const m = packed[first];
    const v = m.get(code);
    m.set(code, v === undefined ? 1 : v + 1);
  } else {
    const w = text.substring(start, len);
    const v = longCounts.get(w);
    longCounts.set(w, v === undefined ? 1 : v + 1);
  }
}
const top = [];
function consider(w, n) {
  if (top.length === 10) {
    const last = top[9];
    if (n < last[1] || (n === last[1] && w > last[0])) return;
    top.pop();
  }
  let i = top.length;
  while (i > 0 && (top[i - 1][1] < n || (top[i - 1][1] === n && top[i - 1][0] > w))) i--;
  top.splice(i, 0, [w, n]);
}
function decode(c) {
  let s = '';
  while (c > 0) { s = String.fromCharCode(96 + (c % 32)) + s; c = Math.floor(c / 32); }
  return s;
}
for (const c of shortSeen) {
  const n = shortCounts[c];
  if (top.length === 10 && n < top[9][1]) continue;
  consider(decode(c), n);
}
for (const m of packed)
  for (const [c, n] of m) {
    if (top.length === 10 && n < top[9][1]) continue;
    consider(decode(c), n);
  }
for (const [w, n] of longCounts) {
  if (top.length === 10 && n < top[9][1]) continue;
  consider(w, n);
}
writeFileSync(outDir + '/' + name.replace(/\.in$/, '.out'),
  top.map(([w, n]) => w + ' ' + n).join('\n') + (top.length ? '\n' : ''));
