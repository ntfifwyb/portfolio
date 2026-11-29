// LZ77, the compression the home page shows itself in. A run of text becomes literal
// letters plus copies: { back, len } means "go back `back` letters and copy `len`".
// The page is a list of runs (a name, a line, a repo); a copy may reach back into any
// earlier run but never spans two, so each run can be laid out on its own.
// Pure and tested under `node --test`. Indexes are UTF-16 units: fine for the site's
// texts, which have no characters outside the Basic Multilingual Plane.

const SEP = '\u0000'; // between runs in the shared history; never part of a copy

// Each run as a list of tokens: a string (literal letters) or { back, len, text }.
// Greedy: at each position, the longest earlier match of at least `min` letters, the
// nearest of equal length.
export function pack(runs, { min = 4, max = 255 } = {}) {
  const S = runs.join(SEP);
  const out = [];
  let at = 0;
  for (const run of runs) {
    const end = at + run.length;
    const tokens = [];
    for (let i = at; i < end;) {
      let len = 0;
      let back = 0;
      for (let j = 0; j < i; j++) {
        if (S[j] !== S[i]) continue;
        let l = 1;
        while (l < max && i + l < end && S[j + l] === S[i + l]) l++;
        if (l >= len) { len = l; back = i - j; }
      }
      if (len >= min) {
        tokens.push({ back, len, text: S.slice(i, i + len) });
        i += len;
      } else {
        if (typeof tokens.at(-1) === 'string') tokens[tokens.length - 1] += S[i];
        else tokens.push(S[i]);
        i++;
      }
    }
    out.push(tokens);
    at = end + 1;
  }
  return out;
}

// The runs back from their tokens, copying letter by letter from the history (a copy
// may overlap the letters it is writing, as in any LZ77).
export function unpack(packed) {
  let S = '';
  return packed.map((tokens, r) => {
    if (r) S += SEP;
    const start = S.length;
    for (const tk of tokens) {
      if (typeof tk === 'string') S += tk;
      else for (let k = 0; k < tk.len; k++) S += S[S.length - tk.back];
    }
    return S.slice(start);
  });
}
