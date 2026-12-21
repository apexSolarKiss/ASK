// CFW supplies the admitted rows, saved coordinate sets and their published meanings.
(async function () {
  'use strict';
  const assets = '/apex-solar-kiss/consciousness-free-will/relationships/';
  async function readJSON(file) {
    const response = await fetch(assets + file);
    if (!response.ok) throw new Error('Unable to load ' + file + ' (' + response.status + ')');
    return response.json();
  }
  const [points, audit, limits] = await Promise.all(
    ['coordinates.json', 'census.json', 'qualifications.json'].map(readJSON),
  );
  const atlas = window.CFW_ATLAS;
  const net = window.ASKNetwork;
  const typography = window.CFWType;
  const released = new Map(atlas.objects.map((o) => [o.id, o]));
  const records = new Map(atlas.objects.map((o) => [o.id, typography.record(o)]));
  const population = audit.population;
  const sources = atlas.objects.filter((record) => record.class === 'CFW-S').length;
  if (
    atlas.meta.family_generation !== audit.familyGeneration ||
    atlas.registered.length !== audit.planes.registered ||
    !Array.isArray(atlas.withdrawn) || atlas.withdrawn.length !== audit.withdrawn ||
    records.size !== atlas.objects.length || records.size !== population.total ||
    sources !== population.sources || records.size - sources !== population.primary
  ) {
    throw new Error('The atlas generation or record population differs from the saved layout census.');
  }
  for (const basis of ['primary', 'expanded']) {
    const saved = audit.bases[basis].all;
    const ids = Object.keys(points[basis]);
    if (ids.length !== saved.linkedPrimary + saved.linkedSources || ids.some((id) => !records.has(id))) {
      throw new Error('The saved ' + basis + ' positions differ from the atlas or its census.');
    }
  }
  const rows = [
    ...atlas.registered.map((r, i) => ({ ...r, plane: 'registered', index: i })),
    ...atlas.recorded.map((r, i) => ({ ...r, plane: 'recorded', index: i })),
  ];
  const extractedRows = rows.filter(r =>
    r.kind === 'claim-evidence' && (r.from === 'CFW-F-001' || r.from === 'CFW-F-002'));
  const extractedReadings = new Set(extractedRows.flatMap(r => [r.from, r.to]));
  const methodNote = 'F-001 and F-002 used extracted text. The grades describe those readings. ' +
    'Check coverage of the passage before relying on it. Verify wording and permission separately before quoting.';
  const opening = 'Q-001 N-413 N-414 B-002 B-003 C-001 C-004 C-007'.split(' ').map((x) => 'CFW-' + x);
  const qt = (id) => records.get(id).class === 'CFW-Q', src = (id) => records.get(id).class === 'CFW-S';
  const short = (id) => id.replace(/^CFW-/, ''), $ = (id) => document.getElementById(id);
  const basisNames = { primary: 'Primary-object links', expanded: 'Primary + source links' };
  const classNames = {
    'CFW-A': 'ASK mapping',
    'CFW-B': 'bridge claim',
    'CFW-C': 'consciousness claim',
    'CFW-F': 'free-will claim',
    'CFW-M': 'machine + personhood claim',
    'CFW-N': 'survey position',
    'CFW-Q': 'held question',
    'CFW-S': 'source',
    'CFW-T': 'theory card',
    'CFW-X': 'architecture-pressure item',
  };
  const fieldNames = {
    opening: 'Shared question',
    overview: 'Whole map',
    neighbors: 'Selected neighborhood',
  };

  const INK = 'var(--map-ink, currentColor)';
  const PAPER = 'var(--map-paper, var(--bg-to))';
  const shapes = {
    'CFW-N': 'circle',
    'CFW-C': 'square',
    'CFW-B': 'square',
    'CFW-M': 'square',
    'CFW-F': 'square',
    'CFW-A': 'diamond',
    'CFW-Q': 'hex',
    'CFW-X': 'triangle',
    'CFW-T': 'ring',
    'CFW-S': 'circle',
  };
  const hues = {
    earned: 'var(--state-earned)',
    held: 'var(--state-held)',
    partial: 'var(--state-partial)',
    deflated: 'var(--state-deflated)',
    structural: 'var(--state-structural)',
    neutral: INK,
  };
  function markFor(o) {
    const kind = o.class, source = kind === 'CFW-S';
    const status = [o.status, o.state, o.disposition].filter(Boolean).join(' - ').toUpperCase();
    let state = 'neutral';
    if (!source && !status.includes('UNCLASSIFIED')) {
      if (!status && (kind === 'CFW-A' || kind === 'CFW-M')) state = 'structural';
      else if (status.includes('RE-HELD')) state = 'held';
      else if (status.includes('ASK-RULED') || status.includes('RULED CONDITIONALLY')) state = 'earned';
      else if (status.includes('PARTIALLY TESTED')) state = 'partial';
      else if (status.includes('CONTESTED')) state = 'deflated';
    }
    const shape = shapes[kind] || 'circle';
    return {
      shape,
      state,
      fill: source ? PAPER : hues[state],
      stroke: source || state === 'neutral' ? INK : hues[state],
      strokeWidth: source || shape === 'ring' ? 1.7 : 1.15,
    };
  }
  // These orientation labels identify survey positions through their associated published claims.
  const witness = {
    'N-413': 'Korsgaard position',
    'B-002': 'Self-constitution',
    'N-414': 'Frankfurt position',
    'B-003': 'Critical awareness',
    'Q-001': 'The root-role question',
    'C-001': 'Access consciousness',
    'C-004': 'Which sense?',
    'C-007': 'Exclusion argument',
    'C-008': 'Access account',
    'C-009': 'Hard-problem division',
  };
  // Short titles always belong to the indicated released record. The ordering chooses
  // entry points for reading, and has no effect on the layout, marks or graph.
  const landmarks = new Map(
    Object.entries({
      'S-232': 'Compatibilism',
      'S-440': 'EU AI Act',
      'N-268': 'Relational autonomy',
      'S-337': 'Moral Luck',
      'N-180': 'Self-Forming Actions',
      'N-395': 'Cetanā and kamma',
      'N-436': 'Corporate manslaughter',
      'N-082': 'Access consciousness',
      'N-403': 'Unity of knowing and acting',
      'N-051': 'Kim’s exclusion argument',
      'N-394': 'Bergson on free will',
      'N-458': 'A complaint channel',
      'N-399': 'Buddhist hard determinism',
      'N-446': 'Algorithmic decision-making',
      'N-409': 'Yoruba orí and àyànmọ́',
      'N-426': 'Rational nature and dignity',
      'S-263': 'Self, Agency and Mental Causation',
      'N-420': 'Moral consideration',
      'N-182': 'The Luck Principle',
    }).map(([id, name]) => ['CFW-' + id, name]),
  );
  function nameFor(record) {
    return landmarks.get(record.id) || witness[short(record.id)] || record.label || record.work ||
      short(record.id);
  }
  const orientation = (id) => witness[short(id)];
  const presets = { opening };
  const boundaryAccounts = new Set(['CFW-N-099', 'CFW-T-006', 'CFW-S-086', 'CFW-S-111',
                                    'CFW-S-510', 'CFW-S-511', 'CFW-S-512', 'CFW-S-513']);
  const boundarySearch = {
    'CFW-N-459': 'Max Bennett simulation mentalizing',
    'CFW-N-099': 'Friston Seth self-consciousness possible action',
    'CFW-T-006': 'Friston Deane Solms Markov blanket boundary self-maintenance felt need',
  };
  const lookupText = new Map(
    atlas.objects.map(
      (o) => [
        o.id,
        typography.searchKey([o.id, o.label, nameFor(o), orientation(o.id), o.author, o.work, o.section,
          o.region, o.ask_slot, boundarySearch[o.id], records.get(o.id).label, records.get(o.id).section]
          .filter(Boolean).join(' ')),
      ],
    ),
  );
  function elem(tag, txt, cls) {
    const el = document.createElement(tag);
    if (txt != null) el.textContent = txt;
    if (cls) el.className = cls;
    return el;
  }
  function details(title, open = false, disclosure = true) {
    const d = elem('details'), summary = elem('summary');
    d.open = open;
    if (disclosure) {
      d.className = 'surface-disclosure';
      const indicator = elem('span', '▼', 'surface-disclosure-indicator');
      indicator.setAttribute('aria-hidden', 'true');
      summary.append(elem('span', title, 'surface-disclosure-label'), indicator);
    } else summary.textContent = title;
    d.append(summary);
    return d;
  }
  function textFields(obj) {
    const dl = elem('dl');
    for (const [k, v] of Object.entries(obj)) {
      dl.append(
        elem('dt', k.replaceAll('_', ' ')),
        elem('dd', typeof v === 'string' ? v : JSON.stringify(v, null, 2)),
      );
    }
    return dl;
  }
  function pressed(sel, key) {
    document.querySelectorAll(sel).forEach((b) =>
      b.setAttribute('aria-pressed', String(Object.values(b.dataset)[0] === key))
    );
  }
  const defaults = {
    basis: 'expanded',
    view: 'overview',
    id: 'CFW-Q-001',
    anchor: 'CFW-Q-001',
    diagnostic: 'all',
    panel: 'map',
  };
  function historyEntry(row) {
    const entry = elem('p');
    entry.append(
      elem('strong', short(row.id) + ' · withdrawn'),
      ' // ' + short(row.former_from) + ' ' + row.former_relation + ' ' + short(row.former_to) +
        '. ' + typography.prose(row.reason),
    );
    return entry;
  }
  for (const row of atlas.withdrawn) $('withdrawal-history').append(historyEntry(row));

  // Preserve the disclosure on reload and Back. A new map selection gets
  // a new reading object and its own shareable map address.
  const historyLinks = new WeakMap();
  function fromHash() {
    const params = new URLSearchParams(location.hash.slice(1));
    // Old comparison links now open the withdrawal record, outside the graph.
    const oldComparison = params.get('view') === 'conflict';
    const showHistory = location.hash === '#withdrawn' || oldComparison;
    if (showHistory) {
      const history = $('withdrawn');
      history.open = true;
      requestAnimationFrame(() => {
        history.querySelector('summary').focus({ preventScroll: true });
        history.scrollIntoView({ block: 'start' });
      });
    }
    if (location.hash === '#withdrawn') {
      const reading = { ...defaults };
      historyLinks.set(reading, '#withdrawn');
      return reading;
    }
    if (oldComparison) params.set('view', 'overview');
    const requested = params.get('id') || params.get('node');
    if (!requested && !params.has('view') && !params.has('basis')) return { ...defaults };
    const validRecord = records.has(requested), anchor = params.get('anchor');
    const view = Object.hasOwn(fieldNames, params.get('view'))
      ? params.get('view')
      : (validRecord ? 'neighbors' : 'overview');
    const id = validRecord ? requested : (view === 'neighbors' && records.has(anchor) ? anchor : defaults.id);
    // Earlier record-only bookmarks open in primary placement.
    const basis = params.get('basis') || (validRecord ? 'primary' : defaults.basis);
    const reading = {
      basis: basis === 'primary' ? 'primary' : 'expanded',
      view,
      id,
      anchor: records.has(anchor) ? anchor : id,
      diagnostic: ['questionsSuppressed', 'registeredOnly'].includes(params.get('diagnostic'))
        ? params.get('diagnostic')
        : 'all',
      panel: params.get('panel') === 'list' ? 'list' : 'map',
    };
    if (oldComparison) historyLinks.set(reading, location.hash);
    return reading;
  }

  let state;
  const reader = net.createReading({
    readAddress: fromHash,
    address: (reading) => historyLinks.get(reading) || '#' + new URLSearchParams(reading).toString(),
    historyKey: 'cfwEntry',
    onChange(next, { refit }) {
      state = next;
      paint(refit);
    },
    onBackFocus: () => field.focusRecord(),
  });
  state = reader.state;
  function setView(view) {
    const id = presets[view]?.[0] || state.id;
    reader.move({ view, id, anchor: id });
  }
  const selectId = (id) => reader.select(id);
  const follow = (id) => reader.follow(id);
  const explore = (id) => reader.explore(id);
  const graphs = {};
  for (const basis of Object.keys(basisNames)) {
    const eligible = rows.filter((row) => basis === 'expanded' || (!src(row.from) && !src(row.to)));
    graphs[basis] = {
      all: net.buildGraph(eligible),
      registeredOnly: net.buildGraph(eligible.filter((row) => row.plane === 'registered')),
      questionsSuppressed: net.buildGraph(eligible.filter((row) => !qt(row.from) && !qt(row.to))),
    };
  }
  const graph = () => graphs[state.basis][state.diagnostic];
  const graphBase = () => graphs[state.basis].all;
  const around = (g, id) => [...(g.neighbors.get(id) || [])].sort();
  const plot = net.mount($('graph'), {
    onSelect: selectId,
    shortId: short,
    nameFor,
    fullName: (o) => o.label || o.work || o.id,
    markFor,
    orientation,
    landmarks: landmarks.keys(),
    ariaLabel:
      'Recorded relationships. Select a mark or its name to inspect it. With map focus use arrow keys to pan, plus or minus to zoom, and Home to fit.',
    order: (id) => Math.imul(id.charCodeAt(4) * 997 + Number(id.slice(6)), 2654435761) >>> 0,
    edge: (row) => ({
      key: row.plane,
      dashed: row.plane !== 'registered',
      directed: true,
      label: short(row.from) + ' → ' + short(row.to) + ' · ' + row.plane + ' · ' +
        (row.type || row.kind || '') + (row.id ? ' · ' + short(row.id) : ''),
    }),
  });
  const field = net.createField({
    list: $('plain'),
    svg: $('graph'),
    drawing: $('drawing'),
    inspector: $('inspector'),
    dialog: $('catalog'),
    compactButton: $('inspect-selected'),
    heading: () => $('record-heading'),
    notice: () => $('source-arrival'),
    state: () => state,
    arrivalAction: () =>
      $('inspector').querySelector('.source-action') ||
      (state.id === state.anchor && $('source-arrival').querySelector('.source-action')),
    renderRow: rowItem,
  });
  const recordAction = (label, act, cls) =>
    field.action(label, act, cls, { reveal: cls?.includes('source-action') });
  function recordButton(id, navigate = follow) {
    const record = records.get(id);
    const button = recordAction(
      '',
      () => navigate(id),
      'record-button surface-attention-edge surface-attention-edge--borderless',
    );
    button.append(
      elem('span', short(id) + '  /  ' + (classNames[record.class] || record.class), 'row-id'),
      elem('span', record.label, 'label'),
    );
    return button;
  }
  function endpoint(id) {
    const name = orientation(id) || nameFor(records.get(id));
    const label = name.length <= 65 ? name : name.slice(0, 64).replace(/\s+\S*$/, '') + '…';
    return short(id) + ' · ' + label;
  }

  function rowItem(row) {
    const article = field.row(row, {
      fromLabel: endpoint(row.from),
      toLabel: endpoint(row.to),
      fromTitle: records.get(row.from).label,
      toTitle: records.get(row.to).label,
      kicker: row.plane === 'registered'
        ? 'REGISTERED  /  ' + short(row.id)
        : 'FIELD REFERENCE  /  ' + row.source_field,
      relation: row.type || row.kind,
      details() {
        const disclosure = details('Original row', false, false);
        const { plane, index, ...original } = row;
        disclosure.append(textFields(original));
        return disclosure;
      },
      extras() {
        const fragment = document.createDocumentFragment();
        for (const text of [row.note, row.register_relation]) if (text) fragment.append(elem('p', text));
        const key = [row.from, row.to, row.note].join('|');
        if (limits[key]) fragment.append(textFields(limits[key]));
        return fragment;
      },
    }, follow);
    article.dataset.row = row.id || [audit.familyGeneration, row.plane, row.index].join('/');
    return article;
  }
  function showList(pairs) {
    const key = JSON.stringify([
      state.basis,
      state.view,
      state.diagnostic,
      state.view === 'neighbors' ? state.anchor : '',
    ]);
    const count = pairs.reduce((sum, pair) => sum + pair.rows.length, 0);
    const hasExtracted = pairs.some(pair => pair.rows.some(row => extractedRows.includes(row)));
    field.showList(
      key,
      pairs,
      count + ' original rows in this view. Select either endpoint for its full record.' +
        (hasExtracted ? ' ' + methodNote : ''),
    );
  }
  function sourceNotice(id) {
    if (!src(id)) return null;
    const allNeighbors = graphs.expanded.all.neighbors.get(id)?.size || 0;
    const currentNeighbors = graphs.expanded[state.diagnostic].neighbors.get(id)?.size || 0;
    const primary = state.basis === 'primary';
    if (!primary && currentNeighbors) return null;

    const notice = elem('div', null, 'source-notice record-notice');
    const label = short(id);
    if (!allNeighbors) {
      notice.append(
        elem(
          'p',
          'The released atlas records no links for ' + label +
            '. You can read its source entry in the inspector.',
        ),
      );
      return notice;
    }

    const noun = allNeighbors === 1 ? 'record' : 'records';
    const summary = currentNeighbors && currentNeighbors < allNeighbors
      ? 'The current filter shows ' + currentNeighbors + ' of the ' + allNeighbors + ' records linked to ' +
        label + ' in Objects + sources.'
      : label + ' links to ' + allNeighbors + ' ' + noun + ' in Objects + sources.';
    const description = elem('p', summary);
    const diagnostic = currentNeighbors ? state.diagnostic : 'all';
    if (!currentNeighbors) {
      description.textContent +=
        ' This action changes the filter to All admitted links so you can follow them.';
    }
    description.id = 'source-description-' + label;
    const action = recordAction(
      primary ? 'Show ' + label + ' in Objects + sources' : 'Show all links for ' + label,
      () => {
        const view = state.view === 'overview' ? 'overview' : 'neighbors';
        reader.move({ basis: 'expanded', diagnostic, id, anchor: id, view }, { locate: true });
      },
      'source-action surface-action',
    );
    action.setAttribute('aria-describedby', description.id);
    notice.append(description, action);
    return notice;
  }

  function inspector() {
    const id = state.id, o = records.get(id);
    const box = field.inspect({ id, label: o.label, kind: classNames[o.class] || o.class });
    if (src(id) && o.author) box.append(elem('p', o.author, 'smallcopy'));
    if (extractedReadings.has(id)) box.append(elem('p', methodNote, 'smallcopy'));
    if (o.disposition || o.status || o.state) {
      box.append(elem('p', o.disposition || o.status || o.state, 'status'));
    }
    if (o.ask_ruled?.residual) box.append(elem('p', o.ask_ruled.residual, 'smallcopy'));
    const g = graph(),
      linked = around(g, id),
      baseN = around(graphBase(), id),
      listed = Object.hasOwn(points[state.basis], id);
    box.append(
      elem(
        'p',
        [o.region || (src(id) ? 'Source register' : ''), o.section].filter(Boolean).join('  /  '),
        'meta',
      ),
      elem(
        'p',
        listed
          ? linked.length + ' distinct neighbors with active links · ' + baseN.length + ' in this basis'
          : src(id) && state.basis === 'primary'
          ? 'Source available for inspection · outside primary placement'
          : 'Unlinked in this basis · indexed without a map position',
        'scope',
      ),
    );
    const actions = elem('div', null, 'actions');
    const radial = elem('a', 'Open ' + short(id) + ' in radial ↗', 'surface-action');
    radial.href = '/apex-solar-kiss/consciousness-free-will/map#node=' + encodeURIComponent(id);
    radial.target = '_blank';
    radial.rel = 'noopener';
    actions.append(radial);
    if (['CFW-N-459', 'CFW-S-514', 'CFW-S-515', 'CFW-S-516'].includes(id)) {
      const bennett = id === 'CFW-N-459' || id === 'CFW-S-514';
      const reading = elem('a', bennett ? 'Read Bennett on modeling minds' : 'Read Kahneman on judgment', 'surface-action');
      reading.href = '/apex-solar-kiss/consciousness-free-will/#' + (bennett ? 'bennett' : 'kahneman');
      actions.append(reading);
    }
    if (boundaryAccounts.has(id)) {
      const reading = elem('a', 'Read the Friston, Deane and Solms accounts', 'surface-action');
      reading.href = '/apex-solar-kiss/consciousness-free-will/#boundary-self-maintenance-and-felt-need';
      actions.append(reading);
    }
    if (linked.length) actions.append(recordAction('Explore neighbors', () => explore(id)));
    box.append(actions);
    if (state.view === 'opening') {
      box.append(recordAction('Read B-004 // survey comparison', () => selectId('CFW-B-004')));
    }
    if (id === 'CFW-B-004') {
      box.append(
        elem(
          'p',
          'The published comparison names B-002 and B-003. The atlas records a link to Q-001 and two sources. Its comparison text supplies no direct edges to either claim.',
          'smallcopy',
        ),
      );
    }
    const n = details('Neighbors in this reading · ' + linked.length, state.view === 'neighbors');
    for (const neighbor of linked) n.append(recordButton(neighbor));
    if (!linked.length) n.append(elem('p', 'No active neighbors.'));
    box.append(n);
    const incident = g.rows.filter((r) => r.from === id || r.to === id);
    const lines = details('Active relation rows · ' + incident.length);
    field.rowsPage(lines, incident);
    box.append(lines);
    const evidence = rows.filter((r) => (r.from === id || r.to === id) && (src(r.from) || src(r.to)));
    const ed = details('Source references · ' + evidence.length);
    ed.append(elem('p', 'Stored field references retain their direction and reading limits.', 'smallcopy'));
    field.rowsPage(ed, evidence);
    box.append(ed);
    const refused = atlas.unedged.filter((r) => r.from === id || r.to === id);
    if (refused.length) {
      const u = details('Unedged context · ' + refused.length, true);
      for (const r of refused) u.append(elem('p', r.from + ' → ' + r.to + ' // ' + r.reason, 'smallcopy'));
      box.append(u);
    }
    const past = atlas.withdrawn.filter(r => r.former_from === id || r.former_to === id);
    if (past.length) {
      const history = details('Withdrawn relations · ' + past.length, true);
      history.append(...past.map(historyEntry));
      box.append(history);
    }
    const raw = details('Complete released record');
    raw.append(textFields(released.get(id)));
    box.append(raw);
    if (state.view !== 'neighbors' || state.anchor !== id) {
      const notice = sourceNotice(id);
      if (notice) actions.after(notice);
    }
  }
  function readingInstruction(ids, pairs) {
    const { view, panel, anchor, diagnostic } = state;
    if (view === 'neighbors' && src(anchor) && !graph().neighbors.has(anchor)) return '';
    if (!ids.length) return 'Use Find record to open another record.';
    if (view === 'opening' && diagnostic === 'questionsSuppressed') {
      return 'Choose All admitted links under Show to trace the paths into Q-001.';
    }
    if (view === 'neighbors' && !pairs.length) {
      return 'Open Component census to see what this filter includes, or choose All admitted links under Show.';
    }
    if (panel === 'list') {
      return view === 'opening'
        ? 'Find a row ending at Q-001. Select the name at the other end to read that record.'
        : 'Read across a row to see the connection. Select either record to explore it.';
    }
    switch (view) {
      case 'opening':
        return 'Follow a line into Q-001. Select the mark at its other end to read the record.';
      case 'overview':
        return 'Select a name or mark to inspect its links. Zoom in to reveal more names.';
      default:
        return 'Follow a line from ' + short(anchor) + ' and select the mark at the other end.';
    }
  }

  function paint(refit = true) {
    const g = graph();
    const ids = net.visibleIds(state, points[state.basis], g, presets);
    const pairs = net.pairsFor(ids, g);
    pressed('[data-basis]', state.basis);
    pressed('[data-view]', state.view);
    pressed('[data-panel]', state.panel);
    $('diagnostic').value = state.diagnostic;
    const c = audit.bases[state.basis].all, active = audit.bases[state.basis][state.diagnostic];
    $('basiscount').textContent = c.linkedPrimary + ' primary objects' +
      (state.basis === 'expanded' ? ' + ' + c.linkedSources + ' sources' : '') + ' placed';
    $('viewkind').textContent = ids.length + ' placed here';
    const selectedLabel = orientation(state.id) || nameFor(records.get(state.id));
    $('selected-record').textContent = 'Selected ' + short(state.id) + ' · ' + selectedLabel;
    $('selected-record').title = selectedLabel;
    const outside = state.view === 'overview' && !Object.hasOwn(points[state.basis], state.id);
    $('next-step').textContent = outside
      ? short(state.id) + ' has no position in this basis. Its released record is available in the inspector.'
      : readingInstruction(ids, pairs);
    $('reading-context').textContent = state.view === 'opening'
      ? 'Routes into one question'
      : state.view === 'overview'
      ? 'Whole map'
      : short(state.anchor) + ' neighborhood';
    const sourceCoverage = state.basis === 'primary'
      ? 'all ' + c.sourcesOutsidePlacementPopulation + ' sources'
      : c.unlinkedSources + ' sources';
    const coverage = 'Outside this map: ' + c.unlinkedPrimary + ' primary objects and ' + sourceCoverage +
      '. All ' + records.size.toLocaleString('en-US') + ' records are searchable.';
    const openingRows = pairs.reduce((sum, pair) => sum + pair.rows.length, 0);
    $('caption').textContent = state.view === 'opening'
      ? 'Eight records including Q-001. Visible rows · ' + openingRows + ' // pairs · ' + pairs.length +
        ' // other Q-001 neighbors · ' + around(g, opening[0]).filter((id) => !ids.includes(id)).length
      : state.view === 'neighbors'
      ? ids.length + ' placed records in this neighborhood. ' +
        (ids.length
          ? 'Select a neighbor to read its links.'
          : 'Use the index or switch basis to follow this record.')
      : coverage;
    const shownRows = active.rows, largest = active.componentSizes[0] || 0;
    const counted = new Map();
    for (const size of active.componentSizes) counted.set(size, (counted.get(size) || 0) + 1);
    $('groups').textContent = 'Linked groups: ' +
      [...counted].map(([size, n]) => n + ' × ' + size + ' records').join(', ') + '. Linked: ' +
      active.linkedPrimary + ' primary + ' + active.linkedSources +
      ' sources. Unlinked primary: ' + active.unlinkedPrimary + '. ' +
      (state.basis === 'primary'
        ? audit.population.sources + ' sources are available outside placement.'
        : 'Unlinked sources: ' + active.unlinkedSources + '.');
    $('diagnote').textContent =
      (state.diagnostic === 'all'
        ? 'Whole basis'
        : state.diagnostic === 'registeredOnly'
        ? 'Registered links shown'
        : 'Question links suppressed') +
      ' // ' + shownRows.toLocaleString('en-US') + ' rows · ' + active.pairs + ' pairs · largest group ' +
      largest + (state.diagnostic === 'all' ? '' : '. Positions retain ' + basisNames[state.basis] + '.');
    const notice = state.view === 'neighbors' ? sourceNotice(state.anchor) : null;
    const arrival = $('source-arrival');
    arrival.replaceChildren();
    if (notice) arrival.append(notice);
    $('caption').hidden = Boolean(notice);
    $('sourcekey').hidden = state.basis !== 'expanded';
    $('drawing').hidden = state.panel !== 'map';
    $('plain').hidden = state.panel !== 'list';
    if (state.panel === 'map') {
      const locate = reader.takeLocation();
      plot.draw({
        points: points[state.basis],
        objects: records,
        ids,
        pairs,
        selected: state.id,
        scope: state.view,
        basis: state.basis,
        compact: Object.hasOwn(presets, state.view),
        refit,
        locate,
      });

      if (notice && !ids.length) $('drawing').hidden = true;
    } else {
      showList(pairs);
      if (notice && !pairs.length) $('plain').hidden = true;
    }
    inspector();
    $('unlinked').textContent = 'Unlinked primary · ' + c.unlinkedPrimary;
    $('sources').textContent = 'Source index · ' + audit.population.sources;
    $('back').disabled = !reader.canBack;
    $('more').disabled = !g.neighbors.has(state.id);
    $('inspect-selected').textContent = 'Inspect ' + short(state.id);
    $('return-to-map').textContent = state.panel === 'map' ? 'Return to map' : 'Return to list';
    $('jump-to-field').textContent = state.panel === 'map' ? 'Go to map' : 'Go to list';
  }

  for (const button of document.querySelectorAll('[data-view]')) {
    button.onclick = () => setView(button.dataset.view);
  }
  for (const button of document.querySelectorAll('[data-basis]')) {
    button.onclick = () => reader.move({ basis: button.dataset.basis });
  }
  for (const button of document.querySelectorAll('[data-panel]')) {
    button.onclick = () => reader.move({ panel: button.dataset.panel });
  }
  $('diagnostic').onchange = (e) => reader.move({ diagnostic: e.target.value }, { refit: false });
  $('more').onclick = () => explore(state.id);
  $('fit').onclick = () => plot.fit();
  $('bigger').onclick = () => plot.zoom(1.5);
  $('smaller').onclick = () => plot.zoom(1 / 1.5);
  $('inspect-selected').onclick = () => field.focusRecord();
  $('return-to-map').onclick = () => field.returnToField();
  $('jump-to-field').onclick = () => field.returnToField();
  $('reset').onclick = () => {
    plot.resetCameras();
    reader.reset(defaults);
  };
  $('back').onclick = (event) => reader.back(event.detail === 0);

  const search = net.createSearch({
    dialog: $('catalog'),
    query: $('query'),
    title: $('catalogTitle'),
    count: $('resultCount'),
    results: $('results'),
    more: $('nextResults'),
    close: $('close'),
    records: atlas.objects,
    matches(o, mode, term) {
      const inCatalog = mode === 'all' ||
        (mode === 'source' ? src(o.id) : !src(o.id) && !Object.hasOwn(points[state.basis], o.id));
      return inCatalog && lookupText.get(o.id).includes(typography.searchKey(term));
    },
    button: (o, activate) => recordButton(o.id, activate),
    onSelect: follow,
    titleFor: (mode) =>
      mode === 'all' ? 'Find a record' : mode === 'source' ? 'Source index' : 'Unlinked primary objects',
  });
  $('find').onclick = () => search.open('all');
  $('sources').onclick = () => search.open('source');
  $('unlinked').onclick = () => search.open('unlinked');
  paint();
})().catch((error) => {
  document.getElementById('viewkind').textContent =
    'The relationship map could not load. Reload the page to try again.';
  console.error(error);
});
