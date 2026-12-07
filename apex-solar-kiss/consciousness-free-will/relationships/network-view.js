/* Diagram // interactive network. Host records, filters, URL grammar and detail remain opaque. */
(function () {
  'use strict';

  // Group by the unordered pair. Preserve each original row object and its own direction.
  function buildGraph(rows) {
    const pairs = [], indices = new Map(), neighbors = new Map();
    for (const row of rows) {
      const {from, to} = row;
      const [a, b] = from <= to ? [from, to] : [to, from];
      if (!indices.has(a)) indices.set(a, new Map());
      const byTarget = indices.get(a);
      if (!byTarget.has(b)) {
        const pair = {a, b, rows:[]};
        byTarget.set(b, pair);
        pairs.push(pair);
      }
      byTarget.get(b).rows.push(row);
      for (const [id, other] of [[a, b], [b, a]]) {
        if (!neighbors.has(id)) neighbors.set(id, new Set());
        neighbors.get(id).add(other);
      }
    }
    return {pairs, neighbors, rows};
  }

  function visibleIds({view, anchor}, points, graph, presets = {}) {
    const placed = points instanceof Map ? points : new Map(Object.entries(points));
    if (view === 'overview') return [...placed.keys()];
    const ids = Object.hasOwn(presets, view) ? presets[view] :
      [anchor, ...[...(graph.neighbors.get(anchor) || [])].sort()];
    return [...new Set(ids)].filter(id => placed.has(id));
  }

  function pairsFor(ids, graph) {
    const visible = new Set(ids);
    return graph.pairs.filter(({a, b}) => visible.has(a) && visible.has(b));
  }

  function createReading({readAddress, address, historyKey, onChange, onBackFocus}) {
    let state = readAddress();
    let index = history.state?.[historyKey] ?? 0;
    let pendingLocation = null, focusAfterBack = false;
    const listeners = new AbortController();

    function write(method) {
      history[method]({...history.state, [historyKey]:index}, '', address(state));
    }

    function move(patch, {refit = true, locate = false} = {}) {
      const next = {...state, ...patch};
      if (next.basis !== state.basis || next.id !== state.id || next.view !== state.view) pendingLocation = null;
      if (locate && next.view === 'overview') pendingLocation = {id:next.id, basis:next.basis};
      if (address(next) !== address(state)) {
        state = next;
        index++;
        write('pushState');
      }
      onChange(state, {refit});
    }

    function explore(id) {
      move({id, anchor:id, view:'neighbors'});
    }

    function restore() {
      const next = readAddress();
      if (history.state?.[historyKey] === index && address(next) === address(state)) return;
      state = next;
      pendingLocation = null;
      index = history.state?.[historyKey] ?? index + 1;
      write('replaceState');
      onChange(state, {refit:true});
      if (focusAfterBack) onBackFocus?.();
      focusAfterBack = false;
    }

    write('replaceState');
    window.addEventListener('popstate', restore, {signal:listeners.signal});
    window.addEventListener('hashchange', restore, {signal:listeners.signal});
    return {
      get state() { return state; },
      get canBack() { return index > 0; },
      move,
      select(id) { move({id, anchor:state.view === 'overview' ? id : state.anchor}, {refit:false}); },
      follow(id) {
        if (state.view === 'overview') move({id, anchor:id}, {refit:false, locate:true});
        else explore(id);
      },
      explore,
      back(keyboard = false) {
        if (index > 0) {
          focusAfterBack = keyboard;
          history.back();
        }
      },
      reset(defaults) { pendingLocation = null; move({...defaults}); },
      takeLocation() {
        const locate = pendingLocation?.basis === state.basis && pendingLocation.id === state.id;
        pendingLocation = null;
        return locate;
      },
      destroy() { listeners.abort(); }
    };
  }

  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function button(label, activate, className = 'surface-action') {
    const node = element('button', label, className);
    node.type = 'button';
    node.addEventListener('click', activate);
    return node;
  }

  function createField({list, svg, drawing, inspector, dialog, compactButton, heading, notice, arrivalAction, state, renderRow}) {
    let listKey, lastEndpoint;

    function focusRecord() {
      (arrivalAction?.() || heading())?.focus();
    }

    function returnToField() {
      const inList = state().panel === 'list';
      const field = inList ? list : svg;
      if (field.closest('[hidden]')) {
        const panel = notice?.();
        if (!panel) return focusRecord();
        const target = panel.querySelector('button') || panel;
        if (target === panel) target.tabIndex = -1;
        target.focus({preventScroll:true});
        panel.scrollIntoView({block:'start'});
        return;
      }
      const current = inList ? (lastEndpoint?.isConnected ? lastEndpoint : field.querySelector('button')) :
        field.querySelector('[data-shape][data-id="' + CSS.escape(state().id) + '"]');
      if (!field.hasAttribute('tabindex')) field.tabIndex = -1;
      const target = current || field;
      // A placed mark can be visible without currently having a displayed label.
      if (!target.hasAttribute('tabindex') && target.hasAttribute('data-shape')) target.setAttribute('tabindex', '-1');
      target.focus({preventScroll:true});
      (inList ? target : drawing).scrollIntoView({block:inList ? 'nearest' : 'start'});
    }

    function action(label, navigate, className, {reveal = false} = {}) {
      return button(label, event => {
        const origin = event.currentTarget;
        const fromList = list.contains(origin);
        const fromDetails = inspector.contains(origin) || dialog?.contains(origin);
        if (fromList) lastEndpoint = origin;
        navigate();
        if (event.detail === 0) focusRecord();
        else if (compactButton?.getClientRects().length) {
          if (reveal && state().panel === 'map') returnToField();
          else if (fromDetails || fromList) focusRecord();
        }
      }, className);
    }

    function inspect({id, label, kind, eyebrow = 'RECORD INSPECTOR', headingId = 'record-heading'}) {
      const title = element('h3', label, 'surface-panel-title');
      title.id = headingId;
      title.tabIndex = -1;
      title.setAttribute('aria-label', id + ' · ' + label);
      inspector.replaceChildren(element('p', eyebrow, 'eyebrow'), element('span', id, 'code'));
      if (kind) inspector.append(element('span', kind, 'meta'));
      inspector.append(title);
      return inspector;
    }

    function row(record, {fromLabel, toLabel, fromTitle, toTitle, kicker, relation, directed = true, details, extras}, follow) {
      const article = element('article', null, 'textrow');
      const from = action(fromLabel, () => follow(record.from), 'surface-text-link');
      const to = action(toLabel, () => follow(record.to), 'surface-text-link');
      if (fromTitle) from.title = fromTitle;
      if (toTitle) to.title = toTitle;
      if (kicker) article.append(element('small', kicker), element('br'));
      const separator = directed ? ' → ' : ' — ';
      article.append(from, document.createTextNode(separator + relation + separator), to);
      for (const content of [details?.(), extras?.()]) if (content) article.append(content);
      return article;
    }

    function rowsPage(parent, rows, pageSize = 35) {
      const box = element('div');
      let count = 0;
      const more = button('Show more rows', appendPage);
      function appendPage(event) {
        const start = count;
        const page = rows.slice(start, start + pageSize).map(renderRow);
        box.append(...page);
        count += page.length;
        more.hidden = count >= rows.length;
        if (event?.detail === 0 && page.length) {
          const target = page[0].querySelector('button, a[href], summary') || page[0];
          if (target === page[0]) target.tabIndex = -1;
          target.focus();
        }
      }
      parent.append(box, more);
      appendPage();
    }

    function showList(key, pairs, summaryText) {
      if (key === listKey) return;
      listKey = key;
      lastEndpoint = null;
      const rows = pairs.flatMap(pair => pair.rows);
      list.replaceChildren(element('p', summaryText, 'scope'));
      rowsPage(list, rows);
      list.scrollTop = 0;
    }

    return {focusRecord, returnToField, action, inspect, row, rowsPage, showList};
  }

  function createSearch({dialog, query, title, count, results, more, close, records, matches, button:recordButton, onSelect, titleFor}) {
    let mode = 'all', limit = 30;
    const listeners = new AbortController(), options = {signal:listeners.signal};

    function render(focusIndex) {
      const term = query.value.toLowerCase().trim();
      const found = records.filter(record => matches(record, mode, term));
      count.textContent = found.length + ' matches · showing ' + Math.min(found.length, limit);
      const page = found.slice(0, limit).map(record => recordButton(record, () => {
        dialog.close();
        onSelect(record.id);
      }));
      results.replaceChildren(...page);
      more.hidden = found.length <= limit;
      if (focusIndex !== undefined) page[focusIndex]?.focus();
    }

    function open(nextMode = 'all') {
      mode = nextMode;
      limit = 30;
      title.textContent = titleFor(mode);
      query.value = '';
      render();
      dialog.showModal();
      query.focus();
    }

    more.addEventListener('click', event => {
      const previousLimit = limit;
      limit += 100;
      render(event.detail === 0 ? previousLimit : undefined);
    }, options);
    query.addEventListener('input', () => { limit = 30; render(); }, options);
    close.addEventListener('click', () => dialog.close(), options);
    document.addEventListener('keydown', event => {
      if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented) return;
      if (document.querySelector('dialog[open]') || event.target.closest('input,textarea,select,[contenteditable]')) return;
      event.preventDefault();
      open();
    }, options);
    return {open, destroy() { listeners.abort(); }};
  }

  window.ASKNetwork = Object.assign(window.ASKNetwork || {}, {buildGraph, visibleIds, pairsFor, createReading, createField, createSearch});
})();
