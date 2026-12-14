/* cfw-release.js — ASK-local release behavior for the conclusions page.
 *
 * It renders the conclusions FROM THE PUBLISHED PAYLOAD, so the six rulings
 * cannot drift from the data they describe: the rulings, ASK's conclusion,
 * prospective axis, simulation hypotheses and boundary account, the counts, and the search over every object. A search
 * result opens on the map, which is a separate route drawn by the
 * design-system interactive radial pattern (map/, cfw-map.js); this file no
 * longer loads there and reaches nothing in it. A result says which of two
 * things it is: a map object, which the map selects and shows, or a source
 * record, which is not plotted and opens its details in the map's inspector.
 */
(function () {
  "use strict";

  var D = window.CFW_ATLAS;

  /* ---- conclusions: the six rulings, rendered from the payload --------- */
  var ORDER = ["ruled", "retained", "adopted", "re-held", "residual", "NOT"];
  var LABEL = {
    "ruled": "ruled", "retained": "retained", "adopted": "adopted",
    "re-held": "re-held", "residual": "residual", "NOT": "not ruled"
  };

  function text(el, s) { el.textContent = s == null ? "" : String(s); return el; }
  function el(tag, cls) { var n = document.createElement(tag); if (cls) n.className = cls; return n; }

  var questions = D.objects.filter(function (o) { return o.class === "CFW-Q"; })
    .sort(function (a, b) { return a.id < b.id ? -1 : 1; });

  /* PRESENTATION. Each element takes a role from the vendored document register
     (surface-document.css), the vendored panel rule (surface-panel.css) or the
     vendored surface treatments (surface-treatments.css); the local class stays
     beside it as a layout hook for cfw-conclusions.css. A class changes how a string
     looks, never which string is written or in what order.
     A held-question ruling's content is the collection item's anatomy: the
     identifier as metadata, the question as the panel title, the disposition and
     the field names as operative labels. Its surface depends on where it renders. */
  /* Each record renders into its question's slot, [data-ruling="<id>"], beside the
     plain-language account of that question. The page holds each slot in a "the
     ruling as recorded" disclosure, and the disclosure's enclosure is the record's
     one surface: the owner's Disclosure excludes a second surface in the region, so
     a slotted record takes the anatomy and the document group and nothing else.
     A page without slots keeps the single list, ol#rulings, where each record is a
     separate surface set in the reading flow, not a raised panel: one material
     that does not blur, free corners and FLUSH elevation, chosen on the owner's
     three axes. Either way the record's text comes from the payload alone. */
  var list = document.querySelector("ol#rulings");
  questions.forEach(function (q) {
    var slot = document.querySelector('[data-ruling="' + q.id + '"]');
    if (!slot && !list) return;
    var li = slot ? el("div", "doc-group")
      : el("li", "surface-separate surface-material-panel surface-attach-free surface-elevation-flush doc-group");
    li.appendChild(text(el("span", "rq doc-meta"), q.id));
    li.appendChild(text(el("strong", "rtitle surface-panel-title"), q.question || q.label));
    if (q.disposition) li.appendChild(text(el("span", "rdisp doc-label"), q.disposition));
    var ar = q.ask_ruled || {};
    var keys = ORDER.filter(function (k) { return ar[k]; })
      .concat(Object.keys(ar).filter(function (k) { return ORDER.indexOf(k) === -1; }));
    if (keys.length) {
      var dl = el("dl");
      keys.forEach(function (k) {
        dl.appendChild(text(el("dt", "doc-label"), LABEL[k] || k));
        dl.appendChild(text(el("dd", "doc-body"), ar[k]));
      });
      li.appendChild(dl);
    }
    li.appendChild(text(el("p", "ask-note doc-meta"),
      "The fields above record ASK’s rulings of August 23, 2026. Only rationales expressly adopted by ASK are published here."));
    (slot || list).appendChild(li);
  });


  /* PRESENTATION ASSIGNMENTS, keyed to specific payload blocks. They choose a
     treatment and never a string or an order.

     PASSAGE_ROLE. The payload types a block "quote" whenever the source set a
     passage apart, and every such passage keeps a boundary: none falls back
     to plain prose. Its role is WHOSE VOICE the passage is in, an editorial
     assignment recorded here and never inferred from the payload type, the
     element, boldness or a pair of quotation marks. "voice" is represented
     voice — words the prose presents as someone else's — and renders as a
     quotation (.doc-quote, the violet rail). "callout" is the document's own
     thesis, posed question or contrast at one point in a section, in ASK's
     voice, and renders as a paragraph of document body on the magenta
     emphasis rail (.surface-emphasis-rail): it keeps its prose semantics and
     is not a blockquote. (A part's opening statement, which frames the whole
     part, is "framing", below.) "synthesis" is the document's own conclusion
     of the sections before it — the statement section 8, "The conclusion",
     opens with — and renders as the same panel each compression takes
     (below), its chip naming it "conclusion". No other set-apart passage in a
     section plays that role: the compression of one step ("The cleanest
     compression is:"), the conclusion of one analysis (the simulation
     contrast), a posed question (conclusion 9's, and the next axis's closing
     one) and the next axis's proposal each state one part of the argument,
     not what the sections before it come to, and stay callouts. PULL_ROLE
     assigns two opening frames, the conclusion's thesis and the next axis's
     question-space. The two named hypotheses each take a comparison panel.
     Its chip identifies the branch, and its heading names the proposal. A framing opening takes the same panel as a synthesis;
     its chip names its role ("thesis" or "question-space"). The chip and
     the part’s own wording establish the status of that opening. No passage inside a section is framing. "framing" is the
     vendored register's section framing: its catalog (surface-document.css)
     owns the role and its composition — a section synthesis's panel,
     unchanged, whose classes the panel rule and the surface treatments own,
     with the chip naming the framing — and keeps a thesis, question or
     contrast set apart inside the argument an authorial callout. This page
     owns which passages take the role — PULL_ROLE gives it the two part
     openings, each of which frames a whole part, not one point in a section
     — and the chip's word. PASSAGE_POPULATION records how
     many of each role, the framing openings included, and how many attention
     passages, each payload holds.
     ATTENTION. The magenta attention rail is assigned to the asymmetry passage:
     its lead-in and its diagram, as one unit.
     THE CLOSING COMPRESSIONS of the conclusion and the axis each form a
     section synthesis: one flat summary panel — the panel material, free corners, flush elevation, document
     grouping — with a chip whose border alone takes the magenta accent, and the
     compression on document body. The two compressions take the same
     composition; their wording, and so their different status, is the payload's.
     COMPACT. The named diagrams render tight within a group and separated
     between groups. A single blank source line — after a label, before the
     ">>" that closes a statement, between two lines of one group — is not
     rendered: it splits one group into fragments. A run of two or more, the
     space between two groups, marks a boundary: each group is declared as the
     register's peer group (.doc-pre-group), its label and its lines, and the
     register sets one line between successive groups, the shape of the
     diagrams whose source already has it (conclusion 6's substrate
     question, whose groups GROUPED declares the same way). The payload is
     unchanged. The set
     is chosen by STRUCTURAL FAMILY, not by which diagrams a review happened
     to mark: every labeled diagram whose groups are a label, a blank, its
     lines and two blanks before the next label (twelve, in both payloads,
     of two to ten groups), the three sibling simulation diagrams of
     conclusion 6, and every lead-labeled diagram — a label, one blank, then
     only indented lines (FORK, MERGE, SUSPEND + RESTORE and ROLLBACK in the
     next axis), whose one blank reads as a gap after its label rather than
     as structure. The siblings and the lead-labeled diagrams hold no space
     between groups, so they render with no blank line. The rule is the same
     for every diagram, whatever its number of groups.

     PASSAGE_ROLE and ATTENTION are keyed by payload, then section; PULL_ROLE
     and PASSAGE_POPULATION by payload alone. All four FAIL CLOSED, as COMPACT
     does: before anything renders, every section they name must be in the
     payload; every PASSAGE_ROLE entry must name a quote, hypothesis or labeled turn at its index that
     opens with its words, the block before it must open with its lead-in (or,
     where the entry names none, the passage must open its run); every quote
     block the payload holds must be named; the number of each role must be
     PASSAGE_POPULATION's; each opening statement must open with its PULL_ROLE
     words, and names voice, callout or framing — a framing opening with its
     chip — and never a synthesis; the number of framing openings must be
     PASSAGE_POPULATION's; ATTENTION must name PASSAGE_POPULATION's number of
     attention passages; and each one's two blocks must open and close with
     theirs. Any mismatch fails the section with its error line, so a moved,
     demoted, re-anchored or newly set-apart passage can never silently take
     another passage's voice, fall back to plain prose, or lose its rail or
     its panel. The anchors are the opening words: a change later in a
     passage's text keeps its reviewed voice and is not detected here. The
     check proves the table still covers the payload; it does not decide who
     is speaking — that decision is the table's, and it is reviewed with it.
     Each entry is [role, opening words, lead-in words or null]. A fourth
     field names the speaker of a dialogue turn and a fifth preserves its link number. The
     conclusion's distinctions run, which has no section id, is keyed
     "ask_conclusion-distinctions". A PULL_ROLE entry is [role, opening
     words], and a framing opening's adds its chip.
     COMPACT is keyed by payload, then section,
     then block index, to the block's opening words, and it FAILS CLOSED: before
     anything renders, each entry must name a code block at its index that opens
     with its words and holds a blank line. The family is then read from the
     payload itself, independently of the table: a labeled diagram is a code
     block holding a run of two or more blank lines (the space between two
     groups). Every labeled diagram the payload holds must be named, and their
     number must be COMPACT_FAMILY's. The simulation siblings are read from the
     payload the same way: a sibling is a code block that is not a labeled
     diagram, holds a blank line and closes a statement with a line that is
     exactly ">>" — at the left edge, with nothing else on it. That is the shape
     of the three variants in conclusion 6, and of no other block in either
     payload. Every sibling the payload holds must be named, and their number
     must be COMPACT_FAMILY's siblings. A lead-labeled diagram is read the same
     way: a code block that is not a labeled diagram, whose first line is
     unindented, whose second line is blank, and whose every later line is
     indented and not blank. Every one the payload holds must be named, and
     their number must be COMPACT_FAMILY's lead. Every named entry must be a
     labeled diagram, a sibling or a lead-labeled diagram. Every labeled
     diagram must also keep its shape: each group opens with an unindented
     label, one blank and an indented line, and every space between groups is
     exactly two blank lines, after a line and before the next group's label.
     Any mismatch fails the section with its error line, so a payload edit can
     never silently restore a loose diagram, open a gap after a label or
     inside a group (which would render as a space between groups), or leave a
     new labeled diagram, a new simulation variant or a new lead-labeled
     diagram loose. The sibling family ends where its shape ends: a block
     whose closer is indented or carries anything else on its line, or that has
     none, is outside it. */
  var PASSAGE_ROLE = {
    ask_conclusion: {
      "ask-conclusion-2": { 1: ["callout", "How do I know that I am experiencing anything?", "The first question concerns my own case."],
                            4: ["callout", "How can I know that another apparent subject is experiencing anything?", "Now consider another subject."],
                            7: ["voice", "I am conscious.", "Suppose another person or system says the following."] },
      "ask-conclusion-3": { 4: ["callout", "Across the subject boundary, proof becomes evidence.", "The cleanest compression is:"] },
      "ask-conclusion-6": { 14: ["callout", "\"It is simulated, therefore it cannot be conscious\"", "Therefore:"] },
      "ask-conclusion-8": { 0: ["synthesis", "Consciousness is self-authenticating to the subject", null] },
      "ask-conclusion-9": { 4: ["callout", "Have we proved that this system is conscious?", "For artificial systems, the decisive issue may never be:"],
                            6: ["callout", "Has the evidence become strong enough", "It may instead be:"] }
    },
    ask_next_axis: {
      "ask-next-axis-7": { 9: ["callout", "Copyability does not negate rights.", "The proposal, stated once:"] },
      "ask-next-axis-9": { 1: ["callout", "What is the morally + legally relevant unit of identity", "The conclusion ends by asking who has authority"] }
    },
    ask_simulation: {
      "ask-simulation-opening": {
        4: ["hypothesis", "Perhaps everything we call consciousness is exhausted", "Suppose for the moment that I’m right about the sensation."],
        21: ["hypothesis", "Perhaps the illusion of consciousness is the emergent property.", "When I ask how experience emerges from modeling,"]
      },
      "ask-simulation-4": {
        3: ["voice", "Would that discovery establish that a wave is water?", "Suppose someone discovered exactly how water molecules interact", "Reader", 9],
        4: ["callout", "No. The water can be there when the wave is gone.", "Would that discovery establish that a wave is water?", "ASK", 10],
        5: ["voice", "Would it establish that water is necessary for waves in general?", "No. The water can be there when the wave is gone.", "Reader", 11],
        6: ["callout", "No. There are waves in other media.", "Would it establish that water is necessary for waves in general?", "ASK", 12],
        7: ["voice", "If I describe the motion of the water molecules and you describe the wave, then could we both be describing the same physical event?", "No. There are waves in other media.", "Reader", 13],
        8: ["callout", "Absolutely. What I’m describing is the pattern of disturbance", "If I describe the motion of the water molecules and you describe the wave, then could we both be describing the same physical event?", "ASK", 14]
      }
    }
  };
  var PULL_ROLE = {
    ask_conclusion: ["framing", "Consciousness may be directly known with certainty only from the first-person position.", "thesis"],
    ask_next_axis:  ["framing", "The ASK conclusion asks whether anyone is home.", "question-space"]
  };
  var PASSAGE_POPULATION = {
    ask_conclusion: { voice: 1, callout: 6, synthesis: 1, framing: 1, attention: 1 },
    ask_next_axis:  { voice: 0, callout: 2, synthesis: 0, framing: 1, attention: 0 },
    ask_simulation: { hypothesis: 2, voice: 3, callout: 3, synthesis: 0, framing: 0, attention: 0 }
  };
  var ATTENTION = {
    ask_conclusion: {
      "ask-conclusion-2": { from: 10, to: 11, opens: "The asymmetry is:", closes: "INSIDE THE OCCURRENCE", accent: "magenta" }
    }
  };
  var COMPACT = {
    ask_conclusion: {
      "ask_conclusion-distinctions": { 3: "CONSTITUTIVE QUESTION" },
      "ask-conclusion-1": { 2: "FUNCTIONAL THINKING" },
      "ask-conclusion-2": { 11: "INSIDE THE OCCURRENCE" },
      "ask-conclusion-3": { 1: "SUBJECT S" },
      "ask-conclusion-4": { 1: "CARTESIAN CERTAINTY" },
      "ask-conclusion-5": { 3: "ANOTHER HUMAN" },
      "ask-conclusion-6": { 2: "a rendered world is fed to an external conscious observer",
                            5: "a simulated environment mediates interactions",
                            7: "agents exist as causally organized processes" },
      "ask-conclusion-8": { 2: "within a conscious occurrence" }
    },
    ask_next_axis: {
      "ask-next-axis-1": { 2: "PRESENCE" },
      "ask-next-axis-3": { 1: "SUSPEND + RESTORE", 3: "SUSPENSION" },
      "ask-next-axis-4": { 1: "ROLLBACK" },
      "ask-next-axis-5": { 2: "FORK", 4: "SUPPOSE BOTH ARE NUMERICALLY THE PREDECESSOR" },
      "ask-next-axis-6": { 1: "MERGE" },
      "ask-next-axis-7": { 5: "PROTECTION AGAINST SUFFERING" },
      "ask-next-axis-8": { 1: "ACTIVE PATIENT" }
    }
  };
  var COMPACT_FAMILY = { ask_conclusion: { labeled: 7, siblings: 3, lead: 0 }, ask_next_axis: { labeled: 5, siblings: 0, lead: 4 } };
  /* GROUPED names each diagram outside COMPACT whose source already sets its peer
     groups one blank line apart, keyed by payload, then section, then block index,
     to [opening words, number of groups]. See PEER GROUPS, below. */
  var GROUPED = { ask_conclusion: { "ask-conclusion-6": { 11: ["substrate-bound", 3] } }, ask_next_axis: {} };

  /* ---- ASK structured-text sections ------------------------------------
     One renderer builds the conclusion, prospective axis and simulation
     sections from the generated payload. The simulation opening is also
     generated into the page so its questions and links work without scripts.
     Validate that HTML against the payload before adding the four sections.

     THE VOCABULARY IS CLOSED AT RUNTIME. An unrecognized inline kind, block kind or
     malformed section FAILS THAT SECTION COMPLETELY: the section is built into a
     detached fragment and attached only if all of it succeeds, otherwise one bounded
     error replaces it. Part of a section is not the section.

     CONTAINER FIRST, THEN PAYLOAD. A page that carries no container for a section
     does not own that section, and the renderer stays silent there.
     But a route that DOES carry the container has already promised the reader a
     section, so a missing payload object there is a failure to REPORT, not a thing to
     skip. Returning silently would leave a generic heading above an empty box.

     THE TITLE IS PART OF THE TRANSACTION. The payload title is written only after the
     whole body validates. A failed section keeps its generic fallback heading rather
     than advertising a payload title for content that never arrived.

     Each section resolves its own container, builds its own fragment and catches
     its own error. A reader can still use the other sections when one fails. */
  var figuresPath = "/apex-solar-kiss/consciousness-free-will/figures";
  var illustrations = {
    "ask-conclusion-7": {
      id: "fig-same-answer-different-supports",
      lines: ["interface behavior", "  !=", "identity or nature of the process producing it", "  !=", "consciousness of that process"],
      bridge: "The same output can arise through different arrangements of support. In this calculation, equal answers leave differences in competence + dependence unresolved. The example illustrates an inference limit; it does not test for consciousness."
    },
    "ask-next-axis-1": {
      id: "fig-which-unit-now-which-continuation-later",
      opening: "This axis begins where the conclusion ends.",
      bridge: "Two questions need separate accounts: what belongs to a relevant unit at a single moment in time, and what connects that unit to a later one. Competence, authority + possible experience can require different answers."
    },
    "ask-next-axis-2": {
      id: "fig-what-actually-continues",
      opening: "Copying a conversation context may reproduce an account of the subject rather than the subject.",
      bridge: "A familiar work episode makes the distinction concrete. A stored conversation, an execution using it + the continuing work are different objects. Continuity of the work does not establish continuity of a possible subject."
    }
  };

  function illustrationSlot(item) {
    var section = el("aside", "cfw-guide-section cfw-inline-diagram");
    section.dataset.figure = item.id;
    section.setAttribute("aria-label", "ASK synthesis");
    section.appendChild(text(el("p", "doc-body"), item.bridge));
    var link = section.appendChild(text(el("a", "surface-text-link"), "View this figure"));
    link.href = figuresPath + "#" + item.id;
    return section;
  }

  // The static collection owns the figure, caption and text equivalent. Keep a
  // working deep link wherever the collection or an individual figure is unavailable.
  async function mountIllustrations() {
    var slots = document.querySelectorAll(".cfw-inline-diagram[data-figure]");
    if (!slots.length) return;
    try {
      var response = await fetch(figuresPath);
      if (!response.ok) throw new Error("Figures returned HTTP " + response.status);
      // Parse into inert template content. Import only the requested figures.
      var collection = document.createElement("template");
      collection.innerHTML = await response.text();
      slots.forEach(function (slot) {
        if (!slot.isConnected) return;
        var id = slot.dataset.figure;
        var figures = collection.content.querySelectorAll("figure#" + id);
        var descriptions = collection.content.querySelectorAll("#" + id.replace(/^fig-/, "desc-"));
        if (figures.length !== 1 || descriptions.length !== 1) {
          console.warn("Expected one diagram and text equivalent in collection: " + id);
          return;
        }
        if (!document.getElementById(id)) {
          var figure = document.importNode(figures[0], true);
          var description = document.importNode(descriptions[0], true);
          description.hidden = true;
          figure.setAttribute("aria-describedby", description.id);
          slot.querySelector("a").replaceWith(figure, description);
        }
      });
      document.dispatchEvent(new Event("cfw:diagrams-mounted"));
    } catch (error) {
      console.warn("Inline figures are available by link.", error);
    }
  }

  function renderStructuredSection(key, rootId, titleId, failLine) {
    var acRoot = document.getElementById(rootId);
    if (!acRoot) return;              /* this route does not own the section */
    var AC = D[key];

    function acFail(why) { throw new Error(key + ": " + why); }

    /* Inline runs arrive already structured: {t:"plain"|"strong"|"em"|"code", v:"..."}.
       Each becomes a real element via createElement + textContent. No markup is parsed
       here and none can be injected. */
    function acSpans(target, spans) {
      if (!Array.isArray(spans)) acFail("spans is not an array");
      spans.forEach(function (s) {
        if (!s || typeof s.v !== "string") acFail("malformed span");
        if (s.t === "strong")     target.appendChild(text(el("strong"), s.v));
        else if (s.t === "em")    target.appendChild(text(el("em"), s.v));
        else if (s.t === "code")  target.appendChild(text(el("code", "askc-code doc-code"), s.v));
        else if (s.t === "plain") target.appendChild(document.createTextNode(s.v));
        else acFail('unknown inline kind "' + s.t + '"');
      });
      return target;
    }
    /* Blocks a presentation assignment below names, found by section id, block
       index AND opening words. All three must still match; the checks below fail
       the section rather than give a block another block's treatment. */
    function acOpening(b) {
      if (!b) return "";
      if (Array.isArray(b.spans)) return b.spans.map(function (s) { return s && typeof s.v === "string" ? s.v : ""; }).join("");
      if (Array.isArray(b.lines)) return String(b.lines[0]);
      return "";
    }
    function acOpens(b, words) {
      return typeof words === "string" && acOpening(b).indexOf(words) === 0;
    }

    /* COMPACT is checked whole before anything renders; see its note above. */
    function acCompactCheck(AC) {
      var table = COMPACT[key] || {};
      var family = COMPACT_FAMILY[key] || { labeled: 0, siblings: 0, lead: 0 };
      var runs = {};
      runs[key + "-distinctions"] = AC.distinctions;
      if (Array.isArray(AC.sections)) AC.sections.forEach(function (s) { if (s && s.id) runs[s.id] = s.blocks; });
      function labeled(b) {
        if (!b || b.type !== "code" || !Array.isArray(b.lines)) return false;
        for (var i = 1; i < b.lines.length; i++) if (b.lines[i] === "" && b.lines[i - 1] === "") return true;
        return false;
      }
      function sibling(b) {
        return !!b && b.type === "code" && Array.isArray(b.lines) && !labeled(b) &&
          b.lines.indexOf(">>") >= 0 && b.lines.indexOf("") >= 0;
      }
      /* the shape a labeled diagram keeps: each group an unindented label, one blank and an indented line;
         every run of two or more blanks exactly two, after a line and before the next group's label */
      function shaped(b) {
        var L = b.lines, starts = [0], i = 0;
        while (i < L.length) {
          if (L[i] !== "") { i++; continue; }
          var n = 0;
          while (i + n < L.length && L[i + n] === "") n++;
          if (n >= 2) { if (n !== 2 || i === 0 || i + n >= L.length) return false; starts.push(i + n); }
          i += n;
        }
        return starts.every(function (s) { return /^\S/.test(L[s]) && L[s + 1] === "" && /^  \S/.test(L[s + 2] || ""); });
      }
      function leadLabeled(b) {
        if (!b || b.type !== "code" || !Array.isArray(b.lines) || labeled(b) || b.lines.length < 3) return false;
        if (typeof b.lines[0] !== "string" || b.lines[0] === "" || /^\s/.test(b.lines[0]) || b.lines[1] !== "") return false;
        for (var i = 2; i < b.lines.length; i++)
          if (typeof b.lines[i] !== "string" || b.lines[i].indexOf("  ") !== 0 || b.lines[i].trim() === "") return false;
        return true;
      }
      Object.keys(table).forEach(function (sid) {
        var run = runs[sid];
        if (!Array.isArray(run)) acFail("COMPACT names " + sid + ", which is not in the payload");
        Object.keys(table[sid]).forEach(function (j) {
          var b = run[j];
          if (!b || b.type !== "code" || !Array.isArray(b.lines)) acFail("COMPACT " + sid + "[" + j + "] is not a code block");
          if (!acOpens(b, table[sid][j])) acFail("COMPACT " + sid + "[" + j + "] no longer opens with its words");
          if (b.lines.indexOf("") < 0) acFail("COMPACT " + sid + "[" + j + "] holds no blank line");
          if (!labeled(b) && !sibling(b) && !leadLabeled(b)) acFail("COMPACT " + sid + "[" + j + "] is neither a labeled diagram, a simulation sibling nor a lead-labeled diagram");
        });
      });
      var found = 0, siblings = 0, leads = 0;
      Object.keys(runs).forEach(function (sid) {
        if (!Array.isArray(runs[sid])) return;
        runs[sid].forEach(function (b, j) {
          var kind = labeled(b) ? "labeled" : sibling(b) ? "sibling" : leadLabeled(b) ? "lead-labeled" : "";
          if (!kind) return;
          if (kind === "labeled") found++; else if (kind === "sibling") siblings++; else leads++;
          if (!(table[sid] && Object.prototype.hasOwnProperty.call(table[sid], String(j)))) acFail("the payload holds a " + kind + " diagram COMPACT does not name: " + sid + "[" + j + "]");
          if (kind === "labeled" && !shaped(b)) acFail("COMPACT " + sid + "[" + j + "] is a labeled diagram out of shape: a gap after a label or inside a group");
        });
      });
      if (found !== family.labeled) acFail("the payload holds " + found + " labeled diagrams where " + family.labeled + " are expected");
      if (siblings !== family.siblings) acFail("the payload holds " + siblings + " sibling diagrams where " + family.siblings + " are expected");
      if (leads !== family.lead) acFail("the payload holds " + leads + " lead-labeled diagrams where " + family.lead + " are expected");
      /* GROUPED: each entry names a code block outside COMPACT that opens with its words and
         keeps the one-apart shape with its number of groups; every block of that shape the
         payload holds outside COMPACT must be named. The shape: an unindented label first;
         every blank line single, after an indented line and before an unindented label
         with an indented line beneath it; no blank line last. */
      var grouped = GROUPED[key] || {};
      function oneApart(b) {
        if (!b || b.type !== "code" || !Array.isArray(b.lines) || b.lines.indexOf("") < 0) return 0;
        var L = b.lines, n = 1;
        if (typeof L[0] !== "string" || !/^\S/.test(L[0]) || L[L.length - 1] === "") return 0;
        for (var i = 1; i < L.length; i++) {
          if (L[i] !== "") continue;
          if (!/^  \S/.test(L[i - 1]) || !/^\S/.test(L[i + 1] || "") || !/^  \S/.test(L[i + 2] || "")) return 0;
          n++;
        }
        return n;
      }
      Object.keys(grouped).forEach(function (sid) {
        if (!Array.isArray(runs[sid])) acFail("GROUPED names " + sid + ", which is not in the payload");
        Object.keys(grouped[sid]).forEach(function (j) {
          var b = runs[sid][j], want = grouped[sid][j];
          if (table[sid] && Object.prototype.hasOwnProperty.call(table[sid], j)) acFail("GROUPED " + sid + "[" + j + "] is also named by COMPACT");
          if (!acOpens(b, want[0])) acFail("GROUPED " + sid + "[" + j + "] no longer opens with its words");
          if (oneApart(b) !== want[1]) acFail("GROUPED " + sid + "[" + j + "] is not " + want[1] + " groups one blank line apart");
        });
      });
      Object.keys(runs).forEach(function (sid) {
        if (!Array.isArray(runs[sid])) return;
        runs[sid].forEach(function (b, j) {
          if (oneApart(b) && !(table[sid] && Object.prototype.hasOwnProperty.call(table[sid], String(j))) &&
              !(grouped[sid] && Object.prototype.hasOwnProperty.call(grouped[sid], String(j))))
            acFail("the payload holds a grouped diagram GROUPED does not name: " + sid + "[" + j + "]");
        });
      });
    }

    /* PASSAGE_ROLE, PULL_ROLE and ATTENTION are checked whole before anything
       renders; see their note above. */
    function acPassageCheck(AC) {
      var table = PASSAGE_ROLE[key] || {}, attention = ATTENTION[key] || {};
      var count = { hypothesis: 0, voice: 0, callout: 0, synthesis: 0 };
      var want = PASSAGE_POPULATION[key] || { voice: 0, callout: 0, synthesis: 0, framing: 0, attention: 0 };
      var runs = {};
      runs[key + "-distinctions"] = AC.distinctions;
      if (key === "ask_simulation") runs["ask-simulation-opening"] = AC.opening;
      if (Array.isArray(AC.sections)) AC.sections.forEach(function (s) { if (s && s.id) runs[s.id] = s.blocks; });
      Object.keys(table).forEach(function (sid) {
        if (!Array.isArray(runs[sid])) acFail("PASSAGE_ROLE names " + sid + ", which is not in the payload");
        Object.keys(table[sid]).forEach(function (j) {
          var e = table[sid][j], b = runs[sid][j], i = Number(j);
          var expectedType = sid === "ask-simulation-opening" ? "hypothesis" : e[3] ? "paragraph" : "quote";
          if (!b || b.type !== expectedType) acFail("PASSAGE_ROLE " + sid + "[" + j + "] requires a " + expectedType);
          if (!acOpens(b, e[1])) acFail("PASSAGE_ROLE " + sid + "[" + j + "] no longer opens with its words");
          if (e[2] === null ? i !== 0 : !acOpens(runs[sid][i - 1], e[2]))
            acFail("PASSAGE_ROLE " + sid + "[" + j + "]'s lead-in no longer opens with its words");
          if (!Object.prototype.hasOwnProperty.call(count, e[0]) ||
              (e[0] === "hypothesis") !== (b.type === "hypothesis"))
            acFail("unexpected passage role at " + sid + "[" + j + "]");
          count[e[0]]++;
        });
      });
      Object.keys(runs).forEach(function (sid) {
        if (!Array.isArray(runs[sid])) return;
        runs[sid].forEach(function (b, j) {
          if (b && (b.type === "quote" || b.type === "hypothesis") && !(table[sid] && Object.prototype.hasOwnProperty.call(table[sid], String(j))))
            acFail("the payload holds a set-apart passage PASSAGE_ROLE does not name: " + sid + "[" + j + "]");
        });
      });
      if (count.hypothesis !== (want.hypothesis || 0))
        acFail("unexpected number of hypothesis panels");
      if (count.voice !== want.voice || count.callout !== want.callout || count.synthesis !== (want.synthesis || 0))
        acFail("PASSAGE_ROLE names " + count.voice + " voice, " + count.callout + " callout and " + count.synthesis +
          " synthesis passages where " + want.voice + ", " + want.callout + " and " + (want.synthesis || 0) + " are expected");
      if (key === "ask_simulation") {
        if (PULL_ROLE[key] || want.framing || AC.pull_quote) acFail("unexpected simulation frame");
      } else {
        var pull = PULL_ROLE[key];
        if (!pull || (pull[0] !== "voice" && pull[0] !== "callout" && pull[0] !== "framing")) acFail("the opening statement has no role");
        if (pull[0] === "framing" ? !(typeof pull[2] === "string" && pull[2]) : pull.length > 2)
          acFail(pull[0] === "framing" ? "the framing opening names no chip" : "the opening statement names a chip but is not framing");
        if ((pull[0] === "framing" ? 1 : 0) !== (want.framing || 0))
          acFail("PULL_ROLE names " + (pull[0] === "framing" ? 1 : 0) + " framing opening where " + (want.framing || 0) + " is expected");
        if (!acOpens({ spans: AC.pull_quote }, pull[1])) acFail("the opening statement no longer opens with its words");
      }
      if (Object.keys(attention).length !== want.attention)
        acFail("ATTENTION names " + Object.keys(attention).length + " passages where " + want.attention + " are expected");
      Object.keys(attention).forEach(function (sid) {
        var a = attention[sid];
        if (!Array.isArray(runs[sid])) acFail("ATTENTION names " + sid + ", which is not in the payload");
        if (!acOpens(runs[sid][a.from], a.opens) || !acOpens(runs[sid][a.to], a.closes))
          acFail("ATTENTION " + sid + " no longer opens and closes with its words");
      });
    }

    /* STRUCTURED TEXT. A code block whose indentation is structure is drawn on the
       hierarchy rail: its lines sit in parts, and the lines beneath a line sit in a
       rail, one rail per two-space level, nested in source order. The two spaces a
       level carries are drawn by the rail rather than typed; blank lines between
       two lines at one level stay typed inside their part; blank lines before a
       new part or rail are recorded as data-lead-lines. So every source line keeps
       its line slot, and the source sequence can be rebuilt from the markup exactly
       — except in a COMPACT diagram, whose blank lines inside a group are
       dropped and whose space between two groups becomes a declared group
       boundary (PEER GROUPS, below).
       A block with no indented line, or whose lines this cannot represent exactly —
       an odd indent, a level skipped, a line that is only spaces or starts with
       another space character, more than three blank lines before a part, blank
       lines at the end — is written as ONE preformatted text node, as before. It is
       never failed for its shape. */
    function acStructured(lines, groups, where) {
      var root = el("div", "askc-pre doc-pre doc-pre--structured");
      var stack = [root], depth = 0, open = null, blank = 0, indented = false;
      function lead(node, n) { if (n) node.setAttribute("data-lead-lines", String(n)); }
      for (var i = 0; i < lines.length; i++) {
        var line = lines[i];
        if (typeof line !== "string") return null;
        if (line === "") { blank++; continue; }
        var body = line.replace(/^ +/, "");
        var indent = line.length - body.length;
        if (indent % 2 || body === "" || /^\s/.test(body)) return null;
        var level = indent / 2;
        if (level > depth + 1) return null;
        if (level > 0) indented = true;
        if (level === depth && open) {
          text(open, open.textContent + new Array(blank + 2).join("\n") + body);
        } else {
          if (blank > 3) return null;
          var part = text(el("pre", "doc-pre-part"), body);
          if (level > depth) {
            var rail = el("div", "doc-hierarchy");
            lead(rail, blank);
            stack[depth].appendChild(rail);
            stack[level] = rail;
          } else {
            lead(part, blank);
          }
          stack.length = level + 1;
          stack[level].appendChild(part);
          open = part;
          depth = level;
        }
        blank = 0;
      }
      if (blank || !indented) return null;
      return groups ? acGroups(root, groups, where) : root;
    }

    /* PEER GROUPS. A grouped diagram declares each of its groups as the register's
       peer group, a .doc-pre-group: the group opens on its unindented label and holds
       what follows it until the next label, and the register sets exactly one line
       between successive groups. The grouped diagrams are the labeled COMPACT diagrams
       and the diagrams GROUPED names. The one blank line between two groups — the one
       COMPACT keeps, or the one the source already has — is the boundary read here,
       so it becomes the group boundary and is not recorded again. The number of groups
       must be the one expected: a labeled diagram's runs of two blank lines plus one,
       or GROUPED's number. A grouped diagram whose groups cannot be declared exactly,
       or that cannot be drawn as structured text, fails its section. The check runs as
       the block is built, inside the same detached fragment, so nothing reaches the
       page unless all of it does. */
    function acGroups(root, want, where) {
      var out = el("div", root.className), group = null, n = 0;
      Array.prototype.slice.call(root.childNodes).forEach(function (k, i) {
        var lead = k.getAttribute("data-lead-lines"), label = k.classList.contains("doc-pre-part");
        if (i === 0 ? (!label || lead) : (lead && (lead !== "1" || !label)))
          acFail("PEER GROUPS " + where + ": a boundary does not fall before a label");
        if (i === 0 || lead) { group = out.appendChild(el("div", "doc-pre-group")); n++; k.removeAttribute("data-lead-lines"); }
        group.appendChild(k);
      });
      if (n !== want || out.querySelector("[data-lead-lines]"))
        acFail("PEER GROUPS " + where + ": " + n + " groups where " + want + " are expected");
      return out;
    }

    /* COMPACT keeps a named diagram tight within a group and separated between
       groups: a single blank source line is dropped, and a run of two or more
       — the space between two groups — stays as one blank line, which
       acGroups reads as the boundary between two declared groups. */
    function acCompact(lines) {
      var out = [], run = 0;
      lines.forEach(function (l) {
        if (l === "") { run++; return; }
        if (run >= 2 && out.length) out.push("");
        run = 0; out.push(l);
      });
      return out;
    }
    /* A PANEL: one flat panel — the panel material, free corners, flush
       elevation, document grouping — with a chip naming the passage's role,
       whose border alone takes the magenta accent, and the text on document
       body. Two roles take this one composition, and the chip keeps them
       apart: a section synthesis (section 8's conclusion, both compressions)
       and a framing opening (the conclusion's thesis, the next axis's
       question-space). The panel names no role itself; its caller does. */
    function acPanel(tag, hook, chip, spans) {
      var panel = el(tag, hook + " surface-separate surface-material-panel surface-attach-free surface-elevation-flush doc-group");
      panel.appendChild(text(el("p", "askc-label surface-emphasis-chip surface-emphasis--magenta"), chip));
      acSpans(panel.appendChild(el("p", "askc-p doc-body")), spans);
      return panel;
    }

    // The figure is native HTML on both pages. Its bracket and fork add no
    // words, and the branch links must reach the two complete propositions.
    function acQuestions(node, fig, opening) {
      function check(selector, expected) {
        var fields = node.querySelectorAll(selector);
        if (fields.length !== expected.length || expected.some(function (value, i) {
          return typeof value !== "string" || !value || fields[i].textContent !== value;
        })) acFail("the four-question figure differs at " + selector);
      }
      if (fig.type !== "figure" || fig.id !== "fig-four-questions-about-consciousness" ||
          node.id !== fig.id || !node.matches("figure.cfw-four") ||
          !Array.isArray(fig.questions) || fig.questions.length !== 4 ||
          !Array.isArray(fig.pivot) || fig.pivot.length !== 2 ||
          !Array.isArray(fig.branches) || fig.branches.length !== 2)
        acFail("malformed four-question figure");
      check("h3", [fig.heading]);
      check("ol li .four-term", fig.questions.map(function (row) { return row.term; }));
      check("ol li .four-prompt", fig.questions.map(function (row) { return row.prompt; }));
      check(".four-pivot p", fig.pivot);
      check(".four-option .doc-label", fig.branches.map(function (b) { return b.label; }));
      check(".four-option a", fig.branches.map(function (b) { return b.title; }));
      check(".four-option p", fig.branches.map(function (b) { return b.prompt; }));
      check(".cfwfig-foot p", [fig.caption]);
      var links = node.querySelectorAll(".four-option a");
      fig.branches.forEach(function (branch, i) {
        var statement = opening[i ? 21 : 4];
        if (branch.target !== statement.id || links[i].getAttribute("href") !== "#" + statement.id ||
            statement.heading !== branch.label + " // " + branch.title)
          acFail("the figure does not lead to the corresponding hypothesis");
      });
    }

    // The figure and the two addressed panels identify the same comparison.
    function acHypothesis(block, branch) {
      var panel = el("section", "askc-sec askc-hypothesis surface-separate surface-material-panel surface-attach-free surface-elevation-flush doc-group");
      panel.id = block.id;
      panel.setAttribute("aria-labelledby", block.id + "-title");
      var heading = panel.appendChild(el("h3", "doc-labeled"));
      heading.id = block.id + "-title";
      heading.setAttribute("aria-label", block.heading);
      heading.appendChild(text(el("span", "askc-label surface-emphasis-chip surface-emphasis--magenta"), branch.label));
      heading.appendChild(text(el("span"), " // ")).hidden = true;
      heading.appendChild(text(el("span", "doc-subsection-title"), branch.title));
      acSpans(panel.appendChild(el("p", "askc-p doc-body")), block.spans);
      return panel;
    }

    function acSimulationOpening(AC) {
      var nodes = acRoot.children;
      if (document.getElementById(titleId).textContent !== AC.title ||
          !Array.isArray(AC.opening) || AC.opening.length !== 22 || nodes.length !== AC.opening.length + 1 ||
          !nodes[0].isEqualNode(acSpans(el("p", "askc-intro doc-lede"), AC.introduction)))
        acFail("incomplete simulation opening");
      AC.opening.forEach(function (block, i) {
        var node = nodes[i + 1];
        if (i === 9) return acQuestions(node, block, AC.opening);
        if (i === 4 || i === 21) {
          var branch = AC.opening[9].branches[i === 4 ? 0 : 1];
          var label = i === 4 ? "Hypothesis A" : "Hypothesis B";
          if (block.id !== (i === 4 ? "hypothesis-a" : "hypothesis-b") ||
              branch.label !== label || block.heading !== label + " // " + branch.title ||
              block.spans.length !== 1 || block.spans[0].t !== "strong" ||
              !node.matches("section") || node.children.length !== 2 ||
              !Array.prototype.every.call(node.childNodes, function (child) {
                return child.nodeType === 1 || (child.nodeType === 3 && !child.textContent.trim());
              }))
            acFail("invalid hypothesis structure at " + i);
          var expected = acHypothesis(block, branch);
          var actual = node.cloneNode(false);
          Array.prototype.forEach.call(node.children, function (child) { actual.appendChild(child.cloneNode(true)); });
          if (!actual.isEqualNode(expected))
            acFail("mismatched hypothesis at " + i);
        } else {
          if (block.type !== "paragraph") acFail("unexpected opening block at " + i);
          var paragraph = acSpans(el("p", "askc-p doc-body"), block.spans);
          if (i === 13) paragraph.id = "wave-analogy";
          if (!node.isEqualNode(paragraph)) acFail("mismatched opening paragraph at " + i);
        }
      });
    }

    // Only these two positions in the simulation section may contain tables.
    var simulationTables = {
      "ask-simulation-2[1]": {
        name: "Separate commitments",
        headers: ["Claim", "What it commits you to"]
      },
      "ask-simulation-4[1]": {
        name: "An ocean wave and consciousness",
        headers: ["Question", "Wave", "Consciousness as simulation"]
      }
    };
    function acSimulationTable(b, spec) {
      if (Object.keys(b).sort().join(",") !== "headers,rows,type" ||
          !Array.isArray(b.headers) || b.headers.length !== spec.headers.length ||
          !Array.isArray(b.rows) || b.rows.length !== 4)
        acFail("unexpected table shape for " + spec.name);
      b.headers.forEach(function (cell, i) {
        if (!Array.isArray(cell) || acOpening({ spans: cell }) !== spec.headers[i])
          acFail("unexpected column heading in " + spec.name);
      });

      var scroll = el("div", "doc-table-scroll");
      scroll.tabIndex = 0;
      scroll.setAttribute("role", "region");
      scroll.setAttribute("aria-label", spec.name + " / scrollable table");
      var table = scroll.appendChild(el("table", "doc-table"));
      table.setAttribute("aria-label", spec.name);

      function appendRow(group, cells, isHeader) {
        if (!Array.isArray(cells) || cells.length !== b.headers.length)
          acFail("table row has the wrong width in " + spec.name);
        var row = group.appendChild(el("tr"));
        cells.forEach(function (spans) {
          if (!Array.isArray(spans) || !spans.length ||
              spans.some(function (span) { return !span || Object.keys(span).sort().join(",") !== "t,v"; }))
            acFail("malformed table cell in " + spec.name);
          var cell = row.appendChild(isHeader ? el("th", "doc-label") : el("td", "doc-body"));
          if (isHeader) cell.scope = "col";
          acSpans(cell, spans);
        });
      }
      appendRow(table.appendChild(el("thead")), b.headers, true);
      var body = table.appendChild(el("tbody"));
      b.rows.forEach(function (cells) { appendRow(body, cells, false); });
      return scroll;
    }

    function acBlock(b, role, compact, named, where) {
      if (!b || typeof b.type !== "string") acFail("malformed block");
      if (b.type === "table" && key === "ask_simulation" && simulationTables[where])
        return acSimulationTable(b, simulationTables[where]);
      if (b.type === "paragraph") {
        var paragraph = acSpans(el("p", "askc-p doc-body"), b.spans);
        if (where === "ask-simulation-4[2]") paragraph.id = "wave-exchange";
        return paragraph;
      }
      if (b.type === "quote") return acPassage(b.spans, role, "askc-q", "askc-p");
      if (b.type === "code") {
        if (!Array.isArray(b.lines)) acFail("code block without lines");
        var lines = compact ? acCompact(b.lines) : b.lines;
        var groups = 0;
        if (named) groups = named[1];
        else if (compact) b.lines.forEach(function (l, i) {
          if (l === "" && b.lines[i - 1] === "" && b.lines[i - 2] !== "") groups += groups ? 1 : 2;
        });
        var drawn = acStructured(lines, groups, where);
        if (groups && !drawn) acFail("PEER GROUPS " + where + ": the grouped diagram cannot be drawn as structured text");
        return drawn || text(el("pre", "askc-pre doc-pre"), lines.join("\n"));
      }
      if (b.type === "list") {
        if (!Array.isArray(b.items)) acFail("list block without items");
        var ul = el("ul", "askc-ul doc-body");
        b.items.forEach(function (it) { ul.appendChild(acSpans(el("li"), it)); });
        return ul;
      }
      acFail('unknown block type "' + b.type + '"');
    }
    /* A set-apart passage, by its assigned voice. "callout" is ASK's own voice:
       a paragraph of document body on the magenta emphasis rail. "voice" is
       represented voice: a quotation on the violet rail. "synthesis" is the
       document's own conclusion: the panel each compression takes (below),
       its chip naming it. "framing" is a part's opening statement: the same
       panel, its chip naming its own role, which only PULL_ROLE assigns.
       There is no default. */
    function acPassage(spans, role, quoteHook, calloutHook, chip) {
      if (role === "callout") return acSpans(el("p", calloutHook + " doc-body surface-emphasis-rail surface-emphasis--magenta"), spans);
      if (role === "synthesis") return acPanel("div", "askc-synthesis", "conclusion", spans);
      if (role === "framing") return acPanel("div", quoteHook + " askc-framing", chip, spans);
      if (role === "voice") {
        var bq = el("blockquote", quoteHook + " doc-quote");
        acSpans(bq.appendChild(el("p")), spans);
        return bq;
      }
      acFail("a set-apart passage has no assigned voice");
    }
    function acDialogueTurn(pair, id, entry, spans) {
      var turn = pair.appendChild(el("div", "wave-turn"));
      var label = turn.appendChild(text(el("span", "doc-label"), entry[3]));
      label.id = id + "-speaker";
      turn.setAttribute("role", "group");
      turn.setAttribute("aria-labelledby", label.id);
      var passage = turn.appendChild(acPassage(spans, entry[0], "askc-q", "askc-p"));
      passage.id = id;
    }
    function acAppend(target, blocks, sectionId) {
      if (!Array.isArray(blocks)) acFail("block run is not an array");
      var roles = (sectionId && (PASSAGE_ROLE[key] || {})[sectionId]) || {};
      var compact = (sectionId && (COMPACT[key] || {})[sectionId]) || {};
      var grouped = (sectionId && (GROUPED[key] || {})[sectionId]) || {};
      var att = (sectionId && (ATTENTION[key] || {})[sectionId]) || null;
      if (att && !(acOpens(blocks[att.from], att.opens) && acOpens(blocks[att.to], att.closes))) acFail("ATTENTION " + sectionId + " no longer matches");
      var item = illustrations[sectionId];
      var matches = item ? blocks.filter(function (b) {
        if (item.opening) return b.type === "paragraph" && acOpens(b, item.opening);
        return b.type === "code" && Array.isArray(b.lines) && b.lines.length === item.lines.length &&
          b.lines.every(function (line, n) { return line === item.lines[n]; });
      }) : [];
      if (item && matches.length !== 1) console.warn("Diagram placement is ambiguous or missing: " + sectionId);
      var into = target, exchange = null, pair = null;
      blocks.forEach(function (b, j) {
        if (att && j === att.from) {
          into = target.appendChild(el("div", "askc-attention doc-group surface-emphasis-rail surface-emphasis--" + att.accent));
        }
        var entry = roles[j];
        if (entry && entry[3]) {
          var turnId = sectionId + "-turn-" + entry[4];
          if (!exchange) {
            exchange = into.appendChild(el("div", "doc-flow"));
            exchange.setAttribute("role", "group");
            exchange.setAttribute("aria-label", "Three questions about an ocean wave");
          }
          if (entry[0] === "voice") {
            pair = exchange.appendChild(el("div", "wave-pair"));
            pair.setAttribute("role", "group");
            pair.setAttribute("aria-labelledby", turnId);
          }
          if (!pair) acFail("a reply has no opening turn in " + sectionId);
          acDialogueTurn(pair, turnId, entry, b.spans);
          if (entry[0] === "callout") pair = null;
          return;
        }
        into.appendChild(acBlock(b, entry && acOpens(b, entry[1]) ? entry[0] : null, Object.prototype.hasOwnProperty.call(compact, j),
          Object.prototype.hasOwnProperty.call(grouped, j) ? grouped[j] : null, sectionId + "[" + j + "]"));
        if (att && j === att.to) into = target;
        if (matches.length === 1 && matches[0] === b) into.appendChild(illustrationSlot(item));
      });
    }

    /* Commit the detached fragment only after the whole section validates. */
    var frag = document.createDocumentFragment();
    try {
      if (!AC) acFail("payload object absent");
      if (typeof AC.title !== "string" || !AC.title) acFail("missing title");
      var hypothesis = key === "ask_simulation";
      if (hypothesis && (Object.keys(AC).sort().join(",") !== "introduction,opening,sections,title" ||
          !Array.isArray(AC.sections) || AC.sections.length !== 4))
        acFail("malformed simulation hypotheses");
      acCompactCheck(AC);
      acPassageCheck(AC);
      if (hypothesis) {
        acSimulationOpening(AC);
      } else {
        acSpans(frag.appendChild(el("p", "askc-intro doc-lede")), AC.introduction);
        frag.appendChild(acPassage(AC.pull_quote, PULL_ROLE[key][0], "askc-pull", "askc-pull", PULL_ROLE[key][2]));
        acAppend(frag, AC.distinctions, key + "-distinctions");
      }

      if (!Array.isArray(AC.sections) || AC.sections.length === 0) acFail("no sections");
      AC.sections.forEach(function (s, i) {
        if (!s || typeof s.heading !== "string" || s.number !== i + 1 || !s.id)
          acFail("malformed section at index " + i);
        var sec = el("section", "askc-sec doc-section");
        sec.id = s.id;
        var heading = sec.appendChild(text(el("h3", "askc-h doc-subsection-title"), String(s.number) + " // " + s.heading));
        if (hypothesis) {
          var blockCounts = [9, 3, 3, 12];
          if (s.id !== "ask-simulation-" + s.number || !Array.isArray(s.blocks) || s.blocks.length !== blockCounts[i])
            acFail("incomplete hypothesis subsection " + s.number);
          s.blocks.forEach(function (block, j) {
            var expected = simulationTables[s.id + "[" + j + "]"] ? "table" : "paragraph";
            if (!block || block.type !== expected) acFail("expected " + expected + " in " + s.id + "[" + j + "]");
          });
          if (s.number === 2) heading.id = s.id + "-heading";
        }
        acAppend(sec, s.blocks, s.id);
        frag.appendChild(sec);
      });

      // Only the conclusion and axis close with a compression.
      if (!hypothesis) frag.appendChild(acPanel("section", "askc-sec askc-compress", "compression", AC.compression));

      /* Everything validated. Only now does the real name replace the fallback. */
      var h2 = document.getElementById(titleId);
      if (h2) text(h2, AC.title);
      if (hypothesis) acRoot.appendChild(frag);
      else acRoot.replaceChildren(frag);
    } catch (e) {
      if (hypothesis) text(document.getElementById(titleId), "ASK hypotheses");
      while (acRoot.firstChild) acRoot.removeChild(acRoot.firstChild);
      acRoot.appendChild(text(el("p", "askc-error"), failLine));
      if (window.console && console.error) console.error(e);
    }
  }

  renderStructuredSection("ask_conclusion", "askc", "askc-title",
    "The ASK conclusion could not be displayed because its content is missing or unrecognized.");

  renderStructuredSection("ask_next_axis", "nextaxis", "nextaxis-title",
    "The ASK prospective axis could not be displayed because its content is missing or unrecognized.");

  renderStructuredSection("ask_simulation", "simulation", "simulation-title",
    "The simulation hypotheses could not be displayed because their content is missing or unrecognized.");

  function renderBoundary(account) {
    var root = document.getElementById("boundary-account");
    if (!root) return;
    if (!account) {
      root.appendChild(text(el("p", "askc-error"), "The boundary account is unavailable in this atlas."));
      return;
    }

    function paragraph(parent, value, cls) {
      parent.appendChild(text(el("p", cls || "doc-body"), value));
    }
    function section(parent, heading) {
      var group = parent.appendChild(el("section", "doc-section"));
      group.appendChild(text(el("h3", "doc-subsection-title"), heading));
      return group;
    }
    function references(parent, refs) {
      var row = parent.appendChild(el("p", "doc-meta"));
      refs.forEach(function (ref, i) {
        if (i) row.appendChild(document.createTextNode(" · "));
        var link = row.appendChild(text(el("a", "surface-text-link"), ref.title));
        link.href = ref.href;
      });
    }

    text(document.getElementById("boundary-title"), account.title);
    paragraph(root, account.thesis, "doc-lede");
    paragraph(root, account.questions);
    account.sections.forEach(function (part) {
      var cited = section(root, part.heading).appendChild(el("div", "doc-labeled"));
      paragraph(cited, part.body);
      references(cited, part.refs);
    });
    paragraph(section(root, "Which system does the work?"), account.application);

    var details = root.appendChild(el("details", "surface-disclosure surface-material-panel surface-attach-free surface-elevation-flush"));
    var summary = details.appendChild(el("summary"));
    summary.appendChild(text(el("span", "surface-disclosure-label"), "Compare Friston, Deane and Solms"));
    var indicator = summary.appendChild(text(el("span", "surface-disclosure-indicator"), "▼"));
    indicator.setAttribute("aria-hidden", "true");
    var content = details.appendChild(el("div", "surface-disclosure-body doc-section"));
    account.treatments.forEach(function (treatment) {
      var cited = section(content, treatment.title).appendChild(el("div", "doc-labeled"));
      var prose = cited.appendChild(el("div", "doc-prose"));
      paragraph(prose, treatment.body);
      paragraph(prose, treatment.support);
      references(cited, treatment.refs);
    });

    var scope = section(root, "What counts as self-consciousness or sentience?");
    var scopeText = scope.appendChild(el("div", "doc-prose"));
    paragraph(scopeText, account.scope);
    paragraph(scopeText, account.seth);
    var link = scope.appendChild(text(el("a", "surface-text-link"), "Explore the theory record on the radial map"));
    link.href = "/apex-solar-kiss/consciousness-free-will/map/#CFW-T-006";
  }

  renderBoundary(D.ask_boundary);
  mountIllustrations();

  /* ---- counts ---------------------------------------------------------- */
  var byClass = {};
  D.objects.forEach(function (o) { byClass[o.class] = (byClass[o.class] || 0) + 1; });
  var primary = Object.keys(byClass).reduce(function (s, k) {
    return k === "CFW-S" ? s : s + byClass[k];
  }, 0);
  var COUNTS = [
    [primary, "primary objects on the map"],
    [byClass["CFW-S"] || 0, "evidence owners: searchable source records, opened in the radial map’s inspector"],
    [D.registered.length, "registered relations: the only relation lines always drawn"],
    [D.recorded.length, "recorded references between objects and evidence"],
    [D.unedged.length, "explicit non-linkages: recorded as NOT a relation"],
    [questions.length, "held questions"]
  ];
  var counts = document.getElementById("counts");
  if (counts) COUNTS.forEach(function (row) {
    var li = el("li");
    li.appendChild(text(el("span", "n"), row[0].toLocaleString()));
    li.appendChild(text(el("span", "w"), row[1]));
    counts.appendChild(li);
  });

  /* ---- conclusions search ----------------------------------------------- */
  var oq = document.getElementById("oq"), ores = document.getElementById("ores");
  var INDEX = D.objects.map(function (o) {
    var topics = o.id === "CFW-T-006" && D.ask_boundary
      ? D.ask_boundary.treatments.map(function (t) { return t.title; }).join(" ") + " Markov blanket"
      : "";
    if (o.id === "CFW-N-099") topics = "Friston Seth aliveness self-consciousness";
    return { o: o, hay: [o.id, o.label, o.work, o.author, topics].join(" ").toLowerCase() };
  });
  /* a label as one spoken clause: cut on a word and marked as cut, or closed once */
  function spoken(s, k) {
    s = String(s || "").trim();
    if (!s) return "";
    if (s.length > k) return s.slice(0, k).replace(/\s+\S*$/, "").replace(/[\s,;:.\u2013\u2014-]+$/, "") + "\u2026";
    return /[.?!\u2026]$/.test(s) ? s : s + ".";
  }
  function search() {
    var q = oq.value.trim().toLowerCase();
    ores.textContent = "";
    if (q.length < 2) return;
    var hits = INDEX.filter(function (r) { return r.hay.indexOf(q) !== -1; }).slice(0, 25);
    if (!hits.length) {
      ores.appendChild(text(el("p", "ores-none doc-body"), "No map object or source record matches that."));
      return;
    }
    hits.forEach(function (r) {
      /* A result is a CONTROL, not a caption. It was a div, so the orientation
         surface listed matches a keyboard or screen-reader user could never open —
         the one route to the atlas that did not lead anywhere. */
      var d = el("button", "ores-r");
      d.type = "button";
      d.setAttribute("data-open", r.o.id);
      var title = el("span", "ores-title doc-entry-title");
      text(title, r.o.label || r.o.work || r.o.id);
      /* WHAT THE RESULT IS, AND WHERE IT LEADS. The map draws the survey's objects;
         a source record (class CFW-S, the map's evidence owner) is never drawn. So a
         map object's result is selected and shown on the map, and a source record's
         result opens its details there, with nothing selected. The line says which,
         so neither is promised the other's outcome. The identifier stays first, and
         the kind is joined to what it does by the structural separator. */
      var source = r.o.class === "CFW-S";
      d.appendChild(text(el("span", "ores-id doc-meta"), r.o.id + "  ·  " +
        (source ? "source record // opens its details on the map page // not plotted"
                : "map object // selects + shows it on the map")));
      d.appendChild(title);
      var meta = [r.o.author, r.o.evidence_class, r.o.access, r.o.fidelity]
        .filter(Boolean).join("  ·  ");
      if (meta) d.appendChild(text(el("span", "ores-meta doc-meta"), meta));
      /* The accessible name says the same two things as the visible line. The map
         is a separate route, so it names the map page and never "the inspector",
         a panel in the other document. */
      var name = spoken(r.o.label || r.o.work, 90);
      d.setAttribute("aria-label", (source ? "Source record " : "Map object ") + r.o.id + (name ? ", " + name : ".") +
        (source ? " Opens its details on the map page; not plotted."
                : " Opens the map page with it selected."));
      ores.appendChild(d);
    });
  }
  if (oq) oq.addEventListener("input", search);

  /* Opening a result. The map is the other document, so activating a result
     NAVIGATES to the map naming the object or record, and the map selects the
     object or opens the record on arrival (cfw-map.js reads this link form).
     This is what keeps a result openable rather than leaving a control that
     does nothing. */
  if (ores) ores.addEventListener("click", function (ev) {
    var b = ev.target.closest ? ev.target.closest("button[data-open]") : null;
    if (!b) return;
    var id = b.getAttribute("data-open");
    location.href = "/apex-solar-kiss/consciousness-free-will/map/" + "#" + encodeURIComponent(id);
  });

})();
