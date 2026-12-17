// Typeset only the display roles covered by the CFW publication check.
// Keep the released atlas, article links, recorded rulings and code intact.
(function (root) {
  'use strict';

  // Earlier survey prose used both single and double delimiters for primary
  // quotations. Treat an apostrophe within a word as part of that word.
  function prose(value) {
    return value.split(/(\x60[^\x60]+\x60)/g).map((run, i) => i % 2 ? run : words(run)).join('');
  }
  function words(value) {
    return value.split(/["“]([^"“”]+)["”]/g).map((part, i) => {
      const nested = i % 2;
      const phrase = part.replace(/(^|[\s(])'(?!tis\b|twas\b|\d)(.+?)'(?=$|[\s),.;:!?])/gi,
        nested ? '$1‘$2’' : '$1“$2”').replaceAll("'", '’');
      return nested ? '“' + phrase + '”' : phrase;
    }).join('');
  }

  // Only the citation framing and editorial notes take house punctuation.
  // Match unwrapped source fragments, bylines and URLs first. Keep quoted
  // interiors (including OCR errors) exact. Some titles already end at an
  // ellipsis in mid-quotation. Never supply the missing text or closer.
  const literal = /“[^”]*”|‘[^’]*’|O'Regan|O'Connor|Sharp's Jung Lexicon|Luck's Mischief|Hitchhiker's Guide|l'ambiguïté|'Orch OR'|\('Ben'\)|Philosophers' Annual|https?:\/\/\S+|\x60[^\x60]+\x60/;
  const wrapper = /(?<![^\s(;/§])(["'])(.*?)(?:\1(?![\p{L}\p{N}])|…(?=$| · LICENCE))/u;
  const citationToken = new RegExp(literal.source + '|' + wrapper.source + "|'", 'gu');
  function citation(value) {
    return value.replace(citationToken, (token, mark, title) => {
      if (!mark) return token === "'" ? '’' : token;
      return '“' + title + (token.endsWith(mark) ? '”' : '…');
    });
  }

  const sources = ['label', 'author', 'edition', 'source_type', 'licence', 'locator', 'evidence_class', 'fidelity'];
  const primary = ['label', 'section', 'status', 'authority_note', 'question_note', 'non_identity_boundary'];
  function record(original) {
    const copy = { ...original }, source = original.class === 'CFW-S';
    for (const key of source ? sources : primary) {
      const value = original[key];
      if (typeof value === 'string') copy[key] = source ? citation(value) : prose(value);
    }
    return copy;
  }

  // Fold only for lookup. Index the released label too, since a title
  // originally in single quotes can be displayed in double quotes.
  function searchKey(value) {
    return value.replace(/[“”]/g, '"').replace(/[‘’]/g, "'").toLowerCase();
  }

  root.CFWType = { prose, record, searchKey, citation };
})(window);
