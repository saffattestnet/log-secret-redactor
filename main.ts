// Fastest Log Secret Redactor: mask API keys, emails and card numbers.
//
// The three patterns are applied to the whole text in the brief's order:
// keys first, then emails on the text with keys already replaced, then
// cards on the text with both replaced. Every other byte is left as it was.
//
// The file is read and written as latin1, so each byte is one character and
// the output bytes are exactly the input bytes outside the replacements.
// That is safe here: every character the patterns name is ASCII, and a
// non-ASCII byte (>= 0x80) is a non-word character for \b just as the
// multi-byte UTF-8 character it belongs to would be, so matches, word
// boundaries and greedy extents are identical to working on decoded UTF-8,
// while skipping the UTF-8 decode/encode of the whole log.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = readdirSync(inDir).find((f) => f.endsWith('.in'));

// The email pass is hand-written, anchored on '@', because the email
// pattern as a regex is by far the slowest of the three on log text: it
// tries a local part at almost every word character. This is an exact
// equivalent of /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g:
// for a given '@', the local part can only be the maximal run of local
// characters ending at it (backtracking it shorter would put a local
// character, never '@', next), bounded below by where the previous match
// ended; the domain is the maximal run of domain characters after it, and
// the regex's greedy backtracking picks the rightmost dot in that run with
// at least one domain character before it and at least two letters after
// it, then takes all of those letters. Matches are taken left to right
// and never overlap, exactly as the global regex takes them.
function isLocal(c) { // A-Za-z0-9 . _ % + -
  return (c >= 48 && c <= 57) || (c >= 65 && c <= 90) || (c >= 97 && c <= 122)
    || c === 46 || c === 95 || c === 37 || c === 43 || c === 45;
}
function isDomain(c) { // A-Za-z0-9 . -
  return (c >= 48 && c <= 57) || (c >= 65 && c <= 90) || (c >= 97 && c <= 122)
    || c === 46 || c === 45;
}
function isLetter(c) { return (c >= 65 && c <= 90) || (c >= 97 && c <= 122); }

function maskEmails(text) {
  let parts = null;
  let last = 0; // start of the not-yet-copied span; also the resume point
  let at = text.indexOf('@');
  while (at !== -1) {
    let s = at;
    while (s > last && isLocal(text.charCodeAt(s - 1))) s--;
    let end = -1;
    if (s < at) {
      let j = at + 1;
      while (j < text.length && isDomain(text.charCodeAt(j))) j++;
      for (let k = j - 1; k >= at + 2; k--) {
        if (text.charCodeAt(k) !== 46) continue; // '.'
        let m = k + 1;
        while (m < j && isLetter(text.charCodeAt(m))) m++;
        if (m - k >= 3) { end = m; break; } // dot plus at least 2 letters
      }
    }
    if (end === -1) {
      at = text.indexOf('@', at + 1);
    } else {
      if (parts === null) parts = [];
      parts.push(text.slice(last, s), '[EMAIL]');
      last = end;
      at = text.indexOf('@', end);
    }
  }
  if (parts === null) return text;
  parts.push(text.slice(last));
  return parts.join('');
}

let text = readFileSync(inDir + '/' + name, 'latin1');
if (text.indexOf('_') !== -1)
  text = text.replace(/(?:sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g, '[KEY]');
if (text.indexOf('@') !== -1)
  text = maskEmails(text);
text = text.replace(/\b\d{4}[- ]?\d{4}[- ]?\d{4}[- ]?\d{4}\b/g, '[CARD]');
writeFileSync(outDir + '/' + name.slice(0, -3) + '.out', text, 'latin1');
