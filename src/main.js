import {
  auth,
  signInWithGoogle,
  signOutPlayer,
  subscribeAuth,
  subscribeUserQuests,
  saveQuestForUser,
  updateQuestRecord,
  deleteQuestRecord,
  getStandaloneBrowserUrl
} from './firebase.js';

const IMAGE_MAP = {
  'hero-world': '/images/hero-world.jpg',
  'deep-freeze': '/images/deep-freeze.jpg',
  'redstone-vault': '/images/redstone-vault.jpg',
  'server-plaza': '/images/server-plaza.jpg',
  wilderness: '/images/wilderness.jpg',
  'lore-museum': '/images/lore-museum.jpg',
  'nether-station': '/images/nether-station.jpg',
  'sky-airship': '/images/sky-airship.jpg',
  'pale-garden': '/images/pale-garden.jpg',
  'ocean-dome': '/images/ocean-dome.jpg'
};

const AGE_ERA_LABELS = {
  1: 'FRESH FRONTIER',
  2: 'FRESH FRONTIER',
  3: 'INDUSTRIAL REALM',
  4: 'INDUSTRIAL REALM',
  5: 'VETERAN LEGACY',
  6: 'VETERAN LEGACY',
  7: 'ELDER CHRONICLE',
  8: 'ELDER CHRONICLE',
  9: 'ELDER CHRONICLE',
  10: 'ANCIENT RELIC WORLD'
};

const PLAYER_LABELS = {
  solo: 'Solo (1P)',
  duo: 'Duo (2P)',
  squad: 'Squad (3–5P)',
  server: 'Full Server (6+P)'
};

function readStoredGeminiKey() {
  return localStorage.getItem('craftquest_gemini_key') || sessionStorage.getItem('craftquest_gemini_key') || '';
}

const state = {
  worldAge: 6,
  edition: 'java',
  version: '26.4',
  players: 'solo',
  scale: 'evening',
  mood: 'creative',
  category: 'any',
  customNote: '',
  versionsByEdition: { java: null, bedrock: null },
  eras: [],
  activeEraIndex: 2,
  currentPack: [],
  featuredIndex: 0,
  recentTitles: [],
  hasServerAiKey: false,
  userGeminiKey: readStoredGeminiKey(),
  rememberKey: Boolean(localStorage.getItem('craftquest_gemini_key') || !sessionStorage.getItem('craftquest_gemini_key')),
  autoGenerateArt: localStorage.getItem('craftquest_auto_art') !== 'false',
  generatedArtCache: new Map(),
  renderingArtIds: new Set(),
  artQuotaWarningShown: false,
  currentUser: null,
  savedQuests: [],
  logFilter: 'all',
  unsubscribeQuests: null,
  activeBlueprintQuest: null
};

function el(id) {
  return document.getElementById(id);
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showToast(message) {
  const region = el('toast-region');
  const node = document.createElement('div');
  node.className = 'mc-toast';
  node.textContent = message;
  region.appendChild(node);
  setTimeout(() => {
    node.remove();
  }, 3600);
}

function hasActiveAiKey() {
  return Boolean(state.hasServerAiKey || state.userGeminiKey);
}

function showAuthFallbackBanner(reasonText) {
  const banner = el('auth-popup-fallback');
  const url = getStandaloneBrowserUrl();
  banner.hidden = false;
  banner.innerHTML = `${escapeHtml(reasonText)} <a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">Open in Browser to Sign In</a>`;
}

async function handleSignInFlow() {
  try {
    const user = await signInWithGoogle();
    if (user) {
      el('auth-popup-fallback').hidden = true;
      showToast(`Signed in as ${user.displayName || user.email}`);
    }
    return user;
  } catch (err) {
    const code = err?.code || '';
    const isIframe = window.self !== window.top;
    if (
      isIframe ||
      code === 'auth/popup-blocked' ||
      code === 'auth/popup-closed-by-user' ||
      code === 'auth/cancelled-popup-request' ||
      code === 'auth/unauthorized-domain'
    ) {
      showAuthFallbackBanner('Sign-in popup could not complete inside this view.');
    } else {
      showToast('Google Sign-In could not finish. Please try again.');
    }
    return null;
  }
}

function updateAiIndicator() {
  const dot = el('forge-ai-dot');
  const microText = el('forge-ai-text');
  const microBtn = el('forge-connect-ai-btn');
  const statusText = el('ai-status-text');

  const liveAi = hasActiveAiKey();
  if (dot) dot.classList.toggle('mc-status-square--active', liveAi);
  if (microText) microText.textContent = liveAi ? 'Gemini AI' : 'No AI key';
  if (microBtn) microBtn.textContent = liveAi ? 'Settings' : 'Add Gemini Key';

  if (statusText) {
    if (state.userGeminiKey) {
      statusText.textContent = 'Active: Gemini 3.8 Flash + background AI voxel artwork.';
    } else if (state.hasServerAiKey) {
      statusText.textContent = 'Active: Server Gemini AI + background AI voxel artwork.';
    } else {
      statusText.textContent = 'Built-in templates active. Paste a Gemini API key to enable live AI.';
    }
  }
}

function syncSliderUI(age) {
  const clamped = Math.max(1, Math.min(10, parseInt(age, 10) || 6));
  state.worldAge = clamped;

  const slider = el('world-age-slider');
  slider.value = String(clamped);
  slider.style.setProperty('--attr-min', slider.min || '1');
  slider.style.setProperty('--attr-max', slider.max || '10');
  slider.style.setProperty('--control-value', String(clamped));

  const era = AGE_ERA_LABELS[clamped] || 'VETERAN LEGACY';
  const yearsLabel = clamped >= 10 ? '10+ YEARS' : clamped === 1 ? '1 YEAR' : `${clamped} YEARS`;
  slider.setAttribute('aria-valuetext', `${yearsLabel} — ${era}`);

  el('world-age-number').textContent = yearsLabel;
  el('world-age-era-badge').textContent = era;

  document.querySelectorAll('.mc-age-tick').forEach((btn) => {
    const isMatch = Number(btn.dataset.age) === clamped;
    btn.classList.toggle('is-active', isMatch);
    btn.setAttribute('aria-pressed', String(isMatch));
  });
}

function syncChoiceGroupUI(group, value) {
  document.querySelectorAll(`[data-group="${group}"]`).forEach((btn) => {
    const active = btn.dataset.value === value;
    btn.classList.toggle('is-selected', active);
    btn.setAttribute('aria-pressed', String(active));
  });
}

function renderVersionSelect(catalog) {
  const select = el('mc-version-select');
  select.innerHTML = '';

  const versions = catalog?.versions || [];
  versions.forEach((v, idx) => {
    const opt = document.createElement('option');
    opt.value = v.id;
    const latestTag = idx === 0 ? ' (Latest)' : '';
    opt.textContent = `${v.id} — ${v.dropName}${latestTag}`;
    select.appendChild(opt);
  });

  const matching = versions.find((v) => v.id === state.version);
  state.version = matching ? matching.id : versions[0]?.id || (state.edition === 'bedrock' ? '26.70' : '26.4');
  select.value = state.version;
}

async function loadVersions(edition, forceRefresh = false) {
  const safeEdition = edition === 'bedrock' ? 'bedrock' : 'java';
  if (!forceRefresh && state.versionsByEdition[safeEdition]) {
    renderVersionSelect(state.versionsByEdition[safeEdition]);
    return state.versionsByEdition[safeEdition];
  }

  const select = el('mc-version-select');
  select.innerHTML = `<option value="">Loading ${safeEdition === 'bedrock' ? 'Bedrock' : 'Java'}...</option>`;

  try {
    const res = await fetch(`/api/minecraft/versions?edition=${safeEdition}&refresh=${forceRefresh ? '1' : '0'}`);
    if (!res.ok) throw new Error('Version fetch failed');
    const data = await res.json();
    state.versionsByEdition[safeEdition] = data;
    if (state.edition !== safeEdition) return data;
    renderVersionSelect(data);
    return data;
  } catch {
    return null;
  }
}

function renderErasSection() {
  const tabList = el('era-tab-list');
  const panel = el('era-tab-panel');
  if (!state.eras.length) return;

  tabList.innerHTML = state.eras
    .map((era, i) => {
      const selected = i === state.activeEraIndex;
      return `
        <button
          type="button"
          class="mc-era-tab"
          role="tab"
          id="era-tab-${escapeHtml(era.id)}"
          aria-selected="${selected}"
          aria-controls="era-tab-panel"
          data-era-index="${i}"
        >
          <img class="mc-era-tab__thumb" src="${escapeHtml(IMAGE_MAP[era.imageKey] || IMAGE_MAP['hero-world'])}" alt="">
          <span>
            <span class="mc-era-tab__range">${escapeHtml(era.shortRange)}</span>
            <span class="mc-era-tab__label">${escapeHtml(era.label)}</span>
          </span>
        </button>
      `;
    })
    .join('');

  const active = state.eras[state.activeEraIndex] || state.eras[0];
  panel.setAttribute('aria-labelledby', `era-tab-${active.id}`);
  panel.innerHTML = `
    <div class="mc-era-showcase__banner">
      <img src="${escapeHtml(IMAGE_MAP[active.imageKey] || IMAGE_MAP['hero-world'])}" alt="${escapeHtml(active.label)} Minecraft era scene">
      <div class="mc-era-showcase__banner-cap">
        <span class="mc-pixel-tag mc-pixel-tag--gold">${escapeHtml(active.badge)}</span>
        <h3 class="mc-heading-3" style="margin-top:0.4rem;">${escapeHtml(active.label)} (${escapeHtml(active.shortRange)})</h3>
      </div>
    </div>
    <div class="mc-era-showcase__body">
      <p style="margin:0;color:var(--mc-grey-1);">${escapeHtml(active.summary)}</p>
      <div>
        <p class="mc-field-label" style="margin-bottom:0.45rem;color:var(--mc-warning-2);">CLICHÉS BLOCKED</p>
        <div class="mc-blocked-list">
          ${(active.blockedCliches || []).map((c) => `<span class="mc-blocked-chip">${escapeHtml(c)}</span>`).join('')}
        </div>
      </div>
      <div>
        <button type="button" id="apply-era-roll-btn" class="mc-btn-hero mc-btn-hero--green" data-target-age="${active.minAge === 5 ? 6 : active.minAge}">
          <span>ROLL ${escapeHtml(active.shortRange.toUpperCase())}</span>
          <span class="mc-pixel-chevron mc-pixel-chevron--white" aria-hidden="true"></span>
        </button>
      </div>
    </div>
  `;

  tabList.querySelectorAll('.mc-era-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeEraIndex = Number(btn.dataset.eraIndex);
      renderErasSection();
    });
  });

  el('apply-era-roll-btn')?.addEventListener('click', (e) => {
    const targetAge = Number(e.currentTarget.dataset.targetAge) || 6;
    syncSliderUI(targetAge);
    el('mission-pack').scrollIntoView({ behavior: 'smooth' });
    generateQuests({ surprise: false });
  });
}

function buildDiscordSummary(quest) {
  const stepsText = (quest.steps || []).map((s, i) => `${i + 1}. ${s}`).join('\n');
  return [
    `## ⛏️ Today's Minecraft Server Quest: ${quest.title}`,
    `> *${quest.tagline}*`,
    `**World Age:** ${quest.worldAge >= 10 ? '10+ Years' : `${quest.worldAge} Years`} (${quest.eraLabel}) · **Version:** ${quest.edition === 'bedrock' ? 'Bedrock' : 'Java'} ${quest.version} · **Players:** ${PLAYER_LABELS[quest.players] || quest.players}`,
    '',
    '**Action Plan:**',
    stepsText,
    '',
    `**Veteran Twist:** ${quest.twist}`
  ].join('\n');
}

async function generateArtForQuest(quest, { force = false, silent = false } = {}) {
  if (!quest || !quest.id) return;
  if (!hasActiveAiKey()) {
    if (!silent) {
      openAiSettingsDialog();
      showToast('Add a Gemini API key to generate custom AI voxel art.');
    }
    return;
  }
  if (!force && state.generatedArtCache.has(quest.id)) return;
  if (state.renderingArtIds.has(quest.id)) return;

  state.renderingArtIds.add(quest.id);
  renderMissionPack();

  try {
    const headers = { 'Content-Type': 'application/json' };
    if (state.userGeminiKey) {
      headers['X-Gemini-Api-Key'] = state.userGeminiKey;
    }

    const res = await fetch('/api/quests/generate-image', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        prompt: quest.imagePrompt || '',
        title: quest.title,
        tagline: quest.tagline
      })
    });

    const data = await res.json();
    if (data?.ok && data.dataUrl) {
      state.generatedArtCache.set(quest.id, data.dataUrl);
      if (!silent) showToast('Custom AI voxel artwork rendered!');
    } else if (!silent) {
      showToast(data?.message || 'Could not generate AI artwork right now.');
    } else if (data?.reason === 'image_quota' && !state.artQuotaWarningShown) {
      state.artQuotaWarningShown = true;
      showToast('AI text active (AI artwork needs image credits on your Gemini key).');
    }
  } catch {
    if (!silent) showToast('Artwork generation timed out.');
  } finally {
    state.renderingArtIds.delete(quest.id);
    renderMissionPack();
  }
}

function renderMissionPack() {
  const featuredEl = el('featured-quest-card');
  const altGridEl = el('alternate-quests-grid');
  if (!state.currentPack.length) return;

  const quest = state.currentPack[state.featuredIndex] || state.currentPack[0];
  const customArtUrl = state.generatedArtCache.get(quest.id);
  const imgSrc = customArtUrl || IMAGE_MAP[quest.imageKey] || IMAGE_MAP['hero-world'];
  const isRenderingArt = state.renderingArtIds.has(quest.id);
  const alreadySaved = state.savedQuests.some((sq) => sq.title === quest.title);
  const aiConnected = hasActiveAiKey();

  featuredEl.innerHTML = `
    <div class="mc-featured-quest__grid">
      <div class="mc-featured-quest__media">
        <div class="mc-featured-quest__img-wrap">
          ${isRenderingArt ? '<span class="mc-art-rendering-badge">RENDERING AI ART...</span>' : ''}
          <button type="button" id="render-quest-art-btn" class="mc-art-action-btn" ${isRenderingArt ? 'disabled' : ''}>
            ${isRenderingArt ? 'RENDERING...' : customArtUrl ? 'NEW AI ART' : aiConnected ? 'RENDER AI ART' : 'AI ART'}
          </button>
          <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(quest.title)}" class="mc-featured-quest__img">
          <div class="mc-featured-quest__img-overlay">
            ${customArtUrl ? '<span class="mc-pixel-tag mc-pixel-tag--gold">AI ART</span>' : ''}
            <span class="mc-pixel-tag mc-pixel-tag--gold">${escapeHtml(quest.eraLabel)}</span>
            <span class="mc-pixel-tag mc-pixel-tag--green">${escapeHtml(quest.edition.toUpperCase())} ${escapeHtml(quest.version)}</span>
            <span class="mc-pixel-tag mc-pixel-tag--white">${escapeHtml(quest.difficulty)}</span>
          </div>
        </div>
        <div class="mc-featured-quest__why">
          <p class="mc-featured-quest__why-label">WHY IT FITS</p>
          <p>${escapeHtml(quest.whyItFits)}</p>
        </div>
      </div>

      <div class="mc-featured-quest__body">
        <div class="mc-featured-quest__badges">
          <span class="mc-pixel-tag mc-pixel-tag--dark">${escapeHtml(PLAYER_LABELS[quest.players] || quest.players)}</span>
          <span class="mc-pixel-tag mc-pixel-tag--dark">${escapeHtml(quest.estimatedTime)}</span>
          <span class="mc-pixel-tag ${quest.sourceMode === 'ai_web' ? 'mc-pixel-tag--gold' : 'mc-pixel-tag--dark'}">
            ${quest.sourceMode === 'ai_web' ? `LIVE AI · ${escapeHtml(quest.aiModel || 'GEMINI')}` : 'TEMPLATE'}
          </span>
        </div>

        <h3 class="mc-featured-quest__title">${escapeHtml(quest.title)}</h3>
        <p class="mc-featured-quest__tagline">${escapeHtml(quest.tagline)}</p>

        <div class="mc-version-chips">
          ${(quest.versionFeatures || []).map((f) => `<span class="mc-version-chip">★ ${escapeHtml(f)}</span>`).join('')}
        </div>

        <div class="mc-steps-box">
          <p class="mc-steps-box__title">BLUEPRINT</p>
          <ol class="mc-step-list">
            ${(quest.steps || []).map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
          </ol>
        </div>

        <div class="mc-twist-box">
          <strong>VETERAN TWIST</strong>
          ${escapeHtml(quest.twist)}
        </div>

        <div class="mc-materials-row">
          ${(quest.materials || []).map((m) => `<span class="mc-material-pill">${escapeHtml(m)}</span>`).join('')}
        </div>

        <div class="mc-featured-quest__actions">
          <button type="button" id="save-featured-quest-btn" class="mc-btn-hero mc-btn-hero--green">
            <span>${alreadySaved ? 'SAVED' : 'SAVE QUEST'}</span>
            <span class="mc-pixel-chevron mc-pixel-chevron--white" aria-hidden="true"></span>
          </button>
          <button type="button" id="open-featured-blueprint-btn" class="mc-btn-transparent">
            <span>CHECKLIST</span>
          </button>
          <button type="button" id="copy-featured-discord-btn" class="mc-btn-hero mc-btn-hero--discord">
            <span>COPY FOR DISCORD</span>
          </button>
        </div>
      </div>
    </div>
  `;

  el('render-quest-art-btn')?.addEventListener('click', () => {
    generateArtForQuest(quest, { force: true, silent: false });
  });
  el('save-featured-quest-btn')?.addEventListener('click', () => handleSaveQuest(quest));
  el('open-featured-blueprint-btn')?.addEventListener('click', () => openBlueprintDialog(quest));
  el('copy-featured-discord-btn')?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(buildDiscordSummary(quest));
      showToast('Copied for Discord!');
    } catch {
      showToast('Could not access clipboard.');
    }
  });

  const alternates = state.currentPack
    .map((q, idx) => ({ q, idx }))
    .filter((entry) => entry.idx !== state.featuredIndex);

  altGridEl.innerHTML = alternates
    .map(({ q, idx }) => {
      const thumb = state.generatedArtCache.get(q.id) || IMAGE_MAP[q.imageKey] || IMAGE_MAP['hero-world'];
      return `
        <button type="button" class="mc-news-tile" data-swap-index="${idx}">
          <div class="mc-news-tile__media">
            <img src="${escapeHtml(thumb)}" alt="${escapeHtml(q.title)}" class="mc-news-tile__img">
            <div class="mc-news-tile__badge-wrap">
              <span class="mc-pixel-tag mc-pixel-tag--white">${escapeHtml(q.category)}</span>
              <span class="mc-pixel-tag mc-pixel-tag--green">${escapeHtml(q.estimatedTime)}</span>
            </div>
          </div>
          <div class="mc-news-tile__body">
            <h4 class="mc-news-tile__title">${escapeHtml(q.title)}</h4>
            <p class="mc-news-tile__desc">${escapeHtml(q.tagline)}</p>
            <div class="mc-news-tile__foot">
              <span>${escapeHtml(q.difficulty)} · ${escapeHtml(q.version)}</span>
              <span>VIEW →</span>
            </div>
          </div>
        </button>
      `;
    })
    .join('');

  altGridEl.querySelectorAll('.mc-news-tile').forEach((tile) => {
    tile.addEventListener('click', () => {
      state.featuredIndex = Number(tile.dataset.swapIndex);
      const selected = state.currentPack[state.featuredIndex];
      renderMissionPack();
      el('featured-quest-card').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      if (selected && hasActiveAiKey() && state.autoGenerateArt && !state.generatedArtCache.has(selected.id)) {
        generateArtForQuest(selected, { force: false, silent: true });
      }
    });
  });
}

async function generateQuests({ surprise = false } = {}) {
  const loadingWrap = el('loading-bar-wrap');
  const noticeBanner = el('engine-notice-banner');
  const genBtn = el('generate-quest-btn');
  const surpriseBtns = [el('hero-surprise-btn'), el('forge-surprise-btn')];

  loadingWrap.hidden = false;
  noticeBanner.hidden = true;
  genBtn.disabled = true;
  surpriseBtns.forEach((b) => { if (b) b.disabled = true; });

  if (surprise) {
    const moods = ['chill', 'creative', 'technical', 'adventurous', 'chaotic', 'nostalgic'];
    const cats = ['any', 'building', 'redstone', 'exploration', 'lore', 'minigames', 'revival', 'challenge'];
    state.mood = moods[Math.floor(Math.random() * moods.length)];
    state.category = cats[Math.floor(Math.random() * cats.length)];
    syncChoiceGroupUI('mood', state.mood);
    syncChoiceGroupUI('category', state.category);
  }

  try {
    const headers = { 'Content-Type': 'application/json' };
    if (state.userGeminiKey) {
      headers['X-Gemini-Api-Key'] = state.userGeminiKey;
    }
    if (auth.currentUser) {
      try {
        const token = await auth.currentUser.getIdToken();
        headers.Authorization = `Bearer ${token}`;
      } catch {
        // Proceed without token
      }
    }

    const excludeTitles = [
      ...state.recentTitles.slice(-15),
      ...state.savedQuests.filter((q) => q.status === 'completed').map((q) => q.title)
    ];

    const res = await fetch('/api/quests/generate', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        worldAge: state.worldAge,
        players: state.players,
        mood: state.mood,
        category: state.category,
        scale: state.scale,
        edition: state.edition,
        version: state.version,
        customNote: state.customNote,
        surprise,
        excludeTitles
      })
    });

    if (!res.ok) throw new Error('Generation request failed');
    const data = await res.json();

    state.hasServerAiKey = Boolean(data.hasServerAiKey);
    updateAiIndicator();

    state.currentPack = data.quests || [];
    state.featuredIndex = 0;

    state.currentPack.forEach((q) => {
      if (q.title && !state.recentTitles.includes(q.title)) {
        state.recentTitles.push(q.title);
      }
    });
    if (state.recentTitles.length > 24) {
      state.recentTitles = state.recentTitles.slice(-24);
    }

    const ageStr = state.worldAge >= 10 ? '10+Y' : `${state.worldAge}Y`;
    const editionStr = state.edition === 'bedrock' ? 'Bedrock' : 'Java';
    el('mission-pack-summary').textContent = `${surprise ? 'SURPRISE · ' : ''}${ageStr} ${data.era?.label || ''} · ${PLAYER_LABELS[state.players]} · ${editionStr} ${data.versionMeta?.id || state.version}`;

    const badge = el('engine-mode-badge');
    badge.textContent =
      data.engineUsed === 'ai_web'
        ? `LIVE AI · ${(data.aiModel || 'GEMINI').toUpperCase()}`
        : 'TEMPLATES';
    badge.className = data.engineUsed === 'ai_web' ? 'mc-pixel-tag mc-pixel-tag--gold' : 'mc-pixel-tag mc-pixel-tag--dark';

    if (data.aiWarning) {
      noticeBanner.textContent = data.aiWarning;
      noticeBanner.hidden = false;
    }

    renderMissionPack();

    if (hasActiveAiKey() && state.autoGenerateArt && state.currentPack[0]) {
      generateArtForQuest(state.currentPack[0], { force: false, silent: true });
    }
  } catch {
    noticeBanner.textContent = 'Could not reach the quest generator right now. Please try again.';
    noticeBanner.hidden = false;
  } finally {
    loadingWrap.hidden = true;
    genBtn.disabled = false;
    surpriseBtns.forEach((b) => { if (b) b.disabled = false; });
  }
}

async function handleSaveQuest(quest, initialStatus = 'saved') {
  let user = auth.currentUser;
  if (!user) {
    user = await handleSignInFlow();
    if (!user) return;
  }

  const existing = state.savedQuests.find((q) => q.title === quest.title);
  if (existing) {
    showToast('Already in your Quest Log!');
    return;
  }

  try {
    await saveQuestForUser(quest, user, initialStatus);
    showToast(`Saved "${quest.title}"!`);
  } catch {
    showToast('Failed to save quest.');
  }
}

function openBlueprintDialog(quest, savedRecord = null) {
  const dialog = el('blueprint-dialog');
  state.activeBlueprintQuest = savedRecord || quest;
  const active = state.activeBlueprintQuest;
  const checkedSet = new Set(Array.isArray(active.completedSteps) ? active.completedSteps : []);

  el('blueprint-dialog-badge').textContent = `${String(active.edition || 'java').toUpperCase()} ${active.version}`;
  el('blueprint-dialog-title').textContent = active.title;

  const body = el('blueprint-dialog-body');
  body.innerHTML = `
    <p class="mc-dialog__lead">${escapeHtml(active.tagline)}</p>
    <div class="mc-bevel-inset">
      <p class="mc-field-label" style="color:var(--mc-gold-2);margin-bottom:0.3rem;">WHY IT FITS</p>
      <p style="margin:0;font-size:0.88rem;color:var(--mc-grey-1);">${escapeHtml(active.whyItFits)}</p>
    </div>
    <div>
      <p class="mc-field-label" style="margin-bottom:0.5rem;color:var(--mc-green-2);">CHECKLIST</p>
      <ul class="mc-checklist">
        ${(active.steps || [])
          .map(
            (step, idx) => `
          <li class="mc-checklist__item">
            <label>
              <input type="checkbox" data-step-idx="${idx}" ${checkedSet.has(idx) ? 'checked' : ''}>
              <span>${escapeHtml(step)}</span>
            </label>
          </li>
        `
          )
          .join('')}
      </ul>
    </div>
    <div class="mc-twist-box">
      <strong>VETERAN TWIST</strong>
      ${escapeHtml(active.twist)}
    </div>
    <div class="mc-materials-row">
      ${(active.materials || []).map((m) => `<span class="mc-material-pill">${escapeHtml(m)}</span>`).join('')}
    </div>
  `;

  body.querySelectorAll('input[type="checkbox"]').forEach((box) => {
    box.addEventListener('change', async () => {
      const idx = Number(box.dataset.stepIdx);
      if (box.checked) checkedSet.add(idx);
      else checkedSet.delete(idx);

      const updatedSteps = Array.from(checkedSet).sort((a, b) => a - b);
      active.completedSteps = updatedSteps;

      if (savedRecord?.id && auth.currentUser) {
        const nextStatus =
          updatedSteps.length >= (active.steps || []).length && (active.steps || []).length > 0
            ? 'completed'
            : updatedSteps.length > 0
            ? 'in_progress'
            : 'saved';
        await updateQuestRecord(savedRecord.id, {
          completedSteps: updatedSteps,
          status: nextStatus
        }).catch(() => {});
      }
    });
  });

  const saveBtn = el('blueprint-save-btn');
  if (savedRecord?.id) {
    saveBtn.textContent = savedRecord.status === 'completed' ? 'MARK IN PROGRESS' : 'MARK COMPLETED';
    saveBtn.onclick = async () => {
      const nextStatus = savedRecord.status === 'completed' ? 'in_progress' : 'completed';
      await updateQuestRecord(savedRecord.id, { status: nextStatus });
      showToast(nextStatus === 'completed' ? 'Quest completed!' : 'Moved to In Progress.');
      dialog.close('updated');
    };
  } else {
    saveBtn.textContent = 'SAVE QUEST';
    saveBtn.onclick = async () => {
      await handleSaveQuest(active);
      dialog.close('saved');
    };
  }

  el('blueprint-copy-discord-btn').onclick = async () => {
    await navigator.clipboard.writeText(buildDiscordSummary(active)).catch(() => {});
    showToast('Copied for Discord!');
  };

  dialog.showModal();
}

function renderAuthAndQuestLog() {
  const user = state.currentUser;
  const authSlot = el('auth-header-slot');
  const signedOutBox = el('quest-log-signed-out');
  const logList = el('quest-log-list');
  const filterBar = el('log-filter-bar');

  if (!user) {
    authSlot.innerHTML = `
      <button type="button" id="header-signin-btn" class="mc-btn-header-account">
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
          <rect x="5" y="1" width="6" height="6"/>
          <rect x="2" y="9" width="12" height="6"/>
        </svg>
        <span>SIGN IN</span>
      </button>
    `;
    el('header-signin-btn')?.addEventListener('click', handleSignInFlow);
    signedOutBox.hidden = false;
    logList.hidden = true;
    filterBar.hidden = true;
    return;
  }

  authSlot.innerHTML = `
    <div class="mc-account-chip">
      ${user.photoURL ? `<img class="mc-account-chip__avatar" src="${escapeHtml(user.photoURL)}" alt="">` : ''}
      <span class="mc-account-chip__name">${escapeHtml(user.displayName || user.email || 'Player')}</span>
      <button type="button" id="header-signout-btn" class="mc-account-chip__signout">OUT</button>
    </div>
  `;
  el('header-signout-btn')?.addEventListener('click', async () => {
    await signOutPlayer();
    showToast('Signed out.');
  });

  signedOutBox.hidden = true;
  filterBar.hidden = false;
  logList.hidden = false;

  const filtered =
    state.logFilter === 'all'
      ? state.savedQuests
      : state.savedQuests.filter((q) => q.status === state.logFilter);

  if (filtered.length === 0) {
    logList.innerHTML = `
      <div class="mc-log-empty" style="grid-column:1 / -1;">
        <p style="margin:0;color:var(--mc-grey-2);">
          ${state.savedQuests.length === 0 ? 'No saved quests yet.' : 'No quests match this filter.'}
        </p>
      </div>
    `;
    return;
  }

  logList.innerHTML = filtered
    .map((q) => {
      const doneSteps = Array.isArray(q.completedSteps) ? q.completedSteps.length : 0;
      const totalSteps = Array.isArray(q.steps) ? q.steps.length : 0;
      const statusTag =
        q.status === 'completed'
          ? '<span class="mc-pixel-tag mc-pixel-tag--green">COMPLETED</span>'
          : q.status === 'in_progress'
          ? '<span class="mc-pixel-tag mc-pixel-tag--gold">IN PROGRESS</span>'
          : '<span class="mc-pixel-tag mc-pixel-tag--dark">SAVED</span>';

      return `
        <article class="mc-log-card ${q.status === 'completed' ? 'mc-log-card--completed' : ''}">
          <div class="mc-log-card__top">
            ${statusTag}
            <span class="mc-log-card__meta">${escapeHtml(String(q.edition || 'java').toUpperCase())} ${escapeHtml(q.version)} · ${q.worldAge >= 10 ? '10+Y' : `${q.worldAge}Y`}</span>
          </div>
          <h3 class="mc-log-card__title">${escapeHtml(q.title)}</h3>
          <p class="mc-log-card__meta">${doneSteps}/${totalSteps} steps</p>
          <div class="mc-log-card__actions">
            <button type="button" class="mc-mini-btn" data-open-log-id="${escapeHtml(q.id)}">CHECKLIST</button>
            <button type="button" class="mc-mini-btn" data-toggle-status-id="${escapeHtml(q.id)}">
              ${q.status === 'completed' ? 'REOPEN' : 'DONE'}
            </button>
            <button type="button" class="mc-mini-btn mc-mini-btn--danger" data-delete-log-id="${escapeHtml(q.id)}">DELETE</button>
          </div>
        </article>
      `;
    })
    .join('');

  logList.querySelectorAll('[data-open-log-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const rec = state.savedQuests.find((q) => q.id === btn.dataset.openLogId);
      if (rec) openBlueprintDialog(rec, rec);
    });
  });

  logList.querySelectorAll('[data-toggle-status-id]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const rec = state.savedQuests.find((q) => q.id === btn.dataset.toggleStatusId);
      if (!rec) return;
      const next = rec.status === 'completed' ? 'in_progress' : 'completed';
      await updateQuestRecord(rec.id, { status: next });
      showToast(next === 'completed' ? 'Marked done!' : 'Reopened.');
    });
  });

  logList.querySelectorAll('[data-delete-log-id]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await deleteQuestRecord(btn.dataset.deleteLogId);
      showToast('Deleted quest.');
    });
  });
}

function setupDialogLightDismissFallback() {
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const outside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    document.querySelectorAll('dialog[closedby="any"]').forEach((dialog) => {
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (e) => {
        pressedOutside = outside(e, dialog);
      });
      dialog.addEventListener('pointerup', (e) => {
        if (pressedOutside && outside(e, dialog)) dialog.close();
      });
    });
  }

  document.querySelectorAll('dialog').forEach((dialog) => {
    dialog.addEventListener('close', () => {
      dialog.returnValue = '';
    });
  });
}

function openAiSettingsDialog() {
  const aiDialog = el('ai-settings-dialog');
  el('gemini-key-input').value = state.userGeminiKey;
  el('remember-key-checkbox').checked = state.rememberKey;
  el('auto-art-checkbox').checked = state.autoGenerateArt;
  el('ai-test-result').hidden = true;
  updateAiIndicator();
  aiDialog.showModal();
}

async function init() {
  setupDialogLightDismissFallback();
  syncSliderUI(state.worldAge);

  document.querySelectorAll('.mc-hero-thumb').forEach((thumb) => {
    thumb.addEventListener('click', () => {
      const img = el('hero-art-img');
      img.src = thumb.dataset.heroSrc;
      img.alt = thumb.dataset.heroAlt || '';
      document.querySelectorAll('.mc-hero-thumb').forEach((t) => {
        const active = t === thumb;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-pressed', String(active));
      });
    });
  });

  const slider = el('world-age-slider');
  slider.addEventListener('input', () => syncSliderUI(slider.value));

  document.querySelectorAll('.mc-age-tick').forEach((btn) => {
    btn.addEventListener('click', () => syncSliderUI(btn.dataset.age));
  });

  document.querySelectorAll('.mc-choice-tile[data-group]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const { group, value } = btn.dataset;
      state[group] = value;
      syncChoiceGroupUI(group, value);
      if (group === 'edition') {
        state.version = '';
        loadVersions(value, false);
      }
    });
  });

  el('mc-version-select').addEventListener('change', (e) => {
    state.version = e.target.value;
  });

  el('custom-world-note').addEventListener('input', (e) => {
    state.customNote = e.target.value;
  });

  el('quest-forge-form').addEventListener('submit', (e) => {
    e.preventDefault();
    el('mission-pack').scrollIntoView({ behavior: 'smooth' });
    generateQuests({ surprise: false });
  });

  el('forge-surprise-btn').addEventListener('click', () => {
    el('mission-pack').scrollIntoView({ behavior: 'smooth' });
    generateQuests({ surprise: true });
  });

  el('hero-surprise-btn').addEventListener('click', () => {
    el('mission-pack').scrollIntoView({ behavior: 'smooth' });
    generateQuests({ surprise: true });
  });

  el('reroll-pack-btn').addEventListener('click', () => {
    generateQuests({ surprise: false });
  });

  el('forge-connect-ai-btn').addEventListener('click', openAiSettingsDialog);

  el('test-gemini-key-btn').addEventListener('click', async () => {
    const key = el('gemini-key-input').value.trim();
    const box = el('ai-test-result');
    box.hidden = false;
    box.textContent = 'Testing Gemini 3.8 Flash...';
    try {
      const res = await fetch('/api/ai/test', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(key ? { 'X-Gemini-Api-Key': key } : {})
        }
      });
      const data = await res.json();
      box.textContent = data.ok ? `✓ ${data.message}` : `✕ ${data.message}`;
    } catch {
      box.textContent = '✕ Could not reach server.';
    }
  });

  el('ai-key-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const key = el('gemini-key-input').value.trim();
    const remember = el('remember-key-checkbox').checked;
    const autoArt = el('auto-art-checkbox').checked;

    state.userGeminiKey = key;
    state.rememberKey = remember;
    state.autoGenerateArt = autoArt;
    state.artQuotaWarningShown = false;

    localStorage.setItem('craftquest_auto_art', String(autoArt));
    localStorage.removeItem('craftquest_gemini_key');
    sessionStorage.removeItem('craftquest_gemini_key');

    if (key) {
      if (remember) localStorage.setItem('craftquest_gemini_key', key);
      else sessionStorage.setItem('craftquest_gemini_key', key);
      showToast('Gemini AI active! Generating fresh quests...');
    } else {
      showToast('Switched to templates.');
    }

    updateAiIndicator();
    el('ai-settings-dialog').close('saved');

    if (key) {
      el('mission-pack').scrollIntoView({ behavior: 'smooth' });
      generateQuests({ surprise: false });
    }
  });

  el('clear-gemini-key-btn').addEventListener('click', () => {
    state.userGeminiKey = '';
    el('gemini-key-input').value = '';
    localStorage.removeItem('craftquest_gemini_key');
    sessionStorage.removeItem('craftquest_gemini_key');
    el('ai-test-result').hidden = true;
    updateAiIndicator();
    showToast('Cleared API key.');
  });

  el('log-signin-btn').addEventListener('click', handleSignInFlow);
  document.querySelectorAll('.mc-filter-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      state.logFilter = chip.dataset.logFilter;
      document.querySelectorAll('.mc-filter-chip').forEach((c) => {
        const active = c === chip;
        c.classList.toggle('is-active', active);
        c.setAttribute('aria-pressed', String(active));
      });
      renderAuthAndQuestLog();
    });
  });

  subscribeAuth((user) => {
    state.unsubscribeQuests?.();
    state.unsubscribeQuests = null;
    state.currentUser = user;

    if (!user) {
      state.savedQuests = [];
      renderAuthAndQuestLog();
      renderMissionPack();
      return;
    }

    renderAuthAndQuestLog();
    state.unsubscribeQuests = subscribeUserQuests(
      user.uid,
      (quests) => {
        state.savedQuests = quests;
        renderAuthAndQuestLog();
        renderMissionPack();
      },
      () => {
        showToast('Could not sync Quest Log.');
      }
    );
  });

  const [healthRes, erasRes] = await Promise.all([
    fetch('/api/health').then((r) => r.json()).catch(() => ({ hasServerAiKey: false })),
    fetch('/api/eras').then((r) => r.json()).catch(() => ({ eras: [] }))
  ]);

  state.hasServerAiKey = Boolean(healthRes.hasServerAiKey);
  state.eras = erasRes.eras || [];
  updateAiIndicator();
  renderErasSection();

  // Live Mojang version sync runs silently in background
  await loadVersions(state.edition, false);
  await generateQuests({ surprise: false });
}

init();
