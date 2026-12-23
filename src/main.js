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
  'lore-museum': '/images/lore-museum.jpg'
};

const AGE_ERA_DESCRIPTIONS = {
  1: {
    era: 'FRESH FRONTIER',
    effect: 'Smart foundational landmarks, scenic regional outposts, and clean early storage — skipping basic day-one tutorials.'
  },
  2: {
    era: 'FRESH FRONTIER',
    effect: 'Expanding your territory with themed districts, scenic bridges, and stylish functional workshops built to last.'
  },
  3: {
    era: 'INDUSTRIAL REALM',
    effect: 'Basic survival chores hidden. Focusing on Crafter automation, multi-base logistics, and bold architectural centerpieces.'
  },
  4: {
    era: 'INDUSTRIAL REALM',
    effect: 'Late-midgame focus: hidden factories inside cozy builds, automated rail/postal systems, and upgraded Nether transit.'
  },
  5: {
    era: 'VETERAN LEGACY',
    effect: 'Starter clichés disabled (no starter huts, generic iron farms, or basic trading boxes). Prioritizing world archaeology, old-base revivals, and unexpected twists.'
  },
  6: {
    era: 'VETERAN LEGACY',
    effect: 'Starter clichés disabled. Tailored for 5–6 year worlds with Elytra & beacons: secret catacombs, chunk-border storytelling, playable mini-games, and fresh 26.x drop integrations.'
  },
  7: {
    era: 'ELDER CHRONICLE',
    effect: 'Standard checklists blocked. Focusing on self-imposed no-Elytra expeditions to new frontier chunks, living sanctuaries, and server-wide mysteries.'
  },
  8: {
    era: 'ELDER CHRONICLE',
    effect: 'Elder server focus: cross-era monuments, high-concept redstone games, and transforming forgotten infrastructure into playable attractions.'
  },
  9: {
    era: 'ELDER CHRONICLE',
    effect: 'Curated history and bold reinvention: preserving legacy landmarks while pushing modern drop mechanics into untouched territories.'
  },
  10: {
    era: 'ANCIENT RELIC WORLD',
    effect: 'Every routine survival milestone blocked. Built for decade-old worlds: turning chunk-seam cliffs into canonical lore, museum archives, and hidden ARG treasure hunts.'
  }
};

const PLAYER_LABELS = {
  solo: 'Solo (1P)',
  duo: 'Duo (2P)',
  squad: 'Squad (3–5P)',
  server: 'Full Server (6+P)'
};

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
  userGeminiKey: sessionStorage.getItem('craftquest_gemini_key') || '',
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
  const dot = el('ai-mode-indicator');
  const statusText = el('ai-status-text');
  const liveAi = Boolean(state.hasServerAiKey || state.userGeminiKey);

  dot.classList.toggle('mc-status-square--gold', liveAi);

  if (statusText) {
    if (state.userGeminiKey) {
      statusText.textContent = 'LIVE AI + WEB GROUNDING ACTIVE (Using your session Gemini API key + live Mojang & Minecraft Wiki data).';
    } else if (state.hasServerAiKey) {
      statusText.textContent = 'LIVE AI + WEB GROUNDING ACTIVE (Server Gemini AI with Google Search + live Mojang & Minecraft Wiki data).';
    } else {
      statusText.textContent = 'LIVE VERSION QUEST ENGINE ACTIVE (Live Mojang manifests & Minecraft Wiki synced — add a Gemini API key below anytime for custom AI + Google Search grounding).';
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

  const info = AGE_ERA_DESCRIPTIONS[clamped] || AGE_ERA_DESCRIPTIONS[6];
  const yearsLabel = clamped >= 10 ? '10+ YEARS' : clamped === 1 ? '1 YEAR' : `${clamped} YEARS`;
  slider.setAttribute('aria-valuetext', `${yearsLabel} — ${info.era}`);

  el('world-age-number').textContent = yearsLabel;
  el('world-age-era-badge').textContent = info.era;
  el('world-age-effect-text').textContent = info.effect;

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

  const sourceLabel =
    catalog?.source === 'mojang_live'
      ? 'Synced live from Mojang official manifest & patch notes'
      : catalog?.source === 'firestore_cache'
      ? 'Synced from cached Mojang official release manifest'
      : 'Updated 2026 Minecraft game-drop catalog';

  el('version-sync-meta').textContent = `${sourceLabel} · Latest: ${catalog?.latestRelease || state.version}`;

  const topVer = versions[0];
  if (topVer) {
    el('hero-live-version-text').textContent = `Adapted to Minecraft ${state.edition === 'bedrock' ? 'Bedrock' : 'Java'} ${topVer.id} "${topVer.dropName}" (${topVer.releaseDate || '2026'}) + ${versions.length - 1} classic eras`;
  }
}

async function loadVersions(edition, forceRefresh = false) {
  const safeEdition = edition === 'bedrock' ? 'bedrock' : 'java';
  if (!forceRefresh && state.versionsByEdition[safeEdition]) {
    renderVersionSelect(state.versionsByEdition[safeEdition]);
    loadVersionSpotlight(safeEdition, state.version);
    return state.versionsByEdition[safeEdition];
  }

  const select = el('mc-version-select');
  select.innerHTML = `<option value="">Loading ${safeEdition === 'bedrock' ? 'Bedrock' : 'Java'} releases...</option>`;

  try {
    const res = await fetch(`/api/minecraft/versions?edition=${safeEdition}&refresh=${forceRefresh ? '1' : '0'}`);
    if (!res.ok) throw new Error('Version fetch failed');
    const data = await res.json();
    state.versionsByEdition[safeEdition] = data;
    if (state.edition !== safeEdition) return data;
    renderVersionSelect(data);
    loadVersionSpotlight(safeEdition, state.version);
    if (forceRefresh) {
      showToast(`Synced latest ${safeEdition === 'bedrock' ? 'Bedrock' : 'Java'} versions (Latest: ${data.latestRelease})`);
    }
    return data;
  } catch {
    el('version-sync-meta').textContent = 'Using built-in 2026 release catalog';
    return null;
  }
}

async function loadVersionSpotlight(edition, version) {
  try {
    const res = await fetch(
      `/api/minecraft/wiki-spotlight?edition=${encodeURIComponent(edition)}&version=${encodeURIComponent(version)}`
    );
    if (!res.ok) return;
    const data = await res.json();
    const v = data.version;
    const sp = data.spotlight;

    const editionLabel = edition === 'bedrock' ? 'BEDROCK' : 'JAVA';
    el('intel-version-badge').textContent = `${editionLabel} ${v.id} · ${String(v.dropName || '').toUpperCase()}`;
    el('intel-heading').textContent = `VERSION INTEL: ${String(v.dropName || v.id).toUpperCase()}`;
    el('intel-headline').textContent = v.headline || '';
    el('intel-art-img').src = IMAGE_MAP[v.imageKey] || IMAGE_MAP['deep-freeze'];
    el('intel-art-img').alt = `Minecraft ${v.id} ${v.dropName} biome spotlight`;
    el('intel-sync-pill').textContent = sp?.liveWiki
      ? 'LIVE MINECRAFT WIKI & MOJANG FEED'
      : data.source === 'mojang_live'
      ? 'LIVE MOJANG RELEASE FEED'
      : 'VERIFIED RELEASE INTEL';
    el('intel-wiki-extract').textContent = sp?.extract || v.headline || '';
    el('intel-wiki-link').href = sp?.wikiUrl || 'https://minecraft.wiki';

    const list = el('intel-features-list');
    list.innerHTML = (v.features || [])
      .map((feat) => `<li>${escapeHtml(feat)}</li>`)
      .join('');
  } catch {
    // Keep existing spotlight content gracefully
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
        <h3 class="mc-heading-3" style="margin-top:0.45rem;">${escapeHtml(active.label)} (${escapeHtml(active.shortRange)})</h3>
      </div>
    </div>
    <div class="mc-era-showcase__body">
      <p style="margin:0;color:var(--mc-grey-1);">${escapeHtml(active.summary)}</p>
      <div class="mc-bevel-inset">
        <p class="mc-field-label" style="margin-bottom:0.4rem;color:var(--mc-green-2);">DESIGN FOCUS FOR THIS ERA</p>
        <p style="margin:0;font-size:0.9rem;color:var(--mc-grey-2);">${escapeHtml(active.designPhilosophy)}</p>
      </div>
      <div>
        <p class="mc-field-label" style="margin-bottom:0.5rem;color:var(--mc-warning-2);">CLICHÉS AUTOMATICALLY FILTERED OUT</p>
        <div class="mc-blocked-list">
          ${(active.blockedCliches || []).map((c) => `<span class="mc-blocked-chip">${escapeHtml(c)}</span>`).join('')}
        </div>
      </div>
      <div>
        <button type="button" id="apply-era-roll-btn" class="mc-btn-hero mc-btn-hero--green" data-target-age="${active.minAge === 5 ? 6 : active.minAge}">
          <span>SET SLIDER TO ${escapeHtml(active.shortRange.toUpperCase())} &amp; ROLL</span>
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

function renderMissionPack() {
  const featuredEl = el('featured-quest-card');
  const altGridEl = el('alternate-quests-grid');
  if (!state.currentPack.length) return;

  const quest = state.currentPack[state.featuredIndex] || state.currentPack[0];
  const imgSrc = IMAGE_MAP[quest.imageKey] || IMAGE_MAP['hero-world'];
  const alreadySaved = state.savedQuests.some((sq) => sq.title === quest.title);

  featuredEl.innerHTML = `
    <div class="mc-featured-quest__grid">
      <div class="mc-featured-quest__media">
        <div class="mc-featured-quest__img-wrap">
          <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(quest.title)}" class="mc-featured-quest__img">
          <div class="mc-featured-quest__img-overlay">
            <span class="mc-pixel-tag mc-pixel-tag--gold">${escapeHtml(quest.eraLabel)}</span>
            <span class="mc-pixel-tag mc-pixel-tag--green">${escapeHtml(quest.edition.toUpperCase())} ${escapeHtml(quest.version)}</span>
            <span class="mc-pixel-tag mc-pixel-tag--white">${escapeHtml(quest.difficulty)}</span>
          </div>
        </div>
        <div class="mc-featured-quest__why">
          <p class="mc-featured-quest__why-label">WHY THIS FITS YOUR ${quest.worldAge >= 10 ? '10+ YEAR' : `${quest.worldAge}-YEAR`} WORLD</p>
          <p>${escapeHtml(quest.whyItFits)}</p>
        </div>
      </div>

      <div class="mc-featured-quest__body">
        <div class="mc-featured-quest__badges">
          <span class="mc-pixel-tag mc-pixel-tag--dark">${escapeHtml(PLAYER_LABELS[quest.players] || quest.players)}</span>
          <span class="mc-pixel-tag mc-pixel-tag--dark">${escapeHtml(quest.estimatedTime)}</span>
          <span class="mc-pixel-tag mc-pixel-tag--dark">${quest.sourceMode === 'ai_web' ? 'LIVE AI + WEB GROUNDED' : 'LIVE VERSION ENGINE'}</span>
        </div>

        <h3 class="mc-featured-quest__title">${escapeHtml(quest.title)}</h3>
        <p class="mc-featured-quest__tagline">${escapeHtml(quest.tagline)}</p>

        <div class="mc-version-chips">
          ${(quest.versionFeatures || []).map((f) => `<span class="mc-version-chip">★ ${escapeHtml(f)}</span>`).join('')}
        </div>

        <div class="mc-steps-box">
          <p class="mc-steps-box__title">STEP-BY-STEP BLUEPRINT</p>
          <ol class="mc-step-list">
            ${(quest.steps || []).map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
          </ol>
        </div>

        <div class="mc-twist-box">
          <strong>OPTIONAL VETERAN TWIST</strong>
          ${escapeHtml(quest.twist)}
        </div>

        <div class="mc-materials-row">
          <span class="mc-field-label" style="font-size:0.72rem;color:var(--mc-grey-3);">KEY SUPPLIES:</span>
          ${(quest.materials || []).map((m) => `<span class="mc-material-pill">${escapeHtml(m)}</span>`).join('')}
        </div>

        <div class="mc-featured-quest__actions">
          <button type="button" id="save-featured-quest-btn" class="mc-btn-hero mc-btn-hero--green">
            <span>${alreadySaved ? 'SAVED IN QUEST LOG' : 'SAVE TO QUEST LOG'}</span>
            <span class="mc-pixel-chevron mc-pixel-chevron--white" aria-hidden="true"></span>
          </button>
          <button type="button" id="open-featured-blueprint-btn" class="mc-btn-transparent">
            <span>INTERACTIVE CHECKLIST</span>
          </button>
          <button type="button" id="copy-featured-discord-btn" class="mc-btn-transparent">
            <span>COPY FOR DISCORD</span>
          </button>
        </div>
      </div>
    </div>
  `;

  el('save-featured-quest-btn')?.addEventListener('click', () => handleSaveQuest(quest));
  el('open-featured-blueprint-btn')?.addEventListener('click', () => openBlueprintDialog(quest));
  el('copy-featured-discord-btn')?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(buildDiscordSummary(quest));
      showToast('Copied Discord-ready quest blueprint to clipboard!');
    } catch {
      showToast('Could not access clipboard.');
    }
  });

  // Render the 2 alternate cards
  const alternates = state.currentPack
    .map((q, idx) => ({ q, idx }))
    .filter((entry) => entry.idx !== state.featuredIndex);

  altGridEl.innerHTML = alternates
    .map(({ q, idx }) => {
      const thumb = IMAGE_MAP[q.imageKey] || IMAGE_MAP['hero-world'];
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
              <span>VIEW FULL BLUEPRINT →</span>
            </div>
          </div>
        </button>
      `;
    })
    .join('');

  altGridEl.querySelectorAll('.mc-news-tile').forEach((tile) => {
    tile.addEventListener('click', () => {
      state.featuredIndex = Number(tile.dataset.swapIndex);
      renderMissionPack();
      el('featured-quest-card').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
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
    // Give tactile feedback by randomizing mood & focus visually when Surprise Me is pressed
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
        // Proceed without token if refresh fails
      }
    }

    const excludeTitles = [
      ...state.recentTitles.slice(-12),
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
    if (state.recentTitles.length > 18) {
      state.recentTitles = state.recentTitles.slice(-18);
    }

    const ageStr = state.worldAge >= 10 ? '10+ year' : `${state.worldAge}-year`;
    const editionStr = state.edition === 'bedrock' ? 'Bedrock' : 'Java';
    const eraName = data.era?.label || 'Veteran';
    const eraPhrase = /world$/i.test(eraName) ? eraName : `${eraName} world`;
    el('mission-pack-summary').textContent = `${surprise ? 'SURPRISE ROLL · ' : ''}Tailored for a ${ageStr} ${eraPhrase} · ${PLAYER_LABELS[state.players]} · ${editionStr} ${data.versionMeta?.id || state.version} (${data.versionMeta?.dropName || ''})`;

    const badge = el('engine-mode-badge');
    badge.textContent = data.engineUsed === 'ai_web' ? 'LIVE AI + WEB GROUNDING' : 'LIVE VERSION ENGINE';
    badge.className = data.engineUsed === 'ai_web' ? 'mc-pixel-tag mc-pixel-tag--gold' : 'mc-pixel-tag mc-pixel-tag--dark';

    if (data.aiWarning) {
      noticeBanner.textContent = data.aiWarning;
      noticeBanner.hidden = false;
    }

    renderMissionPack();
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
    showToast('This quest is already in your Server Quest Log!');
    return;
  }

  try {
    await saveQuestForUser(quest, user, initialStatus);
    showToast(`Saved "${quest.title}" to your Quest Log!`);
  } catch {
    showToast('Failed to save quest. Please check your connection and try again.');
  }
}

function openBlueprintDialog(quest, savedRecord = null) {
  const dialog = el('blueprint-dialog');
  state.activeBlueprintQuest = savedRecord || quest;
  const active = state.activeBlueprintQuest;
  const checkedSet = new Set(Array.isArray(active.completedSteps) ? active.completedSteps : []);

  el('blueprint-dialog-badge').textContent = `${String(active.edition || 'java').toUpperCase()} ${active.version} · ${active.eraLabel || 'QUEST'}`;
  el('blueprint-dialog-title').textContent = active.title;

  const body = el('blueprint-dialog-body');
  body.innerHTML = `
    <p class="mc-dialog__lead">${escapeHtml(active.tagline)}</p>
    <div class="mc-bevel-inset">
      <p class="mc-field-label" style="color:var(--mc-gold-2);margin-bottom:0.35rem;">WHY IT FITS YOUR WORLD</p>
      <p style="margin:0;font-size:0.9rem;color:var(--mc-grey-1);">${escapeHtml(active.whyItFits)}</p>
    </div>
    <div>
      <p class="mc-field-label" style="margin-bottom:0.55rem;color:var(--mc-green-2);">INTERACTIVE STEP CHECKLIST</p>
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
      <span class="mc-field-label" style="font-size:0.72rem;color:var(--mc-grey-3);">SUPPLIES:</span>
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
      showToast(nextStatus === 'completed' ? 'Quest marked Completed!' : 'Quest moved to In Progress.');
      dialog.close('updated');
    };
  } else {
    saveBtn.textContent = 'SAVE TO QUEST LOG';
    saveBtn.onclick = async () => {
      await handleSaveQuest(active);
      dialog.close('saved');
    };
  }

  el('blueprint-copy-discord-btn').onclick = async () => {
    await navigator.clipboard.writeText(buildDiscordSummary(active)).catch(() => {});
    showToast('Copied Discord quest summary!');
  };

  dialog.showModal();
}

function renderAuthAndQuestLog() {
  const user = state.currentUser;
  const authSlot = el('auth-header-slot');
  const signedOutBox = el('quest-log-signed-out');
  const logList = el('quest-log-list');
  const filterBar = el('log-filter-bar');
  const countBadge = el('nav-log-count');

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
    countBadge.hidden = true;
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

  countBadge.hidden = state.savedQuests.length === 0;
  countBadge.textContent = String(state.savedQuests.length);

  const filtered =
    state.logFilter === 'all'
      ? state.savedQuests
      : state.savedQuests.filter((q) => q.status === state.logFilter);

  if (filtered.length === 0) {
    logList.innerHTML = `
      <div class="mc-log-empty" style="grid-column:1 / -1;">
        <p style="margin:0;color:var(--mc-grey-2);">
          ${state.savedQuests.length === 0 ? 'No saved quests yet. Hit "Save to Quest Log" on any blueprint above to start tracking your server projects!' : 'No quests match this filter.'}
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
          <p class="mc-log-card__meta">${escapeHtml(q.tagline)}</p>
          <p class="mc-log-card__meta">Checklist: ${doneSteps}/${totalSteps} steps</p>
          <div class="mc-log-card__actions">
            <button type="button" class="mc-mini-btn" data-open-log-id="${escapeHtml(q.id)}">OPEN CHECKLIST</button>
            <button type="button" class="mc-mini-btn" data-toggle-status-id="${escapeHtml(q.id)}">
              ${q.status === 'completed' ? 'REOPEN' : 'MARK DONE'}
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
      showToast(next === 'completed' ? 'Marked completed! Excluded from future rolls.' : 'Quest reopened.');
    });
  });

  logList.querySelectorAll('[data-delete-log-id]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await deleteQuestRecord(btn.dataset.deleteLogId);
      showToast('Removed quest from your Quest Log.');
    });
  });
}

function setupDialogLightDismissFallback() {
  // Modern Web Guidance dialog fallback for browsers without closedby="any"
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

async function init() {
  setupDialogLightDismissFallback();
  syncSliderUI(state.worldAge);

  // Hero scene thumbnail switcher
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

  // World Age slider & year tick buttons
  const slider = el('world-age-slider');
  slider.addEventListener('input', () => syncSliderUI(slider.value));

  document.querySelectorAll('.mc-age-tick').forEach((btn) => {
    btn.addEventListener('click', () => syncSliderUI(btn.dataset.age));
  });

  // Choice tiles (edition, players, scale, mood, category)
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

  // Version dropdown & refresh
  el('mc-version-select').addEventListener('change', (e) => {
    state.version = e.target.value;
    loadVersionSpotlight(state.edition, state.version);
  });

  el('refresh-versions-btn').addEventListener('click', () => {
    loadVersions(state.edition, true);
  });

  el('custom-world-note').addEventListener('input', (e) => {
    state.customNote = e.target.value;
  });

  // Form submit & Surprise Me buttons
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

  el('roll-version-spotlight-btn').addEventListener('click', () => {
    el('mission-pack').scrollIntoView({ behavior: 'smooth' });
    generateQuests({ surprise: false });
  });

  // AI Engine Settings dialog
  const aiDialog = el('ai-settings-dialog');
  el('open-ai-settings-btn').addEventListener('click', () => {
    el('gemini-key-input').value = state.userGeminiKey;
    updateAiIndicator();
    aiDialog.showModal();
  });

  el('ai-key-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const key = el('gemini-key-input').value.trim();
    state.userGeminiKey = key;
    if (key) {
      sessionStorage.setItem('craftquest_gemini_key', key);
      showToast('Live Gemini AI + Web Grounding enabled for this session!');
    } else {
      sessionStorage.removeItem('craftquest_gemini_key');
      showToast('Switched back to built-in Live Version Engine.');
    }
    updateAiIndicator();
    aiDialog.close('saved');
  });

  el('clear-gemini-key-btn').addEventListener('click', () => {
    state.userGeminiKey = '';
    el('gemini-key-input').value = '';
    sessionStorage.removeItem('craftquest_gemini_key');
    updateAiIndicator();
    showToast('Cleared personal Gemini API key.');
  });

  // Quest Log filters & sign-in CTA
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

  // Firebase Auth listener -> attach Firestore onSnapshot ONLY when signed in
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
        showToast('Could not sync Quest Log permissions.');
      }
    );
  });

  // Bootstrap live health, eras, Mojang versions, and initial 6-year Veteran Legacy mission pack
  const [healthRes, erasRes] = await Promise.all([
    fetch('/api/health').then((r) => r.json()).catch(() => ({ hasServerAiKey: false })),
    fetch('/api/eras').then((r) => r.json()).catch(() => ({ eras: [] }))
  ]);

  state.hasServerAiKey = Boolean(healthRes.hasServerAiKey);
  state.eras = erasRes.eras || [];
  updateAiIndicator();
  renderErasSection();

  await loadVersions(state.edition, false);
  await generateQuests({ surprise: false });
}

init();
