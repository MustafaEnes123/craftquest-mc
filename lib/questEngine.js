import { computeVersionRank } from './minecraftVersions.js';

export const WORLD_AGE_ERAS = [
  {
    minAge: 1,
    maxAge: 2,
    id: 'fresh-frontier',
    label: 'Fresh Frontier',
    shortRange: '1–2 Years',
    badge: 'IRON & DIAMOND ERA',
    imageKey: 'hero-world',
    summary: 'Your world has momentum and core gear, but huge swathes of the Overworld and Nether still await permanent landmarks.',
    blockedCliches: ['Punch trees / build a dirt hut', 'Mine your first diamonds'],
    designPhilosophy: 'Smart foundational megastructures, stylish early automation, and scenic regional outposts that will still look great years from now.'
  },
  {
    minAge: 3,
    maxAge: 4,
    id: 'industrial-realm',
    label: 'Industrial Realm',
    shortRange: '3–4 Years',
    badge: 'REDSTONE & AUTOMATION ERA',
    imageKey: 'redstone-vault',
    summary: 'Basic survival is solved. Now the joy comes from interlocking logistics, Crafter factories, themed districts, and bold infrastructure.',
    blockedCliches: ['Starter house', 'Basic wheat farm', 'Kill the Ender Dragon for the first time'],
    designPhilosophy: 'Multi-system projects combining aesthetics with real utility, automated logistics, and interconnected Nether transit.'
  },
  {
    minAge: 5,
    maxAge: 6,
    id: 'veteran-legacy',
    label: 'Veteran Legacy',
    shortRange: '5–6 Years',
    badge: 'NETHERITE VETERAN ERA',
    imageKey: 'lore-museum',
    summary: 'You already own beacons, Elytra, shulker walls, and sprawling farms. Obvious chores feel empty — you need unexpected, story-rich twists.',
    blockedCliches: ['Starter base', 'Generic iron farm', 'Basic villager trading hall', 'Standard Nether hub', 'Get full Netherite armor'],
    designPhilosophy: 'World archaeology, reviving forgotten Year-1 builds, chunk-seam storytelling, playable redstone mysteries, and weaving brand-new 26.x drops into ancient territory.'
  },
  {
    minAge: 7,
    maxAge: 9,
    id: 'elder-chronicle',
    label: 'Elder Chronicle',
    shortRange: '7–9 Years',
    badge: 'ELDER SERVER CHRONICLE',
    imageKey: 'wilderness',
    summary: 'Your world is a living history book spanning multiple Minecraft generations. Every expedition should connect eras or invent new games inside your world.',
    blockedCliches: ['Any standard survival checklist', 'Basic mob grinder', 'Plain storage room', 'Vanilla boss rush'],
    designPhilosophy: 'Self-imposed rule expeditions to untouched frontier chunks, playable server-wide mini-games, living ecosystem megadomes, and cross-era monuments.'
  },
  {
    minAge: 10,
    maxAge: 99,
    id: 'ancient-relic',
    label: 'Ancient Relic World',
    shortRange: '10+ Years',
    badge: 'ANCIENT RELIC ARCHIVE',
    imageKey: 'deep-freeze',
    summary: 'A decade-old Minecraft world is gaming royalty. Projects should honor its mythic timeline, turn chunk-border scars into lore, and surprise even day-one players.',
    blockedCliches: ['Every standard survival milestone', 'Routine resource farms', 'Generic medieval village'],
    designPhilosophy: 'Curated historical preservation, hidden ARG treasure hunts across decade-old builds, underground catacombs beneath Year-1 spawn, and museum-grade spectacles.'
  }
];

export function getEraForAge(age) {
  const safeAge = Math.max(1, Math.min(10, parseInt(age, 10) || 6));
  return WORLD_AGE_ERAS.find((e) => safeAge >= e.minAge && safeAge <= e.maxAge) || WORLD_AGE_ERAS[2];
}

/**
 * Curated deep library of non-generic Minecraft quests tagged by world age range,
 * minimum version rank, player count, mood, category, and session scale.
 * Never includes boring starter clichés for 5+ year veteran worlds!
 */
const QUEST_CATALOG = [
  // === 5-10+ YEAR VETERAN / ANCIENT LEGACY QUESTS ===
  {
    id: 'catacombs-under-year-one',
    title: 'Excavate the Forgotten Catacombs Under Your First Base',
    tagline: 'Carve an eerie archaeological museum and secret passageways directly beneath your oldest Year-1 build.',
    minAge: 5,
    maxAge: 10,
    minRank: 1800,
    players: ['solo', 'duo', 'squad'],
    moods: ['nostalgic', 'creative', 'chill'],
    categories: ['lore', 'revival', 'building'],
    scale: ['evening', 'mega'],
    imageKey: 'lore-museum',
    difficulty: 'Veteran Craft',
    estimatedTime: '2–4 hours',
    whyTemplate: 'In a {age}-year world, your earliest structures hold unmatched emotional history. Turning the bedrock beneath them into a curated ruin turns nostalgia into playable lore.',
    steps: [
      'Locate your oldest surviving shelter or spawn cabin and dig a concealed trapdoor entrance triggered by a chiseled bookshelf or lectern.',
      'Carve arched subterranean halls descending into deepslate, lining walls with cracked stone bricks, hanging chains, and soul lanterns.',
      'Build glass Relic Pedestals displaying retired gear: your original pickaxe, old broken Elytra, early maps, and outdated currency items.',
      'Place Lecterns with written Books & Quills logging real dates, funny server deaths, and lost builds from years past.',
      'Connect a secret exit tunnel that emerges inside a distant landmark nobody expects.'
    ],
    materials: ['Deepslate Bricks', 'Tinted Glass', 'Lecterns & Book and Quill', 'Soul Lanterns', 'Armor Stands', 'Item Frames'],
    twist: 'Hide a redstone combination lock using a specific disc in a jukebox that opens a "Time Capsule Vault" sealed for next year.'
  },
  {
    id: 'glacial-deep-freeze-sanctuary',
    title: 'Carve an Underground Deep Freeze Acoustic Sanctuary',
    tagline: 'Claim a newly generated 26.4 Ice Cave beyond your old chunk borders and wire a Jukebox Playlist echoing concert hall.',
    minAge: 4,
    maxAge: 10,
    minRank: 2640,
    players: ['solo', 'duo', 'squad', 'server'],
    moods: ['creative', 'chill', 'adventurous'],
    categories: ['building', 'exploration', 'lore'],
    scale: ['evening', 'mega'],
    imageKey: 'deep-freeze',
    difficulty: 'Master Builder',
    estimatedTime: '2–3 hours',
    whyTemplate: 'Old {age}-year worlds force you past legacy chunks to discover 26.4 Ice Caves — making the journey itself an expedition worth memorializing with a destination hall.',
    steps: [
      'Travel past your world’s legacy explored chunk rim (or link a fresh Nether roof tunnel) to uncover an untouched 26.4 Ice Cave cavern.',
      'Suspend a timber-and-calcite explorer bridge across a Brittle Ice chasm without melting the natural glacial formations.',
      'Frame the cavern walls with the new Packed Ice Bricks, Snow Bricks, and full Calcite arch sets lit warmly with amber lanterns.',
      'Hunt the Flurry music disc and set up a central Jukebox Playlist stage cycling chilled ambient discs automatically.',
      'Build a Frostbite containment viewing gallery or combat gauntlet off the lower glacial shelf.'
    ],
    materials: ['Packed Ice Bricks', 'Snow Bricks', 'Calcite Set', 'Jukebox + Music Discs', 'Spruce Planks', 'Lanterns'],
    twist: 'Install a Brittle Ice trapdoor runway leading to a water drop so visitors have to sprint across cracking floors to reach the VIP balcony.'
  },
  {
    id: 'no-elytra-frontier-pilgrimage',
    title: 'The "No-Elytra" Overland Pilgrimage to Unexplored Chunks',
    tagline: 'Strip off your late-game armor, pack only iron gear and horses, and build an old-school road network out to brand-new biomes.',
    minAge: 5,
    maxAge: 10,
    minRank: 1900,
    players: ['solo', 'duo', 'squad', 'server'],
    moods: ['adventurous', 'nostalgic', 'chill'],
    categories: ['challenge', 'exploration', 'lore'],
    scale: ['evening', 'mega'],
    imageKey: 'wilderness',
    difficulty: 'Veteran Challenge',
    estimatedTime: '2–5 hours',
    whyTemplate: 'Elytra and rockets shrink a {age}-year world into sterile fast-travel hops. Grounding yourself brings back genuine survival tension and forces you to see terrain you flew over for years.',
    steps: [
      'Stash all Elytra, shulker boxes, Netherite, and totems in a locked Spawn Departure Chest.',
      'Gear up with unenchanted iron armor, a compass, bundles/saddlebags, campfires, and maps.',
      'March overland toward freshly generated outer chunks, placing cobblestone waystones every 250 blocks.',
      'At sunset each in-game day, construct a distinct roadside micro-camp (lantern post, shelter tent, campfire, hitching post) rather than digging into dirt.',
      'Establish a permanent Frontier Outpost at your destination and link a celebratory return portal only after surviving 5 full nights.'
    ],
    materials: ['Iron Gear', 'Campfires', 'Lanterns', 'Lead & Horse/Camel', 'Blank Locator Maps', 'Signs'],
    twist: 'Document every camp’s coordinates in a travel journal book and leave a spare bed & chest of soup at each stop for future travelers.'
  },
  {
    id: 'playable-redstone-escape-vault',
    title: 'Engineer a Playable Redstone Escape Room Under Spawn',
    tagline: 'Build a 4-chamber puzzle dungeon with pressure-plate riddles, secret crafter keys, and zero block-breaking required.',
    minAge: 4,
    maxAge: 10,
    minRank: 2100,
    players: ['duo', 'squad', 'server', 'solo'],
    moods: ['technical', 'chaotic', 'creative'],
    categories: ['redstone', 'minigames', 'building'],
    scale: ['evening', 'mega'],
    imageKey: 'redstone-vault',
    difficulty: 'Redstone Architect',
    estimatedTime: '3–5 hours',
    whyTemplate: 'When a {age}-year server already has every automated farm imaginable, using redstone to delight or stump friends creates infinitely more replay value than another grinder.',
    steps: [
      'Excavate a sealed obsidian-lined box under an overlooked hill so players cannot accidentally see wiring.',
      'Chamber 1 (Light Logic): Wire a Copper Bulb toggle-grid puzzle where players must light every bulb simultaneously to drop a secret key.',
      'Chamber 2 (Sound & Timing): Hide calibrated Sculk Sensors behind walls that only open the door when a player shoots a target block or rings a bell.',
      'Chamber 3 (Auto-Reset Mechanism): Wire a central reset button using droppers and observers so the escape room reloads itself in 5 seconds.',
      'Reward finishers with a custom renamed Trophy Banner and a Wall of Fastest Times.'
    ],
    materials: ['Copper Bulbs', 'Calibrated Sculk Sensors', 'Target Blocks', 'Observers', 'Pistons', 'Deepslate Tiles'],
    twist: 'Add a spectator glass catwalk above the ceiling so you can secretly watch friends panic while solving your rooms.'
  },
  {
    id: 'sulfur-cube-pinball-arena',
    title: 'Construct a Chaos Cubed Bouncing Sulfur-Pinball Stadium',
    tagline: 'Exploit 26.2 Sulfur Cube bounce physics to build a kinetic multiplayer bumper-arena and high-score minigame.',
    minAge: 3,
    maxAge: 10,
    minRank: 2620,
    players: ['duo', 'squad', 'server', 'solo'],
    moods: ['chaotic', 'technical', 'creative'],
    categories: ['minigames', 'redstone', 'building'],
    scale: ['evening', 'mega'],
    imageKey: 'server-plaza',
    difficulty: 'Creative Chaos',
    estimatedTime: '2–3 hours',
    whyTemplate: 'A {age}-year world thrives when new drops like 26.2 Chaos Cubed become playgrounds rather than just another checkbox mob in a pen.',
    steps: [
      'Expedition into a 26.2 Sulfur Cave to capture and transport Sulfur Cubes safely back via minecart or portal.',
      'Design a sunken amphitheater ringed with slime-block bumpers, honey brake lanes, and redstone scoring gates.',
      'Build raised spectator bleachers with colored banners, snack stalls, and an automated redstone lamp scoreboard.',
      'Create two game modes: "King of the Bounce" (last player standing) and "Target Ricochet" (launch yourself through aerial hoops).',
      'Host an opening night tournament with wagered diamonds or custom trophy heads.'
    ],
    materials: ['Slime Blocks', 'Honey Blocks', 'Redstone Lamps', 'Target Blocks', 'Wool Banners', 'Sea Lanterns'],
    twist: 'Wire a "Sudden Death" lever that retracts floor pistons every 20 seconds until only one center island remains.'
  },
  {
    id: 'chunk-seam-cataclysm-monument',
    title: 'Terraform an Old Update Chunk-Seam Into Canonical World Lore',
    tagline: 'Find an ugly flat cliff or biome stitch from a past Minecraft update and transform it into "The Great Rift" landmark.',
    minAge: 5,
    maxAge: 10,
    minRank: 1800,
    players: ['solo', 'duo', 'squad'],
    moods: ['creative', 'nostalgic', 'chill'],
    categories: ['lore', 'building', 'revival'],
    scale: ['evening', 'mega'],
    imageKey: 'hero-world',
    difficulty: 'Worldbuilder',
    estimatedTime: '2–4 hours',
    whyTemplate: 'Only truly old ({age}-year) worlds have authentic version-generation seams! Instead of hiding those terrain scars, turning one into an intentional world monument celebrates your server’s real age.',
    steps: [
      'Scout the boundary where old pre-1.18 or pre-26.x chunks meet newer terrain generation.',
      'Keep the dramatic shear line visible, but build massive stone-brick "stabilizer buttresses" and iron chains anchoring the two eras together.',
      'Construct a Geologist Research Outpost straddling the seam, complete with scaffolding, cranes, and glowing amethyst/calcite fissure crystals.',
      'Write a short in-universe "Chronicle of the Great Shift" book explaining how the world fractured across updates.',
      'Place an observation deck with spyglasses on item frames pointing toward the horizon.'
    ],
    materials: ['Stone Bricks', 'Chains', 'Scaffolding', 'Amethyst Blocks', 'Spruce Logs', 'Campfires'],
    twist: 'Build each half of the outpost using ONLY blocks that existed in the respective Minecraft update era on that side of the chunk border.'
  },
  {
    id: 'server-postal-shulker-rail',
    title: 'Build a Fully Automated Cross-Base Shulker Postal Network',
    tagline: 'Replace boring teleport/flying runs with a decorative Nether-or-Overworld mail hub that routes color-coded shulker parcels to friends.',
    minAge: 4,
    maxAge: 10,
    minRank: 2100,
    players: ['duo', 'squad', 'server', 'solo'],
    moods: ['technical', 'creative', 'chill'],
    categories: ['redstone', 'building', 'minigames'],
    scale: ['mega', 'evening'],
    imageKey: 'redstone-vault',
    difficulty: 'Logistics Pro',
    estimatedTime: '3–5 hours',
    whyTemplate: 'On a {age}-year server, everyone has scattered megabases. An active postal exchange sparks surprise gifts, secret pranks, and social life even when friends log in at different hours.',
    steps: [
      'Build a vintage Brick & Oxidized Copper Central Post Office near Spawn or your main Nether Hub.',
      'Assign each player (or each of your own distant bases if Solo) a unique Banner & Shulker Color mailbox.',
      'Wire a Crafter-and-Comparator notification bell + redstone lamp indicator at each recipient’s drop-off box so they see "YOU HAVE MAIL" upon arrival.',
      'Include a "Mystery Care Package" dispenser stocked with spare rockets, golden carrots, and goofy renamed artifacts.',
      'Deliver the first handwritten letter and welcome parcel to kick off the network.'
    ],
    materials: ['Copper Blocks', 'Bricks', 'Shulker Boxes', 'Comparators', 'Redstone Lamps', 'Bells'],
    twist: 'Add a "Dead Letter Office" basement shelf displaying unclaimed or hilariously cursed packages sent over time.'
  },
  {
    id: 'wilderness-bound-ranger-trail',
    title: 'Design a 26.3 Wilderness Bound National Park & Ranger Trail',
    tagline: 'Turn a Dappled Forest into a protected national park with Abandoned Camp ruins, cushion-lined cabins, and firewatch towers.',
    minAge: 3,
    maxAge: 10,
    minRank: 2630,
    players: ['solo', 'duo', 'squad'],
    moods: ['chill', 'creative', 'nostalgic'],
    categories: ['building', 'exploration', 'lore'],
    scale: ['quick', 'evening'],
    imageKey: 'wilderness',
    difficulty: 'Cozy Builder',
    estimatedTime: '1–3 hours',
    whyTemplate: 'After {age} years of massive grind projects, building a quiet, hyper-detailed 26.3 Dappled Forest park with zero farms and pure atmosphere is deeply refreshing.',
    steps: [
      'Locate a 26.3 Dappled Forest biome and declare a strict "No Strip-Mining / No Giant Mob Farms" nature preserve.',
      'Restore an Abandoned Camp into a welcoming Ranger Station outfitted with the new Cushions, camp furniture, barrels, and wall maps.',
      'Carve a winding packed-mud and coarse-dirt hiking trail up to the highest ridge with wooden footbridges over streams.',
      'Construct a tall spruce Firewatch Lookout Tower at the summit with a glowing campfire signal beacon.',
      'Hide 5 scenic benches along the loop, each facing a framed sunset view with a small poetic trail sign.'
    ],
    materials: ['Cushions & Camp Furniture', 'Spruce & Oak Logs', 'Coarse Dirt', 'Packed Mud', 'Campfires', 'Lanterns'],
    twist: 'Place a "Park Stamp Book" lectern at each lookout where visitors sign their username and date after hiking the full trail without Elytra.'
  },
  {
    id: 'living-biomes-zoo-archive',
    title: 'Curate the Ultimate Rare-Variant Mob & Baby Sanctuary',
    tagline: 'Build naturalistic glassless enclosures showcasing the rarest variants in Minecraft — warm/cold farm mobs, blue axolotls, brown mooshrooms, and 26.1 baby mobs.',
    minAge: 5,
    maxAge: 10,
    minRank: 2105,
    players: ['solo', 'duo', 'squad', 'server'],
    moods: ['adventurous', 'chill', 'creative'],
    categories: ['exploration', 'building', 'challenge'],
    scale: ['mega', 'evening'],
    imageKey: 'hero-world',
    difficulty: 'Collector Extreme',
    estimatedTime: '3–6 hours',
    whyTemplate: 'In a {age}-year world, wealth isn’t stacks of diamond blocks — it’s impossible-to-craft living rarities and redesigned baby mob collections arranged like a real zoological park.',
    steps: [
      'Sketch a circular open-air Sanctuary with distinct micro-habitats: Alpine Snow, Lush Pond, Warm Savanna, and Deep Dark Viewing Vault.',
      'Hunt and transport at least 4 rare variants (e.g. Warm/Cold farm mobs, Snowy Fox, Brown Panda, Screaming Goat, or 26.4 Frostbite).',
      'Use carpets over deep hidden trenches or sweet-berry/azalea hedges instead of ugly iron bars so habitats look seamless.',
      'Craft Name Tags (super accessible in 26.1+) with punny, server-lore names for every resident so none despawn.',
      'Add Golden Dandelions, Firefly Bushes, and interactive villager "Zookeeper" gift stalls along the promenade.'
    ],
    materials: ['Name Tags', 'Leads', 'Boats / Minecarts', 'Biome Foliage', 'Glass Panes', 'Signs'],
    twist: 'Leave one centerpiece enclosure conspicuously empty with a "WANTED: PINK SHEEP / CHARGED CREEPER — REWARD: 32 DIAMONDS" bounty board.'
  },
  {
    id: 'old-base-facelift-time-capsule',
    title: 'Modernize One Forgotten Old Build Using ONLY New-Era Blocks',
    tagline: 'Pick an outdated oak-and-cobblestone structure from years ago and give it a dramatic architectural remix without erasing its silhouette.',
    minAge: 4,
    maxAge: 10,
    minRank: 2000,
    players: ['solo', 'duo'],
    moods: ['nostalgic', 'creative', 'chill'],
    categories: ['revival', 'building'],
    scale: ['quick', 'evening'],
    imageKey: 'hero-world',
    difficulty: 'Artisan Remodel',
    estimatedTime: '1–2 hours',
    whyTemplate: 'Every {age}-year world has charmingly boxy builds from early sessions. Upgrading the palette with modern blocks while keeping the original footprint creates an awesome "then vs. now" contrast.',
    steps: [
      'Walk around your oldest district and pick a neglected utility hut, smelter shed, or bridge you haven’t touched in years.',
      'Take a mental (or actual F2) "Before" snapshot and keep one interior corner untouched behind glass as a heritage plaque.',
      'Replace flat cobblestone/oak walls with textured gradients (tuff bricks, oxidized copper roofs, pale oak or calcite trim, hanging lanterns).',
      'Upgrade the lighting with hidden glow lichen, lanterns, or copper bulbs and add organic overgrowth (moss, leaf litter, vines).',
      'Install a readable wooden sign: "Est. Year 1 — Restored in Minecraft {version}."'
    ],
    materials: ['Tuff Bricks', 'Copper Grates & Bulbs', 'Calcite / Pale Oak', 'Moss & Leaf Litter', 'Lanterns'],
    twist: 'Restrict yourself to ZERO tearing down of the original outer shape — all beauty must come from depth, texturing, roofing, and landscaping.'
  },
  {
    id: 'server-arg-treasure-hunt',
    title: 'Plant a 5-Clue Secret Treasure Hunt Across Your Server',
    tagline: 'Hide cryptic riddle books inside overlooked corners of existing server landmarks leading to a buried vault of mythic loot.',
    minAge: 5,
    maxAge: 10,
    minRank: 1900,
    players: ['duo', 'squad', 'server'],
    moods: ['chaotic', 'nostalgic', 'creative'],
    categories: ['minigames', 'lore', 'exploration'],
    scale: ['quick', 'evening'],
    imageKey: 'lore-museum',
    difficulty: 'Mastermind',
    estimatedTime: '1–2 hours',
    whyTemplate: 'On a {age}-year server, dozens of awesome builds sit empty once finished. A treasure hunt forces friends to revisit forgotten districts with fresh eyes.',
    steps: [
      'Pick 5 existing landmarks across your world that nobody has visited in months (an old lighthouse, abandoned mine, Nether bridge, etc.).',
      'Write a 4-line rhyming clue in a Book & Quill at each spot pointing cryptically to the next location without using raw coordinates.',
      'Stash each clue inside a thematic container (a Decorated Pot, barrel behind a waterfall, or lectern in a belltower).',
      'Bury the final chest filled with maxed-out fun gear, rare music discs, armor trim templates, and a custom "Champion" banner.',
      'Drop Clue #1 right in the center of Spawn Plaza with a mysterious red banner and say nothing in chat until someone finds it.'
    ],
    materials: ['Book and Quill x6', 'Decorated Pots / Barrels', 'Rare Armor Trims', 'Firework Rockets', 'Custom Banner'],
    twist: 'Make Clue #4 require solving a tiny physical action (like ringing a specific village bell at dusk or smelting an item in a hidden furnace).'
  },
  {
    id: 'elytra-sky-hoop-grand-prix',
    title: 'Build a Twilight Elytra Ring Course Through Your Skyline',
    tagline: 'Thread glowing prismarine & copper-bulb hoops under bridges, through cliff arches, and over your oldest builds with timed redstone start gates.',
    minAge: 4,
    maxAge: 10,
    minRank: 1900,
    players: ['solo', 'duo', 'squad', 'server'],
    moods: ['chaotic', 'adventurous', 'technical'],
    categories: ['minigames', 'building', 'redstone'],
    scale: ['evening', 'quick'],
    imageKey: 'server-plaza',
    difficulty: 'Ace Pilot',
    estimatedTime: '1.5–3 hours',
    whyTemplate: 'A {age}-year world already has a dense skyline of towers, valleys, and bridges — the single best natural racecourse in Minecraft!',
    steps: [
      'Scout a thrilling 60-second flight loop weaving under existing aqueducts, around mountain peaks, and skimming over water.',
      'Build 12–15 distinctive circular rings out of Sea Lanterns, Copper Bulbs, or Froglights so the track glows dramatically at night.',
      'Construct an elevated Launch Tower with a tripwire/observer starting bell and optional Happy Ghast spectator platform (1.21.6+).',
      'Add 2 "Risk/Reward Shortcut Rings" placed tightly inside a cave tunnel or narrow tower arch.',
      'Post a Leaderboard Sign Wall recording your personal best lap time (using an automated hopper clock timer or stopwatch).'
    ],
    materials: ['Sea Lanterns / Froglights', 'Copper Blocks', 'Scaffolding', 'Tripwire Hooks', 'Firework Rockets'],
    twist: 'Run a "Zero-Rocket Glider Mode" where pilots launch from Y=260 and must complete the entire course purely on altitude management and wind charges.'
  },
  {
    id: 'crafter-automated-bakery-cafe',
    title: 'Hide a Crafter-Automated Mega-Bakery Inside a Cozy Street Cafe',
    tagline: 'Disguise an interlocking Crafter redstone factory underneath a charming town-square pastry shop that dispenses free pumpkin pie & cake on demand.',
    minAge: 3,
    maxAge: 10,
    minRank: 2100,
    players: ['solo', 'duo', 'squad'],
    moods: ['technical', 'chill', 'creative'],
    categories: ['redstone', 'building'],
    scale: ['evening', 'quick'],
    imageKey: 'redstone-vault',
    difficulty: 'Cozy Engineer',
    estimatedTime: '2–3 hours',
    whyTemplate: 'Late-game worlds ({age} years!) don’t need giant ugly cobblestone farm boxes — hiding slick Crafter automation inside tiny street-level shops makes your world feel genuinely alive.',
    steps: [
      'Build a charming 9×9 timber-and-brick corner bakery with striped wool awnings, flower boxes, and outdoor café seating.',
      'Dig a compact subterranean basement right under the counter for pumpkin, sugarcane, and egg collection.',
      'Wire a Crafter recipe circuit clocked by observers & comparators to automatically craft Sugar and Pumpkin Pies whenever stock dips.',
      'Route finished pies up a glass bubble elevator straight into a countertop barrel or customer push-button dispenser.',
      'Name a villager "Head Baker" behind the counter and stock a jukebox with cozy tunes.'
    ],
    materials: ['Crafters', 'Comparators & Observers', 'Hoppers', 'Striped Wool', 'Bricks', 'Oak & Spruce Timber'],
    twist: 'Add a glass floor grate inside the cafe so visitors can peek down at the glowing copper bulbs and churning item elevators below.'
  },
  {
    id: 'world-map-war-room',
    title: 'Construct an Illuminated Floor-to-Ceiling Empire Map Room',
    tagline: 'Chart a massive 7×7 locked map wall of your entire realm with custom banner pins marking every era, battle, and secret base.',
    minAge: 3,
    maxAge: 10,
    minRank: 1600,
    players: ['solo', 'duo', 'squad', 'server'],
    moods: ['nostalgic', 'chill', 'adventurous'],
    categories: ['lore', 'exploration', 'building'],
    scale: ['evening', 'mega'],
    imageKey: 'lore-museum',
    difficulty: 'Cartographer',
    estimatedTime: '2–4 hours',
    whyTemplate: 'After {age} years of building, you rarely step back to admire the sheer geographic footprint of your civilization. A glowing 49-map wall makes your world feel truly epic.',
    steps: [
      'Build a grand Cartography Hall with high sandstone/dark-oak ceilings and a recessed 7×7 wall backed completely by Glowstone or Sea Lanterns.',
      'Craft 49 Level-2 or Level-3 Locator Maps aligned cleanly on a grid centered on Spawn.',
      'Fly or ride out to chart every single tile — discovering forgotten builds and unfinished projects you forgot existed!',
      'Right-click named Banners in key locations with your maps to burn permanent color-coded map icons right onto the wall.',
      'Lock a duplicate "Historical Snapshot" map set using glass panes in a Cartography Table so you can compare it again next year.'
    ],
    materials: ['49+ Blank Maps', 'Glow Item Frames', 'Sea Lanterns', 'Cartography Table', 'Named Colored Banners', 'Glass Panes'],
    twist: 'Place matching miniature diorama models (3×3 micro-builds) on oak pedestals around the room representing each major district on the map.'
  },
  {
    id: 'copper-age-clockwork-foundry',
    title: 'Build a Living Copper Age Clockwork Golem Sorting Foundry',
    tagline: 'Combine 1.21.9 Copper Golems, Copper Chests, and oxidizing architectural tiers into a steampunk workshop that actually sorts your adventure loot.',
    minAge: 3,
    maxAge: 10,
    minRank: 2109,
    players: ['solo', 'duo', 'squad'],
    moods: ['technical', 'creative', 'chill'],
    categories: ['redstone', 'building'],
    scale: ['evening', 'mega'],
    imageKey: 'redstone-vault',
    difficulty: 'Tinkerer',
    estimatedTime: '2–4 hours',
    whyTemplate: 'Instead of sterile laggy hopper grids, a {age}-year world deserves a living workshop filled with bustling Copper Golems sorting dump-chests in a rich brass-and-verdigris hall.',
    steps: [
      'Design a multi-level Victorian foundry transitioning smoothly from fresh waxed copper at the furnace base to oxidized turquoise domes overhead.',
      'Create a central "Adventure Dump Drop" using Copper Chests where you unload messy expedition shulkers.',
      'Summon and enclose a team of Copper Golems with clean sightlines and categorized destination chests.',
      'Frame glowing blast furnaces and smoking campfire chimneys along the walls with iron bars and copper grates.',
      'Add a maintenance waxing station so you can keep key golems brisk while letting decorative statues oxidize completely into bronze museum pieces.'
    ],
    materials: ['Copper Blocks (all oxidation stages)', 'Copper Chests', 'Carved Pumpkins', 'Honeycomb', 'Blast Furnaces', 'Copper Grates'],
    twist: 'Name each Copper Golem with a job title ("Intern #3", "Chief Archivist") and give them tiny decorated break-room alcoves.'
  },
  {
    id: 'floating-happy-ghast-airship-dock',
    title: 'Construct a Sky-Pier & Happy Ghast Airship Harbor at Y=220',
    tagline: 'Build a cloud-level wooden shipyard tethered to mountain peaks where players dock harnessed Happy Ghasts for aerial building.',
    minAge: 2,
    maxAge: 10,
    minRank: 2106,
    players: ['solo', 'duo', 'squad', 'server'],
    moods: ['creative', 'adventurous', 'chill'],
    categories: ['building', 'exploration'],
    scale: ['evening', 'mega'],
    imageKey: 'hero-world',
    difficulty: 'Sky Architect',
    estimatedTime: '2–4 hours',
    whyTemplate: 'Harnessed Happy Ghasts from 1.21.6 completely transform vertical building and sightseeing — giving your {age}-year world a breathtaking new skyline hub.',
    steps: [
      'Pick a dramatic mountain peak or build a sleek beacon-lit elevator rising up to cloud level (Y=200+).',
      'Construct cantilevered spruce-and-white-wool mooring piers jutting out over the valley below.',
      'Build cushioned landing stalls with colored banners and hitching posts for multiple harnessed Happy Ghasts.',
      'Add a Cozy Sky Tavern with glass viewing floors looking straight down onto your sprawling world below.',
      'Stock a "Cloud Builder Kit" chest (scaffolding, feather falling boots, slow falling potions, spyglasses).'
    ],
    materials: ['Happy Ghast & Colored Harnesses', 'Spruce Planks', 'White & Colored Wool', 'Chains', 'Glass', 'Lanterns'],
    twist: 'Link two distant mountain peaks with a mid-air refueling buoy platform only reachable by Happy Ghast or Elytra.'
  },
  {
    id: 'pale-garden-midnight-manor',
    title: 'Build a Haunted Pale Garden Observation Manor & Creaking Trap',
    tagline: 'Harness the Creaking’s don’t-blink mechanic to build a gothic conservatory where a captive Creaking guards your secret resin vault.',
    minAge: 3,
    maxAge: 10,
    minRank: 2104,
    players: ['solo', 'duo', 'squad'],
    moods: ['adventurous', 'chaotic', 'creative'],
    categories: ['building', 'redstone', 'lore'],
    scale: ['evening', 'quick'],
    imageKey: 'lore-museum',
    difficulty: 'Gothic Designer',
    estimatedTime: '2–3 hours',
    whyTemplate: 'The Pale Garden’s desaturated palette and living Creaking Heart mechanics bring a horror-gothic vibe completely unlike anything else in a {age}-year world.',
    steps: [
      'Locate or transplant a Pale Oak grove complete with Pale Hanging Moss and Eyeblossoms that glow orange only at night.',
      'Construct a sharp-gabled Victorian Greenhouse using Pale Oak, Deepslate Tiles, Resin Bricks, and Iron Bars.',
      'Embed a live Creaking Heart inside a central glass-walled conservatory atrium so the Creaking stalks visitors whenever they look away!',
      'Wire a Resin harvesting trigger around the heart to passively produce warm orange Resin Bricks.',
      'Add a daylight-sensor chime that plays an ominous note-block chord the exact second Eyeblossoms open at dusk.'
    ],
    materials: ['Pale Oak Logs & Planks', 'Creaking Heart', 'Resin Bricks', 'Eyeblossoms', 'Daylight Detector', 'Note Blocks'],
    twist: 'Challenge a server friend to walk across the courtyard at midnight and retrieve a named emerald without breaking a single block.'
  },
  {
    id: 'ocean-monument-glass-abyss-city',
    title: 'Drain & Reclaim a Deep Ocean Monument as an Atlantean Research Dome',
    tagline: 'Don’t just build a bare guardian farm — turn a flooded Ocean Monument into a dramatic glass-domed underwater metropolis.',
    minAge: 3,
    maxAge: 10,
    minRank: 1600,
    players: ['solo', 'duo', 'squad', 'server'],
    moods: ['technical', 'creative', 'adventurous'],
    categories: ['building', 'revival', 'challenge'],
    scale: ['mega'],
    imageKey: 'deep-freeze',
    difficulty: 'Mega-Project',
    estimatedTime: '4–8 hours',
    whyTemplate: 'Many {age}-year servers have a stripped, ugly guardian farm sitting out at sea. Transforming it into an illuminated submerged sanctuary turns an eyesore into a centerpiece.',
    steps: [
      'Power up a full Conduit right above the monument so underwater work feels effortless.',
      'Build a dramatic circular ring wall of Prismarine, Copper, and Tinted Glass instead of a flat square sand perimeter.',
      'Clear interior water chambers using sponges and preserve several glowing aquarium halls where tropical fish & axolotls swim past your windows.',
      'Construct an underwater glass-tunnel rail line connecting the monument to the nearest coastline lighthouse.',
      'Place a central Prismarine Fountain & Sea Lantern Spire visible from boats passing overhead at night.'
    ],
    materials: ['Conduit & Prismarine', 'Sponges', 'Light Blue & Tinted Glass', 'Sea Lanterns', 'Oxidized Copper'],
    twist: 'Keep one controlled interior "Abyssal Tank" housing live Guardians visible right behind the glass wall of your bedroom or dining hall.'
  },
  {
    id: 'underground-lush-biosphere',
    title: 'Terraform a Bedrock-Level Mega-Cavern Into a Sunlit Fake-Sky Oasis',
    tagline: 'Transform a dark Y=-40 cavern into a surreal subterranean valley with glowing spore clouds, terraced waterfalls, and hanging lantern villages.',
    minAge: 2,
    maxAge: 10,
    minRank: 1802,
    players: ['solo', 'duo', 'squad'],
    moods: ['chill', 'creative'],
    categories: ['building', 'lore'],
    scale: ['evening', 'mega'],
    imageKey: 'wilderness',
    difficulty: 'Terraforming Artist',
    estimatedTime: '3–5 hours',
    whyTemplate: 'Surface horizons in a {age}-year world can feel crowded. Going deep underground lets you sculpt an isolated fantasy ecosystem from scratch.',
    steps: [
      'Find an enormous deepslate cheese cavern near Y=-30 with high vaulted ceilings.',
      'Blanket the cave floor with lush moss blocks, azalea bushes, dripleaf stepping stones, and meandering turquoise pools.',
      'Hang Spore Blossoms, Glow Berries, and Firefly Bushes (1.21.5+) across the ceiling so green-and-gold particles drift through the air.',
      'Build cliff-clinging timber houses suspended by iron chains and narrow wooden rope bridges spanning the chasm.',
      'Paint a "False Sky" ceiling skylight using light-blue concrete, white wool clouds, and recessed Froglights.'
    ],
    materials: ['Moss Blocks', 'Spore Blossoms', 'Glow Berries', 'Chains', 'Spruce Wood', 'Froglights'],
    twist: 'Ban all visible torches — light 100% of the biosphere organically with glow berries, moss-covered froglights, azalea lanterns, and amethyst.'
  },
  {
    id: 'server-courtroom-and-newspaper',
    title: 'Launch a Server Gazette Printing Press & Dramatic Courthouse',
    tagline: 'Build a bustling town-square Newspaper Office & Courthouse where players publish weekly in-game Books & Quills covering server drama.',
    minAge: 3,
    maxAge: 10,
    minRank: 1900,
    players: ['duo', 'squad', 'server'],
    moods: ['chaotic', 'nostalgic', 'creative'],
    categories: ['lore', 'minigames', 'building'],
    scale: ['quick', 'evening'],
    imageKey: 'server-plaza',
    difficulty: 'Social Catalyst',
    estimatedTime: '1.5–2.5 hours',
    whyTemplate: 'Nothing revives a sleepy {age}-year multiplayer server faster than playful politics, front-page gossip, and mock courtroom trials over stolen sheep.',
    steps: [
      'Build a cozy downtown Press Office with lecterns, decorative printing-press pistons, dye barrels, and a front newsstand.',
      'Write Issue #1 of your Server Gazette in a Book & Quill: cover recent builds, mysterious pranks, classified ads, and a weather forecast.',
      'Copy 8 editions in a crafting grid and place them in a free "Take a Paper" barrel right beside Spawn.',
      'Construct a wood-paneled Server Courthouse across the street with a judge’s gavel bell, jury bench, and glass witness stand.',
      'Add an anonymous "Tip-Off & Accusation Drop Box" hopper outside the door.'
    ],
    materials: ['Book and Quill', 'Lecterns', 'Chiseled Bookshelves', 'Dark Oak & Quartz', 'Bell', 'Barrels'],
    twist: 'Include a real "Build of the Week" review section and secretly award a golden apple trophy on the winner’s doorstep.'
  },
  {
    id: 'one-chunk-vertical-masterpiece',
    title: 'The Single-Chunk (16×16) Vertical Civilization Challenge',
    tagline: 'Limit yourself to ONE exact 16×16 chunk from bedrock to build height — packing 8 distinct themed floors into a breathtaking skyscraper.',
    minAge: 2,
    maxAge: 10,
    minRank: 1802,
    players: ['solo', 'duo', 'squad'],
    moods: ['creative', 'technical', 'chill'],
    categories: ['challenge', 'building'],
    scale: ['evening', 'mega'],
    imageKey: 'hero-world',
    difficulty: 'Precision Builder',
    estimatedTime: '2–4 hours',
    whyTemplate: 'Unlimited space causes choice paralysis in a {age}-year world. Constraining yourself to a razor-sharp 16×16 vertical footprint sparks incredible creative density.',
    steps: [
      'Toggle chunk borders (F3+G on Java, or count 16×16 on Bedrock) and outline a single chunk with crisp stone markers.',
      'Plan stacked thematic eras from bottom to top: Bedrock Crypt -> Deepslate Foundry -> Lush Hanging Garden -> Library -> Observatory Spire.',
      'Ensure EVERY single block stays strictly inside the 16×16 column — zero overhang cheating!',
      'Connect all floors with a spiral glass staircase wrapping a dual water-bubble elevator core.',
      'Crown the roof with a beacon beam and rooftop campfire garden.'
    ],
    materials: ['Mixed Era Palettes', 'Soul Sand & Magma Blocks', 'Glass', 'Lanterns', 'Scaffolding'],
    twist: 'If playing with friends, assign adjacent 16×16 chunks side-by-side and build a vertical Cyberpunk/Medieval skyline connected by skybridges!'
  },
  {
    id: 'trial-chamber-gladiator-gauntlet',
    title: 'Convert an Entire Trial Chamber Into a Timed Ominous Gladiator Arena',
    tagline: 'Drink Bad Omen, strip away the cobwebs, and customize a real Trial Chamber with spectator booths, Wind Charge jump pads, and gear-lock loadouts.',
    minAge: 2,
    maxAge: 10,
    minRank: 2100,
    players: ['solo', 'duo', 'squad', 'server'],
    moods: ['adventurous', 'chaotic', 'technical'],
    categories: ['exploration', 'minigames', 'challenge'],
    scale: ['quick', 'evening'],
    imageKey: 'redstone-vault',
    difficulty: 'Combat Master',
    estimatedTime: '1.5–2.5 hours',
    whyTemplate: 'Trial Spawners reset every 30 minutes — turning a Trial Chamber into a replayable PvE colosseum gives your {age}-year world endless endgame combat thrills.',
    steps: [
      'Locate an intact Trial Chamber and construct an impressive Nether-linked "Gladiator Locker Room" at the entrance.',
      'Stock 4 identical "Fair Fight" armor stands (e.g. unenchanted Iron Armor, Mace, 16 Wind Charges, Shield, Cooked Beef) so late-game Netherite doesn’t trivialize it.',
      'Add glass spectator walkways overlooking the main atrium and Breeze rooms.',
      'Stock an Ominous Bottle brewing/storage alcove so every run is high-stakes Ominous Mode.',
      'Install a winner’s podium displaying Heavy Cores, Bolt Armor Trims, and fastest clear times.'
    ],
    materials: ['Ominous Bottles', 'Wind Charges', 'Armor Stands', 'Tuff Bricks', 'Copper Bulbs', 'Glass'],
    twist: 'Try a "Mace & Wind Charge Only" clear — zero swords, zero bows, pure vertical smash combos!'
  },
  {
    id: 'nether-roof-grand-central',
    title: 'Reimagine Your Nether Transit as a Living "Grand Central" Art Deco Station',
    tagline: 'Replace bare packed-ice tunnels with a vaulted basalt-and-gold train concourse featuring departure boards, waiting lounges, and themed biome portals.',
    minAge: 2,
    maxAge: 9,
    minRank: 1605,
    players: ['solo', 'duo', 'squad', 'server'],
    moods: ['creative', 'technical', 'chill'],
    categories: ['building', 'revival'],
    scale: ['evening', 'mega'],
    imageKey: 'lore-museum',
    difficulty: 'Grand Architect',
    estimatedTime: '2–5 hours',
    whyTemplate: 'You pass through your Nether hub every single session in a {age}-year world. Turning that utilitarian hallway into a jaw-dropping architectural showpiece elevates every future login.',
    steps: [
      'Design a symmetrical vaulted rotunda using Polished Blackstone, Quartz Pillars, Gold Blocks, and Crimson/Warped accents.',
      'Create a dramatic "Departure Board" wall using Hanging Signs & Colored Banners showing coordinates and travel times to every district.',
      'Frame each portal wing to visually preview its Overworld destination (ice bricks for Deep Freeze, sandstone for Desert, moss for Lush Valley).',
      'Upgrade boat-ice lanes with sleek button-proof guardrails and recessed froglight runway strips.',
      'Add a "Traveler’s Pit Stop" vending corner stocked with spare boats, fire resistance potions, and rockets.'
    ],
    materials: ['Polished Blackstone', 'Quartz Pillars', 'Blue/Packed Ice', 'Gold Blocks', 'Froglights', 'Hanging Signs'],
    twist: 'Include a real redstone departure bell that chimes whenever a boat crosses the threshold out of the main station.'
  },
  {
    id: 'sculk-music-step-garden',
    title: 'Compose a Walking Sculk-Sensor Musical Zen Garden',
    tagline: 'Hide tuned Note Blocks under moss paths linked to Sculk Sensors so walking through your garden plays a gentle pentatonic melody with every footstep.',
    minAge: 2,
    maxAge: 10,
    minRank: 1904,
    players: ['solo', 'duo'],
    moods: ['chill', 'creative', 'technical'],
    categories: ['redstone', 'building'],
    scale: ['quick', 'evening'],
    imageKey: 'wilderness',
    difficulty: 'Sound Designer',
    estimatedTime: '1–2 hours',
    whyTemplate: 'A serene, zero-stress 60-minute project that brings genuine audio magic to a quiet corner of your {age}-year world.',
    steps: [
      'Sculpt a tranquil Japanese-style garden with a cherry grove (1.20+), koi pond, stone lanterns, and mossy stepping stones.',
      'Bury Sculk Sensors 2 blocks beneath alternating path stones, muffled on the sides with Wool so they only hear footsteps directly overhead.',
      'Connect each sensor to Note Blocks resting on Gold (bell), Packed Ice (chime), or Clay (flute) tuned to a C-major pentatonic scale (zero bad notes!).',
      'Add a cozy tea pavilion overlooking the pond with a campfire kettle and cushioned seating.',
      'Stroll slowly across the path at twilight to test and refine the musical cadence.'
    ],
    materials: ['Sculk Sensors', 'Note Blocks', 'Wool Blocks', 'Gold / Packed Ice / Clay', 'Cherry Saplings', 'Moss'],
    twist: 'Wire a toggle switch inside the tea pavilion that flips the garden from "Peaceful Chimes" mode to "Spooky Cave Ambience" mode using mob heads on note blocks!'
  },
  // === 1-3 YEAR FRESH & ESTABLISHED WORLD QUESTS ===
  {
    id: 'cliffside-viaduct-and-windmill',
    title: 'Span a River Valley With a Monumental Stone Viaduct & Working Mill',
    tagline: 'Connect two hilltops with arched masonry bridges, cascading waterfalls, and terraced golden wheat fields below.',
    minAge: 1,
    maxAge: 4,
    minRank: 1600,
    players: ['solo', 'duo', 'squad'],
    moods: ['chill', 'creative'],
    categories: ['building'],
    scale: ['evening', 'mega'],
    imageKey: 'hero-world',
    difficulty: 'Classic Craft',
    estimatedTime: '2–3 hours',
    whyTemplate: 'Early in a {age}-year world, building one bold structural landmark instantly anchors your entire region and sets a high visual bar for everything you build next.',
    steps: [
      'Pick a scenic river gorge between two elevated hills near your main base.',
      'Plot repeating 7-block-wide stone brick arches with recessed pillars dipping down into the riverbed.',
      'Texture the masonry with mossy stone bricks, cracked bricks, and cobblestone near the waterline.',
      'Crown the western hill with a tall timber-and-wool Windmill surrounded by stepped terraced wheat fields.',
      'Line the viaduct deck with lantern posts and small viewing balconies.'
    ],
    materials: ['Stone Bricks', 'Mossy & Cracked Bricks', 'Spruce & Oak Timber', 'White Wool', 'Lanterns'],
    twist: 'Hollow out the viaduct’s central pillar to conceal a hidden boat dock and secret enchanting study right at river level.'
  },
  {
    id: 'themed-villager-market-bazaar',
    title: 'Replace Your Trading Box With a Bustling Open-Air Harbor Bazaar',
    tagline: 'Free your villagers from 1×1 cobble stalls and build distinct artisan shops (Blacksmith, Cartographer, Apothecary, Bakery) around a fountain.',
    minAge: 1,
    maxAge: 5,
    minRank: 1600,
    players: ['solo', 'duo', 'squad'],
    moods: ['creative', 'chill', 'technical'],
    categories: ['building', 'revival'],
    scale: ['evening', 'mega'],
    imageKey: 'server-plaza',
    difficulty: 'Town Planner',
    estimatedTime: '2–4 hours',
    whyTemplate: 'Moving from cramped starter trading cages into a real, walkable market square transforms a {age}-year world from "survival grind" into a living place you love logging into.',
    steps: [
      'Lay out a curved cobblestone & gravel plaza centered on a tiered stone fountain or lighthouse dock.',
      'Design 4–6 miniature themed stalls (Smithy with lava forge, Library with chiseled shelves, Fisherman pier, Alchemist tent).',
      'Secure each shopfront subtly with trapdoors, carpets, or counters so villagers stay safely behind their desks without ugly bars.',
      'Illuminate the plaza with strung lantern garlands and colorful wool canopies.',
      'Add an automatic bell & iron golem patrol path to keep raids and night mobs at bay.'
    ],
    materials: ['Workstation Blocks', 'Colorful Wool', 'Spruce Trapdoors', 'Cobblestone & Gravel', 'Lanterns', 'Barrels'],
    twist: 'Give every shopkeeper a custom renamed sign ("Barnaby’s Mending & Books") and display their signature trade item in a glowing frame.'
  },
  {
    id: 'deep-slate-vault-bunker',
    title: 'Carve a Blast-Proof Automated Storage Vault & Trophy Rotunda',
    tagline: 'Build a clean categorized item-sorting core ringed by armor-trim alcoves and a one-click expedition restock station.',
    minAge: 1,
    maxAge: 4,
    minRank: 1802,
    players: ['solo', 'duo', 'squad'],
    moods: ['technical', 'chill'],
    categories: ['redstone', 'building'],
    scale: ['evening', 'mega'],
    imageKey: 'redstone-vault',
    difficulty: 'Organizer Pro',
    estimatedTime: '2–4 hours',
    whyTemplate: 'Solving storage clutter early in a {age}-year world saves dozens of hours later and turns gearing up for adventures into a 10-second ritual.',
    steps: [
      'Excavate a circular deepslate-and-copper vault hall with a dramatic piston vault door entrance.',
      'Build 24–36 modular impulseSV-style item-sorter slices for your highest-volume blocks (stone, wood, ores, mob drops) plus a bulk overflow silo.',
      'Install a "Quick Adventure Kit" dispenser bar on the exit wall that drops rockets, food, torches, and pearls at one button press.',
      'Place 4 Armor Stand alcoves displaying different Armor Trim combinations as you collect them.',
      'Add a central crafting island with ender chest, anvil, stonecutter, and shulker unloader.'
    ],
    materials: ['Chests & Hoppers', 'Comparators & Redstone', 'Deepslate Bricks', 'Copper Blocks', 'Item Frames'],
    twist: 'Wire a secret floor piston inside the central crafting island that reveals a hidden Beacon power-selector chamber.'
  },
  {
    id: 'overworld-boss-and-structure-bingo',
    title: 'Run a 90-Minute "3×3 Survival Bingo" Race Across Your World',
    tagline: 'Draft 9 quirky objectives — craft a Suspicious Stew, tame a Sniffer or Frostbite encounter, find an Armor Trim — and race the clock.',
    minAge: 1,
    maxAge: 10,
    minRank: 2000,
    players: ['solo', 'duo', 'squad', 'server'],
    moods: ['chaotic', 'adventurous'],
    categories: ['challenge', 'minigames', 'exploration'],
    scale: ['quick'],
    imageKey: 'server-plaza',
    difficulty: 'Fast & Chaotic',
    estimatedTime: '45–90 minutes',
    whyTemplate: 'Even in a {age}-year world, a timed sprint with fresh randomized goals forces spontaneous detours and hilarious close calls in under an hour.',
    steps: [
      'Build a quick 3×3 item-frame "Bingo Board" in your town square displaying 9 oddball target items (e.g., Sponge, Heart of the Sea, Goat Horn, Spyglass, Honey Bottle, Cake, Prismarine Shard, Name Tag, Music Disc).',
      'Agree on the golden rule: EVERY item must be gathered fresh from scratch — zero pulling from storage chests!',
      'Start a 60-minute timer and scatter in different directions (or challenge yourself Solo for a full blackout).',
      'First player to complete a row, column, or diagonal slams the Spawn Bell and places their items in the frame.',
      'Display the winner’s head/banner atop the Bingo Board until the next rematch.'
    ],
    materials: ['9 Item Frames', 'Signs', 'Bell', 'Fresh Survival Inventory'],
    twist: 'Add a wild center square: "Bring back a live hostile mob in a boat to Spawn Plaza" for maximum multiplayer chaos.'
  },
  {
    id: 'ancient-city-silent-heist',
    title: 'Execute a Zero-Armor "Silent Heist" Through an Ancient City',
    tagline: 'Slip into the Deep Dark armed ONLY with stacks of wool, snowballs, and Swift Sneak to loot every chest without spawning the Warden once.',
    minAge: 1,
    maxAge: 8,
    minRank: 1904,
    players: ['solo', 'duo', 'squad'],
    moods: ['adventurous', 'chaotic'],
    categories: ['challenge', 'exploration'],
    scale: ['quick', 'evening'],
    imageKey: 'deep-freeze',
    difficulty: 'High Tension',
    estimatedTime: '45–90 minutes',
    whyTemplate: 'A {age}-year world can feel too safe when you’re invincible in Protection IV Netherite. Dropping armor for a pure stealth heist brings back heart-pounding adrenaline.',
    steps: [
      'Locate an untouched Ancient City and leave your heavy armor at the entrance camp (keep only Swift Sneak leggings if desired).',
      'Pack 4 stacks of wool, snowballs (to distract sensors away from chests), night vision potions, and hoes.',
      'Blanket every loot chest perimeter in wool before opening and disarm shriekers silently.',
      'Aim to extract Silence Armor Trim, Echo Shards, and Disc 5 fragments with ZERO Warden spawns.',
      'If a Warden emerges, NO killing it — survive strictly via snowball diversions and vertical escapes.'
    ],
    materials: ['4+ Stacks Wool', 'Snowballs', 'Night Vision Potions', 'Hoe', 'Torches'],
    twist: 'Bonus Victory: Light up the entire central portal frame of the Ancient City with Soul Lanterns and claim it as a secret subterranean base.'
  },
  {
    id: 'cozy-floating-lantern-fishing-pier',
    title: 'Build a Relaxing Foggy-Bay Lighthouse, Pier & Boat Fleet',
    tagline: 'Unwind with a low-stress coastal build featuring bobbing sailboats, a rotating redstone lighthouse beacon, and a rainy-day fishing shack.',
    minAge: 1,
    maxAge: 10,
    minRank: 1600,
    players: ['solo', 'duo'],
    moods: ['chill', 'creative', 'nostalgic'],
    categories: ['building'],
    scale: ['quick', 'evening'],
    imageKey: 'hero-world',
    difficulty: 'Relaxed Build',
    estimatedTime: '1–2 hours',
    whyTemplate: 'Sometimes after {age} years you don’t want an intense project — you want lo-fi Minecraft music, warm lanterns, and a cozy seaside spot to watch the sun set.',
    steps: [
      'Pick a dramatic coastal headland or rocky sea stack overlooking deep ocean.',
      'Build a striped red-and-white terracotta/quartz Lighthouse with a revolving observer-and-redstone-lamp beacon at the top.',
      'Extend a weathered oak-and-spruce pier down into the bay with dangling barrels, fish drying racks, and hanging lanterns.',
      'Construct 2 tiny moored sailboats with puffed white wool sails and a glowing campfire dockside bench.',
      'Add a cozy Jukebox shack playing calm discs while you fish or organize maps.'
    ],
    materials: ['Red & White Concrete/Terracotta', 'Spruce Wood', 'Redstone Lamps & Observers', 'Lanterns', 'Campfires'],
    twist: 'Place a secret underwater treasure cove right beneath the pier lit by sea pickles and sunken barrels.'
  }
];

const MOOD_LABELS = {
  chill: 'Chill & Cozy',
  creative: 'Creative & Artistic',
  technical: 'Technical & Grind',
  adventurous: 'Adventurous & Dangerous',
  chaotic: 'Chaotic & Social',
  nostalgic: 'Nostalgic & Lore-Driven'
};

const CATEGORY_LABELS = {
  any: 'Any / Surprise Mix',
  building: 'Building & Architecture',
  redstone: 'Redstone & Automation',
  exploration: 'Exploration & Combat',
  lore: 'Lore & Worldbuilding',
  minigames: 'Mini-Games & Server Events',
  revival: 'Old-Base Revival',
  challenge: 'Wild Challenges'
};

const PLAYER_LABELS = {
  solo: 'Solo (1 Player)',
  duo: 'Duo (2 Players)',
  squad: 'Small Squad (3–5 Players)',
  server: 'Full Server (6+ Players)'
};

const SCALE_LABELS = {
  quick: 'Quick Session (30–60m)',
  evening: 'Evening Project (2–3h)',
  mega: 'Multi-Day Mega Project'
};

function pickVersionFeatureHook(versionMeta, edition) {
  const features = Array.isArray(versionMeta?.features) && versionMeta.features.length > 0
    ? versionMeta.features
    : ['Modern Minecraft mechanics'];
  return {
    versionId: versionMeta?.id || (edition === 'bedrock' ? '26.70' : '26.4'),
    dropName: versionMeta?.dropName || 'Deep Freeze',
    features: features.slice(0, 4),
    headline: versionMeta?.headline || ''
  };
}

function adaptQuestForContext(template, params, versionMeta) {
  const { worldAge, players, mood, category, edition, version, customNote } = params;
  const era = getEraForAge(worldAge);
  const vInfo = pickVersionFeatureHook(versionMeta, edition);

  const ageText = worldAge >= 10 ? '10+ year' : `${worldAge}-year`;
  let whyItFits = template.whyTemplate
    .replace(/\{age\}/g, ageText)
    .replace(/\{version\}/g, `${edition === 'bedrock' ? 'Bedrock' : 'Java'} ${vInfo.versionId}`);

  if (players === 'server' || players === 'squad') {
    whyItFits += ` Designed to scale naturally for your ${PLAYER_LABELS[players].toLowerCase()} crew so everyone can own a slice of the build or event.`;
  } else if (players === 'duo') {
    whyItFits += ' Ideal for a 2-player session — one player can tackle exterior architecture/exploration while the other wires mechanics or interiors.';
  }

  if (customNote && customNote.trim()) {
    whyItFits += ` Adapted around your server note: "${customNote.trim().slice(0, 110)}".`;
  }

  // Blend version-specific highlight into steps if the quest doesn't already mention the chosen drop
  const steps = [...template.steps];
  const alreadyMentionsDrop = steps.some((s) => s.toLowerCase().includes(vInfo.dropName.toLowerCase()) || s.includes(vInfo.versionId));
  const versionFeatures = [];

  if (alreadyMentionsDrop) {
    versionFeatures.push(...vInfo.features.slice(0, 3));
  } else {
    const featuredMechanic = vInfo.features[0];
    versionFeatures.push(`${vInfo.versionId} (${vInfo.dropName}): ${featuredMechanic}`);
    if (vInfo.features[1]) versionFeatures.push(vInfo.features[1]);
    steps.push(
      `Signature ${vInfo.versionId} "${vInfo.dropName}" Touch: Incorporate ${featuredMechanic}${vInfo.features[1] ? ` or ${vInfo.features[1]}` : ''} directly into the build so it showcases your current Minecraft version.`
    );
  }

  return {
    id: `${template.id}-${Date.now().toString(36).slice(-4)}-${Math.random().toString(36).slice(2, 5)}`,
    templateId: template.id,
    title: template.title,
    tagline: template.tagline,
    worldAge,
    eraLabel: era.label,
    eraBadge: era.badge,
    players,
    mood: mood || template.moods[0],
    category: category === 'any' ? template.categories[0] : category,
    edition,
    version: vInfo.versionId,
    dropName: vInfo.dropName,
    whyItFits,
    twist: template.twist,
    estimatedTime: template.estimatedTime,
    difficulty: template.difficulty,
    imageKey: template.imageKey,
    steps,
    versionFeatures,
    materials: template.materials,
    sourceMode: 'live_web_engine',
    webSources: [
      {
        title: `Mojang ${edition === 'bedrock' ? 'Bedrock' : 'Java'} ${vInfo.versionId} — ${vInfo.dropName}`,
        url: `https://minecraft.wiki/w/${encodeURIComponent(versionMeta?.wikiTitle || `Java_Edition_${vInfo.versionId}`)}`
      }
    ]
  };
}

function generateWithCuratedWebEngine(params, versionMeta, excludeTitles = []) {
  const { worldAge, players, mood, category, scale, edition, version, customNote, surprise } = params;
  const targetRank = computeVersionRank(version, edition);
  const excludeLower = new Set(excludeTitles.map((t) => String(t).toLowerCase().trim()));
  const noteTokens = String(customNote || '')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 4);

  // Strict version gating: never recommend quests requiring blocks/mobs newer than selected version!
  const eligible = QUEST_CATALOG.filter((q) => q.minRank <= targetRank);

  const scored = eligible.map((q) => {
    let score = 10;

    // Exclude already-completed / recently shown quests strongly
    if (excludeLower.has(q.title.toLowerCase())) {
      score -= 100;
    }

    // World Age alignment — heavily enforce veteran non-obviousness for 5+ year worlds!
    if (worldAge >= q.minAge && worldAge <= q.maxAge) {
      score += 24;
      // Extra reward for veteran-native quests when worldAge >= 5
      if (worldAge >= 5 && q.minAge >= 4) score += 16;
      if (worldAge <= 2 && q.minAge <= 2) score += 12;
    } else {
      const dist = worldAge < q.minAge ? q.minAge - worldAge : worldAge - q.maxAge;
      score -= dist * 8;
    }

    // Version freshness bonus: reward quests built specifically around recent drops!
    if (targetRank >= 2600 && q.minRank >= 2600) score += 14;
    else if (targetRank >= 2100 && q.minRank >= 2100) score += 7;

    if (!surprise) {
      if (q.players.includes(players)) score += 15;
      if (mood && q.moods.includes(mood)) score += 16;
      if (category && category !== 'any' && q.categories.includes(category)) score += 22;
      if (scale && q.scale.includes(scale)) score += 10;
    } else {
      // Surprise mode still respects world age & version, but shakes up moods/categories!
      if (q.players.includes(players)) score += 8;
      score += Math.random() * 28;
    }

    // Respect negative notes like "already have a trading hall / nether hub / iron farm"
    if (noteTokens.length > 0) {
      const hay = `${q.title} ${q.tagline} ${q.steps.join(' ')}`.toLowerCase();
      const mentionsAlready = /already|have|done|bored of|skip|no /.test(String(customNote || '').toLowerCase());
      for (const tok of noteTokens) {
        if (hay.includes(tok)) {
          score += mentionsAlready ? -18 : 10;
        }
      }
    }

    // Gentle jitter for fresh rerolls
    score += Math.random() * 9;
    return { q, score };
  });

  scored.sort((a, b) => b.score - a.score);

  // Pick 3 distinct quests with visual/category variety
  const chosen = [];
  const usedIds = new Set();
  for (const item of scored) {
    if (usedIds.has(item.q.id)) continue;
    chosen.push(item.q);
    usedIds.add(item.q.id);
    if (chosen.length === 3) break;
  }

  return chosen.map((tpl) => adaptQuestForContext(tpl, params, versionMeta));
}

async function generateWithGeminiAI(params, versionMeta, wikiSpotlight, excludeTitles, apiKey) {
  const { worldAge, players, mood, category, scale, edition, version, customNote, surprise } = params;
  const era = getEraForAge(worldAge);
  const editionLabel = edition === 'bedrock' ? 'Minecraft: Bedrock Edition' : 'Minecraft: Java Edition';

  const systemPrompt = [
    'You are CraftQuest, an expert Minecraft veteran world-architect and survival server designer.',
    'Generate 3 genuinely creative, concrete, playable Minecraft project blueprints tailored to the player’s exact world age, player count, mood, focus, and Minecraft version.',
    `CRITICAL WORLD AGE RULE: The player’s world is ${worldAge >= 10 ? '10+ years' : `${worldAge} years`} old (${era.label}).`,
    `STRICTLY FORBIDDEN CLICHÉS for this age: ${era.blockedCliches.join('; ')}.`,
    worldAge >= 5
      ? 'For 5+ year old worlds, assume the player ALREADY has full Netherite, Elytra, beacons, villager halls, shulker walls, and standard farms. Suggest UNEXPECTED, memorable, lore-rich, interactive, renovation, or playful projects that breathe new life into an ancient world!'
      : 'Match the sophistication and scale realistically to this world age without boring tutorials.',
    `CRITICAL VERSION RULE: The target game is ${editionLabel} ${version} (${versionMeta?.dropName || 'Latest'}).`,
    `Verified features available in ${version}: ${(versionMeta?.features || []).join('; ')}.`,
    'NEVER invent fake blocks or mobs, and NEVER suggest features that were released AFTER the selected version.',
    excludeTitles.length > 0 ? `DO NOT repeat or closely duplicate these already-seen quests: ${excludeTitles.slice(0, 18).join(' | ')}.` : '',
    'Respond ONLY with valid JSON (no markdown fences) matching this exact structure:',
    '{"quests":[{"title":"...","tagline":"...","whyItFits":"...","twist":"...","estimatedTime":"...","difficulty":"...","imageKey":"hero-world|deep-freeze|redstone-vault|server-plaza|wilderness|lore-museum","steps":["step 1","step 2","step 3","step 4","step 5"],"versionFeatures":["feature 1","feature 2"],"materials":["item 1","item 2","item 3","item 4","item 5"]}]}'
  ]
    .filter(Boolean)
    .join('\n');

  const userPrompt = [
    `Mode: ${surprise ? 'SURPRISE ME — roll 3 wildly unexpected, delightfully varied ideas!' : 'Tailored to filters below'}`,
    `Minecraft Edition & Version: ${editionLabel} ${version} (${versionMeta?.dropName || ''})`,
    `Live Release Notes Context: ${versionMeta?.headline || ''} ${wikiSpotlight?.extract ? `Wiki: ${wikiSpotlight.extract.slice(0, 260)}` : ''}`,
    `World Age: ${worldAge >= 10 ? '10+ years' : `${worldAge} years`} (${era.label})`,
    `Players Online: ${PLAYER_LABELS[players] || players}`,
    `Current Mood: ${surprise ? 'Wildcard surprise' : MOOD_LABELS[mood] || mood}`,
    `Project Focus: ${surprise ? 'Wildcard surprise across categories' : CATEGORY_LABELS[category] || category}`,
    `Session Scale: ${SCALE_LABELS[scale] || scale}`,
    customNote ? `Player Server Context Note: ${customNote}` : ''
  ]
    .filter(Boolean)
    .join('\n');

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 16000);

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [{ text: `${systemPrompt}\n\n---\n\n${userPrompt}` }]
          }
        ],
        tools: [{ google_search: {} }],
        generationConfig: {
          temperature: surprise ? 1.05 : 0.85,
          maxOutputTokens: 2400
        }
      })
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`Gemini API HTTP ${res.status}: ${errText.slice(0, 140)}`);
    }

    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts
      ?.map((p) => p.text || '')
      .join('\n')
      .trim();

    if (!rawText) throw new Error('Empty AI response');

    // Strip any accidental markdown code fences
    const jsonStr = rawText.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
    const startIdx = jsonStr.indexOf('{');
    const endIdx = jsonStr.lastIndexOf('}');
    if (startIdx === -1 || endIdx === -1) throw new Error('No JSON object in AI output');

    const parsed = JSON.parse(jsonStr.slice(startIdx, endIdx + 1));
    if (!Array.isArray(parsed.quests) || parsed.quests.length === 0) {
      throw new Error('Malformed quests array');
    }

    const groundingChunks = data?.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const webSources = groundingChunks
      .filter((c) => c?.web?.uri)
      .slice(0, 3)
      .map((c) => ({
        title: c.web.title || 'Live Web Source',
        url: c.web.uri
      }));

    const validImageKeys = new Set(['hero-world', 'deep-freeze', 'redstone-vault', 'server-plaza', 'wilderness', 'lore-museum']);

    return parsed.quests.slice(0, 3).map((q, idx) => ({
      id: `ai-${Date.now().toString(36)}-${idx}`,
      title: String(q.title || 'Untitled Server Quest').slice(0, 135),
      tagline: String(q.tagline || '').slice(0, 290),
      worldAge,
      eraLabel: era.label,
      eraBadge: era.badge,
      players,
      mood: mood || 'creative',
      category: category === 'any' ? 'building' : category,
      edition,
      version,
      dropName: versionMeta?.dropName || version,
      whyItFits: String(q.whyItFits || '').slice(0, 580),
      twist: String(q.twist || '').slice(0, 380),
      estimatedTime: String(q.estimatedTime || '2–3 hours').slice(0, 55),
      difficulty: String(q.difficulty || 'Veteran Craft').slice(0, 35),
      imageKey: validImageKeys.has(q.imageKey) ? q.imageKey : era.imageKey,
      steps: Array.isArray(q.steps) ? q.steps.slice(0, 6).map((s) => String(s).slice(0, 260)) : [],
      versionFeatures: Array.isArray(q.versionFeatures) ? q.versionFeatures.slice(0, 6).map((s) => String(s).slice(0, 120)) : [],
      materials: Array.isArray(q.materials) ? q.materials.slice(0, 10).map((s) => String(s).slice(0, 80)) : [],
      sourceMode: 'ai_web',
      webSources: webSources.length > 0 ? webSources : [{ title: `Minecraft Wiki: ${version}`, url: wikiSpotlight?.wikiUrl || 'https://minecraft.wiki' }]
    }));
  } finally {
    clearTimeout(timer);
  }
}

export async function generateQuestPack(params, { versionMeta, wikiSpotlight, excludeTitles = [], geminiApiKey = '' } = {}) {
  const safeParams = {
    worldAge: Math.max(1, Math.min(10, parseInt(params.worldAge, 10) || 6)),
    players: ['solo', 'duo', 'squad', 'server'].includes(params.players) ? params.players : 'solo',
    mood: MOOD_LABELS[params.mood] ? params.mood : 'creative',
    category: CATEGORY_LABELS[params.category] ? params.category : 'any',
    scale: SCALE_LABELS[params.scale] ? params.scale : 'evening',
    edition: params.edition === 'bedrock' ? 'bedrock' : 'java',
    version: String(params.version || versionMeta?.id || '26.4').slice(0, 32),
    customNote: String(params.customNote || '').slice(0, 240),
    surprise: Boolean(params.surprise)
  };

  // Try Live Gemini AI + Google Search Grounding if API key is provided (server env or user settings)
  const effectiveKey = String(geminiApiKey || process.env.GEMINI_API_KEY || '').trim();
  let aiWarning = null;

  if (effectiveKey) {
    try {
      const aiQuests = await generateWithGeminiAI(safeParams, versionMeta, wikiSpotlight, excludeTitles, effectiveKey);
      return {
        quests: aiQuests,
        engineUsed: 'ai_web',
        era: getEraForAge(safeParams.worldAge),
        appliedFilters: safeParams,
        aiWarning: null
      };
    } catch (err) {
      console.warn('[questEngine] Gemini AI fallback triggered:', err.message);
      aiWarning = 'AI web grounding temporarily unavailable — switched seamlessly to the Live Version Quest Engine.';
    }
  }

  const quests = generateWithCuratedWebEngine(safeParams, versionMeta, excludeTitles);
  return {
    quests,
    engineUsed: 'live_web_engine',
    era: getEraForAge(safeParams.worldAge),
    appliedFilters: safeParams,
    aiWarning
  };
}
