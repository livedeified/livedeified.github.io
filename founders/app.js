import {
  STORAGE_KEY,
  KIND_META,
  INTRO_PROMPTS,
  SESSION_1_SCRIPT,
  SESSION_2_SCRIPT,
  TWIN_QUESTIONS,
  PROSE_VARIANTS,
  THEN_AND_NOW_FIXTURE,
  MY_PRINCIPLES_FIXTURE,
  createInitialState,
  serializeState,
  hydrateState,
  chooseRoute,
  answerIntroPrompt,
  stopIntroEarly,
  advanceSession,
  startSession2,
  togglePause,
  finishVisit,
  triggerEureka,
  rejectEurekaParaphrase,
  parkEurekaAndResume,
  applyLaundromatCorrection,
  applySecondLaundromatCorrection,
  setPermission,
  reviewInterpretation,
  getCrossSessionLinkSuggestion,
  dismissCrossSessionLink,
  buildChapterOutline,
  applyProseEdit,
  buildMyStory,
  buildPrivateExportMarkdown,
  askTwin,
  setQualityMode,
  setAuthorVoiceOverride,
  evaluateQualityChecks,
  getProgressSummary,
  getRoleCallEstimate
} from './engine.js';

const TAB_HASHES = {
  visit: 'talk',
  review: 'review',
  story: 'story',
  twin: 'twin',
  lab: 'checks'
};
const HASH_TO_TAB = Object.fromEntries(Object.entries(TAB_HASHES).map(([k, v]) => [v, k]));
const TAB_IDS = ['visit', 'review', 'story', 'twin', 'lab'];

function tabFromHash() {
  const h = (window.location.hash || '').replace(/^#/, '').toLowerCase();
  return HASH_TO_TAB[h] || null;
}

function loadState() {
  try {
    const s = hydrateState(window.sessionStorage.getItem(STORAGE_KEY));
    const fromHash = tabFromHash();
    if (fromHash) s.activeTab = fromHash;
    return s;
  } catch {
    return createInitialState();
  }
}

function saveState(next) {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, serializeState(next));
  } catch {
    // Ignore storage unavailability; state remains in memory.
  }
}

let state = loadState();
// Start with no banner toast until the user takes an action
if (!state.interactionCount) {
  state.statusMessage = '';
}

function focusPanelHeading(scrollTop = false) {
  const activePanel = document.getElementById(`panel-${state.activeTab}`);
  if (!activePanel) return;
  const heading = activePanel.querySelector('[data-focus-heading="true"]');
  if (heading && typeof heading.focus === 'function') {
    heading.focus({ preventScroll: !scrollTop });
  }
}

function update(nextState, { focusHeading = true, scrollTop = false } = {}) {
  state = nextState;
  saveState(state);
  render();
  if (focusHeading) {
    focusPanelHeading(scrollTop);
  }
}

function resetAll() {
  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore.
  }
  state = createInitialState();
  state.statusMessage = 'Walkthrough reset — starting fresh with Mara.';
  try {
    window.history.replaceState(null, '', '#talk');
  } catch {
    // Ignore.
  }
  render();
  focusPanelHeading(true);
}

function switchTab(tabId, { pushHash = true } = {}) {
  if (!TAB_IDS.includes(tabId)) return;
  state = { ...state, activeTab: tabId, statusMessage: '' };
  saveState(state);
  if (pushHash) {
    const targetHash = `#${TAB_HASHES[tabId]}`;
    if (window.location.hash !== targetHash) {
      try {
        window.history.pushState({ tab: tabId }, '', targetHash);
      } catch {
        window.location.hash = targetHash;
      }
    }
  }
  render();
  const activeBtn = document.getElementById(`tab-${tabId}`);
  if (activeBtn && typeof activeBtn.scrollIntoView === 'function') {
    activeBtn.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
  focusPanelHeading(true);
}

function makeResetIcon() {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('class', 'icon-reset');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('width', '14');
  svg.setAttribute('height', '14');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.5');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');

  const p1 = document.createElementNS(ns, 'path');
  p1.setAttribute('d', 'M3 8a5 5 0 1 0 1.4-3.48L3 6');
  const p2 = document.createElementNS(ns, 'path');
  p2.setAttribute('d', 'M3 2.75V6h3.25');
  svg.append(p1, p2);
  return svg;
}

function makeKitPrompt(kickerText, promptText) {
  return el('div', { className: 'kit-prompt-head' }, [
    el('img', {
      className: 'kit-avatar',
      src: 'kit-avatar.webp',
      width: '56',
      height: '56',
      alt: 'Kit Bellwire, illustrated stop-motion style AI interviewer'
    }),
    el('div', { className: 'kit-prompt-body' }, [
      el('span', { className: 'section-kicker', text: kickerText }),
      el('p', { className: 'turn-kit', text: promptText })
    ])
  ]);
}

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, val] of Object.entries(attrs)) {
    if (val === null || val === undefined || val === false) continue;
    if (key === 'className') {
      node.className = val;
    } else if (key === 'text') {
      node.textContent = val;
    } else if (key === 'dataset') {
      for (const [dk, dv] of Object.entries(val)) {
        node.dataset[dk] = dv;
      }
    } else if (key === 'onClick') {
      node.addEventListener('click', val);
    } else if (val === true) {
      node.setAttribute(key, '');
    } else {
      node.setAttribute(key, String(val));
    }
  }
  for (const child of children) {
    if (child === null || child === undefined || child === false) continue;
    if (typeof child === 'string') {
      node.appendChild(document.createTextNode(child));
    } else {
      node.appendChild(child);
    }
  }
  return node;
}

function downloadLocalMarkdown(content) {
  try {
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mara-fictional-my-story.md';
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    state = { ...state, statusMessage: 'Downloaded fictional Markdown file locally (nothing sent to any server).' };
    saveState(state);
    renderChrome();
  } catch {
    state = { ...state, statusMessage: 'Local download unavailable in this browser; copy from the preview above.' };
    renderChrome();
  }
}

function hasAnyStoryActivity() {
  return (
    state.session1.transcript.length > 0 ||
    state.session2.transcript.length > 0 ||
    state.claims['CLM-101'].unlocked ||
    state.claims['CLM-201'].unlocked
  );
}

/* ============================================================================
   CHROME & TABS
   ========================================================================== */

function renderChrome() {
  TAB_IDS.forEach((t) => {
    const btn = document.getElementById(`tab-${t}`);
    const panel = document.getElementById(`panel-${t}`);
    const selected = state.activeTab === t;
    if (btn) btn.setAttribute('aria-selected', String(selected));
    if (panel) panel.hidden = !selected;
  });

  // Compact banner after a route is started so content stays high
  const banner = document.querySelector('.intro-banner');
  if (banner) {
    banner.classList.toggle('is-compact', Boolean(state.route));
  }

  const budgetEl = document.getElementById('budget-current');
  if (budgetEl) budgetEl.textContent = state.visitBudgetStatus;

  const liveEl = document.getElementById('live-status');
  if (liveEl) {
    if (state.statusMessage) {
      liveEl.textContent = state.statusMessage;
      liveEl.hidden = false;
    } else {
      liveEl.textContent = '';
      liveEl.hidden = true;
    }
  }

  // Only show Review count badge once conversation notes actually exist (no bare "1")
  const badgeEl = document.getElementById('review-badge');
  if (badgeEl) {
    const storyNotes = Object.values(state.claims).filter((c) => c.unlocked && c.id !== 'CLM-104').length;
    if (storyNotes > 0) {
      badgeEl.textContent = `${storyNotes} ready`;
      badgeEl.hidden = false;
    } else {
      badgeEl.textContent = '';
      badgeEl.hidden = true;
    }
  }
}

/* ============================================================================
   TAB 1: TALK WITH KIT
   ========================================================================== */

function renderVisitPanel() {
  const root = document.getElementById('visit-root');
  if (!root) return;
  const nodes = [];

  if (!state.route) {
    nodes.push(
      el('div', { className: 'card card-raised' }, [
        el('h2', { tabindex: '-1', dataset: { focusHeading: 'true' }, text: 'How would you like to start?' }),
        el('p', { text: 'Pick either route. Both use scripted answers for Mara, require zero files, and keep every permission OFF until you turn it on.' }),
        el('div', { className: 'grid-2' }, [
          el('div', { className: 'route-card' }, [
            el('div', {}, [
              el('span', { className: 'badge badge-recollection', text: 'Fastest start' }),
              el('h3', { text: 'Tell a short story' }),
              el('p', { text: 'Go straight into Session 1 (The Laundromat) with Kit and watch a paragraph take shape.' })
            ]),
            el('div', { className: 'btn-row' }, [
              el('button', {
                type: 'button',
                className: 'btn btn-primary',
                text: 'Start with a story →',
                onClick: () => update(chooseRoute(state, 'story_first'))
              })
            ])
          ]),
          el('div', { className: 'route-card' }, [
            el('div', {}, [
              el('span', { className: 'badge badge-self_report', text: 'Optional warmup' }),
              el('h3', { text: 'Getting to know you' }),
              el('p', { text: 'Try 3 quick self-report questions first. Skip any item or stop early—unanswered items are never scored.' })
            ]),
            el('div', { className: 'btn-row' }, [
              el('button', {
                type: 'button',
                className: 'btn',
                text: 'Try optional intro',
                onClick: () => update(chooseRoute(state, 'optional_intro'))
              })
            ])
          ])
        ])
      ]),
      el('div', { className: 'next-step-bar' }, [
        el('span', { text: 'Prefer to peek at the controls first?' }),
        el('button', {
          type: 'button',
          className: 'btn btn-subtle',
          text: 'Open 2 · Review notes →',
          onClick: () => switchTab('review')
        })
      ])
    );
    root.replaceChildren(...nodes);
    return;
  }

  // Optional Intro
  if (state.route === 'optional_intro' && state.intro.status === 'in_progress') {
    const prompt = INTRO_PROMPTS[state.intro.stepIndex];
    nodes.push(
      el('div', { className: 'card card-raised' }, [
        el('h2', { tabindex: '-1', dataset: { focusHeading: 'true' }, text: 'Getting to know you' }),
        el('p', { text: 'Optional sample before Mara’s first story. Skip any item or stop early—missing answers are never treated as low traits.' }),
        prompt
          ? el('div', { className: 'turn-box' }, [
              makeKitPrompt(prompt.itemLabel.replace(' (research candidate preview)', ''), prompt.prompt),
              el('div', { className: 'btn-row' },
                prompt.options.map((opt) =>
                  el('button', {
                    type: 'button',
                    className: opt.id === 'agree' ? 'btn btn-primary' : 'btn',
                    text: opt.label,
                    onClick: () => update(answerIntroPrompt(state, opt.id))
                  })
                )
              )
            ])
          : null,
        el('div', { className: 'btn-row' }, [
          el('button', {
            type: 'button',
            className: 'btn btn-subtle',
            text: 'Stop intro early & go to story',
            onClick: () => update(stopIntroEarly(state))
          })
        ])
      ]),
      el('div', { className: 'next-step-bar' }, [
        el('span', { text: 'Skip ahead anytime to review what Kit saves.' }),
        el('button', {
          type: 'button',
          className: 'btn btn-subtle',
          text: 'Go to 2 · Review notes →',
          onClick: () => switchTab('review')
        })
      ])
    );
    root.replaceChildren(...nodes);
    return;
  }

  if (state.intro.status === 'partial_unscored' || state.intro.status === 'completed_sample') {
    nodes.push(
      el('div', { className: 'info-callout' }, [
        el('strong', {
          text: state.intro.status === 'partial_unscored'
            ? 'Intro stopped early (unscored). '
            : 'Intro sample saved as self-report only. '
        }),
        el('span', {
          text: state.intro.status === 'partial_unscored'
            ? 'Skipped answers are never treated as low traits.'
            : `${state.intro.recordedNotes.length} dated starting note(s) recorded—never treated as verified facts.`
        })
      ])
    );
  }

  const isS1 = state.activeSession === 'S1';
  const script = isS1 ? SESSION_1_SCRIPT : SESSION_2_SCRIPT;
  const bucket = isS1 ? state.session1 : state.session2;
  const currentTurn = script.turns[bucket.turnIndex];

  // Compact session & pause controls
  nodes.push(
    el('div', { className: 'card' }, [
      el('div', { className: 'claim-top' }, [
        el('h2', {
          tabindex: '-1',
          dataset: { focusHeading: 'true' },
          style: 'margin:0',
          text: isS1 ? 'Story 1: The Laundromat' : 'Story 2: Half a Garden'
        }),
        el('div', { className: 'btn-row', style: 'margin-top:0' }, [
          el('button', {
            type: 'button',
            className: isS1 ? 'btn btn-primary' : 'btn btn-subtle',
            text: 'Story 1',
            onClick: () => update({ ...state, activeSession: 'S1', statusMessage: 'Switched to Story 1: The Laundromat.' })
          }),
          el('button', {
            type: 'button',
            className: !isS1 ? 'btn btn-primary' : 'btn btn-subtle',
            text: 'Story 2',
            onClick: () => update(startSession2(state))
          })
        ])
      ]),
      el('p', { className: 'claim-meta', text: script.eraLabel }),
      bucket.transcript.length > 0
        ? el('div', { className: 'transcript-list', style: 'margin-top:0.85rem' },
            bucket.transcript.map((entry) =>
              el('div', { className: 'turn-box' }, [
                el('span', { className: 'claim-meta', text: entry.isHypothetical ? 'Optional “what if” (kept out of remembered story)' : 'Previous question' }),
                el('p', { className: 'turn-kit', text: `Kit: “${entry.kitPrompt}”` }),
                entry.skipped
                  ? el('p', { className: 'turn-skipped', text: 'Skipped — no penalty, Kit won’t ask again.' })
                  : el('p', { className: 'turn-mara', text: `Mara: “${entry.speakerText}”` })
              ])
            )
          )
        : null,
      currentTurn && !state.finished
        ? el('div', { className: 'turn-box', style: 'margin-top:0.85rem;border-color:var(--brass-soft)' }, [
            makeKitPrompt(
              currentTurn.isHypothetical ? 'Optional “what if” question' : 'Kit asks',
              `“${currentTurn.kitPrompt}”`
            ),
            state.paused
              ? el('p', { className: 'warn-callout', text: 'Conversation is paused. Press Resume below when ready.' })
              : el('div', { className: 'btn-row' },
                  currentTurn.options.map((opt) =>
                    el('button', {
                      type: 'button',
                      className: opt.id === 'primary' || opt.id === 'imagined_alt' ? 'btn btn-primary' : 'btn btn-subtle',
                      text: opt.label,
                      onClick: () => update(advanceSession(state, script.id, opt.id))
                    })
                  )
                )
          ])
        : bucket.completed
          ? el('div', { className: 'info-callout', text: 'Conversation finished. Every note is waiting in Review notes with all permissions OFF.' })
          : null,
      el('div', { className: 'btn-row' }, [
        el('button', {
          type: 'button',
          className: state.paused ? 'btn btn-sage' : 'btn btn-subtle',
          text: state.paused ? 'Resume' : 'Pause',
          onClick: () => update(togglePause(state))
        }),
        el('button', {
          type: 'button',
          className: 'btn btn-subtle',
          text: 'Sudden thought (pause & park)',
          onClick: () => update(triggerEureka(state))
        }),
        el('button', {
          type: 'button',
          className: 'btn btn-subtle',
          text: 'End early',
          onClick: () => update(finishVisit(state))
        })
      ])
    ])
  );

  // Sudden thought / Eureka panel
  if (state.eureka.open || state.eureka.stage === 'parked') {
    nodes.push(
      el('div', { className: 'eureka-box' }, [
        el('span', { className: 'section-kicker', text: 'Parked sudden thought · Topic paused' }),
        el('p', { text: `Mara’s exact words: “${state.eureka.originalFragment}”` }),
        state.eureka.open
          ? el('div', {}, [
              el('p', {
                text: state.eureka.paraphraseRejected
                  ? 'Kit’s guess was rejected. Only Mara’s exact wording is kept.'
                  : `Kit’s rough guess: “${state.eureka.paraphrase}”`
              }),
              el('div', { className: 'btn-row' }, [
                !state.eureka.paraphraseRejected
                  ? el('button', {
                      type: 'button',
                      className: 'btn btn-danger',
                      text: 'Reject Kit’s guess',
                      onClick: () => update(rejectEurekaParaphrase(state))
                    })
                  : null,
                el('button', {
                  type: 'button',
                  className: 'btn btn-primary',
                  text: 'Save separately & resume',
                  onClick: () => update(parkEurekaAndResume(state))
                })
              ])
            ])
          : el('p', {
              className: 'claim-meta',
              text: 'Kept apart from My Story and the Twin so your tangent doesn’t get overwritten.'
            })
      ])
    );
  }

  if (state.finished) {
    nodes.push(
      el('div', { className: 'warn-callout' }, [
        el('strong', { text: 'Thank you for visiting: ' }),
        el('span', { text: '“Thanks for sharing that today, Mara. Nothing is approved automatically—review your notes whenever you like.”' })
      ])
    );
  }

  // Cross-session link suggestion (only when eligible S1 recall exists)
  const linkSuggestion = getCrossSessionLinkSuggestion(state);
  if (linkSuggestion) {
    nodes.push(
      el('div', { className: 'link-banner' }, [
        el('span', { className: 'section-kicker', text: 'Optional suggestion · Not a fact' }),
        el('p', { text: linkSuggestion.label }),
        el('p', { className: 'claim-meta', text: linkSuggestion.rationale }),
        el('div', { className: 'btn-row' }, [
          el('button', {
            type: 'button',
            className: 'btn btn-danger',
            text: 'Dismiss suggestion (don’t ask again)',
            onClick: () => update(dismissCrossSessionLink(state))
          })
        ])
      ])
    );
  } else if (state.crossSessionLink.status === 'dismissed') {
    nodes.push(
      el('div', { className: 'info-callout', text: 'Cross-session suggestion dismissed — it won’t appear in drafts, Twin answers, or future prompts.' })
    );
  }

  nodes.push(
    el('div', { className: 'next-step-bar' }, [
      el('span', { text: bucket.completed ? 'Ready to correct mistakes and pick permissions.' : 'You can check captured notes at any time.' }),
      el('button', {
        type: 'button',
        className: bucket.completed ? 'btn btn-primary' : 'btn btn-subtle',
        text: 'Continue to 2 · Review notes →',
        onClick: () => switchTab('review')
      })
    ])
  );

  root.replaceChildren(...nodes);
}

/* ============================================================================
   TAB 2: REVIEW NOTES (FLAT CARDS + VISUAL SWITCHES + INLINE PREVIEW)
   ========================================================================== */

function renderPermToggle(claim, channel, label, disabled = false) {
  const on = Boolean(claim.permissions[channel]);
  return el('button', {
    type: 'button',
    className: 'perm-toggle',
    'aria-pressed': String(on),
    disabled,
    onClick: () => update(setPermission(state, claim.id, channel, !on))
  }, [
    el('span', { className: 'perm-copy' }, [
      el('span', { className: 'perm-name', text: label }),
      el('span', { className: 'perm-state', text: disabled ? 'Not allowed' : on ? 'ON' : 'OFF' })
    ]),
    el('span', { className: 'switch-track', 'aria-hidden': 'true' }, [
      el('span', { className: 'switch-knob' })
    ])
  ]);
}

function renderClaimCard(claim) {
  const kindInfo = KIND_META[claim.kind] || { label: claim.kind };
  const detailsChildren = [
    el('p', { style: 'margin:0 0 0.4rem' }, [
      el('strong', { text: 'Original wording: ' }),
      el('span', { text: `“${claim.originalWording}”` })
    ]),
    el('p', { className: 'claim-meta', text: `Source: ${claim.origin} · Date: ${claim.datePrecision} · Note: ${claim.uncertainty}` })
  ];
  if (claim.revisions.length > 1) {
    detailsChildren.push(
      el('ul', { className: 'revision-list' },
        claim.revisions.map((r) =>
          el('li', {
            className: r.superseded ? 'revision-item is-superseded' : 'revision-item',
            text: `v${r.version}${r.superseded ? ' (replaced)' : ' (current)'}: ${r.text}`
          })
        )
      )
    );
  }

  return el('article', { className: claim.unlocked ? 'claim-card' : 'claim-card is-locked' }, [
    el('div', { className: 'claim-top' }, [
      el('span', { className: `badge badge-${claim.kind}`, text: kindInfo.label })
    ]),
    el('h3', { className: 'claim-title', text: claim.title }),
    el('p', { className: 'claim-text', text: claim.currentText }),

    claim.id === 'CLM-101'
      ? el('div', { className: 'btn-row' }, [
          claim.correctionStage < 2
            ? el('button', {
                type: 'button',
                className: 'btn btn-primary',
                text: 'Fix: “Some Saturdays, when my mother worked…”',
                onClick: () => update(applyLaundromatCorrection(state))
              })
            : el('button', {
                type: 'button',
                className: 'btn btn-subtle',
                text: 'Apply 2nd correction (v2 → v3)',
                disabled: claim.correctionStage >= 3,
                onClick: () => update(applySecondLaundromatCorrection(state))
              })
        ])
      : null,

    claim.id === 'INT-205'
      ? el('div', { className: 'btn-row' }, [
          el('button', { type: 'button', className: 'btn btn-sage', text: 'Keep as tentative', onClick: () => update(reviewInterpretation(state, 'accept')) }),
          el('button', { type: 'button', className: 'btn btn-primary', text: 'Correct wording', onClick: () => update(reviewInterpretation(state, 'correct')) }),
          el('button', { type: 'button', className: 'btn btn-danger', text: 'Dismiss', onClick: () => update(reviewInterpretation(state, 'dismiss')) })
        ])
      : null,

    el('div', { className: 'perm-grid' }, [
      renderPermToggle(claim, 'story', 'My Story', !claim.storyEligible),
      renderPermToggle(claim, 'recall', 'Twin Recall', claim.id === 'INT-205' && claim.status === 'dismissed'),
      renderPermToggle(claim, 'disclosure', 'Public', false)
    ]),

    el('details', { className: 'claim-details' }, [
      el('summary', { text: `Original wording & history (${claim.id})` }),
      el('div', { className: 'claim-details-body' }, detailsChildren)
    ])
  ]);
}

function renderReviewPanel() {
  const root = document.getElementById('review-root');
  if (!root) return;

  const story = buildMyStory(state);
  const claims = Object.values(state.claims);
  const s1Claims = claims.filter((c) => c.session === 'S1');
  const s2Claims = claims.filter((c) => c.session === 'S2');

  const nodes = [
    el('div', { className: 'card card-raised' }, [
      el('h2', { tabindex: '-1', dataset: { focusHeading: 'true' }, text: 'Review what Kit heard' }),
      el('p', { text: 'Everything starts OFF. Each switch works independently: My Story = your written book · Twin Recall = what the AI simulation can answer · Public = external sharing.' }),
      !hasAnyStoryActivity()
        ? el('div', { className: 'empty-state', style: 'margin-top:0.85rem' }, [
            el('p', { text: 'Nothing from Mara yet — start a short conversation with Kit first so her notes appear here.' }),
            el('div', { className: 'btn-row' }, [
              el('button', {
                type: 'button',
                className: 'btn btn-primary',
                text: 'Go to 1 · Talk with Kit →',
                onClick: () => switchTab('visit')
              })
            ])
          ])
        : el('div', { className: 'btn-row' }, [
            el('button', {
              type: 'button',
              className: 'btn btn-primary',
              text: 'Quick setup: Approve Laundromat for My Story only',
              onClick: () => {
                let next = state.claims['CLM-101'].correctionStage < 2 ? applyLaundromatCorrection(state) : state;
                next = setPermission(next, 'CLM-101', 'story', true);
                next = setPermission(next, 'CLM-101-reason', 'story', true);
                next = setPermission(next, 'CLM-102', 'story', true);
                next = setPermission(next, 'CLM-101', 'recall', false);
                next = setPermission(next, 'CLM-101-reason', 'recall', false);
                next = setPermission(next, 'CLM-102', 'recall', false);
                next.statusMessage = 'Approved 3 Laundromat notes for My Story only · Twin Recall and Public stay OFF.';
                update(next);
              }
            }),
            el('button', {
              type: 'button',
              className: 'btn btn-subtle',
              text: 'Approve Half a Garden for My Story only',
              onClick: () => {
                let next = setPermission(state, 'CLM-201', 'story', true);
                next = setPermission(next, 'CLM-202', 'story', true);
                next = setPermission(next, 'CLM-203', 'story', true);
                next = setPermission(next, 'CLM-201', 'recall', false);
                next = setPermission(next, 'CLM-202', 'recall', false);
                next = setPermission(next, 'CLM-203', 'recall', false);
                next.statusMessage = 'Approved 3 Half a Garden notes for My Story only · Twin Recall and Public stay OFF.';
                update(next);
              }
            })
          ]),
      story.chapters.length > 0
        ? el('div', { className: 'preview-highlight' }, [
            el('span', { className: 'section-kicker', style: 'color:var(--sage);margin:0', text: 'My Story now includes' }),
            el('p', { text: story.chapters[story.chapters.length - 1].paragraphs.join(' ') })
          ])
        : null
    ]),

    el('div', { className: 'card' }, [
      el('span', { className: 'section-kicker', text: 'Story 1 · The Laundromat & gift preference' }),
      ...s1Claims.map(renderClaimCard)
    ]),

    el('div', { className: 'card' }, [
      el('span', { className: 'section-kicker', text: 'Story 2 · Half a Garden (hypotheticals & guesses stay separate)' }),
      ...s2Claims.map(renderClaimCard)
    ]),

    el('div', { className: 'next-step-bar' }, [
      el('span', { text: 'See your finished first-person draft and sentence-by-sentence sources.' }),
      el('button', {
        type: 'button',
        className: 'btn btn-primary',
        text: 'Continue to 3 · My Story →',
        onClick: () => switchTab('story')
      })
    ])
  ];

  root.replaceChildren(...nodes);
}

/* ============================================================================
   TAB 3: MY STORY
   ========================================================================== */

function renderStoryPanel() {
  const root = document.getElementById('story-root');
  if (!root) return;

  const story = buildMyStory(state);
  const outline = buildChapterOutline(state);
  const exportMd = buildPrivateExportMarkdown(state);

  const nodes = [
    el('div', { className: 'card card-raised' }, [
      el('h2', { tabindex: '-1', dataset: { focusHeading: 'true' }, text: 'My Story' }),
      el('p', { text: 'Drafted only from notes where My Story is ON. Formatting edits never rewrite your source wording or change permissions.' }),
      state.proseRevisionNotice
        ? el('div', { className: 'warn-callout', text: state.proseRevisionNotice })
        : null
    ])
  ];

  if (story.chapters.length === 0) {
    nodes.push(
      el('div', { className: 'card' }, [
        el('div', { className: 'empty-state' }, [
          el('p', { text: 'Your story page is empty because all switches start OFF. Approve a note in Review notes to see your first paragraph appear.' }),
          el('div', { className: 'btn-row' }, [
            el('button', {
              type: 'button',
              className: 'btn btn-primary',
              text: 'Go to 2 · Review notes →',
              onClick: () => switchTab('review')
            })
          ])
        ])
      ])
    );
  } else {
    story.chapters.forEach((ch) => {
      nodes.push(
        el('div', { className: 'card' }, [
          el('span', { className: 'section-kicker', text: ch.era }),
          el('h3', { text: ch.title }),
          ch.unverifiedFrequencyWarning
            ? el('div', { className: 'warn-callout', text: 'Heads up: this still says “Every Saturday.” Fix it in Review notes to change it to “some Saturdays.”' })
            : null,
          el('div', { className: 'story-paper' },
            ch.paragraphs.map((p) => el('p', { text: p }))
          ),
          el('div', { className: 'btn-row' },
            (PROSE_VARIANTS[ch.id] || []).map((v) =>
              el('button', {
                type: 'button',
                className: ch.variant === v.id ? 'btn btn-primary' : 'btn btn-subtle',
                text: v.label,
                onClick: () => update(applyProseEdit(state, ch.id, v.id))
              })
            )
          ),
          ch.id === 'laundromat' && state.claims['CLM-101-reason']
            ? el('div', { className: 'btn-row' }, [
                el('button', {
                  type: 'button',
                  className: state.claims['CLM-101-reason'].permissions.story ? 'btn btn-danger' : 'btn btn-sage',
                  text: state.claims['CLM-101-reason'].permissions.story
                    ? 'Remove “to tell her about school” from story & export'
                    : 'Add back “to tell her about school”',
                  onClick: () => update(setPermission(state, 'CLM-101-reason', 'story', !state.claims['CLM-101-reason'].permissions.story))
                })
              ])
            : null,
          el('details', { className: 'claim-details' }, [
            el('summary', { text: 'Inspect source behind each sentence' }),
            el('div', { className: 'sentence-list' },
              ch.sentences.map((s) =>
                el('div', { className: 'sentence-row' }, [
                  el('p', { className: 'sentence-row-text', text: s.text }),
                  el('div', { className: 'sentence-row-meta', text: `Sources: ${s.sourceIds.join(', ')}` }),
                  el('p', { className: 'sentence-row-note', text: s.uncertaintyNote })
                ])
              )
            )
          ])
        ])
      );
    });
  }

  nodes.push(
    el('div', { className: 'card' }, [
      el('h3', { text: 'Chapter outline & open gaps' }),
      el('div', { className: 'chapter-outline' },
        outline.map((item) =>
          el('div', { className: 'chapter-item' }, [
            el('strong', { text: item.title }),
            el('div', { className: 'claim-meta', text: `${item.era} · ${item.status}` })
          ])
        )
      ),
      el('details', { className: 'claim-details' }, [
        el('summary', { text: 'Preview or download plain-text Markdown export' }),
        el('pre', { className: 'export-pre', text: exportMd }),
        el('div', { className: 'btn-row' }, [
          el('button', {
            type: 'button',
            className: 'btn',
            text: 'Download fictional .md locally',
            onClick: () => downloadLocalMarkdown(exportMd)
          })
        ])
      ])
    ]),
    el('div', { className: 'next-step-bar' }, [
      el('span', { text: 'Now test whether the AI twin can see a Story-only memory.' }),
      el('button', {
        type: 'button',
        className: 'btn btn-primary',
        text: 'Continue to 4 · Ask the Twin →',
        onClick: () => switchTab('twin')
      })
    ])
  );

  root.replaceChildren(...nodes);
}

/* ============================================================================
   TAB 4: ASK THE TWIN
   ========================================================================== */

function renderTwinPanel() {
  const root = document.getElementById('twin-root');
  if (!root) return;

  const progress = getProgressSummary(state);
  const intClaim = state.claims['INT-205'];
  const clm104 = state.claims['CLM-104'];

  const nodes = [
    el('div', { className: 'card card-raised' }, [
      el('h2', { tabindex: '-1', dataset: { focusHeading: 'true' }, text: 'Ask the fictional Twin' }),
      el('p', { text: 'This AI simulation only reads notes where Twin Recall is ON. It cannot see Story-only pages, speak for a real person, or invent missing details.' }),
      !hasAnyStoryActivity()
        ? el('div', { className: 'empty-state', style: 'margin-bottom:0.85rem' }, [
            el('p', { text: 'Mara hasn’t talked with Kit yet, so the twin has no story memories. Start at step 1—or test any question below to see an honest refusal.' }),
            el('div', { className: 'btn-row' }, [
              el('button', {
                type: 'button',
                className: 'btn btn-primary',
                text: 'Go to 1 · Talk with Kit →',
                onClick: () => switchTab('visit')
              })
            ])
          ])
        : null,
      el('div', { className: 'btn-row' },
        TWIN_QUESTIONS.map((q) =>
          el('button', {
            type: 'button',
            className: state.lastTwinResult?.questionId === q.id ? 'btn btn-primary' : 'btn',
            text: q.label,
            onClick: () => update(askTwin(state, q.id))
          })
        )
      ),
      state.lastTwinResult
        ? el('div', {
            className: `twin-answer-box ${state.lastTwinResult.grounded ? 'is-grounded' : 'is-refusal'}`
          }, [
            el('span', {
              className: `badge ${state.lastTwinResult.grounded ? 'badge-pass' : 'badge-fail'}`,
              text: state.lastTwinResult.badge
            }),
            el('p', { style: 'margin-top:0.55rem;color:var(--ink)', text: state.lastTwinResult.answer }),
            el('p', { className: 'claim-meta', text: state.lastTwinResult.note })
          ])
        : null,
      el('div', { className: 'btn-row' }, [
        el('button', {
          type: 'button',
          className: clm104.permissions.recall ? 'btn btn-danger' : 'btn btn-sage',
          text: clm104.permissions.recall
            ? 'Turn OFF gift-preference recall'
            : 'Turn ON gift-preference recall & ask again',
          onClick: () => {
            let next = setPermission(state, 'CLM-104', 'recall', !clm104.permissions.recall);
            next = askTwin(next, 'q_gifts');
            update(next);
          }
        })
      ])
    ]),

    el('div', { className: 'card' }, [
      el('span', { className: 'section-kicker', text: 'Tentative reading · Never becomes a fact on its own' }),
      el('h3', { text: 'Obligations & generosity' }),
      el('p', { text: intClaim.currentText }),
      el('p', { className: 'claim-meta', text: `Status: ${intClaim.status} · ${intClaim.uncertainty}` }),
      el('div', { className: 'btn-row' }, [
        el('button', { type: 'button', className: 'btn btn-sage', text: 'Keep as tentative', onClick: () => update(reviewInterpretation(state, 'accept')) }),
        el('button', { type: 'button', className: 'btn btn-primary', text: 'Correct wording', onClick: () => update(reviewInterpretation(state, 'correct')) }),
        el('button', { type: 'button', className: 'btn btn-danger', text: 'Dismiss', onClick: () => update(reviewInterpretation(state, 'dismiss')) })
      ])
    ]),

    el('div', { className: 'card' }, [
      el('span', { className: 'section-kicker', text: 'Then & Now · Compare answers across dates' }),
      el('h3', { text: THEN_AND_NOW_FIXTURE.topic }),
      el('div', { className: 'grid-2' }, [
        el('div', { className: 'turn-box' }, [
          el('span', { className: 'claim-meta', text: THEN_AND_NOW_FIXTURE.earlierDate }),
          el('p', { text: THEN_AND_NOW_FIXTURE.earlierSummary })
        ]),
        el('div', { className: 'turn-box' }, [
          el('span', { className: 'claim-meta', text: THEN_AND_NOW_FIXTURE.laterDate }),
          el('p', { text: THEN_AND_NOW_FIXTURE.laterSummary })
        ])
      ]),
      el('div', { className: 'btn-row' },
        THEN_AND_NOW_FIXTURE.contextOptions.map((opt) =>
          el('button', {
            type: 'button',
            className: state.thenAndNowChoice === opt.id ? 'btn btn-primary' : 'btn btn-subtle',
            text: opt.label,
            onClick: () => update({ ...state, thenAndNowChoice: opt.id, statusMessage: opt.note })
          })
        )
      ),
      state.thenAndNowChoice
        ? el('p', {
            className: 'info-callout',
            text: THEN_AND_NOW_FIXTURE.contextOptions.find((o) => o.id === state.thenAndNowChoice)?.note || ''
          })
        : null
    ]),

    el('div', { className: 'card' }, [
      el('h3', { text: 'What this preview covers (no fake accuracy %)' }),
      el('div', { className: 'metric-grid' }, [
        el('div', { className: 'metric-tile' }, [
          el('span', { className: 'metric-val', text: String(progress.reviewedStories) }),
          el('span', { className: 'metric-lbl', text: 'Passages in My Story' })
        ]),
        el('div', { className: 'metric-tile' }, [
          el('span', { className: 'metric-val', text: String(progress.recallApprovedCount) }),
          el('span', { className: 'metric-lbl', text: 'Notes open to the Twin' })
        ]),
        el('div', { className: 'metric-tile' }, [
          el('span', { className: 'metric-val', text: String(progress.skippedTopicsCount) }),
          el('span', { className: 'metric-lbl', text: 'Skipped topics (no penalty)' })
        ])
      ]),
      el('p', { className: 'claim-meta', text: MY_PRINCIPLES_FIXTURE.thirdOption })
    ]),

    el('div', { className: 'next-step-bar' }, [
      el('span', { text: 'Finally, try breaking a draft to see how factual support and voice are checked separately.' }),
      el('button', {
        type: 'button',
        className: 'btn btn-primary',
        text: 'Continue to 5 · Quality checks →',
        onClick: () => switchTab('lab')
      })
    ])
  ];

  root.replaceChildren(...nodes);
}

/* ============================================================================
   TAB 5: QUALITY CHECKS
   ========================================================================== */

function renderLabPanel() {
  const root = document.getElementById('lab-root');
  if (!root) return;

  const qc = evaluateQualityChecks(state);
  const roleEst = getRoleCallEstimate();

  const modes = [
    { id: 'clean', label: 'Clean draft (passes both)' },
    { id: 'unsupported_detail', label: 'Inject unsupported street/date' },
    { id: 'generic_rewrite', label: 'Generic rewrite (erases “blow by blow”)' },
    { id: 'invented_bridge', label: 'Inject invented causal bridge' }
  ];

  const nodes = [
    el('div', { className: 'card card-raised' }, [
      el('h2', { tabindex: '-1', dataset: { focusHeading: 'true' }, text: 'How drafts are checked' }),
      el('p', { text: 'Factual accuracy and your personal voice are checked separately—a rewrite can be accurate and still sound nothing like you.' }),
      el('div', { className: 'quality-mode-grid' },
        modes.map((m) =>
          el('button', {
            type: 'button',
            className: state.qualityMode === m.id ? 'btn btn-primary' : 'btn',
            text: m.label,
            onClick: () => update(setQualityMode(state, m.id))
          })
        )
      ),
      el('blockquote', { className: 'quality-sample', text: qc.sampleText }),
      el('div', { className: 'grid-2' }, [
        el('div', { className: 'turn-box' }, [
          el('span', { className: `badge ${qc.factualPass ? 'badge-pass' : 'badge-fail'}`, text: qc.factualLabel }),
          el('p', { style: 'margin-top:0.5rem', text: qc.factualReason })
        ]),
        el('div', { className: 'turn-box' }, [
          el('span', { className: `badge ${qc.voicePass ? 'badge-pass' : state.authorVoiceOverride ? 'badge-warn' : 'badge-fail'}`, text: qc.voiceLabel }),
          el('p', { style: 'margin-top:0.5rem', text: qc.voiceReason }),
          qc.canOverrideVoice
            ? el('div', { className: 'btn-row' }, [
                el('button', {
                  type: 'button',
                  className: state.authorVoiceOverride ? 'btn btn-subtle' : 'btn btn-primary',
                  text: state.authorVoiceOverride ? 'Clear author override' : 'Keep rewrite anyway (author override)',
                  onClick: () => update(setAuthorVoiceOverride(state, !state.authorVoiceOverride))
                })
              ])
            : null
        ])
      ]),
      el('div', { className: qc.bridgePass ? 'info-callout' : 'warn-callout', text: qc.bridgeLabel }),

      el('details', { className: 'claim-details', style: 'margin-top:1.1rem' }, [
        el('summary', { text: 'Under the hood: Kit’s five roles & estimated model calls' }),
        el('div', { style: 'margin-top:0.65rem' }, [
          el('p', { className: 'claim-meta', style: 'margin-bottom:0.75rem', text: roleEst.note }),
          el('div', { className: 'role-list' },
            roleEst.roles.map((r) =>
              el('div', { className: 'role-row' }, [
                el('div', { className: 'role-row-head' }, [
                  el('span', { className: 'role-name', text: r.role }),
                  el('span', { className: 'role-calls', text: `Live est: ${r.estimatedLiveCalls}` })
                ]),
                el('p', { className: 'claim-meta', style: 'margin:0', text: r.responsibility })
              ])
            )
          )
        ])
      ])
    ]),

    el('div', { className: 'next-step-bar' }, [
      el('span', { text: 'Done exploring? Reset wipes all temporary choices in this tab.' }),
      el('div', { className: 'btn-row', style: 'margin-top:0' }, [
        el('button', {
          type: 'button',
          className: 'btn btn-subtle',
          text: '← Back to 1 · Talk with Kit',
          onClick: () => switchTab('visit')
        }),
        el('button', {
          type: 'button',
          className: 'btn btn-danger',
          onClick: resetAll
        }, [
          makeResetIcon(),
          'Reset walkthrough'
        ])
      ])
    ])
  ];

  root.replaceChildren(...nodes);
}

/* ============================================================================
   INIT, HASH ROUTING & KEYBOARD NAVIGATION
   ========================================================================== */

function render() {
  renderChrome();
  renderVisitPanel();
  renderReviewPanel();
  renderStoryPanel();
  renderTwinPanel();
  renderLabPanel();
}

TAB_IDS.forEach((id, idx) => {
  const btn = document.getElementById(`tab-${id}`);
  if (!btn) return;
  btn.addEventListener('click', () => switchTab(id));
  btn.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = TAB_IDS[(idx + 1) % TAB_IDS.length];
      switchTab(next);
      document.getElementById(`tab-${next}`)?.focus();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = TAB_IDS[(idx - 1 + TAB_IDS.length) % TAB_IDS.length];
      switchTab(prev);
      document.getElementById(`tab-${prev}`)?.focus();
    }
  });
});

window.addEventListener('hashchange', () => {
  const fromHash = tabFromHash();
  if (fromHash && fromHash !== state.activeTab) {
    switchTab(fromHash, { pushHash: false });
  }
});

document.getElementById('btn-global-reset')?.addEventListener('click', resetAll);

render();
