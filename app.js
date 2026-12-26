(() => {
  'use strict';

  /* ========================================================================
     1. Approach C Threshold — "Look behind the glass"
     ======================================================================== */
  const glassToggle = document.getElementById('glass-toggle');
  const glassDrawer = document.getElementById('behind-the-glass');

  if (glassToggle && glassDrawer) {
    const labelSpan = glassToggle.querySelector('.threshold-btn-text');
    glassToggle.addEventListener('click', () => {
      const expanded = glassToggle.getAttribute('aria-expanded') === 'true';
      const next = !expanded;
      glassToggle.setAttribute('aria-expanded', String(next));
      glassDrawer.hidden = !next;
      if (labelSpan) {
        labelSpan.textContent = next ? 'Hide 20-second example' : 'Try the 20-second example';
      }
      if (next) {
        glassDrawer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  }

  /* ========================================================================
     2. Fictional Interactive Demo — "Catch a Misunderstanding"
        Zero network requests, zero persistence, purely illustrative.
     ======================================================================== */
  const draftBox = document.getElementById('demo-draft-box');
  const draftBadge = document.getElementById('demo-draft-badge');
  const actionsRow = document.getElementById('demo-actions');
  const btnCorrect = document.getElementById('btn-correct');
  const btnReject = document.getElementById('btn-reject');
  const btnReset = document.getElementById('btn-reset');
  const resultBox = document.getElementById('demo-result');
  const resultBadge = document.getElementById('result-badge');
  const resultProvenance = document.getElementById('result-provenance');
  const resultRecord = document.getElementById('result-record');
  const resultNextLabel = document.getElementById('result-next-label');
  const resultQuestion = document.getElementById('result-question');

  function setDemoState(state) {
    if (!draftBox || !draftBadge || !actionsRow || !resultBox) return;

    if (state === 'idle') {
      draftBox.classList.remove('is-superseded');
      draftBadge.textContent = 'Unverified draft';
      draftBadge.className = 'status-pill status-draft';
      actionsRow.hidden = false;
      resultBox.hidden = true;
      resultBox.classList.remove('is-corrected', 'is-rejected');
      return;
    }

    actionsRow.hidden = true;
    draftBox.classList.add('is-superseded');
    resultBox.hidden = false;

    if (state === 'corrected') {
      draftBadge.textContent = 'Superseded (kept separate)';
      draftBadge.className = 'status-pill status-rejected';

      resultBox.classList.remove('is-rejected');
      resultBox.classList.add('is-corrected');
      resultBadge.textContent = 'Approved by human';
      resultBadge.className = 'status-pill status-approved';
      resultProvenance.textContent = 'Informed by: Human correction #1';
      resultRecord.textContent =
        'Updated note: “Enjoyed teaching their neighbor how to work through the repair—the reward was sharing the skill, not tinkering alone.”';
      resultNextLabel.textContent = 'Next conversation · Question changed';
      resultQuestion.textContent =
        '“What did you notice when your neighbor tried it on their own?”';
      return;
    }

    if (state === 'rejected') {
      draftBadge.textContent = 'Discarded · Not saved';
      draftBadge.className = 'status-pill status-rejected';

      resultBox.classList.remove('is-corrected');
      resultBox.classList.add('is-rejected');
      resultBadge.textContent = 'Zero retention';
      resultBadge.className = 'status-pill status-rejected';
      resultProvenance.textContent = 'Informed by: Nothing saved';
      resultRecord.textContent =
        'Because this draft was rejected, nothing enters the record. The earlier wording is not quietly promoted or recycled as a preference.';
      resultNextLabel.textContent = 'Next conversation · Moves on cleanly';
      resultQuestion.textContent =
        'No basis for a radio or electronics follow-up. The conversation starts fresh with an unrelated topic.';
    }
  }

  if (btnCorrect && btnReject && btnReset) {
    btnCorrect.addEventListener('click', () => setDemoState('corrected'));
    btnReject.addEventListener('click', () => setDemoState('rejected'));
    btnReset.addEventListener('click', () => {
      setDemoState('idle');
      btnCorrect.focus();
    });
  }

  /* ========================================================================
     3. The Four Veiled Notes (in-memory only — zero cookies/storage)
     ======================================================================== */
  const ROMAN = ['0', 'I', 'II', 'III', 'IV'];

  const NOTES = {
    mirror: {
      numeral: 'I',
      eyebrow: 'Margin Note I · Symmetry',
      title: 'On Mirrors & Seams',
      clue: 'Look along the brass line beneath the center letter of the palindrome.',
      paragraphs: [
        'DEIFIED reads the same forward and backward, turning quietly around its center letter F. Beside it stands LIVE—uneven, moving forward in time, impossible to fold cleanly in half.',
        'That pairing is the whole reason the seam stays visible here. A reflection can hold continuity, cadence, and recognizable shape, yet you should never be asked to mistake the glass for the person standing in front of it.'
      ]
    },
    pencil: {
      numeral: 'II',
      eyebrow: 'Margin Note II · Craft',
      title: 'Written in Pencil',
      clue: 'One quiet phrase inside the essay hints at how drafts stay reversible.',
      paragraphs: [
        'Memory hardens fast once a machine types it into a confident sentence. Keeping early notes “in pencil” means every inference stays tentative until a human actually confirms, edits, or crosses it out.',
        'What endures is stored as ordinary, readable text—free to outlast any single company, interface, or passing wave of software.'
      ]
    },
    unknowns: {
      numeral: 'III',
      eyebrow: 'Margin Note III · Humility',
      title: 'On Unknowns',
      clue: 'Look near the bottom corner of Section III, beneath the fictional example.',
      paragraphs: [
        'Most modern software is rewarded for always having an answer ready. A thoughtful biography has to be brave enough to leave white space on the page.',
        'Sometimes the truest thing a reflection can say is simply: “That wasn’t told to me, and I won’t invent it for you.”'
      ]
    },
    colophon: {
      numeral: 'IV',
      eyebrow: 'Margin Note IV · Colophon',
      title: 'How This Page Is Built',
      clue: 'A small solar mark rests quietly at the very foot of the page.',
      paragraphs: [
        'This site is plain static ink with self-hosted fonts: zero third-party network requests, zero tracking scripts, zero cookies, no persistent storage, and no live AI listening behind the curtain. The homepage keeps everything in memory only; the fictional Founders Pilot uses temporary browser tab storage (sessionStorage) solely for your scripted choices until you click Reset or close the tab.',
        'Everything personal—private notes, working interviews, and anything prepared later for family—lives strictly apart from this public doorway.',
        'Last updated: December 26, 2026 — Self-hosted fonts, added About/Privacy/FAQ pages, and refined readability and mobile navigation.'
      ]
    }
  };

  const NOTE_ORDER = ['mirror', 'pencil', 'unknowns', 'colophon'];
  const discovered = new Set();

  const dialog = document.getElementById('veiled-dialog');
  const dialogEyebrow = document.getElementById('dialog-eyebrow');
  const dialogTitle = document.getElementById('dialog-title');
  const dialogBody = document.getElementById('dialog-body');
  const dialogClose = document.getElementById('dialog-close');
  const dialogOpenIndex = document.getElementById('dialog-open-index');
  const dialogStatus = document.getElementById('dialog-status');
  const whisperBtn = document.getElementById('discovery-whisper');
  const whisperCount = document.getElementById('whisper-count');

  let lastTrigger = null;

  function updateWhisper() {
    if (!whisperBtn || !whisperCount) return;
    const count = discovered.size;
    if (count === 0) {
      whisperBtn.hidden = true;
      return;
    }
    whisperCount.textContent = `${ROMAN[count]} / IV`;
    whisperBtn.hidden = false;
  }

  function openDialog() {
    if (!dialog) return;
    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
  }

  function closeDialog() {
    if (!dialog) return;
    if (typeof dialog.close === 'function' && dialog.open) {
      dialog.close();
    } else {
      dialog.removeAttribute('open');
    }
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  }

  function renderNote(key, triggerEl) {
    const note = NOTES[key];
    if (!note || !dialogEyebrow || !dialogTitle || !dialogBody || !dialogStatus || !dialogOpenIndex) return;

    if (triggerEl) lastTrigger = triggerEl;
    discovered.add(key);
    updateWhisper();

    dialogEyebrow.textContent = note.eyebrow;
    dialogTitle.textContent = note.title;
    dialogBody.replaceChildren(
      ...note.paragraphs.map((text) => {
        const p = document.createElement('p');
        p.textContent = text;
        return p;
      })
    );
    dialogOpenIndex.hidden = false;
    dialogStatus.textContent = `${ROMAN[discovered.size]} of IV found`;

    openDialog();
  }

  function renderIndex(triggerEl) {
    if (!dialogEyebrow || !dialogTitle || !dialogBody || !dialogStatus || !dialogOpenIndex) return;
    if (triggerEl) lastTrigger = triggerEl;

    dialogEyebrow.textContent = 'Field Index · Public Notes';
    dialogTitle.textContent = 'Margin Notes';

    const list = document.createElement('ul');
    list.className = 'note-index-list';

    NOTE_ORDER.forEach((key) => {
      const note = NOTES[key];
      const found = discovered.has(key);
      const li = document.createElement('li');
      li.className = found ? 'note-index-item is-found' : 'note-index-item';

      if (found) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'note-index-btn';
        btn.innerHTML = '';

        const meta = document.createElement('span');
        meta.className = 'note-index-meta';
        meta.textContent = `Note ${note.numeral} · Discovered`;

        const name = document.createElement('span');
        name.className = 'note-index-name';
        name.textContent = note.title;

        btn.append(meta, name);
        btn.addEventListener('click', () => renderNote(key));
        li.appendChild(btn);
      } else {
        const meta = document.createElement('span');
        meta.className = 'note-index-meta';
        meta.textContent = `Note ${note.numeral} · Undiscovered`;

        const clue = document.createElement('p');
        clue.className = 'note-index-clue';
        clue.style.margin = '0.2rem 0 0';
        clue.textContent = note.clue;

        li.append(meta, clue);
      }

      list.appendChild(li);
    });

    dialogBody.replaceChildren(list);
    dialogOpenIndex.hidden = true;
    dialogStatus.textContent =
      discovered.size === NOTE_ORDER.length
        ? 'All IV discovered'
        : `${ROMAN[discovered.size]} of IV found`;

    openDialog();
  }

  document.querySelectorAll('[data-note]').forEach((el) => {
    el.addEventListener('click', () => {
      const key = el.getAttribute('data-note');
      if (key) renderNote(key, el);
    });
  });

  if (whisperBtn) {
    whisperBtn.addEventListener('click', () => renderIndex(whisperBtn));
  }

  if (dialogOpenIndex) {
    dialogOpenIndex.addEventListener('click', () => renderIndex());
  }

  if (dialogClose) {
    dialogClose.addEventListener('click', closeDialog);
  }

  if (dialog) {
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) {
        closeDialog();
      }
    });
    dialog.addEventListener('cancel', () => {
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        window.setTimeout(() => lastTrigger.focus(), 0);
      }
    });
  }
})();
