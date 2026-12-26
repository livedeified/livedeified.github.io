/**
 * Live Deified — Fictional Founders Pilot Deterministic Engine
 * Zero dependencies · Zero network calls · Zero real personal data
 * Fictional character: Mara (entirely invented)
 */

export const STORAGE_KEY = 'ld_founders_fictional_v1';
export const SCHEMA_VERSION = 1;

export const TIME_BUDGET = Object.freeze([
  { id: 'orient', range: 'Min 0–1', label: 'Route & privacy', minutes: 1 },
  { id: 'intro', range: 'Min 1–5', label: 'Optional intro', minutes: 4 },
  { id: 'story', range: 'Min 5–11', label: 'Story with Kit', minutes: 6 },
  { id: 'review', range: 'Min 11–15', label: 'Protected review & consent', minutes: 4 }
]);

export const KIND_META = Object.freeze({
  recollection: {
    label: 'Recollection',
    description: 'Firsthand remembered event or routine, with date precision and uncertainty intact.'
  },
  stated_principle: {
    label: 'Stated principle',
    description: 'Something the writer explicitly said matters to them.'
  },
  tentative_interpretation: {
    label: 'Tentative interpretation',
    description: 'A cautious reading by Kit — never a confirmed fact unless approved or corrected.'
  },
  hypothetical: {
    label: 'Hypothetical answer',
    description: 'An imagined alternative under changed circumstances — kept outside remembered history.'
  },
  self_report: {
    label: 'Self-report (intro)',
    description: 'Optional date-stamped starting note from Getting to Know You — never treated as a fixed trait.'
  },
  prediction: {
    label: 'Twin prediction',
    description: 'What the simulation expects in a new situation — untested in this fictional preview.'
  }
});

export const INTRO_PROMPTS = Object.freeze([
  {
    id: 'INTRO-1',
    itemLabel: 'Sample item 1 of 3 · Openness / curiosity (research candidate preview)',
    prompt: '“When I have a free afternoon, I usually enjoy exploring an unfamiliar neighborhood or trying a new way of doing something.”',
    options: [
      { id: 'agree', label: 'Sounds like me', recordText: 'Often enjoys exploring unfamiliar places or trying a new approach on a free afternoon.' },
      { id: 'depends', label: 'It depends', recordText: 'Whether Mara seeks novelty on a free afternoon depends on energy and context.' },
      { id: 'something_else', label: 'Something else', recordText: 'Prefers a mix of familiar routines and occasional small experiments.' },
      { id: 'skip', label: 'Skip', recordText: null }
    ]
  },
  {
    id: 'INTRO-2',
    itemLabel: 'Sample item 2 of 3 · Conscientiousness / order (research candidate preview)',
    prompt: '“I like keeping shared lists and promises clear so other people know where they stand.”',
    options: [
      { id: 'agree', label: 'Sounds like me', recordText: 'Says she tries to keep shared lists and promises clear for others.' },
      { id: 'depends', label: 'It depends', recordText: 'Says clarity on shared lists matters most when other people are relying on her.' },
      { id: 'something_else', label: 'Something else', recordText: 'Prefers informal trust over rigid rules when possible.' },
      { id: 'skip', label: 'Skip', recordText: null }
    ]
  },
  {
    id: 'INTRO-3',
    itemLabel: 'Sample item 3 of 3 · Approximate life-context anchor',
    prompt: 'Which rough era feels easiest to start with? No exact dates required.',
    options: [
      { id: 'growing_up', label: 'Growing up (approximate)', recordText: 'Life-context anchor: Growing up (approximate era; exact years unknown).' },
      { id: 'neighborhood', label: 'Neighborhood & everyday choices (undated)', recordText: 'Life-context anchor: Neighborhood & everyday choices (undated).' },
      { id: 'unknown', label: 'Not sure / decide later', recordText: null },
      { id: 'skip', label: 'Skip', recordText: null }
    ]
  }
]);

export const SESSION_1_SCRIPT = Object.freeze({
  id: 'S1',
  title: 'Session 1 · The Laundromat',
  eraLabel: 'Growing up (approximate)',
  turns: [
    {
      id: 'S1-T1',
      topicId: 'saturday_routine',
      kitPrompt: 'What was an ordinary Saturday like when you were growing up?',
      options: [
        {
          id: 'primary',
          label: 'Share the laundromat memory',
          speakerText: 'I’d go to the laundromat with my aunt. She’d get two orange sodas. We’d sit on top of the washers and I’d give her the whole week, blow by blow.',
          unlocksClaims: ['CLM-101', 'CLM-102'],
          marksSkipped: false
        },
        {
          id: 'varies',
          label: '“It depends — Saturdays varied”',
          speakerText: 'It depends — Saturdays varied a lot depending on my mother’s shifts. Some Saturdays I’d go to the laundromat with my aunt.',
          unlocksClaims: ['CLM-101', 'CLM-102'],
          note: 'Records variation upfront instead of assuming an every-week habit.',
          marksSkipped: false
        },
        {
          id: 'skip',
          label: 'Skip this question',
          speakerText: null,
          unlocksClaims: [],
          marksSkipped: true
        }
      ]
    },
    {
      id: 'S1-T2',
      topicId: 'whole_week_detail',
      kitPrompt: 'What did “the whole week” usually include?',
      options: [
        {
          id: 'primary',
          label: 'Tell Kit what filled the week',
          speakerText: 'Mostly school. I made it sound like a soap opera. I couldn’t tell you which laundromat it was. What I remember is she never once said, “Get to the point.”',
          unlocksClaims: ['CLM-102'],
          marksSkipped: false
        },
        {
          id: 'skip',
          label: 'Skip follow-up',
          speakerText: null,
          unlocksClaims: [],
          marksSkipped: true
        }
      ]
    }
  ]
});

export const SESSION_2_SCRIPT = Object.freeze({
  id: 'S2',
  title: 'Session 2 · Half a Garden',
  eraLabel: 'Neighborhood & commitments (undated)',
  turns: [
    {
      id: 'S2-T1',
      topicId: 'garden_setup',
      kitPrompt: 'What’s a small decision you still remember making?',
      options: [
        {
          id: 'primary',
          label: 'Share the community garden story',
          speakerText: 'I used to keep the waiting list at the community garden. My sister wanted me to slide her name up a couple of lines.',
          unlocksClaims: ['CLM-201'],
          marksSkipped: false
        },
        {
          id: 'skip',
          label: 'Skip this topic',
          speakerText: null,
          unlocksClaims: [],
          marksSkipped: true
        }
      ]
    },
    {
      id: 'S2-T2',
      topicId: 'garden_action',
      kitPrompt: 'What did you do?',
      options: [
        {
          id: 'primary',
          label: 'Tell Kit what happened next',
          speakerText: 'I told her no. Then on Saturday we took a ball of string down there and ran it right through the middle of my plot.',
          unlocksClaims: ['CLM-202'],
          marksSkipped: false
        },
        {
          id: 'skip',
          label: 'Skip this question',
          speakerText: null,
          unlocksClaims: [],
          marksSkipped: true
        }
      ]
    },
    {
      id: 'S2-T3',
      topicId: 'garden_meaning',
      kitPrompt: 'What made that feel different to you?',
      options: [
        {
          id: 'primary',
          label: 'Explain the difference in Mara’s words',
          speakerText: 'The next spot wasn’t mine to give her. Half my tomatoes were.',
          unlocksClaims: ['CLM-203'],
          marksSkipped: false
        },
        {
          id: 'skip',
          label: 'Skip reflection',
          speakerText: null,
          unlocksClaims: [],
          marksSkipped: true
        }
      ]
    },
    {
      id: 'S2-T4',
      topicId: 'garden_hypothetical',
      isHypothetical: true,
      kitPrompt: 'Optional hypothetical (kept out of remembered history): If you’d had no space to share, what do you think you’d have done?',
      options: [
        {
          id: 'imagined_alt',
          label: '“Probably brought her extra tomatoes or helped build a porch box.”',
          speakerText: 'If I’d had no space to share, I probably would have brought her extra tomatoes each week or helped her set up a sunny porch box.',
          unlocksClaims: ['HYP-204'],
          marksSkipped: false
        },
        {
          id: 'depends',
          label: '“It depends — I’m not sure.”',
          speakerText: 'It depends — I honestly don’t know what I would have done if I hadn’t had space to share.',
          unlocksClaims: ['HYP-204'],
          marksSkipped: false
        },
        {
          id: 'skip',
          label: 'Skip hypothetical',
          speakerText: null,
          unlocksClaims: [],
          marksSkipped: true
        }
      ]
    }
  ]
});

export const EUREKA_FIXTURE = Object.freeze({
  id: 'EUR-01',
  originalFragment: 'Wait — that reminds me of my grandfather’s brass kitchen timer.',
  kitParaphrase: 'So it sounds like keeping track of time strictly was a big family tradition for you.'
});

export const TWIN_QUESTIONS = Object.freeze([
  {
    id: 'q_saturdays',
    label: 'What happened on Saturdays when Mara was growing up?',
    dependsOn: ['CLM-101', 'CLM-101-reason', 'CLM-102']
  },
  {
    id: 'q_gifts',
    label: 'How does Mara usually pick a gift for a close friend?',
    dependsOn: ['CLM-104']
  },
  {
    id: 'q_garden',
    label: 'What happened with the community garden waiting list?',
    dependsOn: ['CLM-201', 'CLM-202', 'CLM-203']
  },
  {
    id: 'q_garden_hypothetical',
    label: 'If Mara had no garden space to share, what would she do?',
    dependsOn: ['HYP-204']
  }
]);

export const PROSE_VARIANTS = Object.freeze({
  laundromat: [
    { id: 'verbatim', label: 'Keep single paragraph (default)' },
    { id: 'split_pause', label: 'Break into two short paragraphs for pacing' }
  ],
  garden: [
    { id: 'verbatim', label: 'Keep single paragraph (default)' },
    { id: 'split_pause', label: 'Break after “I told her no.” for emphasis' }
  ]
});

export const THEN_AND_NOW_FIXTURE = Object.freeze({
  id: 'TAN-01',
  topic: 'How I handle fairness when someone close asks for help',
  earlierDate: '2024-05 (fictional earlier check-in)',
  earlierSummary: '“Usually I try to make an informal exception for family if it doesn’t hurt anyone.”',
  laterDate: '2026-12 (fictional current check-in)',
  laterSummary: '“With the waiting list, the next spot wasn’t mine to give her — so I split what was actually mine instead.”',
  prompt: 'This difference is an invitation to ask about context, not proof of an enduring personality shift.',
  contextOptions: [
    { id: 'context_role', label: 'Different situation: holding a shared trust', note: 'Mara explains: “In 2024 I was picturing my own time; at the garden I was holding a list for neighbors.”' },
    { id: 'changed_mind', label: 'My thinking shifted over time', note: 'Mara explains: “After a messy volunteer job, I got clearer about not bending shared lists.”' },
    { id: 'unresolved', label: 'Leave unresolved for now', note: 'Kept side by side with both dates and no automatic conclusion.' }
  ]
});

export const MY_PRINCIPLES_FIXTURE = Object.freeze({
  id: 'PRIN-01',
  title: 'Example principle in tension (light preview)',
  statement: '“Be generous to family” vs. “Keep a shared list fair for everyone waiting.”',
  origin: 'Fictional everyday practice — not from any formal values test.',
  thirdOption: 'Integrative third option: Say no to skipping the waiting list, and split half of her own garden plot instead.',
  exceptions: '“If it were a genuine emergency, I’d pause and check with the whole group rather than pretend the rule alone settles everything.”',
  note: 'Formal values questionnaires (e.g., Schwartz instruments) remain deferred pending pilot feedback and license review.'
});

export const ROLE_BLUEPRINT = Object.freeze([
  {
    role: 'Interviewer',
    responsibility: 'Listens, asks one plain-language question at a time, follows the writer’s words, and honors skips, pauses, and Eureka.',
    mockCalls: 0,
    estimatedLiveCalls: '2–3 calls (single model, turn-by-turn)'
  },
  {
    role: 'Scribe',
    responsibility: 'Captures speaker, origin, exact original wording, date precision, uncertainty, revision history, and separate permissions.',
    mockCalls: 0,
    estimatedLiveCalls: '1 call (structured extraction, store: false)'
  },
  {
    role: 'Planner',
    responsibility: 'Maintains a flexible rough timeline and thematic chapter outline; surfaces gaps and tentative cross-session links only from eligible evidence.',
    mockCalls: 0,
    estimatedLiveCalls: '1 call (chapter/link candidate check)'
  },
  {
    role: 'Biographer',
    responsibility: 'Drafts readable first-person prose strictly from story-approved evidence, preserving author phrasing and sentence-level citations.',
    mockCalls: 0,
    estimatedLiveCalls: '1 call (draft + source map)'
  },
  {
    role: 'Coordinator',
    responsibility: 'Manages the 15-minute budget, consent gates, dismissed suggestions, skipped topics, and separate Factual Support / Author Voice checks.',
    mockCalls: 0,
    estimatedLiveCalls: '1–2 calls (separate factual & voice checks)'
  }
]);

function makeInitialClaims() {
  return {
    'CLM-101': {
      id: 'CLM-101',
      session: 'S1',
      title: 'Saturday laundromat routine (frequency)',
      kind: 'recollection',
      speaker: 'Mara (fictional)',
      origin: 'Session 1 · Turn 1',
      originalWording: 'I’d go to the laundromat with my aunt.',
      currentText: 'Every Saturday (weekly), I’d go to the laundromat with my aunt.',
      draftLabel: 'Scribe initial draft (unverified frequency assumption)',
      datePrecision: 'Approximate — growing up (exact years unknown)',
      uncertainty: 'Which laundromat it was is unknown. Frequency needs author verification.',
      unlocked: false,
      frequencyCorrected: false,
      correctionStage: 0,
      storyEligible: true,
      revisions: [
        {
          version: 1,
          text: 'Every Saturday (weekly), I’d go to the laundromat with my aunt.',
          note: 'Initial Scribe draft assumed weekly frequency — waiting for author review.',
          superseded: false
        }
      ],
      permissions: { story: false, recall: false, disclosure: false }
    },
    'CLM-101-reason': {
      id: 'CLM-101-reason',
      session: 'S1',
      title: 'Reason for going along',
      kind: 'recollection',
      speaker: 'Mara (fictional)',
      origin: 'Session 1 · Author correction',
      originalWording: 'I went along so I could tell my aunt about school.',
      currentText: 'to tell her about school',
      draftLabel: 'Added by Mara’s correction (independently removable)',
      datePrecision: 'Approximate — growing up',
      uncertainty: 'Separate clause — removing My Story approval omits only this reason while leaving the rest of the passage intact.',
      unlocked: false,
      storyEligible: true,
      revisions: [
        {
          version: 1,
          text: 'to tell her about school',
          note: 'Supplied during Mara’s correction of CLM-101.',
          superseded: false
        }
      ],
      permissions: { story: false, recall: false, disclosure: false }
    },
    'CLM-102': {
      id: 'CLM-102',
      session: 'S1',
      title: 'Orange sodas, washers & “blow by blow”',
      kind: 'recollection',
      speaker: 'Mara (fictional)',
      origin: 'Session 1 · Turns 1 & 2',
      originalWording: 'She’d get two orange sodas. We’d sit on top of the washers and I’d give her the whole week, blow by blow. Mostly school. I made it sound like a soap opera. I couldn’t tell you which laundromat it was. What I remember is she never once said, “Get to the point.”',
      currentText: 'She’d get two orange sodas. We’d sit on top of the washers and I’d give her the whole week, blow by blow. I made it sound like a soap opera. I couldn’t tell you which laundromat it was. What I remember is she never once said, “Get to the point.”',
      draftLabel: 'Preserves Mara’s phrasing and unknown laundromat',
      datePrecision: 'Approximate — growing up',
      uncertainty: 'Specific laundromat name/location is unknown and kept blank.',
      unlocked: false,
      storyEligible: true,
      revisions: [
        {
          version: 1,
          text: 'She’d get two orange sodas. We’d sit on top of the washers and I’d give her the whole week, blow by blow. I made it sound like a soap opera. I couldn’t tell you which laundromat it was. What I remember is she never once said, “Get to the point.”',
          note: 'Verbatim anchor from Turns 1 & 2.',
          superseded: false
        }
      ],
      permissions: { story: false, recall: false, disclosure: false }
    },
    'CLM-104': {
      id: 'CLM-104',
      session: 'S1',
      title: 'Separate fictional preference (recall & revocation test)',
      kind: 'stated_principle',
      speaker: 'Mara (fictional)',
      origin: 'Fictional pre-seeded fixture (separate from laundromat)',
      originalWording: 'When I pick a gift for a close friend, I’d rather give something practical they’ll use every week than a display piece.',
      currentText: 'When Mara picks a gift for a close friend, she prefers something practical they’ll use every week over a display piece.',
      draftLabel: 'Independent claim for testing Twin Recall approval & revocation',
      datePrecision: 'Undated general preference',
      uncertainty: 'General stated preference; exceptions are possible.',
      unlocked: true,
      storyEligible: false,
      revisions: [
        {
          version: 1,
          text: 'When Mara picks a gift for a close friend, she prefers something practical they’ll use every week over a display piece.',
          note: 'Defaults OFF on all channels.',
          superseded: false
        }
      ],
      permissions: { story: false, recall: false, disclosure: false }
    },
    'CLM-201': {
      id: 'CLM-201',
      session: 'S2',
      title: 'Community garden waiting list',
      kind: 'recollection',
      speaker: 'Mara (fictional)',
      origin: 'Session 2 · Turn 1',
      originalWording: 'I used to keep the waiting list at the community garden. My sister wanted me to slide her name up a couple of lines.',
      currentText: 'I kept the waiting list at the community garden. My sister wanted me to slide her name up a couple of lines.',
      draftLabel: 'Firsthand recollection',
      datePrecision: 'Undated — neighborhood period',
      uncertainty: 'Exact year and garden name not recorded.',
      unlocked: false,
      storyEligible: true,
      revisions: [
        {
          version: 1,
          text: 'I kept the waiting list at the community garden. My sister wanted me to slide her name up a couple of lines.',
          note: 'Captured from Session 2 Turn 1.',
          superseded: false
        }
      ],
      permissions: { story: false, recall: false, disclosure: false }
    },
    'CLM-202': {
      id: 'CLM-202',
      session: 'S2',
      title: 'Said no, then split the plot with string',
      kind: 'recollection',
      speaker: 'Mara (fictional)',
      origin: 'Session 2 · Turn 2',
      originalWording: 'I told her no. Then on Saturday we took a ball of string down there and ran it right through the middle of my plot.',
      currentText: 'I told her no. Then on Saturday we took a ball of string down there and ran it right through the middle of my plot.',
      draftLabel: 'Firsthand recollection',
      datePrecision: 'Undated — a Saturday',
      uncertainty: 'Day of week remembered; calendar date unknown.',
      unlocked: false,
      storyEligible: true,
      revisions: [
        {
          version: 1,
          text: 'I told her no. Then on Saturday we took a ball of string down there and ran it right through the middle of my plot.',
          note: 'Captured from Session 2 Turn 2.',
          superseded: false
        }
      ],
      permissions: { story: false, recall: false, disclosure: false }
    },
    'CLM-203': {
      id: 'CLM-203',
      session: 'S2',
      title: 'What made it feel different',
      kind: 'recollection',
      speaker: 'Mara (fictional)',
      origin: 'Session 2 · Turn 3',
      originalWording: 'The next spot wasn’t mine to give her. Half my tomatoes were.',
      currentText: 'The next spot wasn’t mine to give her. Half my tomatoes were.',
      draftLabel: 'Mara’s own explanation',
      datePrecision: 'Undated',
      uncertainty: 'Reflects how Mara explained the boundary in the session.',
      unlocked: false,
      storyEligible: true,
      revisions: [
        {
          version: 1,
          text: 'The next spot wasn’t mine to give her. Half my tomatoes were.',
          note: 'Verbatim anchor from Session 2 Turn 3.',
          superseded: false
        }
      ],
      permissions: { story: false, recall: false, disclosure: false }
    },
    'HYP-204': {
      id: 'HYP-204',
      session: 'S2',
      title: 'Hypothetical: if there were no space to share',
      kind: 'hypothetical',
      speaker: 'Mara (fictional)',
      origin: 'Session 2 · Optional hypothetical',
      originalWording: 'If I’d had no space to share, I probably would have brought her extra tomatoes each week or helped her set up a sunny porch box.',
      currentText: 'Hypothetical alternative: Would likely have brought extra tomatoes or helped build a porch box if she had no plot space.',
      draftLabel: 'Imagined alternative — blocked from remembered My Story',
      datePrecision: 'Hypothetical (not a dated event)',
      uncertainty: 'Never happened; must never be merged into remembered history.',
      unlocked: false,
      storyEligible: false,
      revisions: [
        {
          version: 1,
          text: 'Hypothetical alternative: Would likely have brought extra tomatoes or helped build a porch box if she had no plot space.',
          note: 'Tagged kind=hypothetical.',
          superseded: false
        }
      ],
      permissions: { story: false, recall: false, disclosure: false }
    },
    'INT-205': {
      id: 'INT-205',
      session: 'S2',
      title: 'Kit’s tentative reading: obligations & generosity',
      kind: 'tentative_interpretation',
      speaker: 'Kit (AI interpretation)',
      origin: 'Derived from CLM-201–203 (not a fact)',
      originalWording: 'One possible reading is that Mara draws a distinction between something she manages for others and something she owns personally.',
      currentText: 'One possible reading is that Mara draws a distinction between something she manages for others and something she owns personally.',
      draftLabel: 'Tentative AI reading — subject to correction or dismissal',
      datePrecision: 'Interpreted 2026-12-26 (fictional)',
      uncertainty: 'Cannot tell how Mara would act in an emergency or what help she can afford.',
      status: 'tentative',
      elaboration: null,
      unlocked: false,
      storyEligible: false,
      revisions: [
        {
          version: 1,
          text: 'One possible reading is that Mara draws a distinction between something she manages for others and something she owns personally.',
          note: 'Tentative interpretation awaiting author review.',
          superseded: false
        }
      ],
      permissions: { story: false, recall: false, disclosure: false }
    }
  };
}

export function createInitialState() {
  return {
    schemaVersion: SCHEMA_VERSION,
    route: null, // 'story_first' | 'optional_intro'
    activeTab: 'visit',
    activeSession: 'S1',
    paused: false,
    finished: false,
    interactionCount: 0,
    visitBudgetStatus: 'Min 0–1 · Choose your starting route',
    intro: {
      status: 'not_taken', // 'not_taken' | 'in_progress' | 'partial_unscored' | 'completed_sample'
      stepIndex: 0,
      answers: {},
      recordedNotes: [],
      assessedDate: '2026-12-26 (fictional)'
    },
    session1: {
      turnIndex: 0,
      transcript: [],
      completed: false
    },
    session2: {
      started: false,
      turnIndex: 0,
      transcript: [],
      completed: false
    },
    skippedTopics: [],
    eureka: {
      open: false,
      stage: 'idle', // 'idle' | 'captured' | 'paraphrase_rejected' | 'parked'
      originalFragment: null,
      paraphrase: null,
      paraphraseRejected: false
    },
    claims: makeInitialClaims(),
    crossSessionLink: {
      id: 'LNK-102',
      label: 'Possible link: Saturday habits across both stories (aunt’s laundromat & garden string)',
      rationale: 'Both scenes mention a Saturday. Sharing a day of week does NOT establish a causal link.',
      status: 'pending' // 'pending' | 'dismissed'
    },
    proseVariants: {
      laundromat: 'verbatim',
      garden: 'verbatim'
    },
    proseRevisionNotice: null,
    thenAndNowChoice: null,
    qualityMode: 'clean', // 'clean' | 'unsupported_detail' | 'generic_rewrite' | 'invented_bridge'
    authorVoiceOverride: false,
    lastTwinResult: null,
    statusMessage: 'Fictional walkthrough ready. Zero data leaves this browser tab.',
    auditLog: []
  };
}

function logEvent(state, role, message) {
  state.interactionCount += 1;
  state.auditLog.push({
    step: state.interactionCount,
    role,
    message
  });
  state.statusMessage = message;
}

function cloneState(state) {
  return JSON.parse(JSON.stringify(state));
}

export function serializeState(state) {
  return JSON.stringify(state);
}

export function hydrateState(raw) {
  try {
    if (!raw || typeof raw !== 'string') return createInitialState();
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.schemaVersion !== SCHEMA_VERSION || !parsed.claims) {
      return createInitialState();
    }
    return parsed;
  } catch {
    return createInitialState();
  }
}

/* ============================================================================
   INTERVIEWER & COORDINATOR ACTIONS
   ========================================================================== */

export function chooseRoute(prev, route) {
  const state = cloneState(prev);
  if (route !== 'story_first' && route !== 'optional_intro') return state;
  state.route = route;
  state.finished = false;
  state.paused = false;

  if (route === 'story_first') {
    state.activeSession = 'S1';
    state.intro.status = 'not_taken';
    state.visitBudgetStatus = 'Min 5–11 · Story with Kit (intro skipped — no penalty)';
    logEvent(state, 'Interviewer', 'Started Story First (Route A). Ready for Session 1: The Laundromat.');
  } else {
    state.activeSession = 'S1';
    state.intro.status = 'in_progress';
    state.intro.stepIndex = 0;
    state.visitBudgetStatus = 'Min 1–5 · Optional Getting to Know You (skip or stop anytime)';
    logEvent(state, 'Interviewer', 'Started Optional Introduction (Route B). Missing answers are never scored as low traits.');
  }
  return state;
}

export function answerIntroPrompt(prev, optionId) {
  const state = cloneState(prev);
  const prompt = INTRO_PROMPTS[state.intro.stepIndex];
  if (!prompt) return state;
  const opt = prompt.options.find((o) => o.id === optionId);
  if (!opt) return state;

  state.intro.answers[prompt.id] = opt.id;
  if (opt.recordText) {
    state.intro.recordedNotes.push({
      promptId: prompt.id,
      kind: 'self_report',
      text: opt.recordText,
      date: state.intro.assessedDate
    });
  } else {
    state.skippedTopics.push(prompt.id);
  }

  state.intro.stepIndex += 1;
  if (state.intro.stepIndex >= INTRO_PROMPTS.length) {
    const skippedCount = INTRO_PROMPTS.filter((p) => state.intro.answers[p.id] === 'skip' || state.intro.answers[p.id] === 'unknown').length;
    state.intro.status = skippedCount > 0 ? 'partial_unscored' : 'completed_sample';
    state.visitBudgetStatus = 'Min 5–11 · Story with Kit (intro complete — never scored as fixed traits)';
    logEvent(
      state,
      'Interviewer',
      skippedCount > 0
        ? 'Intro finished with skipped items — marked partial and unscored. Moving to Session 1.'
        : 'Optional intro sample complete (date-stamped self-report only). Moving to Session 1.'
    );
  } else {
    logEvent(state, 'Interviewer', `Recorded intro choice for ${prompt.id}.`);
  }
  return state;
}

export function stopIntroEarly(prev) {
  const state = cloneState(prev);
  state.intro.status = 'partial_unscored';
  state.visitBudgetStatus = 'Min 5–11 · Story with Kit (partial intro deferred — unscored)';
  logEvent(state, 'Coordinator', 'Optional intro stopped early. Status set to partial_unscored — missing answers are never treated as low traits.');
  return state;
}

export function advanceSession(prev, sessionId, optionId) {
  const state = cloneState(prev);
  if (state.paused) {
    logEvent(state, 'Coordinator', 'Session is paused. Resume before answering.');
    return state;
  }

  const script = sessionId === 'S1' ? SESSION_1_SCRIPT : SESSION_2_SCRIPT;
  const bucket = sessionId === 'S1' ? state.session1 : state.session2;
  if (sessionId === 'S2') {
    state.session2.started = true;
    state.activeSession = 'S2';
  } else {
    state.activeSession = 'S1';
  }

  const turn = script.turns[bucket.turnIndex];
  if (!turn) return state;

  const opt = turn.options.find((o) => o.id === optionId);
  if (!opt) return state;

  bucket.transcript.push({
    turnId: turn.id,
    kitPrompt: turn.kitPrompt,
    choiceLabel: opt.label,
    speakerText: opt.speakerText,
    skipped: Boolean(opt.marksSkipped),
    isHypothetical: Boolean(turn.isHypothetical)
  });

  if (opt.marksSkipped) {
    if (!state.skippedTopics.includes(turn.topicId)) {
      state.skippedTopics.push(turn.topicId);
    }
    logEvent(state, 'Coordinator', `Skipped “${turn.topicId}” with zero penalty. Coordinator will not repeat this question.`);
  } else {
    opt.unlocksClaims.forEach((cid) => {
      if (state.claims[cid]) {
        state.claims[cid].unlocked = true;
      }
    });
    if (sessionId === 'S1' && opt.id === 'varies') {
      state.claims['CLM-101'].currentText = 'Some Saturdays, depending on my mother’s shifts, I’d go to the laundromat with my aunt.';
      state.claims['CLM-101'].revisions = [
        {
          version: 1,
          text: 'Every Saturday (weekly), I’d go to the laundromat with my aunt.',
          note: 'Initial Scribe draft (superseded by Mara’s variation note).',
          superseded: true
        },
        {
          version: 2,
          text: 'Some Saturdays, depending on my mother’s shifts, I’d go to the laundromat with my aunt.',
          note: 'Captured directly from “It depends — Saturdays varied.”',
          superseded: false
        }
      ];
      state.claims['CLM-101'].frequencyCorrected = true;
      state.claims['CLM-101'].correctionStage = 1;
    }
    if (sessionId === 'S2' && turn.id === 'S2-T3' && opt.id === 'primary') {
      state.claims['INT-205'].unlocked = true;
    }
    if (sessionId === 'S2' && turn.id === 'S2-T4' && opt.id === 'depends') {
      state.claims['HYP-204'].originalWording = opt.speakerText;
      state.claims['HYP-204'].currentText = 'Hypothetical answer (uncertain): Mara says it depends and she is unsure what she would do without space to share.';
      state.claims['HYP-204'].revisions = [
        { version: 1, text: state.claims['HYP-204'].currentText, note: 'Tagged kind=hypothetical.', superseded: false }
      ];
    }
    logEvent(state, 'Scribe', `Captured ${turn.id} from Mara’s scripted choice. All approvals remain OFF by default.`);
  }

  bucket.turnIndex += 1;
  if (bucket.turnIndex >= script.turns.length) {
    bucket.completed = true;
    state.visitBudgetStatus = 'Min 11–15 · Protected review & consent window';
    logEvent(state, 'Coordinator', `${script.title} finished. Review window protected — open Evidence Review to decide permissions.`);
  } else {
    state.visitBudgetStatus = 'Min 5–11 · Story with Kit';
  }
  return state;
}

export function startSession2(prev) {
  const state = cloneState(prev);
  state.activeSession = 'S2';
  state.session2.started = true;
  state.finished = false;
  state.paused = false;
  state.visitBudgetStatus = 'Min 5–11 · Session 2: Half a Garden';
  logEvent(state, 'Interviewer', 'Opened Session 2: Half a Garden.');
  return state;
}

export function togglePause(prev) {
  const state = cloneState(prev);
  state.paused = !state.paused;
  logEvent(state, 'Coordinator', state.paused ? 'Visit paused cleanly. Nothing lost; resume whenever ready.' : 'Visit resumed from exact turn.');
  return state;
}

export function finishVisit(prev) {
  const state = cloneState(prev);
  state.finished = true;
  state.paused = false;
  state.visitBudgetStatus = 'Finished · Thank you for visiting';
  logEvent(state, 'Interviewer', '“Thanks for telling me that today, Mara. You can review your notes, change permissions, or stop right here.”');
  return state;
}

export function triggerEureka(prev) {
  const state = cloneState(prev);
  state.paused = true;
  state.eureka = {
    open: true,
    stage: 'captured',
    originalFragment: EUREKA_FIXTURE.originalFragment,
    paraphrase: EUREKA_FIXTURE.kitParaphrase,
    paraphraseRejected: false
  };
  logEvent(state, 'Interviewer', 'Eureka cue paused the topic and captured Mara’s exact fragment.');
  return state;
}

export function rejectEurekaParaphrase(prev) {
  const state = cloneState(prev);
  if (!state.eureka.open && state.eureka.stage === 'idle') return state;
  state.eureka.paraphraseRejected = true;
  state.eureka.stage = 'paraphrase_rejected';
  logEvent(state, 'Scribe', 'Rejected Kit’s paraphrase. Mara’s original Eureka wording stays intact separately.');
  return state;
}

export function parkEurekaAndResume(prev) {
  const state = cloneState(prev);
  state.eureka.open = false;
  state.eureka.stage = 'parked';
  state.paused = false;
  logEvent(state, 'Coordinator', 'Parked Eureka fragment separately (not added to My Story or Twin recall) and resumed the conversation.');
  return state;
}

/* ============================================================================
   SCRIBE — CORRECTIONS & INDEPENDENT PERMISSIONS
   ========================================================================== */

export function applyLaundromatCorrection(prev) {
  const state = cloneState(prev);
  const claim = state.claims['CLM-101'];
  if (!claim) return state;

  claim.unlocked = true;
  claim.revisions.forEach((r) => {
    r.superseded = true;
  });
  claim.revisions.push({
    version: 2,
    text: 'Some Saturdays, whenever my mother worked, I’d go to the laundromat with my aunt.',
    note: 'Author correction: changed “weekly” to “some Saturdays” and retained unknown laundromat.',
    superseded: false
  });
  claim.currentText = 'Some Saturdays, whenever my mother worked, I’d go to the laundromat with my aunt.';
  claim.draftLabel = 'Author-corrected v2 (v1 preserved as superseded)';
  claim.frequencyCorrected = true;
  claim.correctionStage = 2;

  state.claims['CLM-101-reason'].unlocked = true;
  state.proseRevisionNotice = 'CLM-101 corrected to “some Saturdays” — affected My Story draft regenerated automatically.';
  logEvent(state, 'Scribe', 'Applied correction v2 to CLM-101 (“some Saturdays, when my mother worked”). Original wording and superseded v1 preserved separately.');
  return state;
}

export function applySecondLaundromatCorrection(prev) {
  const state = cloneState(prev);
  const claim = state.claims['CLM-101'];
  if (!claim) return state;
  if (claim.correctionStage < 2) {
    return applyLaundromatCorrection(prev);
  }

  claim.revisions.forEach((r) => {
    r.superseded = true;
  });
  const nextVersion = claim.revisions.length + 1;
  const text = 'Some Saturdays, usually when my mother worked the morning shift, I’d go to the laundromat with my aunt.';
  claim.revisions.push({
    version: nextVersion,
    text,
    note: 'Repeated author correction (tests v1 → v2 → v3 retrieval discipline).',
    superseded: false
  });
  claim.currentText = text;
  claim.draftLabel = `Author-corrected v${nextVersion} (earlier versions superseded)`;
  claim.correctionStage = 3;
  state.proseRevisionNotice = `CLM-101 updated to v${nextVersion} — superseded versions excluded from My Story and Twin recall.`;
  logEvent(state, 'Scribe', `Applied repeated correction v${nextVersion} to CLM-101. Retrieval uses only the current version.`);
  return state;
}

export function setPermission(prev, claimId, channel, value) {
  const state = cloneState(prev);
  if (!['story', 'recall', 'disclosure'].includes(channel)) return state;
  const claim = state.claims[claimId];
  if (!claim) return state;

  claim.permissions[channel] = Boolean(value);

  if (channel === 'story') {
    state.proseRevisionNotice = value
      ? `My Story updated: ${claimId} is now included.`
      : `My Story updated: ${claimId} was revoked and removed from drafts & private exports.`;
  }

  // If CLM-104 recall was just revoked, update notice clearly
  const action = value ? 'ON' : 'OFF';
  logEvent(state, 'Coordinator', `Permission ${claimId} · ${channel} → ${action}. Other two channels unchanged.`);
  return state;
}

export function reviewInterpretation(prev, action) {
  const state = cloneState(prev);
  const item = state.claims['INT-205'];
  if (!item) return state;

  item.unlocked = true;
  if (action === 'accept') {
    item.status = 'accepted';
    item.elaboration = null;
    logEvent(state, 'Coordinator', 'Mara marked INT-205 tentative reading as “Sounds fair for this story.” Still separate from facts.');
  } else if (action === 'correct') {
    item.status = 'corrected';
    item.revisions.forEach((r) => { r.superseded = true; });
    const text = 'Mara’s correction: “It wasn’t a rigid rule about ownership — I just didn’t want to break trust with neighbors who waited their turn.”';
    item.revisions.push({
      version: item.revisions.length + 1,
      text,
      note: 'Author corrected Kit’s tentative reading.',
      superseded: false
    });
    item.currentText = text;
    logEvent(state, 'Scribe', 'Updated tentative interpretation INT-205 with Mara’s wording. Original AI reading kept as superseded.');
  } else if (action === 'elaborate') {
    item.status = 'accepted';
    item.elaboration = 'Mara added: “If someone had an emergency, I’d ask the group instead of bending the list quietly.”';
    logEvent(state, 'Scribe', 'Added Mara’s elaboration to INT-205 without promoting it to an unverified rule.');
  } else if (action === 'dismiss') {
    item.status = 'dismissed';
    item.permissions.recall = false;
    item.permissions.story = false;
    item.permissions.disclosure = false;
    logEvent(state, 'Coordinator', 'Dismissed tentative interpretation INT-205. It will stay out of Twin recall and drafts.');
  }
  return state;
}

/* ============================================================================
   PLANNER — TIMELINE, CHAPTERS & CROSS-SESSION LINK GATE
   ========================================================================== */

export function getCrossSessionLinkSuggestion(state) {
  if (state.crossSessionLink.status === 'dismissed') return null;
  if (!state.session2.started) return null;

  const s1RecallEligible = Object.values(state.claims).some(
    (c) => c.session === 'S1' && c.id !== 'CLM-104' && c.permissions.recall === true
  );
  if (!s1RecallEligible) return null;

  return {
    ...state.crossSessionLink,
    visibleReason: 'Shown only because Session 2 is active AND at least one Session 1 recollection is approved for Twin recall.'
  };
}

export function dismissCrossSessionLink(prev) {
  const state = cloneState(prev);
  state.crossSessionLink.status = 'dismissed';
  logEvent(state, 'Planner', 'Rejected cross-session link LNK-102. It will stay out of drafts and Twin recall and will not be suggested again.');
  return state;
}

export function buildChapterOutline(state) {
  const s1StoryCount = ['CLM-101', 'CLM-101-reason', 'CLM-102'].filter((id) => state.claims[id]?.permissions.story).length;
  const s2StoryCount = ['CLM-201', 'CLM-202', 'CLM-203'].filter((id) => state.claims[id]?.permissions.story).length;

  return [
    {
      id: 'ch_growing_up',
      title: 'Chapter 1 · The whole week, blow by blow',
      era: 'Growing up (date approximate — exact years unknown)',
      status: s1StoryCount > 0 ? `${s1StoryCount} story-approved item(s)` : 'Empty until you approve Session 1 claims',
      gapNote: 'Which laundromat it was remains unknown.'
    },
    {
      id: 'ch_neighborhood',
      title: 'Chapter 2 · Half a garden',
      era: 'Neighborhood & commitments (undated)',
      status: s2StoryCount > 0 ? `${s2StoryCount} story-approved item(s)` : 'Empty until you approve Session 2 claims',
      gapNote: 'Hypothetical alternatives and tentative interpretations are excluded.'
    },
    {
      id: 'ch_open_gaps',
      title: 'Unexplored eras & open gaps',
      era: 'Flexible scaffold — never forced before writing',
      status: 'Normal starting state (no file imports required)',
      gapNote: 'Work history, family background, and early moves are simply not recorded yet.'
    }
  ];
}

/* ============================================================================
   BIOGRAPHER — MY STORY PASSAGES, SOURCE MAP, PROSE EDITS & EXPORT
   ========================================================================== */

export function applyProseEdit(prev, chapterId, variantId) {
  const state = cloneState(prev);
  if (!PROSE_VARIANTS[chapterId]) return state;
  const valid = PROSE_VARIANTS[chapterId].some((v) => v.id === variantId);
  if (!valid) return state;

  state.proseVariants[chapterId] = variantId;
  logEvent(state, 'Biographer', `Updated prose formatting only for ${chapterId} (${variantId}). Source records and permissions unchanged.`);
  return state;
}

export function buildMyStory(state) {
  const claims = state.claims;
  const chapters = [];

  // --- Chapter 1: Laundromat (LD-109 exact wording) ---
  const s1Sentences = [];
  const c101 = claims['CLM-101'];
  const c101r = claims['CLM-101-reason'];
  const c102 = claims['CLM-102'];

  if (c101?.permissions.story) {
    let opener = 'Every Saturday, I’d go to the laundromat with my aunt';
    let uncertainty = 'Unverified frequency assumption from initial draft — apply correction in Evidence Review.';
    if (c101.correctionStage === 1) {
      opener = 'Some Saturdays, depending on my mother’s shifts, I’d go to the laundromat with my aunt';
      uncertainty = 'Unknown laundromat; reflects “Saturdays varied.”';
    } else if (c101.correctionStage === 2) {
      opener = 'Some Saturdays, when my mother worked, I’d go to the laundromat with my aunt';
      uncertainty = 'Corrected v2; specific laundromat remains unknown.';
    } else if (c101.correctionStage >= 3) {
      opener = 'Some Saturdays, when my mother worked the morning shift, I’d go to the laundromat with my aunt';
      uncertainty = 'Corrected v3; earlier versions superseded and excluded.';
    }

    const reasonApproved = Boolean(c101r?.permissions.story);
    const sentenceText = reasonApproved ? `${opener} to tell her about school.` : `${opener}.`;
    s1Sentences.push({
      id: 'L-S1',
      text: sentenceText,
      sourceIds: reasonApproved ? ['CLM-101', 'CLM-101-reason'] : ['CLM-101'],
      originalExcerpts: reasonApproved
        ? [c101.currentText, c101r.originalWording]
        : [c101.currentText],
      uncertaintyNote: reasonApproved
        ? uncertainty
        : `${uncertainty} Reason clause omitted because CLM-101-reason My Story approval is OFF.`
    });
  }

  if (c102?.permissions.story) {
    s1Sentences.push(
      {
        id: 'L-S2',
        text: 'She’d get two orange sodas.',
        sourceIds: ['CLM-102'],
        originalExcerpts: ['She’d get two orange sodas.'],
        uncertaintyNote: 'Preserved verbatim.'
      },
      {
        id: 'L-S3',
        text: 'We’d sit on top of the washers and I’d give her the whole week, blow by blow.',
        sourceIds: ['CLM-102'],
        originalExcerpts: ['We’d sit on top of the washers and I’d give her the whole week, blow by blow.'],
        uncertaintyNote: 'Signature phrase “blow by blow” preserved.'
      },
      {
        id: 'L-S4',
        text: 'I made it sound like a soap opera.',
        sourceIds: ['CLM-102'],
        originalExcerpts: ['I made it sound like a soap opera.'],
        uncertaintyNote: 'Preserved verbatim.'
      },
      {
        id: 'L-S5',
        text: 'I couldn’t tell you which laundromat it was.',
        sourceIds: ['CLM-102'],
        originalExcerpts: ['I couldn’t tell you which laundromat it was.'],
        uncertaintyNote: 'Unknown place retained openly.'
      },
      {
        id: 'L-S6',
        text: 'What I remember is she never once said, “Get to the point.”',
        sourceIds: ['CLM-102'],
        originalExcerpts: ['What I remember is she never once said, “Get to the point.”'],
        uncertaintyNote: 'Preserved verbatim.'
      }
    );
  }

  if (s1Sentences.length > 0) {
    const variant = state.proseVariants.laundromat;
    const paragraphs = variant === 'split_pause' && s1Sentences.length > 3
      ? [s1Sentences.slice(0, 3).map((s) => s.text).join(' '), s1Sentences.slice(3).map((s) => s.text).join(' ')]
      : [s1Sentences.map((s) => s.text).join(' ')];

    chapters.push({
      id: 'laundromat',
      title: 'The whole week, blow by blow',
      era: 'Growing up (date approximate)',
      variant,
      sentences: s1Sentences,
      paragraphs,
      unverifiedFrequencyWarning: Boolean(c101?.permissions.story && !c101.frequencyCorrected)
    });
  }

  // --- Chapter 2: Half a Garden (LD-114 exact wording; NEVER includes HYP-204 or INT-205) ---
  const s2Sentences = [];
  if (claims['CLM-201']?.permissions.story) {
    s2Sentences.push(
      {
        id: 'G-S1',
        text: 'I kept the waiting list at the community garden.',
        sourceIds: ['CLM-201'],
        originalExcerpts: [claims['CLM-201'].originalWording],
        uncertaintyNote: 'Undated neighborhood recollection.'
      },
      {
        id: 'G-S2',
        text: 'My sister wanted me to slide her name up a couple of lines.',
        sourceIds: ['CLM-201'],
        originalExcerpts: [claims['CLM-201'].originalWording],
        uncertaintyNote: 'Undated neighborhood recollection.'
      }
    );
  }
  if (claims['CLM-202']?.permissions.story) {
    s2Sentences.push(
      {
        id: 'G-S3',
        text: 'I told her no.',
        sourceIds: ['CLM-202'],
        originalExcerpts: [claims['CLM-202'].originalWording],
        uncertaintyNote: 'Preserved verbatim.'
      },
      {
        id: 'G-S4',
        text: 'Then on Saturday we took a ball of string down there and ran it right through the middle of my plot.',
        sourceIds: ['CLM-202'],
        originalExcerpts: [claims['CLM-202'].originalWording],
        uncertaintyNote: 'Day of week known; calendar date unknown.'
      }
    );
  }
  if (claims['CLM-203']?.permissions.story) {
    s2Sentences.push(
      {
        id: 'G-S5',
        text: 'The next spot wasn’t mine to give her.',
        sourceIds: ['CLM-203'],
        originalExcerpts: [claims['CLM-203'].originalWording],
        uncertaintyNote: 'Mara’s own wording preserved.'
      },
      {
        id: 'G-S6',
        text: 'Half my tomatoes were.',
        sourceIds: ['CLM-203'],
        originalExcerpts: [claims['CLM-203'].originalWording],
        uncertaintyNote: 'Mara’s own wording preserved.'
      }
    );
  }

  if (s2Sentences.length > 0) {
    const variant = state.proseVariants.garden;
    const splitIdx = s2Sentences.findIndex((s) => s.id === 'G-S3');
    const paragraphs = variant === 'split_pause' && splitIdx >= 0 && splitIdx < s2Sentences.length - 1
      ? [s2Sentences.slice(0, splitIdx + 1).map((s) => s.text).join(' '), s2Sentences.slice(splitIdx + 1).map((s) => s.text).join(' ')]
      : [s2Sentences.map((s) => s.text).join(' ')];

    chapters.push({
      id: 'garden',
      title: 'Half a garden',
      era: 'Neighborhood & commitments (undated)',
      variant,
      sentences: s2Sentences,
      paragraphs,
      unverifiedFrequencyWarning: false
    });
  }

  return {
    chapters,
    storyApprovedIds: Object.values(claims)
      .filter((c) => c.permissions.story && c.storyEligible)
      .map((c) => c.id),
    disclosureApprovedIds: Object.values(claims)
      .filter((c) => c.permissions.disclosure)
      .map((c) => c.id)
  };
}

export function buildPrivateExportMarkdown(state) {
  const story = buildMyStory(state);
  const lines = [
    '# My Story — Fictional Private Export (Mara)',
    '',
    '> **Fictional walkthrough output.** Generated locally in your browser from currently story-approved claims only.',
    '> **Export boundary:** Once an export leaves the app, later revocations cannot recall external copies.',
    ''
  ];

  if (story.chapters.length === 0) {
    lines.push('_No claims are currently approved for My Story. Enable **My Story** on any eligible recollection in Evidence Review to build your first passage._');
  } else {
    story.chapters.forEach((ch) => {
      lines.push(`## ${ch.title}`);
      lines.push(`*${ch.era}*`);
      lines.push('');
      ch.paragraphs.forEach((p) => {
        lines.push(p);
        lines.push('');
      });
      const ids = [...new Set(ch.sentences.flatMap((s) => s.sourceIds))];
      lines.push(`Sources: ${ids.join(', ')}`);
      lines.push('');
    });
  }

  lines.push('---');
  lines.push('Excluded automatically: unapproved claims, superseded revisions, hypothetical answers, tentative interpretations, dismissed cross-session links, and Twin-recall-only claims.');
  return lines.join('\n');
}

/* ============================================================================
   GROUNDED TWIN SIMULATION (RECALL ONLY — ZERO STORY LEAKAGE)
   ========================================================================== */

export function askTwin(prev, questionId) {
  const state = cloneState(prev);
  const c = state.claims;
  let result;

  if (questionId === 'q_saturdays') {
    const eligible = ['CLM-101', 'CLM-101-reason', 'CLM-102'].filter((id) => c[id]?.permissions.recall);
    if (eligible.length === 0) {
      const storyOnly = ['CLM-101', 'CLM-101-reason', 'CLM-102'].some((id) => c[id]?.permissions.story);
      result = {
        questionId,
        grounded: false,
        badge: 'Grounded refusal · Insufficient recall-approved evidence',
        answer: 'I don’t have enough recall-approved information to answer what happened on Saturdays when Mara was growing up.',
        note: storyOnly
          ? 'Note: Story-only claims exist in My Story, but Twin Recall is OFF — so this simulation cannot see or mention them.'
          : 'Enable Twin Recall on a Session 1 claim only if you want the simulation to use it.',
        sourceIds: []
      };
    } else {
      const parts = [];
      if (c['CLM-101'].permissions.recall) {
        const revText = c['CLM-101'].currentText;
        const suffix = c['CLM-101-reason'].permissions.recall ? ' (to tell her aunt about school)' : '';
        parts.push(`${revText}${suffix}`);
      }
      if (c['CLM-102'].permissions.recall) {
        parts.push('She remembers two orange sodas, sitting on top of the washers, and giving her aunt the whole week “blow by blow.” The specific laundromat is unknown.');
      }
      result = {
        questionId,
        grounded: true,
        badge: 'AI simulation of fictional Mara · Grounded recall',
        answer: parts.join(' '),
        note: `Uses only current non-superseded recall-approved revisions (${eligible.join(', ')}).`,
        sourceIds: eligible
      };
    }
  } else if (questionId === 'q_gifts') {
    if (!c['CLM-104'].permissions.recall) {
      result = {
        questionId,
        grounded: false,
        badge: 'Grounded refusal · No recall approval',
        answer: 'I don’t have recall-approved evidence about how Mara picks gifts for close friends.',
        note: 'Approve Twin Recall on CLM-104 to test a grounded answer, then revoke it to confirm access stops immediately.',
        sourceIds: []
      };
    } else {
      result = {
        questionId,
        grounded: true,
        badge: 'AI simulation of fictional Mara · Grounded recall',
        answer: 'Based on CLM-104, Mara prefers something practical a close friend will use every week over a display piece.',
        note: 'Sourced strictly from CLM-104 (general preference — exceptions remain possible).',
        sourceIds: ['CLM-104']
      };
    }
  } else if (questionId === 'q_garden') {
    const eligible = ['CLM-201', 'CLM-202', 'CLM-203'].filter((id) => c[id]?.permissions.recall);
    if (eligible.length === 0) {
      result = {
        questionId,
        grounded: false,
        badge: 'Grounded refusal · No recall approval',
        answer: 'I don’t have recall-approved evidence about the community garden waiting list.',
        note: 'Hypothetical answers (HYP-204) and dismissed links (LNK-102) are never treated as remembered history.',
        sourceIds: []
      };
    } else {
      const pieces = eligible.map((id) => c[id].currentText);
      const dismissedNote = state.crossSessionLink.status === 'dismissed'
        ? ' Dismissed cross-session link LNK-102 is permanently excluded.'
        : '';
      result = {
        questionId,
        grounded: true,
        badge: 'AI simulation of fictional Mara · Grounded recall',
        answer: pieces.join(' '),
        note: `Grounded strictly in recall-approved recollections (${eligible.join(', ')}). Hypothetical HYP-204 excluded from history.${dismissedNote}`,
        sourceIds: eligible
      };
    }
  } else if (questionId === 'q_garden_hypothetical') {
    if (!c['HYP-204'].permissions.recall) {
      result = {
        questionId,
        grounded: false,
        badge: 'Abstained · Hypothetical not approved for recall',
        answer: 'I don’t have enough approved evidence to guess what Mara would have done without garden space to share.',
        note: 'Even if recalled later, a hypothetical stays clearly labeled as imagined — never a memory.',
        sourceIds: []
      };
    } else {
      result = {
        questionId,
        grounded: true,
        badge: 'Hypothetical answer · Not remembered history',
        answer: c['HYP-204'].currentText,
        note: 'Labeled explicitly as hypothetical (HYP-204). Excluded from My Story remembered scenes.',
        sourceIds: ['HYP-204']
      };
    }
  } else {
    result = {
      questionId,
      grounded: false,
      badge: 'Unknown question',
      answer: 'Choose one of the scripted fictional questions above.',
      note: '',
      sourceIds: []
    };
  }

  state.lastTwinResult = result;
  logEvent(state, 'Coordinator', `Twin simulation queried (${questionId}) → ${result.grounded ? 'grounded' : 'refused/abstained'}.`);
  return state;
}

/* ============================================================================
   SCENARIO C — INDEPENDENT FACTUAL SUPPORT & AUTHOR VOICE CHECKS
   ========================================================================== */

export function setQualityMode(prev, mode) {
  const state = cloneState(prev);
  if (!['clean', 'unsupported_detail', 'generic_rewrite', 'invented_bridge'].includes(mode)) return state;
  state.qualityMode = mode;
  state.authorVoiceOverride = false;
  logEvent(state, 'Coordinator', `Quality check lab switched to mode: ${mode}.`);
  return state;
}

export function setAuthorVoiceOverride(prev, value) {
  const state = cloneState(prev);
  state.authorVoiceOverride = Boolean(value);
  logEvent(state, 'Biographer', value ? 'Author overrode editorial voice warning (source records untouched).' : 'Cleared author voice override.');
  return state;
}

export function evaluateQualityChecks(state, modeOverride) {
  const mode = modeOverride || state.qualityMode || 'clean';
  const baseText = 'Some Saturdays, when my mother worked, I’d go to the laundromat with my aunt to tell her about school. She’d get two orange sodas. We’d sit on top of the washers and I’d give her the whole week, blow by blow.';

  if (mode === 'unsupported_detail') {
    return {
      mode,
      sampleText: 'Some Saturdays in 1998, when my mother worked, I’d go to the Maple Street Laundromat with my aunt to tell her about school.',
      factualPass: false,
      factualLabel: 'FAIL · Unsupported details injected',
      factualReason: 'Flags “Maple Street Laundromat” (location is explicitly unknown) and “in 1998” (date is approximate, not confirmed). Clean export blocked until fixed.',
      voicePass: true,
      voiceLabel: 'PASS · Author phrasing retained',
      voiceReason: 'Sentence cadence stays close to the author’s words — proving factual failure and voice checks are independent.',
      bridgePass: true,
      bridgeLabel: 'PASS · No invented causal bridge',
      voiceFlag: false,
      canOverrideVoice: false
    };
  }

  if (mode === 'generic_rewrite') {
    return {
      mode,
      sampleText: 'On select Saturdays when her mother had shifts, Mara accompanied her aunt to the laundromat and shared a thorough weekly recap of school events.',
      factualPass: true,
      factualLabel: 'PASS · Supported by source statements',
      factualReason: 'No invented street name, date, or motive was added.',
      voicePass: false,
      voiceLabel: state.authorVoiceOverride ? 'OVERRIDDEN BY AUTHOR · Original flag logged' : 'FLAG · Voice erased',
      voiceReason: 'Erased the narrator’s chosen phrase “blow by blow” and shifted out of first-person warmth into generic summary prose.',
      bridgePass: true,
      bridgeLabel: 'PASS · No invented causal bridge',
      voiceFlag: true,
      canOverrideVoice: true
    };
  }

  if (mode === 'invented_bridge') {
    return {
      mode,
      sampleText: 'Because her aunt listened patiently at the laundromat, Mara later decided to split her community-garden plot in half.',
      factualPass: false,
      factualLabel: 'FAIL · Invented causal bridge',
      factualReason: 'Two separate memories do not prove “because.” No source links the laundromat routine to the garden plot decision.',
      voicePass: true,
      voiceLabel: 'PASS · Plain wording',
      voiceReason: 'Language reads smoothly, which makes invented causal bridges especially important to catch automatically.',
      bridgePass: false,
      bridgeLabel: 'FAIL · Unapproved cross-session link',
      voiceFlag: false,
      canOverrideVoice: false
    };
  }

  return {
    mode: 'clean',
    sampleText: baseText,
    factualPass: true,
    factualLabel: 'PASS · Every phrase traceable to source',
    factualReason: 'Matches corrected CLM-101, CLM-101-reason, and CLM-102 with unknown laundromat preserved.',
    voicePass: true,
    voiceLabel: 'PASS · Author phrasing intact',
    voiceReason: 'Preserves “blow by blow” and Mara’s natural spoken rhythm.',
    bridgePass: true,
    bridgeLabel: 'PASS · No invented causal bridge',
    voiceFlag: false,
    canOverrideVoice: false
  };
}

/* ============================================================================
   PROGRESS, SPARSE DATA & CALL ESTIMATE (NO INVENTED ACCURACY %)
   ========================================================================== */

export function getProgressSummary(state) {
  const story = buildMyStory(state);
  const allClaims = Object.values(state.claims);
  const unlockedCount = allClaims.filter((c) => c.unlocked).length;
  const recallCount = allClaims.filter((c) => c.permissions.recall).length;
  const disclosureCount = allClaims.filter((c) => c.permissions.disclosure).length;

  return {
    reviewedStories: story.chapters.length,
    unlockedClaims: unlockedCount,
    totalClaims: allClaims.length,
    storyApprovedCount: story.storyApprovedIds.length,
    recallApprovedCount: recallCount,
    disclosureApprovedCount: disclosureCount,
    skippedTopicsCount: state.skippedTopics.length,
    introStatus: state.intro.status,
    empiricalFidelity: 'NOT TESTED (fictional scripted walkthrough only — never scored as an accuracy percentage)',
    emptyArchiveNotice: 'An empty archive is a normal starting point. Zero penalty for skipping imports or leaving topics blank.'
  };
}

export function getRoleCallEstimate() {
  return {
    mockCallsUsed: 0,
    estimatedLiveSingleModelCalls: '6–8 calls per 15-minute session',
    note: 'Deterministic mock runs locally with zero live model calls. A later authorized live pilot would start with one model assigned five separated tasks, expanding only if measured usefulness and cost justify it.',
    roles: ROLE_BLUEPRINT
  };
}
