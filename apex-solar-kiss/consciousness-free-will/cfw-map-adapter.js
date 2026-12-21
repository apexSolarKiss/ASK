/* cfw-map-adapter.js — the consciousness + free will map's adapter for the design-system-ASK
   interactive radial pattern (diagram-interactive-radial), which draws the map.

   CONSUMER CODE, NOT OWNER MACHINERY. The pattern's files beside this one are vendored
   byte-identical from design-system-ASK and never edited here (NOTICE). This file is the map's
   own side: it reads the published payload (atlas-data.public.js, beside it, unchanged) and
   declares, in the pattern's contract terms, everything the CFW map is: how its objects group
   into regions and branches, how a status reads as a recorded classification and which of those
   assert a governed state, which relations sit on which plane, and every word, field and facet
   the reader sees. The owner modules know none of it.

   It began as the pattern's own CFW reference adapter. This site adapts its wording,
   inspector presentation and page identity: the plate carries the release stamp,
   the fonts come from the site's own /fonts, and nothing here names a captured copy.
   It typesets authored text with CFWType. The payload and the source inspector’s exact work
   remain unchanged. Apart from typography, every identifier, label,
   relation and field reaches the reader as published, with four stated exceptions. A reference row
   shows the first 120 (an object's linked source records) or 90 (a source record's linked map
   objects) characters of a label; the full label is the referenced object's view. Each of those two
   lists names an entry once and says how many recorded references join the pair, where the payload
   holds more than one. And an explicit NONE in a source record's "bears on" or "relation IDs" field
   reads as words. The payload keeps every row and every value.

   For F-001 and F-002 the list keeps each limb, event and grade together at both ends
   of the reference. A source’s own fidelity stays in the source record.

   Fourth, a scoped reference (on N-121, N-099, T-006 or N-459)
   names its read event and grades in its note, and its proposition's numeral where its edge line
   numbers its propositions. For each, the table ADOPTED below states in
   public words what it grounds, how much of the source its read covered, its quotation restriction
   and what it does not establish, keyed by that note. Where every reference of a pair is one of
   these, the object's list shows the read event in place of the source's own fidelity and the
   source record's list adds it, and a section after either list gives one block per reference.

   CLASSIFICATION IS NOT CONDITION. The CFW map's ordered status reading sorts every object into
   one recorded classification, and the adapter keeps it whole: the Recorded classification facet
   filters by it, and the inspector shows the status, recorded state and disposition it was read from. Five
   classifications assert a governed state, and color shows it. Two assert none, and their marks
   keep the neutral wash: an unclassified object (admitted, untyped) and a recorded one. Before
   Spectral State v2.0 retired the external state, unclassified objects were painted in it; an
   unclassified object is not owned elsewhere, so it takes no provenance, and the classifier's
   order still reads UNCLASSIFIED before CONTESTED. */
(function (root) {
  'use strict';

  var A = root.CFW_ATLAS, typography = root.CFWType;
  if (!A || !Array.isArray(A.objects)) throw new Error('cfw-map: the published payload (atlas-data.public.js) is not loaded');

  /* the exported plate carries the map toolbar’s release and generation */
  var STAMP = 'RELEASE 1.24 STRUCTURED SURVEY // FAMILY GENERATION V68';

  /* ------------------------------------------------------------ the tables -- */
  var REGION_LABEL = {
    'consciousness_master-context-note.md': 'Consciousness',
    'free-will-agency_master-context-note.md': 'Free will + agency',
    'machine-personhood-recourse_master-context-note.md': 'Machine personhood + recourse',
    'consciousness-free-will_master-context-note.md': 'The hub // shared frame',
    'consciousness-free-will_relation-map.md': 'Relation map',
    'consciousness-free-will_source-ledger.md': 'Evidence ledger'
  };
  var REGION_ORDER = [
    'consciousness_master-context-note.md', 'free-will-agency_master-context-note.md',
    'machine-personhood-recourse_master-context-note.md', 'consciousness-free-will_master-context-note.md',
    'consciousness-free-will_relation-map.md'
  ].map(function (f) { return REGION_LABEL[f] || f; });
  /* the recorded classifications, in the order the facet lists them, each with the condition its
     mark paints: neutral for the two that assert no governed state */
  var CLASSIFICATIONS = [
    { id: 'ask-ruled', label: 'ASK-ruled', state: 'earned' },
    { id: 're-held', label: 're-held', state: 'held' },
    { id: 'partially-tested', label: 'partially tested', state: 'partial' },
    { id: 'contested', label: 'contested', state: 'deflated' },
    { id: 'unclassified', label: 'unclassified', state: 'neutral' },
    { id: 'ask-typed', label: 'ASK-typed', state: 'structural' },
    { id: 'recorded', label: 'recorded', state: 'neutral' }
  ];
  /* the condition legend: one entry per painted state, and one for no asserted state */
  var STATES = [
    { role: 'earned', label: 'ASK-ruled', meaning: 'adjudicated by a ruling' },
    { role: 'held', label: 're-held', meaning: 're-held in sharper form' },
    { role: 'partial', label: 'partially tested', meaning: 'an open obligation' },
    { role: 'deflated', label: 'contested', meaning: 'recorded and contested' },
    { role: 'structural', label: 'ASK-typed', meaning: 'an ASK mapping row' },
    { role: 'neutral', label: 'no asserted state', meaning: 'no governed state: recorded, or admitted untyped' }
  ];
  var CLASS_SHAPE = {
    'CFW-N': 'circle', 'CFW-C': 'square', 'CFW-B': 'square', 'CFW-M': 'square', 'CFW-F': 'square',
    'CFW-A': 'diamond', 'CFW-Q': 'hex', 'CFW-X': 'tri', 'CFW-T': 'ring', 'CFW-S': 'circle'
  };
  var CLASS_NAME = {
    'CFW-N': 'node \u2014 a survey position, argument, tradition or distinction',
    'CFW-C': 'consciousness claim', 'CFW-B': 'bridge claim', 'CFW-M': 'machine + personhood claim',
    'CFW-F': 'free-will claim', 'CFW-A': 'ASK mapping row', 'CFW-Q': 'held question',
    'CFW-X': 'architecture-pressure item \u2014 a premise or test obligation', 'CFW-T': 'theory card', 'CFW-S': 'source record (inspector plane)'
  };
  var ROOT = { id: 'ROOT', label: 'Consciousness + free will' };
  var RECORD_CLASS = 'CFW-S';                 /* evidence owners: undrawn records, resolvable by identifier */

  /* --------------------------------------------------------- the projection -- */
  function regionKeyOf(o) { return o.region || REGION_LABEL[o.owner] || o.owner; }
  /* the CFW map's ordered status reading, kept as a local classification: the first match wins */
  function classificationOf(o) {
    var s = [o.status, o.state, o.disposition].filter(Boolean).join(' - ');
    if (!s) return (o['class'] === 'CFW-M' || o['class'] === 'CFW-A') ? 'ask-typed' : 'recorded';
    var u = s.toUpperCase();
    if (u.indexOf('UNCLASSIFIED') >= 0) return 'unclassified';
    if (u.indexOf('RE-HELD') >= 0) return 're-held';
    if (u.indexOf('ASK-RULED') >= 0 || u.indexOf('RULED CONDITIONALLY') >= 0) return 'ask-ruled';
    if (u.indexOf('PARTIALLY TESTED') >= 0) return 'partially-tested';
    if (u.indexOf('CONTESTED') >= 0) return 'contested';
    return 'recorded';
  }
  function classification(id) { for (var i = 0; i < CLASSIFICATIONS.length; i++) if (CLASSIFICATIONS[i].id === id) return CLASSIFICATIONS[i]; return null; }
  function governedState(o) { return classification(classificationOf(o)).state; }
  function humanizeBranch(key, composed) {
    if (!key) return 'unsectioned';
    var s = String(key).replace(/^[\u00A7\s]+/, '').trim();
    if (!composed) s = s.replace(/^([IVXLC]+(?:\.\d+)*[a-z]?)\s*[\u2014\u2013-]?\s*/, '$1 / ');
    s = s.replace(/\s*\/\s*/g, ' / ').replace(/(\s\/\s)+/g, ' / ').replace(/\s*\/\s*$/, '').trim();
    return s.length > 62 ? s.slice(0, 60).replace(/[\s/,-]+$/, '') + '\u2026' : s;
  }
  function sectionPrefix(s) {
    var m = String(s || '').match(/^\s*(?:\u00A7\s*)?([IVXLC]+(?:\.\d+)*|\d+(?:\.\d+)+)(?![\w])/);
    return m ? m[1] : null;
  }
  function sectionHead(s) {
    var p = sectionPrefix(s); if (!p) return null;
    var rest = String(s).replace(/^\s*(?:\u00A7\s*)?/, '').slice(p.length);
    rest = rest.replace(/^[\s/\u2014\u2013-]+/, '').split(/[\u2014\u2013,;:]|\s\/\s/)[0].trim();
    return rest ? rest.replace(/\s+/g, ' ') : null;
  }

  var byId = new Map();
  A.objects.forEach(function (o) { byId.set(o.id, o); });
  var primary = A.objects.filter(function (o) { return o['class'] !== RECORD_CLASS; });
  var evidence = A.objects.filter(function (o) { return o['class'] === RECORD_CLASS; });

  var secCount = {}, preCount = {}, preHeads = {};
  primary.forEach(function (o) {
    var s = (o.section || '').trim();
    if (!s || /^legacy register ID/i.test(s)) return;
    var rk = regionKeyOf(o);
    secCount[rk + ' ' + s] = (secCount[rk + ' ' + s] || 0) + 1;
    var p = sectionPrefix(s);
    if (p) {
      var pk = rk + ' ' + p;
      preCount[pk] = (preCount[pk] || 0) + 1;
      var h = sectionHead(s);
      if (h) { preHeads[pk] = preHeads[pk] || {}; preHeads[pk][h] = (preHeads[pk][h] || 0) + 1; }
    }
  });
  function prefixLabel(pk, p) {
    var hs = preHeads[pk] ? Object.keys(preHeads[pk]).sort(function (a, b) { return preHeads[pk][b] - preHeads[pk][a]; }) : [];
    if (!hs.length) return p;
    return p + ' / ' + hs.slice(0, 2).map(function (h) {
      h = h.replace(/^[\u00A7\s]+/, '');
      return h.length > 30 ? h.slice(0, 29).replace(/[\s/,-]+$/, '') + '\u2026' : h;
    }).join(' + ');
  }
  /* the branch ladder: field domain, then a numbered section spine shared by two or more, then a
     full section shared by two or more, then the node type, else unsectioned */
  function branchKey(o) {
    if (o.field_domain && String(o.field_domain).trim())
      return { k: 'fd:' + o.field_domain, src: 'field_domain', raw: o.field_domain, pre: false };
    var s = (o.section || '').trim();
    if (s && !/^legacy register ID/i.test(s)) {
      var p = sectionPrefix(s), pk = regionKeyOf(o) + ' ' + p;
      if (p && preCount[pk] >= 2) return { k: 'pre:' + p, src: 'section-spine', raw: prefixLabel(pk, p), pre: true };
      if (secCount[regionKeyOf(o) + ' ' + s] >= 2) return { k: 'sec:' + s, src: 'section', raw: s, pre: false };
    }
    if (o.node_type && String(o.node_type).trim()) return { k: 'nt:' + o.node_type, src: 'node_type', raw: o.node_type, pre: false };
    return { k: 'un:', src: 'unsectioned', raw: 'unsectioned', pre: false };
  }

  /* regions in their declared order; an unknown region opens a new one rather than dropping */
  var regions = [], regionIdx = {};
  REGION_ORDER.forEach(function (key) {
    var r = { id: 'REGION::' + key, key: key, label: REGION_LABEL[key] || key, branches: [], count: 0 };
    regionIdx[key] = r; regions.push(r);
  });
  primary.forEach(function (o) {
    var rk = regionKeyOf(o), r = regionIdx[rk];
    if (!r) { r = { id: 'REGION::' + rk, key: rk, label: REGION_LABEL[rk] || rk, branches: [], count: 0 }; regionIdx[rk] = r; regions.push(r); }
    var bk = branchKey(o), bid = r.id + '|' + bk.k, b = null;
    for (var j = 0; j < r.branches.length; j++) if (r.branches[j].id === bid) { b = r.branches[j]; break; }
    if (!b) { b = { id: bid, label: humanizeBranch(typography.prose(bk.raw), bk.pre), rawLabel: String(bk.raw), src: bk.src, region: r, leaves: [] }; r.branches.push(b); }
    b.leaves.push(o); r.count++;
  });
  regions = regions.filter(function (r) { return r.count > 0; });
  regions.forEach(function (r) {
    r.branches.sort(function (a, b) { return b.leaves.length - a.leaves.length; });
    r.branches.forEach(function (b) { b.leaves.sort(function (x, y) { return String(x.id).localeCompare(String(y.id)); }); });
  });

  /* the grouping each container records: what the inspector reports as "grouped by" */
  var groups = new Map();
  var nodes = [];
  regions.forEach(function (r) {
    groups.set(r.id, { kind: 'region', src: null, region: null });
    nodes.push({ id: r.id, label: r.label, container: true });
    r.branches.forEach(function (b) {
      groups.set(b.id, { kind: 'branch', src: b.src, rawLabel: b.rawLabel, region: r });
      nodes.push({ id: b.id, label: b.label, parent: r.id, container: true });
      b.leaves.forEach(function (original) {
        var o = typography.record(original);
        nodes.push({ id: o.id, label: String(o.label || o.id), parent: b.id, kind: o['class'], state: governedState(o), data: o });
      });
    });
  });
  var records = evidence.map(function (original) {
    var o = typography.record(original);
    return { id: o.id, label: String(o.label || o.id), kind: o['class'], data: o };
  });

  /* relations by plane. Registered: canonical, directed. Recorded: a carrier field; an edge to an
     evidence owner becomes a record link, never drawn as a line (a source record opened on its own
     frames the map objects it links to: inspector.linkPlanes below). Unedged: a declared
     non-linkage. Withdrawn labels belong to the history in Recorded relationships. */
  var edges = [];
  (A.registered || []).forEach(function (e) {
    if (byId.has(e.from) && byId.has(e.to))
      edges.push({ id: e.id, from: e.from, to: e.to, plane: 'registered', type: e.type, note: e.prose_home_register || e.prose_home || '' });
  });
  (A.recorded || []).forEach(function (e) {
    if (byId.has(e.from) && byId.has(e.to)) edges.push({ from: e.from, to: e.to, plane: 'recorded', type: e.kind, note: e.source_field || '' });
  });
  (A.unedged || []).forEach(function (e) {
    if (byId.has(e.from) && byId.has(e.to)) edges.push({ from: e.from, to: e.to, plane: 'unedged', type: 'declared non-linkage', note: e.reason || '' });
  });

  /* Keep repeated uses of one event distinct. Each limb carries its own reference. */
  var extractedNotes = new Map(), extractedReadings = new Set();
  var methodNote = 'F-001 and F-002 used extracted text. The grades describe those readings. ' +
                   'Check coverage of the passage before relying on it. Verify wording and permission separately before quoting.';
  /* the order a source record lists its linked map objects in: each primary object by its first
     recorded reference to any source */
  var firstEvidence = new Map();
  (A.recorded || []).forEach(function (e, i) {
    var a = byId.get(e.from), b = byId.get(e.to);
    if (!a || !b) return;
    if (e.kind === 'claim-evidence' && (e.from === 'CFW-F-001' || e.from === 'CFW-F-002')) {
      var key = e.from + '|' + e.to;
      if (!extractedNotes.has(key)) extractedNotes.set(key, []);
      extractedNotes.get(key).push(e.note);
      extractedReadings.add(e.from);
      extractedReadings.add(e.to);
    }
    var p = b['class'] === RECORD_CLASS ? a : a['class'] === RECORD_CLASS ? b : null;
    if (p && p['class'] !== RECORD_CLASS && !firstEvidence.has(p.id)) firstEvidence.set(p.id, i);
  });

  /* THE ADOPTED REFERENCES. A recorded reference adopted after extraction names its read event and
     grades in its note, and its proposition's numeral where its edge line numbers them. This table, keyed by object, source and note, states in public
     words what each grounds, how much of the source its read covered, its quotation restriction and
     what it does not establish. The words paraphrase the family's record, which is itself paraphrase
     not verified against the sources' wording, and the quotation line says so. The public derivation
     pins the record each entry renders, so a changed record stops the build until its entry is
     re-read. A reference with no entry shows its read event and says its wording is missing, and the
     console reports it. */
  var ADOPTED_FIELDS = new Set([
    'node.EXACT SOURCE LINKAGE (adopted at admission, v68)',
    'node.EXACT SOURCE LINKAGE (adopted after extraction, v29)',
    'node.EXACT SOURCE LINKAGE (adopted after extraction, v44)',
    'card.EXACT SOURCE LINKAGE (adopted after extraction, v44)'
  ]);
  var ADOPTED_QUOTATION = 'paraphrase, not verified against the source’s wording // no quotation permission';
  var ADOPTED_ELSEWHERE = 'Nothing else CFW-N-121 states is grounded by this link, and nothing on Orch-OR’s own ' +
                          'theory card, CFW-T-020.';
  var ADOPTED = {
    'CFW-N-459|CFW-S-514|proposition (i) · event 1 · CONTENT-VERIFIED · RE-VERIFY-BEFORE-QUOTE': {
      grounds: 'Bennett proposes that early mammals could evaluate possible routes before moving and learn from a simulated route.',
      read_limit: 'The proposed mechanism in Bennett’s 2021 paper, pp. 6–8, especially Figure 5.',
      quotation: 'Verify the source wording before quoting.',
      does_not_establish: 'That the proposed sequence occurred, or when experience began.'
    },
    'CFW-N-459|CFW-S-514|proposition (ii) · event 1 · CONTENT-VERIFIED · RE-VERIFY-BEFORE-QUOTE': {
      grounds: 'Bennett proposes that early primates could use a model of their own minds to infer what others knew or intended from how they acted.',
      read_limit: 'Bennett’s model on pp. 8–11, especially Figure 6, and the caution about interpreting behavior on p. 16.',
      quotation: 'Verify the source wording before quoting.',
      does_not_establish: 'That social prediction always requires a model of oneself, or that one recognizes an act of thinking as one’s own.'
    },
    'CFW-N-121|CFW-S-052|proposition (i) · event 2 · CONTENT-VERIFIED · RE-VERIFY-BEFORE-QUOTE': {
      grounds: 'Orch-OR’s locus as the originators give it in their abstract: quantum coherence, orchestrated by ' +
               'biology, in the microtubules of neurons; and the theory’s attribution to Penrose and Hameroff.',
      read_limit: 'the abstract only // the body was not read',
      does_not_establish: 'That the mechanism is real or evidenced, or that any quantum process occurs in a brain. ' +
                          'Orch-OR’s place among the quantum approaches is the reference work’s classification, not ' +
                          'this source’s. The abstract’s regulation, termination, space-time, EEG and cosmological ' +
                          'clauses ground nothing here. ' + ADOPTED_ELSEWHERE
    },
    'CFW-N-121|CFW-S-052|proposition (ii) · event 2 · CONTENT-VERIFIED · RE-VERIFY-BEFORE-QUOTE': {
      grounds: 'The originators’ thesis, as they state it in their abstract, that consciousness depends on those ' +
               'processes: they take each orchestrated reduction to yield a conscious moment, of awareness, of choice or of both.',
      read_limit: 'the abstract only // the body was not read',
      does_not_establish: 'That the thesis holds: it carries weight only as what the originators state. It grounds ' +
                          'dependence, not manifestation, the word CFW-N-121 uses for the first family. The abstract’s ' +
                          'other clauses ground nothing here. ' + ADOPTED_ELSEWHERE
    },
    'CFW-N-121|CFW-S-150|event 2 · CONTENT-READ · NOT QUOTABLE': {
      grounds: 'The reference work’s classification of quantum approaches to consciousness into three families. On the ' +
               'first, consciousness is a manifestation of quantum processes at brain level; the second applies quantum ' +
               'concepts to conscious mental life without appeal to the brain; the third treats matter and consciousness ' +
               'as two aspects of a single underlying reality. The first family is divided by neurophysiological level, ' +
               'and the classification endorses no family.',
      read_limit: 'the entry’s unnumbered lead, §1, §2, the lead of §3 and §3.1, in its substantive ' +
                  'revision of 2024-05-13 // nothing else in the entry',
      does_not_establish: 'That any family is correct. Where the classification places named programs among the levels, ' +
                          'though that was read. That the families are incompatible, or routinely merged. The entry’s ' +
                          'caution about narrative uses of quantum theory, CFW-N-121’s own gloss of the second family as ' +
                          'formal analogy, and any decoherence, termination or regulation claim. ' + ADOPTED_ELSEWHERE
    }
  };
  /* Two propositions from one reading, displayed at both of their recorded addresses. */
  var FRISTON_EVENT = 'event 3 · CONTENT-VERIFIED · RE-VERIFY-BEFORE-QUOTE';
  var FRISTON_SCOPE = 'Abstract, introduction, “Thick and deep models” and conclusion of Friston’s 2018 article.';
  var FRISTON_QUOTATION = 'Verify the source wording before quoting.';
  ['CFW-N-099', 'CFW-T-006'].forEach(function (id) {
    var pair = id + '|CFW-S-111|';
    ADOPTED[pair + 'proposition (i) · ' + FRISTON_EVENT] = {
      grounds: 'Friston argues that consciousness requires self-consciousness in the specific sense of inferring the consequences of one’s own possible actions.',
      read_limit: FRISTON_SCOPE,
      quotation: FRISTON_QUOTATION,
      does_not_establish: 'Whether this capacity is necessary in other accounts, or whether a system that plans experiences anything.'
    };
    ADOPTED[pair + 'proposition (ii) · ' + FRISTON_EVENT] = {
      grounds: 'Friston proposes that conscious processing consists in temporally deep inference about the outcomes of one’s own possible actions.',
      read_limit: FRISTON_SCOPE,
      quotation: FRISTON_QUOTATION,
      does_not_establish: 'An independently validated identification of consciousness, a test of feeling, or support for the other claims in this record.'
    };
  });
  /* the adopted references, per object/source pair in payload order, so either list can find them */
  var adopted = new Map();
  (A.recorded || []).forEach(function (e) {
    if (!ADOPTED_FIELDS.has(e.source_field)) return;
    var a = byId.get(e.from), b = byId.get(e.to);
    if (!a || !b || (a['class'] === RECORD_CLASS) === (b['class'] === RECORD_CLASS)) return;
    var k = a['class'] === RECORD_CLASS ? b.id + '|' + a.id : a.id + '|' + b.id;
    if (!adopted.has(k)) adopted.set(k, []);
    adopted.get(k).push(e);
  });
  function adoptedOf(objectId, sourceId) { return adopted.get(objectId + '|' + sourceId) || []; }
  /* the read event a note names, without its proposition numeral */
  function readEventOf(note) { return String(note || '').replace(/^proposition \([ivx]+\) · /, ''); }

  /* held-question bearing: a held question, or a registered or recorded relation to one */
  var bearing = new Set();
  primary.forEach(function (o) { if (o['class'] === 'CFW-Q') bearing.add(o.id); });
  edges.forEach(function (e) {
    if (e.plane === 'unedged' || !byId.has(e.from) || !byId.has(e.to)) return;
    if (byId.get(e.from)['class'] === RECORD_CLASS || byId.get(e.to)['class'] === RECORD_CLASS) return;
    if (/^CFW-Q-/.test(e.to)) bearing.add(e.from);
    if (/^CFW-Q-/.test(e.from)) bearing.add(e.to);
  });

  var data = {
    root: ROOT,
    nodes: nodes,
    records: records,
    planes: [
      { id: 'registered', label: 'registered relation', drawn: 'always', directed: true },
      { id: 'recorded', label: 'recorded reference', drawn: 'selection', directed: false },
      { id: 'unedged', label: 'unedged context', drawn: 'never', directed: false }
    ],
    states: STATES,
    kinds: Object.keys(CLASS_NAME).map(function (c) { return { id: c, label: CLASS_NAME[c], shape: CLASS_SHAPE[c] }; }),
    edges: edges
  };

  /* ------------------------------------------------------------- counts -- */
  var lang = 'en';
  function n(x) { return x.toLocaleString(lang); }
  function cap(s, k) { s = String(s || ''); return s.length > k ? s.slice(0, k) : s; }
  var axes = primary.filter(function (o) { return o.axes_addressed && String(o.axes_addressed).trim(); }).length;
  var fd = {};
  primary.forEach(function (o) { if (o.field_domain) fd[o.field_domain] = (fd[o.field_domain] || 0) + 1; });
  var fdOrder = Object.keys(fd).sort(function (a, b) { return fd[b] - fd[a]; });
  function upper(s) { return String(s || '').toUpperCase(); }
  function stateOf(role) { for (var i = 0; i < STATES.length; i++) if (STATES[i].role === role) return STATES[i]; return null; }

  /* ---------------------------------------------------------- the inspector -- */
  var boundarySearch = {
    'CFW-N-459': 'Max Bennett simulation mentalizing',
    'CFW-N-099': 'Friston Seth self-consciousness possible action',
    'CFW-T-006': 'Friston Deane Solms Markov blanket boundary self-maintenance felt need'
  };
  var inspector = {
    name: 'inspector',
    controls: { collapse: 'collapse the inspector', expand: 'expand the inspector' },
    idle: 'Hover a concept to preview it. Click to lock. Evidence owners, quotation fidelity and authority detail ' +
          'resolve here \u2014 never in hue, and never in position.\n\nUse atlas in the map toolbar to search all ' +
          n(A.objects.length) + ' objects by name or exact identifier, or to bound the map to a section.',
    back: '\u2190 back to {label}',
    backMax: 52,
    /* a source record opened on its own frames each map object it links to on the recorded plane, the
       only plane that joins a source to an object. A frame states a recorded link, not support. */
    linkPlanes: ['recorded'],
    header: function (t) {
      /* a source record says, before anything else, that it is one and that the map does not plot it */
      if (t.type === 'record') return { title: String(t.node.data.work ? typography.citation(t.node.data.work) : t.node.label), kind: 'CFW-S // source record // not plotted on this map' };
      if (t.type === 'item') return { title: t.node.label };
      var g = groups.get(t.id);
      return { title: t.node.label, kind: t.type === 'root' ? 'root' : g.kind };
    },
    sections: function (t, ctx) {
      if (t.type === 'record') return recordSections(t, ctx);
      if (t.type !== 'item') {
        var g = groups.get(t.id) || {};
        return [{ type: 'fields', fields: [
          { label: 'objects under it', value: ctx.filtered() ? t.shown + ' in this section, of ' + t.count : String(t.count) },
          { label: 'grouped by', value: g.src, mono: true },
          { label: 'region', value: g.kind === 'branch' ? g.region.label : null, mono: true }
        ] }];
      }
      var o = t.node.data, sd = stateOf(t.node.state);
      var ev = sourcesOf(t.id, ctx);
      var out = [{ type: 'state' }];
      if (extractedReadings.has(t.id)) out.push({ type: 'note', text: methodNote });
      if (o.ask_ruled || o.not_ask_ruled || o.authority_note) out.push({ type: 'fields', title: 'authority', fields: [
        { label: 'ASK ruled', value: o.ask_ruled, format: 'structured', tone: 'earned' },
        { label: 'NOT ASK ruled', value: o.not_ask_ruled, format: 'structured', tone: 'muted' },
        { label: 'authority note', value: o.authority_note }
      ] });
      out.push({ type: 'fields', fields: [
        { label: 'identifier', value: o.id, mono: true },
        { label: 'region', value: String(o.region || o.owner || '') + (o.section ? '  ' + o.section : ''), mono: true },
        { label: 'node type', value: o.node_type },
        { label: 'field domain', value: o.field_domain },
        { label: 'status', value: o.status },
        { label: 'recorded state', value: o.state },
        { label: 'disposition', value: o.disposition && upper(o.disposition) !== upper(sd ? sd.meaning : '') ? o.disposition : null },
        { label: 'question', value: o.question && o.question !== o.label ? o.question : null },
        { label: 'claim', value: o.claim_text && o.claim_text !== o.label ? o.claim_text : null },
        { label: 'logical form', value: o.logical_form },
        { label: 'schema depth', value: o.schema, mono: true },
        { label: 'source basis', value: o.source_basis }
      ] });
      out.push({ type: 'relations', title: 'typed relations \u2014 {count}', show: 'id',
                 tags: { registered: 'registered', recorded: 'recorded', unedged: 'unedged' },
                 never: 'declared non-linkage \u2014 deliberately not drawn',
                 outside: 'outside this section \u2014 the relation is unchanged' });
      /* "linked", as on the source's side: a recorded reference may be this object's evidence, or only
         a source that bears on a held question, and under a ruling the heading must not call it support */
      out.push({ type: 'references', title: 'linked source records // {count}', head: 8, more: 'show all {count} linked source records',
                 items: ev.map(function (e) {
                   return reference(e, t.id, e.other.id, 120);
                 }) });
      var qf = qualificationFields(ev, function (e) { return adoptedOf(t.id, e.other.id); });
      if (qf.length) out.push({ type: 'fields', title: QUALIFIED_TITLE, fields: qf });
      return out;
    },
    announce: function (t, ctx) {
      if (t.type === 'record') {
        /* the title comes last, so a title cut at 80 characters ends the announcement */
        var linked = linkedObjects(t.id, ctx).length;
        return 'Source record ' + t.id + ', not plotted on this map, ' +
               (linked ? linked + ' linked map object' + (linked === 1 ? '' : 's') : 'no recorded links to map objects') +
               ', ' + cap(t.node.data.work ? typography.citation(t.node.data.work) : t.node.label, 80);
      }
      if (t.type !== 'item') return (t.type === 'root' ? 'root' : groups.get(t.id).kind) + ' ' + t.node.label + ', ' + t.count + ' objects';
      var ev = sourcesOf(t.id, ctx).length;
      return t.node.data['class'] + ' ' + t.id + ', ' + cap(t.node.label, 90) + (ev ? ', ' + ev + ' linked source record' + (ev === 1 ? '' : 's') : '');
    }
  };
  /* EACH PAIR ONCE. The payload may hold more than one recorded reference between one object and one
     source, each a row of its own there. A list names the other end once, in the order of its first
     reference, and carries the number of references so none is hidden; the count the reader sees and
     the count the reader hears are both the number of distinct entries. Only the recorded plane is
     read: a registered relation or a declared non-linkage is never listed as a recorded link. */
  function paired(id, ctx, record) {
    var seen = new Map(), out = [];
    ctx.links(id).forEach(function (l) {
      if (!l.other || !l.edge || l.edge.plane !== 'recorded' || (l.other.kind === RECORD_CLASS) !== record) return;
      var e = seen.get(l.other.id);
      if (e) { e.rows++; return; }
      e = { other: l.other, rows: 1 };
      seen.set(l.other.id, e); out.push(e);
    });
    return out;
  }
  function several(rows) { return rows > 1 ? rows + ' recorded references' : null; }
  function reference(e, objectId, sourceId, limit) {
    var text = cap(e.other.label, limit);
    var notes = extractedNotes.get(objectId + '|' + sourceId);
    var detail;
    if (notes) {
      // Reference text preserves limb case. The small detail label displays in capitals.
      text += ' // ' + notes.join(' // ');
    } else {
      detail = readEvents(adoptedOf(objectId, sourceId), e.rows);
      var source = e.other.data || {};
      if (!detail && e.other.id === sourceId && source.fidelity) detail = 'fidelity ' + source.fidelity;
    }
    return { id: e.other.id, text: text, detail: [detail, several(e.rows)].filter(Boolean).join('; ') || undefined };
  }
  /* the read events of a pair's references, once each, where every reference of the pair is adopted;
     otherwise null, and the entry keeps what it showed before */
  function readEvents(qs, rows) {
    if (!qs.length || qs.length !== rows) return null;
    var seen = [];
    qs.forEach(function (r) { var ev = readEventOf(r.note); if (seen.indexOf(ev) < 0) seen.push(ev); });
    return 'read ' + seen.join(' // ');
  }
  /* one block per adopted reference, in the list's order, labeled with the entry it qualifies */
  var QUALIFIED_TITLE = 'what each qualified link grounds';
  function qualificationFields(entries, rowsOf) {
    var out = [];
    entries.forEach(function (e) {
      var qs = rowsOf(e);
      qs.forEach(function (r, k) {
        var w = ADOPTED[r.from + '|' + r.to + '|' + r.note];
        if (!w && root.console) root.console.error('cfw-map: no published wording for the adopted reference ' +
                                                   r.from + ' > ' + r.to + ' (' + r.note + ')');
        out.push({ label: e.other.id + (qs.length > 1 ? ' // reference ' + (k + 1) + ' of ' + qs.length : ''),
                   format: 'structured',
                   value: w ? { grounds: w.grounds, read_event: readEventOf(r.note), read_limit: w.read_limit,
                                quotation: w.quotation || ADOPTED_QUOTATION, does_not_establish: w.does_not_establish }
                            : { read_event: readEventOf(r.note),
                                wording: 'missing from this page: this link is shown without what it grounds' } });
      });
    });
    return out;
  }
  /* the source records linked to a map object */
  function sourcesOf(id, ctx) { return paired(id, ctx, true); }
  /* the map objects linked to a source record, in the order the map has always listed them */
  function linkedObjects(id, ctx) {
    return paired(id, ctx, false).sort(function (a, b) { return firstEvidence.get(a.other.id) - firstEvidence.get(b.other.id); });
  }
  /* AN EXPLICIT NONE. Where a source record's field holds exactly NONE, the record states that it
     lists nothing there. It reads as words and keeps that meaning. A field the record does not carry
     is a different fact and stays different: it has no value, so its row is not shown. */
  function stated(v) { return typeof v === 'string' && v.trim() === 'NONE' ? 'none listed (stated in the record)' : v; }

  function recordSections(t, ctx) {
    var o = t.node.data;
    var back = linkedObjects(t.id, ctx);
    var out = [];
    if (extractedReadings.has(t.id)) out.push({ type: 'note', text: methodNote });
    /* WHAT THE PUBLISHED ATLAS LINKS THIS SOURCE TO. A source is not plotted, so its record
       opens with no selection of its own; the panel says at once which map objects are joined to it
       by a recorded reference, or that the atlas records none. "Linked" is deliberately neutral. A
       recorded reference may be a node's or a claim's evidence, or only a held question the source
       bears on, and this list promotes none of them into support for a ruling or a conclusion. A
       source with no recorded link is not thereby shown to bear on nothing: the sentence states
       what the published atlas records, and no more. */
    if (back.length) {
      out.push({ type: 'references', title: 'linked map objects // {count}', head: 8, more: 'show all {count} linked map objects',
                 items: back.map(function (e) {
                   return reference(e, e.other.id, t.id, 90);
                 }) });
      out.push({ type: 'note', text: 'Recorded links in the published atlas. Choosing a link selects that object on the map.' });
      /* under a filter, how many of those objects the map shows, so a link not shown does not read as
         a link not recorded */
      if (ctx.filtered()) {
        var shown = back.filter(function (e) { return ctx.visible(e.other.id); }).length;
        if (shown < back.length) out.push({ type: 'note', text: back.length === 1
          ? 'The one linked map object is not shown under the current filter.'
          : shown ? shown + ' of the ' + back.length + ' linked map objects ' + (shown === 1 ? 'is' : 'are') + ' shown under the current filter.'
          : 'None of the ' + back.length + ' linked map objects is shown under the current filter.' });
      }
      var qf = qualificationFields(back, function (e) { return adoptedOf(e.other.id, t.id); });
      if (qf.length) out.push({ type: 'fields', title: QUALIFIED_TITLE, fields: qf });
    } else {
      out.push({ type: 'fields', title: 'linked map objects // 0', fields: [
        { label: 'recorded links', value: 'The published atlas records no map-object links for this source.' }
      ] });
    }
    out.push(
      /* titled, so the record's own fields do not read as part of the links above them */
      { type: 'fields', title: 'source', fields: [
        { label: 'identifier', value: o.id, mono: true },
        { label: 'source type', value: o.source_type },
        { label: 'author', value: o.author },
        { label: 'exact work', value: o.work },
        { label: 'edition / version', value: o.edition },
        { label: 'access', value: o.access },
        { label: 'license', value: o.licence },
        { label: 'axes addressed', value: o.axes_addressed }
      ] },
      { type: 'fields', title: 'verification', fields: [
        { label: 'verification depth', value: o.verification_depth },
        { label: 'quotation fidelity', value: o.fidelity },
        { label: 'evidence class', value: o.evidence_class },
        { label: 'last verified', value: o.last_verified },
        { label: 'read scope', value: o.read_scope },
        { label: 'strongest', value: o.strongest }
      ] }
    );
    if (o.canonical_destination || o.bears_on || o.relation_ids) out.push({ type: 'fields', title: 'governed placement', fields: [
      { label: 'canonical destination', value: o.canonical_destination },
      { label: 'bears on', value: stated(o.bears_on), mono: true },
      { label: 'relation IDs', value: stated(o.relation_ids), mono: true },
      { label: 'canonical row', value: o.canonical_row_id, mono: true }
    ] });
    out.push({ type: 'fields', title: 'carrier', fields: [
      { label: 'region', value: String(o.region || o.owner || '') + (o.section ? '  ' + o.section : ''), mono: true },
      { label: 'generation', value: o.generation, mono: true },
      { label: 'citation', labelLinked: 'source link', value: o.locator, format: 'locator' },
      { label: 'fields present', value: o.fields_present, format: 'list' }
    ] });
    out.push({ type: 'note', text: 'This source record sits in the inspector plane by the atlas\u2019s declared plane assignment: ' +
                                   'it is searchable and resolvable by exact identifier, and it is never promoted into the graph.' });
    return out;
  }

  /* ------------------------------------------------------------ the facets -- */
  var facets = {
    name: 'atlas',
    title: 'atlas',
    close: 'close atlas controls',
    note: 'A search result tagged object is selected and shown on the map. A result tagged source is a source record: it is not plotted, ' +
          'and it opens its details in the inspector. A filter bounds the map to a section and always reports its census. ' +
          'It is not level of detail, and it never changes a governed relation.',
    reset: 'reset to complete map',
    families: { items: 'projection', relations: 'relation view' },
    declared: [
      { id: 'region', title: 'conceptual region', family: 'items', note: 'the conceptual region the object is recorded in',
        value: function (x) { return x.data.region || x.data.owner; },
        label: function (v) { return REGION_LABEL[v] || v; },
        order: regions.map(function (r) { return r.key; }) },
      { id: 'cls', title: 'object class', family: 'items', note: 'the CFW class the payload assigns',
        value: function (x) { return x.data['class']; },
        label: function (c) { return c + ' \u2014 ' + String(CLASS_NAME[c] || '').split(' \u2014 ')[0]; },
        order: 'value' },
      { id: 'state', title: 'recorded classification', family: 'items',
        note: 'read off status / state / disposition, in the CFW map\u2019s order \u2014 not what color encodes: an unclassified or a recorded object asserts no governed state',
        value: function (x) { return classificationOf(x.data); },
        label: function (c) { return classification(c).label; },
        order: CLASSIFICATIONS.map(function (c) { return c.id; }), swatch: false },
      { id: 'qbear', title: 'held-question bearing', family: 'items',
        note: 'IS a held question, or carries a governed relation to one \u2014 declared non-linkages excluded',
        value: function (x) { return bearing.has(x.id) ? 'yes' : 'no'; },
        label: function (v) { return v === 'yes' ? 'bears on a held question' : 'no question relation'; },
        order: ['yes', 'no'] },
      { id: 'fdom', title: 'field domain', family: 'items',
        note: 'SPARSE \u2014 only {present} of {total} primary objects carry this field. Filtering on it bounds the section to those that do; it does not mean the rest are unclassified.',
        value: function (x) { return x.data.field_domain; },
        order: fdOrder },
      { id: 'plane', title: 'relationship plane', family: 'relations',
        note: 'which existing edges are DRAWN. Unedged context is never drawn at any setting \u2014 a line would assert the linkage the record denies.',
        value: function (e) { return e.plane; },
        label: function (p) {
          return { registered: 'registered relation \u2014 CFW-R, canonical, directed', recorded: 'recorded reference \u2014 a carrier field',
                   unedged: 'unedged context \u2014 never drawn, inspector only' }[p] || p;
        },
        order: ['registered', 'recorded', 'unedged'], locked: ['unedged'] },
      { id: 'rtype', title: 'registered relation type', family: 'relations', note: 'Three claims bear on held questions. These links show relevance only.',
        value: function (e) { return e.plane === 'registered' ? e.type : undefined; },
        order: 'value' }
    ],
    notOffered: [{ title: 'axes addressed', tag: 'NOT STRUCTURED / NOT OFFERED',
                   reason: 'NOT STRUCTURED on primary objects \u2014 ' + axes + ' of ' + primary.length + ' carry it. ' +
                           'It is a CFW-S ledger field; it is shown in the evidence-owner inspector instead.' }],
    search: {
      /* the visible label is also the result list's accessible name, so it is one plain sentence */
      label: 'search the map and its source records by name or identifier',
      placeholder: 'e.g. Dworkin, CFW-S-479',
      prefix: /^cfw-/i,
      foldQuotes: true,
      text: function (e) {
        if (e.type === 'container') {
          var g = groups.get(e.key);
          return [e.label, g.rawLabel, g.kind === 'region' ? g.region : g.region.label].filter(Boolean).join(' ');
        }
        var o = e.node.data;
        /* Keep the released labels and sections searchable too. Some used single marks for primary quotations. */
        return [o.id, o.label, o.section, o.node_type, o.field_domain, o.author, o.work, o.question, o.region, o.evidence_class,
                boundarySearch[o.id], byId.get(o.id).label, byId.get(o.id).section]
          .filter(Boolean).join(' ');
      },
      /* the tag says what a result is: an object the map draws, a source record it does not, or a section by its kind */
      tag: function (e) { return e.type === 'record' ? 'source' : e.type === 'container' ? groups.get(e.key).kind : 'object'; },
      sub: function (e) { return e.type === 'container' ? e.count + ' objects' : e.key; },
      limit: 40,
      labelMax: 88
    },
    announce: {
      results: '{count} result{s}',
      group: 'focused {label}, {count} objects',
      outside: '{id} is outside the current section \u2014 resetting to the complete map',
      reset: 'reset to the complete map, {total} objects',
      cleared: 'search cleared'
    }
  };
  /* a region's search text names its region key too, as the CFW index does */
  regions.forEach(function (r) { groups.get(r.id).region = r.key; });

  var adapter = {
    layout: { allocation: 'equal', itemMax: 74 },
    labels: {
      tiers: [
        { k: 0, name: 'regions', containers: 2, leaves: false, ids: false, minLeaves: { 2: 16 } },
        { k: 0.58, name: 'branches', containers: 'all', leaves: false, ids: false, defer: false },
        { k: 1.05, name: 'concepts', containers: 'all', leaves: true, ids: false, defer: false },
        { k: 2.30, name: 'records', containers: 'all', leaves: true, ids: true, defer: false }
      ],
      count: { 1: '{count} objects', '*': '{count}' },
      countFiltered: { 1: '{count} / {total} objects', '*': '{count} / {total}' },
      crowding: 'keep'
    },
    text: {
      census: { complete: '{visible} / {total} objects \u2014 complete map, no filter',
                filtered: '{visible} / {total} objects \u00B7 {relations} edges drawn \u00B7 {active} filter{s} active' },
      filtered: { on: 'filtered {visible}/{total}', off: 'no filter' },
      noMatch: 'no match in {objects} objects, {depth1} regions or {depth2} branches'
    },
    inspector: inspector,
    facets: facets,
    legend: {
      headings: { state: 'color = governed state', line: 'line = relationship plane', shape: 'shape = object class' },
      notes: { planes: { registered: 'CFW-R, canonical, directed', recorded: 'a carrier field \u2014 resolves on selection',
                         unedged: 'a declared NON-linkage \u2014 never drawn; in the inspector' } },
      shapes: 'circle node \u00B7 square claim and frame families \u00B7 diamond ASK articulation \u00B7 hexagon question \u00B7 triangle cross-cutting \u00B7 ring topology',
      bound: 'Edges are the only relation lines; while a source record is open on its own, a frame around an object marks a recorded link. Distance, width, position and adjacency claim nothing // see the caption.'
    },
    chrome: { panels: [{ slot: 'caption', trigger: 'About' }, { slot: 'legend', trigger: 'Legend' }] },
    export: {
      filenameBase: 'cfw-mind-map',
      profiles: { page: { size: [3840, 2880], scale: 2, detail: 1 }, diagram: { longEdge: 3840, scale: 2, detail: 1 } },
      mark: 'required',
      /* the site's own font files, the same bytes the page renders with */
      fonts: { sans: '/fonts/InterVariable.woff2', mono: '/fonts/JetBrainsMono.woff2' },
      header: { title: 'consciousness + free will', subtitle: 'mind map // typed relation atlas',
                stamp: STAMP, canonical: 'a-s-k.studio/apex-solar-kiss/consciousness-free-will/map' },
      /* the plate's shape key draws the marks with short names, so a reader can decode the plate */
      shapeKey: [['circle', 'node'], ['square', 'claim + frame'], ['diamond', 'ASK articulation'],
                 ['hex', 'held question'], ['tri', 'cross-cutting'], ['ring', 'topology']],
      /* the census, as the CFW plate states it */
      plateLines: function (c) {
        return [
          c.items + ' primary objects // ' + c.records + ' evidence owners',
          (c.containers[1] || 0) + ' regions // ' + (c.containers[2] || 0) + ' branches',
          (c.relations.registered || 0) + ' registered drawn // ' + (c.relations.recorded || 0) + ' recorded retained, hidden at rest // ' +
            (c.relations.unedged || 0) + ' unedged, never drawn',
          'level of detail: ' + c.tier + ' // full atlas, unfiltered, neutral state'
        ];
      }
    },
    theme: 'own',
    arrival: { hash: true }
  };

  root.CFW_RADIAL = { data: data, adapter: adapter,
                     modules: ['inspector', 'facets', 'legend', 'chrome', 'export', 'theme'] };
})(typeof window !== 'undefined' ? window : globalThis);
