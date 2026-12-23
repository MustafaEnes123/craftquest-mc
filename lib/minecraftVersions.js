const MOJANG_MANIFEST_URL = 'https://piston-meta.mojang.com/mc/game/version_manifest_v2.json';
const MOJANG_JAVA_PATCH_NOTES_URL = 'https://launchercontent.mojang.com/javaPatchNotes.json';
const MOJANG_BEDROCK_PATCH_NOTES_URL = 'https://launchercontent.mojang.com/bedrockPatchNotes.json';
const MINECRAFT_WIKI_API_URL = 'https://minecraft.wiki/api.php';

const CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours
const memoryCache = new Map();

/**
 * Curated baseline of Minecraft game drops and major releases through December 2026.
 * Used to enrich live Mojang manifest entries with structured gameplay mechanics and
 * to guarantee instant, accurate fallback data even if upstream CDNs are temporarily unreachable.
 */
export const CURATED_RELEASES = {
  java: [
    {
      id: '26.4',
      dropName: 'Deep Freeze',
      releaseDate: '2026-12-08',
      rank: 2640,
      type: 'release',
      imageKey: 'deep-freeze',
      headline: 'Glacial caverns, Frostbite zombies, brittle ice, three icy block families, and jukebox playlists.',
      features: [
        'Ice Caves underground biome',
        'Frostbite zombie mob & Ice Balls',
        'Brittle Ice collapsing cavern floors',
        'Packed Ice Bricks & Snow Bricks block sets',
        'Full Calcite building set',
        'Jukebox Playlists & Flurry music disc'
      ],
      wikiTitle: 'Java Edition 26.4'
    },
    {
      id: '26.3',
      dropName: 'Wilderness Bound',
      releaseDate: '2026-09-15',
      rank: 2630,
      type: 'release',
      imageKey: 'wilderness',
      headline: 'Dappled Forest biome, Abandoned Camps, cozy camp furniture, cushions, and rustic building blocks.',
      features: [
        'Dappled Forest biome',
        'Abandoned Camps exploration structures',
        'Cushions & camp furniture blocks',
        'Rustic timber & overland camp decor'
      ],
      wikiTitle: 'Java Edition 26.3'
    },
    {
      id: '26.2',
      dropName: 'Chaos Cubed',
      releaseDate: '2026-06-16',
      rank: 2620,
      type: 'release',
      imageKey: 'redstone-vault',
      headline: 'Subterranean Sulfur Caves, bouncing Sulfur Cubes, volatile contraption physics, and server friends list.',
      features: [
        'Sulfur Caves biome',
        'Bouncing Sulfur Cube mob',
        'Kinetic bounce & redstone puzzle mechanics',
        'In-game Friends List'
      ],
      wikiTitle: 'Java Edition 26.2'
    },
    {
      id: '26.1',
      dropName: 'Tiny Takeover',
      releaseDate: '2026-03-24',
      rank: 2610,
      type: 'release',
      imageKey: 'hero-world',
      headline: 'Redesigned baby mobs, Golden Dandelion flora, and craftable Name Tags for server-wide naming.',
      features: [
        'Redesigned baby mob models & animations',
        'Golden Dandelion flower',
        'Craftable Name Tags'
      ],
      wikiTitle: 'Java Edition 26.1'
    },
    {
      id: '1.21.11',
      dropName: 'Mounts of Mayhem',
      releaseDate: '2025-12-09',
      rank: 2111,
      type: 'release',
      imageKey: 'server-plaza',
      headline: 'Mounted combat overhauls, jousting-ready rideable mobs, and overland cavalry encounters.',
      features: [
        'Expanded mount mechanics & traversal',
        'Mounted combat encounters',
        'New saddle & stable synergy'
      ],
      wikiTitle: 'Java Edition 1.21.11'
    },
    {
      id: '1.21.9',
      dropName: 'The Copper Age',
      releaseDate: '2025-09-30',
      rank: 2109,
      type: 'release',
      imageKey: 'redstone-vault',
      headline: 'Copper Golems, copper chests, oxidized utility stations, and industrial brass-era aesthetics.',
      features: [
        'Copper Golem & Copper Chests',
        'Copper tools, armor & oxidation utility',
        'Industrial copper sorting & decor'
      ],
      wikiTitle: 'Java Edition 1.21.9'
    },
    {
      id: '1.21.6',
      dropName: 'Chase the Skies',
      releaseDate: '2025-06-17',
      rank: 2106,
      type: 'release',
      imageKey: 'hero-world',
      headline: 'Happy Ghast sky-mounts, harnesses, aerial building platforms, and vibrant cloudscapes.',
      features: [
        'Happy Ghast rideable flying mount',
        'Colored Ghast Harnesses',
        'Multi-player aerial sky-building & exploration'
      ],
      wikiTitle: 'Java Edition 1.21.6'
    },
    {
      id: '1.21.5',
      dropName: 'Spring to Life',
      releaseDate: '2025-03-25',
      rank: 2105,
      type: 'release',
      imageKey: 'wilderness',
      headline: 'Warm & cold farm mob variants, Firefly Bushes, leaf litter, wildflowers, and ambient biome sounds.',
      features: [
        'Warm & cold cow, pig, and chicken variants',
        'Firefly Bushes & Leaf Litter',
        'Wildflowers, Cactus Flowers & ambient audio'
      ],
      wikiTitle: 'Java Edition 1.21.5'
    },
    {
      id: '1.21.4',
      dropName: 'The Garden Awakens',
      releaseDate: '2024-12-03',
      rank: 2104,
      type: 'release',
      imageKey: 'lore-museum',
      headline: 'Pale Garden biome, the Creaking, Creaking Heart blocks, Pale Oak woodset, and Resin Bricks.',
      features: [
        'Pale Garden biome & Pale Oak woodset',
        'The Creaking & Creaking Heart',
        'Resin Clumps & Resin Bricks',
        'Eyeblossom day/night flowers'
      ],
      wikiTitle: 'Java Edition 1.21.4'
    },
    {
      id: '1.21',
      dropName: 'Tricky Trials',
      releaseDate: '2024-06-13',
      rank: 2100,
      type: 'release',
      imageKey: 'redstone-vault',
      headline: 'Trial Chambers, the Crafter auto-crafting block, Copper Bulbs, Wind Charges, Mace, and Ominous Vaults.',
      features: [
        'Trial Chambers & Ominous Vaults',
        'The Crafter automated crafting block',
        'Copper Bulbs & Tuff Brick sets',
        'Wind Charges & Mace weapon'
      ],
      wikiTitle: 'Java Edition 1.21'
    },
    {
      id: '1.20.4',
      dropName: 'Trails & Tales',
      releaseDate: '2023-12-07',
      rank: 2004,
      type: 'release',
      imageKey: 'lore-museum',
      headline: 'Archaeology & Suspicious Sand, Armor Trims, Cherry Groves, Bamboo wood, Camels, Sniffers, and Chiseled Bookshelves.',
      features: [
        'Armor Trims & Smithing Templates',
        'Archaeology, Brushes & Decorated Pots',
        'Cherry Grove & Bamboo wood sets',
        'Chiseled Bookshelves & Hanging Signs'
      ],
      wikiTitle: 'Java Edition 1.20.4'
    },
    {
      id: '1.19.4',
      dropName: 'The Wild Update',
      releaseDate: '2023-03-14',
      rank: 1904,
      type: 'release',
      imageKey: 'wilderness',
      headline: 'Ancient Cities, Deep Dark & Sculk sensors, Mangrove Swamps, Mud Bricks, Allays, and Froglights.',
      features: [
        'Ancient Cities & Deep Dark Sculk mechanics',
        'Mangrove Swamps & Mud Brick palettes',
        'Allay item collection & Froglight farms'
      ],
      wikiTitle: 'Java Edition 1.19.4'
    },
    {
      id: '1.18.2',
      dropName: 'Caves & Cliffs Part II',
      releaseDate: '2022-02-28',
      rank: 1802,
      type: 'release',
      imageKey: 'hero-world',
      headline: 'Expanded Y-64 to Y320 world height, Deepslate mega-caverns, Lush Caves, Dripstone, and jagged mountain peaks.',
      features: [
        'Deepslate underground & mega-caverns',
        'Lush Caves & Dripstone Caves',
        'Towering peaks & Y320 sky builds'
      ],
      wikiTitle: 'Java Edition 1.18.2'
    },
    {
      id: '1.16.5',
      dropName: 'Nether Update',
      releaseDate: '2021-01-15',
      rank: 1605,
      type: 'release',
      imageKey: 'redstone-vault',
      headline: 'Netherite, Bastion Remnants, Piglin bartering, Crimson & Warped forests, Striders, and Lodestones.',
      features: [
        'Netherite gear & Ancient Debris',
        'Bastion Remnants & Piglin bartering',
        'Blackstone, Basalt & Lodestone compasses'
      ],
      wikiTitle: 'Java Edition 1.16.5'
    }
  ],
  bedrock: [
    {
      id: '26.70',
      dropName: 'Deep Freeze',
      releaseDate: '2026-12-08',
      rank: 2640,
      type: 'release',
      imageKey: 'deep-freeze',
      headline: 'Bedrock Deep Freeze drop: Ice Caves, Frostbite zombies, brittle ice floors, Packed Ice & Snow Bricks, Calcite set, and jukebox playlists.',
      features: [
        'Ice Caves underground biome',
        'Frostbite zombie mob & Ice Balls',
        'Brittle Ice collapsing cavern floors',
        'Packed Ice Bricks, Snow Bricks & Calcite set',
        'Jukebox Playlists & Flurry music disc'
      ],
      wikiTitle: 'Bedrock Edition 26.70'
    },
    {
      id: '26.50',
      dropName: 'Wilderness Bound',
      releaseDate: '2026-09-15',
      rank: 2630,
      type: 'release',
      imageKey: 'wilderness',
      headline: 'Dappled Forest biome, Abandoned Camps, camp cushions, and overland wilderness blocks.',
      features: [
        'Dappled Forest biome',
        'Abandoned Camps exploration structures',
        'Cushions & camp furniture blocks'
      ],
      wikiTitle: 'Bedrock Edition 26.50'
    },
    {
      id: '26.20',
      dropName: 'Chaos Cubed',
      releaseDate: '2026-06-16',
      rank: 2620,
      type: 'release',
      imageKey: 'redstone-vault',
      headline: 'Sulfur Caves, bouncing Sulfur Cubes, and playful physics contraptions.',
      features: [
        'Sulfur Caves biome',
        'Bouncing Sulfur Cube mob',
        'Bounce-driven mini-game & redstone mechanics'
      ],
      wikiTitle: 'Bedrock Edition 26.20'
    },
    {
      id: '26.10',
      dropName: 'Tiny Takeover',
      releaseDate: '2026-03-24',
      rank: 2610,
      type: 'release',
      imageKey: 'hero-world',
      headline: 'Baby mob redesigns, Golden Dandelions, and craftable Name Tags.',
      features: [
        'Redesigned baby mobs',
        'Golden Dandelion flower',
        'Craftable Name Tags'
      ],
      wikiTitle: 'Bedrock Edition 26.10'
    },
    {
      id: '1.21.130',
      dropName: 'Mounts of Mayhem',
      releaseDate: '2025-12-09',
      rank: 2111,
      type: 'release',
      imageKey: 'server-plaza',
      headline: 'Mounted combat & overland riding features for Bedrock realms.',
      features: ['Expanded mount mechanics', 'Mounted traversal & arena encounters'],
      wikiTitle: 'Bedrock Edition 1.21.130'
    },
    {
      id: '1.21.111',
      dropName: 'The Copper Age',
      releaseDate: '2025-09-30',
      rank: 2109,
      type: 'release',
      imageKey: 'redstone-vault',
      headline: 'Copper Golems, Copper Chests, and oxidized copper equipment.',
      features: ['Copper Golems & Copper Chests', 'Copper tools & armor'],
      wikiTitle: 'Bedrock Edition 1.21.111'
    },
    {
      id: '1.21.90',
      dropName: 'Chase the Skies',
      releaseDate: '2025-06-17',
      rank: 2106,
      type: 'release',
      imageKey: 'hero-world',
      headline: 'Happy Ghast flying mounts, harnesses, and Vibrant Visuals sky adventures.',
      features: ['Happy Ghast flying mount', 'Ghast Harnesses', 'Aerial building platforms'],
      wikiTitle: 'Bedrock Edition 1.21.90'
    },
    {
      id: '1.21.70',
      dropName: 'Spring to Life',
      releaseDate: '2025-03-25',
      rank: 2105,
      type: 'release',
      imageKey: 'wilderness',
      headline: 'Warm & cold mob variants, Firefly Bushes, leaf litter, and wildflowers.',
      features: ['Warm & cold farm mob variants', 'Firefly Bushes & Leaf Litter', 'Wildflowers'],
      wikiTitle: 'Bedrock Edition 1.21.70'
    },
    {
      id: '1.21.50',
      dropName: 'The Garden Awakens',
      releaseDate: '2024-12-03',
      rank: 2104,
      type: 'release',
      imageKey: 'lore-museum',
      headline: 'Pale Garden biome, the Creaking, Pale Oak woodset, and Resin Bricks.',
      features: ['Pale Garden & Pale Oak', 'The Creaking & Creaking Heart', 'Resin Bricks'],
      wikiTitle: 'Bedrock Edition 1.21.50'
    },
    {
      id: '1.21.0',
      dropName: 'Tricky Trials',
      releaseDate: '2024-06-13',
      rank: 2100,
      type: 'release',
      imageKey: 'redstone-vault',
      headline: 'Trial Chambers, the Crafter, Copper Bulbs, Wind Charges, and Mace.',
      features: ['Trial Chambers & Vaults', 'The Crafter', 'Copper Bulbs & Wind Charges'],
      wikiTitle: 'Bedrock Edition 1.21.0'
    },
    {
      id: '1.20.80',
      dropName: 'Trails & Tales / Armored Paws',
      releaseDate: '2024-04-23',
      rank: 2008,
      type: 'release',
      imageKey: 'lore-museum',
      headline: 'Armadillos, Wolf Armor, Wolf Variants, Armor Trims, Cherry Groves, and Archaeology.',
      features: ['Wolf Armor & 9 Wolf Variants', 'Armor Trims', 'Archaeology & Cherry Groves'],
      wikiTitle: 'Bedrock Edition 1.20.80'
    }
  ]
};

export function computeVersionRank(versionId, edition = 'java') {
  const curated = CURATED_RELEASES[edition]?.find((v) => v.id === versionId);
  if (curated) return curated.rank;

  const clean = String(versionId || '').replace(/[^0-9.]/g, '');
  const parts = clean.split('.').map((n) => parseInt(n, 10) || 0);
  if (parts[0] >= 26) {
    // New Mojang year.drop numbering (26.1, 26.4, 27.1, Bedrock 26.70)
    const major = parts[0];
    const minor = parts[1] || 0;
    if (edition === 'bedrock' && minor >= 10) {
      // Map Bedrock 26.10 -> 2610, 26.50 -> 2630, 26.70 -> 2640
      return major * 100 + Math.min(99, Math.round(minor * 0.6));
    }
    return major * 100 + minor * 10 + (parts[2] || 0);
  }
  if (parts[0] === 1) {
    return (parts[1] || 20) * 100 + (parts[2] || 0);
  }
  return 2640;
}

function stripHtml(html) {
  return String(html || '')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function extractHighlightsFromPatchBody(htmlBody, fallbackFeatures = []) {
  const bullets = [];
  const liMatches = String(htmlBody || '').matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi);
  for (const match of liMatches) {
    const clean = stripHtml(match[1]);
    if (clean.length >= 12 && clean.length <= 140 && !/fixed a bug|mc-\d+/i.test(clean)) {
      bullets.push(clean);
    }
    if (bullets.length >= 6) break;
  }
  return bullets.length >= 2 ? bullets : fallbackFeatures;
}

async function fetchJsonWithTimeout(url, timeoutMs = 4500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'CraftQuest-MC/1.0 (+https://github.com/MustafaEnes123)'
      }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function fetchLiveMojangData(edition) {
  const baseline = CURATED_RELEASES[edition] || CURATED_RELEASES.java;
  const baselineById = new Map(baseline.map((v) => [v.id, v]));

  if (edition === 'java') {
    const [manifestRes, patchRes] = await Promise.allSettled([
      fetchJsonWithTimeout(MOJANG_MANIFEST_URL),
      fetchJsonWithTimeout(MOJANG_JAVA_PATCH_NOTES_URL)
    ]);

    const manifest = manifestRes.status === 'fulfilled' ? manifestRes.value : null;
    const patchNotes = patchRes.status === 'fulfilled' ? patchRes.value : null;

    if (!manifest && !patchNotes) {
      return null;
    }

    const patchByVersion = new Map();
    if (Array.isArray(patchNotes?.entries)) {
      for (const entry of patchNotes.entries) {
        if (entry?.version && entry?.type === 'release' && !patchByVersion.has(entry.version)) {
          patchByVersion.set(entry.version, entry);
        }
      }
    }

    const merged = [];
    const seen = new Set();

    if (Array.isArray(manifest?.versions)) {
      const releases = manifest.versions.filter((v) => v.type === 'release').slice(0, 26);
      for (const rel of releases) {
        const parentDropId = String(rel.id || '').split('.').slice(0, 2).join('.');
        const cur = baselineById.get(rel.id) || baselineById.get(parentDropId);
        const isHotfix = !baselineById.has(rel.id) && Boolean(cur);
        const patch = patchByVersion.get(rel.id);
        const patchTitle = patch?.title ? String(patch.title).replace(/^Minecraft:\s*Java Edition\s*/i, '').trim() : '';
        const dropName = cur
          ? (isHotfix ? `${cur.dropName}` : cur.dropName)
          : (patchTitle && patchTitle !== rel.id ? patchTitle : `Java Release ${rel.id}`);
        const headline =
          cur?.headline ||
          (patch?.body ? stripHtml(patch.body).slice(0, 210) : `Official Minecraft: Java Edition ${rel.id} release.`);
        const features = cur?.features || extractHighlightsFromPatchBody(patch?.body, [`Minecraft Java ${rel.id} mechanics`]);

        merged.push({
          id: rel.id,
          dropName,
          releaseDate: (rel.releaseTime || cur?.releaseDate || '').slice(0, 10),
          rank: computeVersionRank(rel.id, 'java'),
          type: 'release',
          imageKey: cur?.imageKey || 'hero-world',
          headline,
          features,
          patchTitle: patch?.title || null,
          wikiTitle: cur?.wikiTitle || `Java Edition ${rel.id}`,
          liveSynced: true
        });
        seen.add(rel.id);
      }
    }

    for (const cur of baseline) {
      if (!seen.has(cur.id)) {
        merged.push({ ...cur, liveSynced: false });
      }
    }

    merged.sort((a, b) => b.rank - a.rank);

    return {
      edition: 'java',
      latestRelease: manifest?.latest?.release || merged[0]?.id || '26.4',
      latestSnapshot: manifest?.latest?.snapshot || '',
      versions: merged.slice(0, 24),
      source: 'mojang_live',
      fetchedAt: new Date().toISOString()
    };
  }

  // Bedrock Edition via official launchercontent.mojang.com/bedrockPatchNotes.json
  const patchData = await fetchJsonWithTimeout(MOJANG_BEDROCK_PATCH_NOTES_URL).catch(() => null);
  if (!patchData || !Array.isArray(patchData.entries)) {
    return null;
  }

  const merged = [];
  const seen = new Set();
  const entries = patchData.entries.filter((e) => e.patchNoteType === 'release' || !e.patchNoteType).slice(0, 20);

  for (const entry of entries) {
    const versionId = String(entry.version || '').trim();
    if (!versionId || seen.has(versionId)) continue;
    const cur = baselineById.get(versionId);
    const dropName = cur?.dropName || String(entry.title || `Bedrock ${versionId}`).replace(/^Minecraft\s*-\s*/i, '').trim();
    const headline = cur?.headline || stripHtml(entry.body || '').slice(0, 210) || `Minecraft Bedrock ${versionId}`;
    const features = cur?.features || extractHighlightsFromPatchBody(entry.body, [`Bedrock ${versionId} mechanics`]);

    merged.push({
      id: versionId,
      dropName,
      releaseDate: String(entry.date || cur?.releaseDate || '').slice(0, 10),
      rank: computeVersionRank(versionId, 'bedrock'),
      type: 'release',
      imageKey: cur?.imageKey || 'deep-freeze',
      headline,
      features,
      patchTitle: entry.title || null,
      wikiTitle: cur?.wikiTitle || `Bedrock Edition ${versionId}`,
      liveSynced: true
    });
    seen.add(versionId);
  }

  for (const cur of baseline) {
    if (!seen.has(cur.id)) {
      merged.push({ ...cur, liveSynced: false });
    }
  }

  merged.sort((a, b) => b.rank - a.rank);

  return {
    edition: 'bedrock',
    latestRelease: merged[0]?.id || '26.70',
    latestSnapshot: '',
    versions: merged.slice(0, 20),
    source: 'mojang_live',
    fetchedAt: new Date().toISOString()
  };
}

export async function getMinecraftVersions(edition = 'java', { forceRefresh = false, adminDb = null } = {}) {
  const safeEdition = edition === 'bedrock' ? 'bedrock' : 'java';
  const memEntry = memoryCache.get(safeEdition);

  if (!forceRefresh && memEntry && Date.now() - memEntry.cachedAt < CACHE_TTL_MS) {
    return memEntry.payload;
  }

  // Try Firestore server cache before hitting upstream if not force-refreshing
  if (!forceRefresh && adminDb) {
    try {
      const snap = await adminDb.collection('versionCache').doc(safeEdition).get();
      if (snap.exists) {
        const data = snap.data();
        const ageMs = Date.now() - Date.parse(data.fetchedAt || 0);
        if (Array.isArray(data.versions) && data.versions.length > 0 && ageMs < CACHE_TTL_MS) {
          const payload = { ...data, source: data.source || 'firestore_cache' };
          memoryCache.set(safeEdition, { cachedAt: Date.now(), payload });
          return payload;
        }
      }
    } catch (err) {
      console.warn('[versionCache] Firestore read skipped:', err.message);
    }
  }

  // Fetch live from Mojang official CDN
  const livePayload = await fetchLiveMojangData(safeEdition).catch(() => null);
  const finalPayload = livePayload || {
    edition: safeEdition,
    latestRelease: CURATED_RELEASES[safeEdition][0].id,
    latestSnapshot: '',
    versions: CURATED_RELEASES[safeEdition].map((v) => ({ ...v, liveSynced: false })),
    source: 'curated_snapshot',
    fetchedAt: new Date().toISOString()
  };

  memoryCache.set(safeEdition, { cachedAt: Date.now(), payload: finalPayload });

  // Persist to Firestore server-owned cache so all Cloud Run instances stay warm
  if (adminDb) {
    try {
      await adminDb.collection('versionCache').doc(safeEdition).set(finalPayload, { merge: true });
    } catch (err) {
      console.warn('[versionCache] Firestore write skipped:', err.message);
    }
  }

  return finalPayload;
}

export async function fetchWikiSpotlight(versionMeta) {
  const title = versionMeta?.wikiTitle || `Java Edition ${versionMeta?.id || '26.4'}`;
  const url = `${MINECRAFT_WIKI_API_URL}?action=query&prop=extracts&exintro=1&explaintext=1&redirects=1&format=json&origin=*&titles=${encodeURIComponent(title)}`;
  try {
    const data = await fetchJsonWithTimeout(url, 3500);
    const pages = data?.query?.pages || {};
    const firstPage = Object.values(pages)[0];
    if (firstPage && !firstPage.missing && firstPage.extract) {
      return {
        title: firstPage.title,
        extract: String(firstPage.extract).slice(0, 520),
        wikiUrl: `https://minecraft.wiki/w/${encodeURIComponent(firstPage.title.replace(/ /g, '_'))}`,
        liveWiki: true
      };
    }
  } catch {
    // Graceful fallback below
  }

  return {
    title,
    extract: versionMeta?.headline || 'Latest Minecraft release mechanics synced for your world.',
    wikiUrl: `https://minecraft.wiki/w/${encodeURIComponent(title.replace(/ /g, '_'))}`,
    liveWiki: false
  };
}
