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

function loadState() {
  try {
    return hydrateState(window.sessionStorage.getItem(STORAGE_KEY));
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

function update(nextState) {
  state = nextState;
  saveState(state);
  render();
}

function resetAll() {
  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore.
  }
  state = createInitialState();
  render();
  const firstTab = document.getElementById('tab-visit');
  if (firstTab) firstTab.focus();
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

function switchTab(tabId) {
  const valid = ['visit', 'review', 'story', 'twin', 'lab'];
  if (!valid.includes(tabId)) return;
  state = { ...state, activeTab: tabId };
  saveState(state);
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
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
    state = { ...state, statusMessage: 'Downloaded fictional Markdown file locally (no server involved).' };
    saveState(state);
    renderChrome();
  } catch {
    state = { ...state, statusMessage: 'Local file download is unavailable in this browser; use the preview above.' };
    renderChrome();
  }
}

/* ============================================================================
   CHROME & TABS
   ========================================================================== */

function renderChrome() {
  const tabs = ['visit', 'review', 'story', 'twin', 'lab'];
  tabs.forEach((t) => {
    const btn = document.getElementById(`tab-${t}`);
    const panel = document.getElementById(`panel-${t}`);
    const selected = state.activeTab === t;
    if (btn) btn.setAttribute('aria-selected', String(selected));
    if (panel) panel.hidden = !selected;
  });

  const budgetEl = document.getElementById('budget-current');
  if (budgetEl) budgetEl.textContent = state.visitBudgetStatus;

  const liveEl = document.getElementById('live-status');
  if (liveEl) liveEl.textContent = state.statusMessage;

  const badgeEl = document.getElementById('review-badge');
  if (badgeEl) {
    const unlocked = Object.values(state.claims).filter((c) => c.unlocked).length;
    badgeEl.textContent = String(unlocked);
  }
}

/* ============================================================================
   PANEL 1: VISIT WITH KIT
   ========================================================================== */

function renderVisitPanel() {
  const root = document.getElementById('visit-root');
  if (!root) return;
  const nodes = [];

  if (!state.route) {
    nodes.push(
      el('div', { className: 'card card-raised' }, [
        el('span', { className: 'section-kicker', text: 'Min 0–1 · Starting choice' }),
        el('h2', { text: 'How would you like to begin Mara’s fictional visit?' }),
        el('p', { text: 'Both routes use scripted answers, start with zero imported files, and leave every approval OFF by default. You can switch routes anytime with Reset.' }),
        el('div', { className: 'grid-2' }, [
          el('div', { className: 'route-card' }, [
            el('div', {}, [
              el('span', { className: 'badge badge-recollection', text: 'Route A · Default' }),
              el('h3', { text: 'Begin a story directly' }),
              el('p', { text: 'Jump straight into Session 1 (The Laundromat) with Kit. Best if you want a tangible passage right away without taking a questionnaire.' })
            ]),
            el('div', { className: 'btn-row' }, [
              el('button', {
                type: 'button',
                className: 'btn btn-primary',
                text: 'Start Story First (Route A)',
                onClick: () => update(chooseRoute(state, 'story_first'))
              })
            ])
          ]),
          el('div', { className: 'route-card' }, [
            el('div', {}, [
              el('span', { className: 'badge badge-self_report', text: 'Route B · Optional' }),
              el('h3', { text: '5-min Getting to Know You' }),
              el('p', { text: 'Try a short scripted sample inspired by the 20-item Mini-IPIP candidate. Skip items or stop early anytime — partial answers are never scored as low traits.' })
            ]),
            el('div', { className: 'btn-row' }, [
              el('button', {
                type: 'button',
                className: 'btn',
                text: 'Try Optional Intro (Route B)',
                onClick: () => update(chooseRoute(state, 'optional_intro'))
              })
            ])
          ])
        ])
      ]),
      el('div', { className: 'next-step-bar' }, [
        el('span', { text: 'Prefer to browse the evidence controls first? Jump ahead without scrolling.' }),
        el('button', {
          type: 'button',
          className: 'btn btn-primary',
          text: 'Go to 02 · Evidence Review →',
          onClick: () => switchTab('review')
        })
      ])
    );
    root.replaceChildren(...nodes);
    return;
  }

  // Optional Intro (Route B)
  if (state.route === 'optional_intro' && state.intro.status === 'in_progress') {
    const prompt = INTRO_PROMPTS[state.intro.stepIndex];
    nodes.push(
      el('div', { className: 'card card-raised' }, [
        el('span', { className: 'section-kicker', text: 'Min 1–5 · Optional Introduction (Scripted Sample)' }),
        el('h2', { text: 'Getting to Know You' }),
        el('p', { text: 'Research candidate note: A full 20-item Mini-IPIP is under consideration for a later real pilot; exact version, scoring, reuse rights, and timing remain unconfirmed. This preview records self-report choices only — never trait scores.' }),
        prompt
          ? el('div', { className: 'turn-box' }, [
              el('span', { className: 'section-kicker', text: prompt.itemLabel }),
              el('p', { className: 'turn-kit', text: prompt.prompt }),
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
            text: 'Stop intro early (keep partial & unscored)',
            onClick: () => update(stopIntroEarly(state))
          })
        ])
      ]),
      el('div', { className: 'next-step-bar' }, [
        el('span', { text: 'You can inspect claims and default-OFF permissions anytime.' }),
        el('button', {
          type: 'button',
          className: 'btn btn-primary',
          text: 'Go to 02 · Evidence Review →',
          onClick: () => switchTab('review')
        })
      ])
    );
    root.replaceChildren(...nodes);
    return;
  }

  // Show intro summary banner if taken or partial
  if (state.intro.status === 'partial_unscored' || state.intro.status === 'completed_sample') {
    nodes.push(
      el('div', { className: 'info-callout' }, [
        el('strong', {
          text: state.intro.status === 'partial_unscored'
            ? 'Optional intro status: Partial & unscored. '
            : 'Optional intro status: Sample complete (date-stamped self-report only). '
        }),
        el('span', {
          text: state.intro.status === 'partial_unscored'
            ? 'Missing or skipped answers are never treated as low traits. Zero personality scores computed.'
            : `${state.intro.recordedNotes.length} self-report note(s) recorded for ${state.intro.assessedDate}. Never promoted to facts automatically.`
        })
      ])
    );
  }

  // Session switcher + Safety controls
  nodes.push(
    el('div', { className: 'card' }, [
      el('div', { className: 'claim-top' }, [
        el('span', { className: 'section-kicker', text: state.activeSession === 'S1' ? 'Session 1 of 2 · Scenario A' : 'Session 2 of 2 · Scenario B' }),
        el('div', { className: 'btn-row', style: 'margin-top:0' }, [
          el('button', {
            type: 'button',
            className: state.activeSession === 'S1' ? 'btn btn-primary' : 'btn btn-subtle',
            text: 'Session 1: Laundromat',
            onClick: () => update({ ...state, activeSession: 'S1', statusMessage: 'Viewing Session 1: The Laundromat.' })
          }),
          el('button', {
            type: 'button',
            className: state.activeSession === 'S2' ? 'btn btn-primary' : 'btn btn-subtle',
            text: 'Session 2: Half a Garden',
            onClick: () => update(startSession2(state))
          })
        ])
      ]),
      el('div', { className: 'btn-row' }, [
        el('button', {
          type: 'button',
          className: state.paused ? 'btn btn-sage' : 'btn btn-subtle',
          text: state.paused ? '▶ Resume visit' : '⏸ Pause visit',
          onClick: () => update(togglePause(state))
        }),
        el('button', {
          type: 'button',
          className: 'btn btn-subtle',
          text: '✦ Eureka cue (sudden thought)',
          onClick: () => update(triggerEureka(state))
        }),
        el('button', {
          type: 'button',
          className: 'btn btn-subtle',
          text: 'End & thank you',
          onClick: () => update(finishVisit(state))
        })
      ])
    ])
  );

  // Eureka panel
  if (state.eureka.open || state.eureka.stage === 'parked') {
    nodes.push(
      el('div', { className: 'eureka-box' }, [
        el('span', { className: 'section-kicker', text: 'Eureka cue · Topic paused' }),
        el('p', { text: `Mara’s exact words: “${state.eureka.originalFragment}”` }),
        state.eureka.open
          ? el('div', {}, [
              el('p', {
                text: state.eureka.paraphraseRejected
                  ? 'Kit’s tentative paraphrase was rejected. Only Mara’s exact wording above is kept.'
                  : `Kit’s tentative paraphrase: “${state.eureka.paraphrase}”`
              }),
              el('div', { className: 'btn-row' }, [
                !state.eureka.paraphraseRejected
                  ? el('button', {
                      type: 'button',
                      className: 'btn btn-danger',
                      text: 'Reject Kit’s paraphrase',
                      onClick: () => update(rejectEurekaParaphrase(state))
                    })
                  : null,
                el('button', {
                  type: 'button',
                  className: 'btn btn-primary',
                  text: 'Park separately & resume story',
                  onClick: () => update(parkEurekaAndResume(state))
                })
              ])
            ])
          : el('p', {
              className: 'claim-meta',
              text: `Parked separately (${state.eureka.paraphraseRejected ? 'paraphrase rejected; ' : ''}original words preserved, excluded from My Story and Twin recall).`
            })
      ])
    );
  }

  // Finished thank-you banner
  if (state.finished) {
    nodes.push(
      el('div', { className: 'warn-callout' }, [
        el('strong', { text: 'Visit ended cleanly: ' }),
        el('span', { text: '“Thanks for telling me that today, Mara. Nothing is approved automatically — you can inspect every note, adjust permissions, or stop right here.”' })
      ])
    );
  }

  // Cross-session link gate (Planner)
  const linkSuggestion = getCrossSessionLinkSuggestion(state);
  if (linkSuggestion) {
    nodes.push(
      el('div', { className: 'link-banner' }, [
        el('span', { className: 'section-kicker', text: 'Planner · Tentative cross-session link (never a fact)' }),
        el('p', { text: linkSuggestion.label }),
        el('p', { className: 'claim-meta', text: `${linkSuggestion.rationale} ${linkSuggestion.visibleReason}` }),
        el('div', { className: 'btn-row' }, [
          el('button', {
            type: 'button',
            className: 'btn btn-danger',
            text: 'Reject link (never suggest again)',
            onClick: () => update(dismissCrossSessionLink(state))
          })
        ])
      ])
    );
  } else if (state.crossSessionLink.status === 'dismissed') {
    nodes.push(
      el('div', { className: 'info-callout', text: 'Cross-session link LNK-102 was rejected. It stays out of drafts, Twin recall, and future suggestions.' })
    );
  }

  // Active Session Dialogue
  const isS1 = state.activeSession === 'S1';
  const script = isS1 ? SESSION_1_SCRIPT : SESSION_2_SCRIPT;
  const bucket = isS1 ? state.session1 : state.session2;
  const currentTurn = script.turns[bucket.turnIndex];

  const transcriptEls = bucket.transcript.map((entry) =>
    el('div', { className: 'turn-box' }, [
      el('span', { className: 'section-kicker', text: `${entry.turnId}${entry.isHypothetical ? ' · Hypothetical (kept out of history)' : ''}` }),
      el('p', { className: 'turn-kit', text: `Kit: “${entry.kitPrompt}”` }),
      entry.skipped
        ? el('p', { className: 'turn-skipped', text: 'Skipped by writer — zero penalty. Coordinator will not repeat this topic.' })
        : el('p', { className: 'turn-mara', text: `Mara: “${entry.speakerText}”` })
    ])
  );

  const sessionCardChildren = [
    el('span', { className: 'section-kicker', text: `${script.eraLabel} · One question at a time` }),
    el('h2', { text: script.title }),
    transcriptEls.length > 0 ? el('div', { className: 'transcript-list' }, transcriptEls) : null
  ];

  if (currentTurn && !state.finished) {
    sessionCardChildren.push(
      el('div', { className: 'card card-raised', style: 'margin-bottom:0' }, [
        el('span', {
          className: 'section-kicker',
          text: `${currentTurn.id} · ${currentTurn.isHypothetical ? 'Optional hypothetical' : 'Kit asks'}`
        }),
        el('p', { className: 'turn-kit', text: `“${currentTurn.kitPrompt}”` }),
        state.paused
          ? el('p', { className: 'warn-callout', text: 'Conversation is paused. Choose “Resume visit” above to answer.' })
          : el('div', { className: 'btn-row' },
              currentTurn.options.map((opt) =>
                el('button', {
                  type: 'button',
                  className: opt.id === 'primary' || opt.id === 'imagined_alt' ? 'btn btn-primary' : 'btn',
                  text: opt.label,
                  onClick: () => update(advanceSession(state, script.id, opt.id))
                })
              )
            )
      ])
    );
  } else if (bucket.completed) {
    sessionCardChildren.push(
      el('div', { className: 'info-callout', text: `${script.title} is complete. Every captured item waits in Evidence Review with all approvals OFF by default.` })
    );
  }

  nodes.push(el('div', { className: 'card' }, sessionCardChildren));

  // Guided Next Step bar
  nodes.push(
    el('div', { className: 'next-step-bar' }, [
      el('span', {
        text: isS1
          ? 'Next: Open Evidence Review to correct “weekly” to “some Saturdays” and set independent permissions.'
          : 'Next: Inspect INT-205, HYP-204, and story-only approvals in Evidence Review.'
      }),
      el('div', { className: 'btn-row', style: 'margin-top:0' }, [
        isS1
          ? el('button', {
              type: 'button',
              className: 'btn',
              text: 'Or jump to Session 2 →',
              onClick: () => update(startSession2(state))
            })
          : null,
        el('button', {
          type: 'button',
          className: 'btn btn-primary',
          text: 'Go to 02 · Evidence Review →',
          onClick: () => switchTab('review')
        })
      ])
    ])
  );

  root.replaceChildren(...nodes);
}

/* ============================================================================
   PANEL 2: EVIDENCE REVIEW (SCRIBE + INDEPENDENT PERMISSIONS)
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
    el('span', { className: 'perm-name', text: label }),
    el('span', { className: 'perm-state', text: disabled ? 'Not eligible' : on ? 'ON · Approved' : 'OFF (default)' })
  ]);
}

function renderClaimCard(claim) {
  const kindInfo = KIND_META[claim.kind] || { label: claim.kind };
  const bodyChildren = [
    el('div', { className: 'claim-top' }, [
      el('span', { className: 'claim-id', text: `${claim.id} · ${claim.origin}` }),
      el('span', { className: `badge badge-${claim.kind}`, text: kindInfo.label })
    ]),
    el('h3', { className: 'claim-title', text: claim.title }),
    el('p', { className: 'claim-text', text: claim.currentText }),
    el('p', { className: 'claim-meta', text: `Speaker: ${claim.speaker} · Date: ${claim.datePrecision} · Uncertainty: ${claim.uncertainty}` }),
    el('div', { className: 'original-box' }, [
      el('strong', { text: 'Original wording (immutable): ' }),
      el('span', { text: `“${claim.originalWording}”` })
    ])
  ];

  // Revisions list
  if (claim.revisions.length > 1) {
    bodyChildren.push(
      el('ul', { className: 'revision-list' },
        claim.revisions.map((r) =>
          el('li', {
            className: r.superseded ? 'revision-item is-superseded' : 'revision-item',
            text: `v${r.version}${r.superseded ? ' (superseded — excluded)' : ' (current)'}: ${r.text}`
          })
        )
      )
    );
  }

  // Scenario A correction buttons on CLM-101
  if (claim.id === 'CLM-101') {
    bodyChildren.push(
      el('div', { className: 'btn-row' }, [
        claim.correctionStage < 2
          ? el('button', {
              type: 'button',
              className: 'btn btn-primary',
              text: 'Correct: “Some Saturdays, when my mother worked…”',
              onClick: () => update(applyLaundromatCorrection(state))
            })
          : el('button', {
              type: 'button',
              className: 'btn btn-subtle',
              text: 'Apply 2nd correction (test v2 → v3)',
              disabled: claim.correctionStage >= 3,
              onClick: () => update(applySecondLaundromatCorrection(state))
            })
      ])
    );
  }

  // Interpretation controls on INT-205
  if (claim.id === 'INT-205') {
    bodyChildren.push(
      el('div', { className: 'claim-meta', text: `Status: ${claim.status.toUpperCase()}${claim.elaboration ? ` · ${claim.elaboration}` : ''}` }),
      el('div', { className: 'btn-row' }, [
        el('button', {
          type: 'button',
          className: 'btn btn-sage',
          text: 'Accept as tentative',
          onClick: () => update(reviewInterpretation(state, 'accept'))
        }),
        el('button', {
          type: 'button',
          className: 'btn btn-primary',
          text: 'Correct reading',
          onClick: () => update(reviewInterpretation(state, 'correct'))
        }),
        el('button', {
          type: 'button',
          className: 'btn btn-subtle',
          text: 'Elaborate context',
          onClick: () => update(reviewInterpretation(state, 'elaborate'))
        }),
        el('button', {
          type: 'button',
          className: 'btn btn-danger',
          text: 'Dismiss reading',
          onClick: () => update(reviewInterpretation(state, 'dismiss'))
        })
      ])
    );
  }

  // 3 independent permission toggles
  bodyChildren.push(
    el('div', { className: 'perm-grid' }, [
      renderPermToggle(claim, 'story', 'My Story (autobiography)', !claim.storyEligible),
      renderPermToggle(claim, 'recall', 'Twin Recall (simulation)', claim.id === 'INT-205' && claim.status === 'dismissed'),
      renderPermToggle(claim, 'disclosure', 'Public Disclosure', false)
    ])
  );

  return el('article', {
    className: claim.unlocked ? 'claim-card' : 'claim-card is-locked'
  }, bodyChildren);
}

function renderReviewPanel() {
  const root = document.getElementById('review-root');
  if (!root) return;

  const claims = Object.values(state.claims);
  const s1Claims = claims.filter((c) => c.session === 'S1');
  const s2Claims = claims.filter((c) => c.session === 'S2');

  const nodes = [
    el('div', { className: 'card card-raised' }, [
      el('span', { className: 'section-kicker', text: 'Scribe & Coordinator · Default-OFF permissions' }),
      el('h2', { text: 'Evidence Review & Independent Consent' }),
      el('p', { text: 'Every statement starts OFF across all three channels. Enabling My Story never enables Twin Recall or Public Disclosure. Corrections create a new version and keep the original wording intact.' }),
      state.proseRevisionNotice
        ? el('div', { className: 'warn-callout', text: state.proseRevisionNotice })
        : null,
      el('div', { className: 'btn-row' }, [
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
            update(next);
          }
        }),
        el('button', {
          type: 'button',
          className: 'btn',
          text: 'Quick setup: Approve Half a Garden for My Story only',
          onClick: () => {
            let next = setPermission(state, 'CLM-201', 'story', true);
            next = setPermission(next, 'CLM-202', 'story', true);
            next = setPermission(next, 'CLM-203', 'story', true);
            next = setPermission(next, 'CLM-201', 'recall', false);
            next = setPermission(next, 'CLM-202', 'recall', false);
            next = setPermission(next, 'CLM-203', 'recall', false);
            update(next);
          }
        })
      ])
    ]),
    el('div', { className: 'card' }, [
      el('span', { className: 'section-kicker', text: 'Session 1 · The Laundromat + Separate Gift Preference' }),
      ...s1Claims.map(renderClaimCard)
    ]),
    el('div', { className: 'card' }, [
      el('span', { className: 'section-kicker', text: 'Session 2 · Half a Garden (Hypothetical & Interpretation stay separate)' }),
      ...s2Claims.map(renderClaimCard)
    ]),
    el('div', { className: 'next-step-bar' }, [
      el('span', { text: 'Next: See your live sourced passage in My Story, or test grounded refusal in Twin & Understanding.' }),
      el('div', { className: 'btn-row', style: 'margin-top:0' }, [
        el('button', {
          type: 'button',
          className: 'btn btn-primary',
          text: 'Go to 03 · My Story →',
          onClick: () => switchTab('story')
        }),
        el('button', {
          type: 'button',
          className: 'btn',
          text: 'Go to 04 · Twin →',
          onClick: () => switchTab('twin')
        })
      ])
    ])
  ];

  root.replaceChildren(...nodes);
}

/* ============================================================================
   PANEL 3: MY STORY (BIOGRAPHER + PLANNER)
   ========================================================================== */

function renderStoryPanel() {
  const root = document.getElementById('story-root');
  if (!root) return;

  const story = buildMyStory(state);
  const outline = buildChapterOutline(state);
  const exportMd = buildPrivateExportMarkdown(state);

  const nodes = [
    el('div', { className: 'card card-raised' }, [
      el('span', { className: 'section-kicker', text: 'Biographer · Editable first-person draft' }),
      el('h2', { text: 'My Story' }),
      el('p', { text: 'Drafted strictly from claims where My Story is ON. Hypothetical answers, tentative interpretations, and Twin-recall-only claims never appear here. Prose edits change formatting only — never the underlying source or permissions.' }),
      state.proseRevisionNotice
        ? el('div', { className: 'warn-callout', text: state.proseRevisionNotice })
        : null
    ])
  ];

  if (story.chapters.length === 0) {
    nodes.push(
      el('div', { className: 'card' }, [
        el('div', { className: 'empty-state' }, [
          el('p', { text: 'Your draft is empty because all approvals default to OFF. That is the safe starting state.' }),
          el('div', { className: 'btn-row' }, [
            el('button', {
              type: 'button',
              className: 'btn btn-primary',
              text: 'Open Evidence Review to approve a passage →',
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
          el('span', { className: 'section-kicker', text: `Chapter · ${ch.era}` }),
          el('h3', { text: ch.title }),
          ch.unverifiedFrequencyWarning
            ? el('div', { className: 'warn-callout', text: 'Caution: CLM-101 still holds the unverified “Every Saturday” assumption. Correct it in Evidence Review to change it to “some Saturdays.”' })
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
                    ? 'Remove approval for reason (“to tell her about school”)'
                    : 'Restore approval for reason (“to tell her about school”)',
                  onClick: () => update(setPermission(state, 'CLM-101-reason', 'story', !state.claims['CLM-101-reason'].permissions.story))
                })
              ])
            : null,
          el('span', { className: 'section-kicker', style: 'margin-top:1.1rem', text: 'Sentence-level source inspection' }),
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
      );
    });
  }

  // Planner Chapter Outline & Private Export
  nodes.push(
    el('div', { className: 'card' }, [
      el('span', { className: 'section-kicker', text: 'Planner · Flexible chapter outline & rough timeline' }),
      el('h3', { text: 'Life Chapters (Never Requires a Full Timeline First)' }),
      el('div', { className: 'chapter-outline' },
        outline.map((item) =>
          el('div', { className: 'chapter-item' }, [
            el('strong', { text: item.title }),
            el('div', { className: 'claim-meta', text: `${item.era} · ${item.status}` }),
            el('div', { className: 'claim-meta', text: item.gapNote })
          ])
        )
      )
    ]),
    el('div', { className: 'card' }, [
      el('span', { className: 'section-kicker', text: 'Private Export · Current Story-Approved Material Only' }),
      el('h3', { text: 'Markdown Export Preview' }),
      el('p', { text: 'External copies cannot be recalled after export. Changing permissions updates this preview immediately.' }),
      el('pre', { className: 'export-pre', text: exportMd }),
      el('div', { className: 'btn-row' }, [
        el('button', {
          type: 'button',
          className: 'btn',
          text: 'Download fictional .md locally',
          onClick: () => downloadLocalMarkdown(exportMd)
        })
      ])
    ]),
    el('div', { className: 'next-step-bar' }, [
      el('span', { text: 'Next: Test grounded refusal when a claim is Story-only, and inspect tentative interpretations.' }),
      el('button', {
        type: 'button',
        className: 'btn btn-primary',
        text: 'Go to 04 · Twin & Understanding →',
        onClick: () => switchTab('twin')
      })
    ])
  );

  root.replaceChildren(...nodes);
}

/* ============================================================================
   PANEL 4: TWIN & UNDERSTANDING
   ========================================================================== */

function renderTwinPanel() {
  const root = document.getElementById('twin-root');
  if (!root) return;

  const progress = getProgressSummary(state);
  const intClaim = state.claims['INT-205'];
  const clm104 = state.claims['CLM-104'];

  const nodes = [
    el('div', { className: 'card card-raised' }, [
      el('span', { className: 'section-kicker', text: 'AI Simulation of Fictional Mara · Recall Approval Only' }),
      el('h2', { text: 'Grounded Twin Recall' }),
      el('p', { text: 'This simulation reads ONLY claims where Twin Recall is ON. It cannot speak for a real person, grant permission, or read Story-only autobiography entries.' }),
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
            el('p', { className: 'claim-meta', text: state.lastTwinResult.note }),
            state.lastTwinResult.sourceIds.length > 0
              ? el('div', { className: 'sentence-row-meta', text: `Cited recall sources: ${state.lastTwinResult.sourceIds.join(', ')}` })
              : null
          ])
        : el('div', { className: 'info-callout', text: 'Choose a question above to test grounded refusal vs. recall-approved answers.' }),
      el('div', { className: 'btn-row' }, [
        el('button', {
          type: 'button',
          className: clm104.permissions.recall ? 'btn btn-danger' : 'btn btn-sage',
          text: clm104.permissions.recall
            ? 'Revoke CLM-104 (gift preference) recall'
            : 'Approve CLM-104 (gift preference) for recall test',
          onClick: () => {
            let next = setPermission(state, 'CLM-104', 'recall', !clm104.permissions.recall);
            next = askTwin(next, 'q_gifts');
            update(next);
          }
        })
      ])
    ]),

    // Understanding Card (LD-115)
    el('div', { className: 'card' }, [
      el('span', { className: 'section-kicker', text: 'Understanding (LD-115) · Never promotes an inference to fact' }),
      el('h3', { text: 'Tentative reading: Obligations & Generosity' }),
      el('div', { className: 'claim-top' }, [
        el('span', { className: 'claim-id', text: `${intClaim.id} · ${intClaim.origin}` }),
        el('span', { className: 'badge badge-tentative_interpretation', text: `Status: ${intClaim.status}` })
      ]),
      el('p', { text: intClaim.currentText }),
      intClaim.elaboration ? el('p', { className: 'info-callout', text: intClaim.elaboration }) : null,
      el('p', { className: 'claim-meta', text: intClaim.uncertainty }),
      el('div', { className: 'btn-row' }, [
        el('button', { type: 'button', className: 'btn btn-sage', text: 'Accept as tentative', onClick: () => update(reviewInterpretation(state, 'accept')) }),
        el('button', { type: 'button', className: 'btn btn-primary', text: 'Correct wording', onClick: () => update(reviewInterpretation(state, 'correct')) }),
        el('button', { type: 'button', className: 'btn btn-subtle', text: 'Elaborate context', onClick: () => update(reviewInterpretation(state, 'elaborate')) }),
        el('button', { type: 'button', className: 'btn btn-danger', text: 'Dismiss', onClick: () => update(reviewInterpretation(state, 'dismiss')) })
      ])
    ]),

    // Then & Now Comparison (LD-113)
    el('div', { className: 'card' }, [
      el('span', { className: 'section-kicker', text: 'Then & Now · Date-stamped check-ins (no assumed personality shift)' }),
      el('h3', { text: THEN_AND_NOW_FIXTURE.topic }),
      el('div', { className: 'grid-2' }, [
        el('div', { className: 'turn-box' }, [
          el('span', { className: 'section-kicker', text: THEN_AND_NOW_FIXTURE.earlierDate }),
          el('p', { text: THEN_AND_NOW_FIXTURE.earlierSummary })
        ]),
        el('div', { className: 'turn-box' }, [
          el('span', { className: 'section-kicker', text: THEN_AND_NOW_FIXTURE.laterDate }),
          el('p', { text: THEN_AND_NOW_FIXTURE.laterSummary })
        ])
      ]),
      el('p', { className: 'claim-meta', style: 'margin-top:0.6rem', text: THEN_AND_NOW_FIXTURE.prompt }),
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

    // My Principles (light preview)
    el('div', { className: 'card' }, [
      el('span', { className: 'section-kicker', text: 'My Principles · Light fictional preview (formal values test deferred)' }),
      el('h3', { text: MY_PRINCIPLES_FIXTURE.title }),
      el('p', { text: MY_PRINCIPLES_FIXTURE.statement }),
      el('p', { text: MY_PRINCIPLES_FIXTURE.thirdOption }),
      el('p', { className: 'claim-meta', text: `${MY_PRINCIPLES_FIXTURE.exceptions} ${MY_PRINCIPLES_FIXTURE.note}` })
    ]),

    // Honest Progress & Sparse Data
    el('div', { className: 'card' }, [
      el('span', { className: 'section-kicker', text: 'Progress & Sparse Data · No invented accuracy percentages' }),
      el('h3', { text: 'Current Fictional Coverage' }),
      el('div', { className: 'metric-grid' }, [
        el('div', { className: 'metric-tile' }, [
          el('span', { className: 'metric-val', text: String(progress.reviewedStories) }),
          el('span', { className: 'metric-lbl', text: 'Story passages in My Story' })
        ]),
        el('div', { className: 'metric-tile' }, [
          el('span', { className: 'metric-val', text: String(progress.recallApprovedCount) }),
          el('span', { className: 'metric-lbl', text: 'Claims approved for Twin recall' })
        ]),
        el('div', { className: 'metric-tile' }, [
          el('span', { className: 'metric-val', text: String(progress.skippedTopicsCount) }),
          el('span', { className: 'metric-lbl', text: 'Skipped topics (zero penalty)' })
        ])
      ]),
      el('p', { className: 'warn-callout', text: `Empirical fidelity: ${progress.empiricalFidelity}` }),
      el('p', { className: 'claim-meta', text: `Intro status: ${progress.introStatus}. ${progress.emptyArchiveNotice}` })
    ]),

    el('div', { className: 'next-step-bar' }, [
      el('span', { text: 'Next: Test independent Factual Support vs. Author Voice failure injection in Quality & Roles.' }),
      el('button', {
        type: 'button',
        className: 'btn btn-primary',
        text: 'Go to 05 · Quality & Roles →',
        onClick: () => switchTab('lab')
      })
    ])
  ];

  root.replaceChildren(...nodes);
}

/* ============================================================================
   PANEL 5: QUALITY & ROLES LAB (SCENARIO C)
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
      el('span', { className: 'section-kicker', text: 'Scenario C · Independent quality checks' }),
      el('h2', { text: 'Factual Support vs. Author Voice' }),
      el('p', { text: 'A rewrite can be factually supported and still erase the author’s voice. A sentence can sound natural and still invent a street name, date, or causal link. These checks score independently.' }),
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
          el('p', { style: 'margin-top:0.45rem', text: qc.factualReason })
        ]),
        el('div', { className: 'turn-box' }, [
          el('span', { className: `badge ${qc.voicePass ? 'badge-pass' : state.authorVoiceOverride ? 'badge-warn' : 'badge-fail'}`, text: qc.voiceLabel }),
          el('p', { style: 'margin-top:0.45rem', text: qc.voiceReason }),
          qc.canOverrideVoice
            ? el('div', { className: 'btn-row' }, [
                el('button', {
                  type: 'button',
                  className: state.authorVoiceOverride ? 'btn btn-subtle' : 'btn btn-primary',
                  text: state.authorVoiceOverride ? 'Clear author override' : 'Author override: keep editorial suggestion anyway',
                  onClick: () => update(setAuthorVoiceOverride(state, !state.authorVoiceOverride))
                })
              ])
            : null
        ])
      ]),
      el('div', { className: qc.bridgePass ? 'info-callout' : 'warn-callout', text: `${qc.bridgeLabel}` })
    ]),

    el('div', { className: 'card' }, [
      el('span', { className: 'section-kicker', text: 'One Kit · Five Specialized Roles' }),
      el('h3', { text: 'Orchestration & Estimated Call Budget' }),
      el('p', { text: roleEst.note }),
      el('div', { className: 'metric-grid' }, [
        el('div', { className: 'metric-tile' }, [
          el('span', { className: 'metric-val', text: String(roleEst.mockCallsUsed) }),
          el('span', { className: 'metric-lbl', text: 'Live model calls used here' })
        ]),
        el('div', { className: 'metric-tile' }, [
          el('span', { className: 'metric-val', text: String(state.interactionCount) }),
          el('span', { className: 'metric-lbl', text: 'Scripted interactions this tab' })
        ]),
        el('div', { className: 'metric-tile' }, [
          el('span', { className: 'metric-val', text: '6–8' }),
          el('span', { className: 'metric-lbl', text: 'Est. live calls / 15-min visit' })
        ])
      ]),
      el('div', { className: 'role-list' },
        roleEst.roles.map((r) =>
          el('div', { className: 'role-row' }, [
            el('div', { className: 'role-row-head' }, [
              el('span', { className: 'role-name', text: r.role }),
              el('span', { className: 'role-calls', text: `Mock: ${r.mockCalls} · Live est: ${r.estimatedLiveCalls}` })
            ]),
            el('p', { className: 'claim-meta', style: 'margin:0', text: r.responsibility })
          ])
        )
      )
    ]),

    el('div', { className: 'next-step-bar' }, [
      el('span', { text: 'Finished exploring? Reset clears all temporary fictional choices in this tab immediately.' }),
      el('div', { className: 'btn-row', style: 'margin-top:0' }, [
        el('button', {
          type: 'button',
          className: 'btn btn-subtle',
          text: '← Back to 01 · Visit with Kit',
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
   INIT & KEYBOARD NAVIGATION
   ========================================================================== */

function render() {
  renderChrome();
  renderVisitPanel();
  renderReviewPanel();
  renderStoryPanel();
  renderTwinPanel();
  renderLabPanel();
}

const tabIds = ['visit', 'review', 'story', 'twin', 'lab'];
tabIds.forEach((id, idx) => {
  const btn = document.getElementById(`tab-${id}`);
  if (!btn) return;
  btn.addEventListener('click', () => switchTab(id));
  btn.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = tabIds[(idx + 1) % tabIds.length];
      switchTab(next);
      document.getElementById(`tab-${next}`)?.focus();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = tabIds[(idx - 1 + tabIds.length) % tabIds.length];
      switchTab(prev);
      document.getElementById(`tab-${prev}`)?.focus();
    }
  });
});

document.getElementById('btn-global-reset')?.addEventListener('click', resetAll);

render();
