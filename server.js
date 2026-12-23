import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initializeApp as initializeAdminApp, getApps } from 'firebase-admin/app';
import { getAuth as getAdminAuth } from 'firebase-admin/auth';
import { getFirestore as getAdminFirestore } from 'firebase-admin/firestore';
import { getMinecraftVersions, fetchWikiSpotlight } from './lib/minecraftVersions.js';
import {
  generateQuestPack,
  generateQuestImage,
  testGeminiConnection,
  WORLD_AGE_ERAS
} from './lib/questEngine.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const firebaseConfigPath = path.join(__dirname, 'firebase-applet-config.json');
const firebaseConfig = JSON.parse(fs.readFileSync(firebaseConfigPath, 'utf8'));

let adminApp = null;
let adminDb = null;
let adminAuth = null;

try {
  adminApp = getApps().length
    ? getApps()[0]
    : initializeAdminApp({ projectId: firebaseConfig.projectId });
  adminDb = getAdminFirestore(adminApp, firebaseConfig.firestoreDatabaseId);
  adminAuth = getAdminAuth(adminApp);
} catch (err) {
  console.warn('[server] Firebase Admin initialized in fallback mode:', err.message);
}

const app = express();
app.use(express.json({ limit: '128kb' }));

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    hasServerAiKey: Boolean(process.env.GEMINI_API_KEY),
    timestamp: new Date().toISOString()
  });
});

app.get('/api/eras', (_req, res) => {
  res.json({ eras: WORLD_AGE_ERAS });
});

app.get('/api/minecraft/versions', async (req, res) => {
  try {
    const edition = req.query.edition === 'bedrock' ? 'bedrock' : 'java';
    const forceRefresh = req.query.refresh === '1';
    const data = await getMinecraftVersions(edition, { forceRefresh, adminDb });
    res.json(data);
  } catch (err) {
    console.error('[api/minecraft/versions]', err);
    res.status(500).json({ error: 'Unable to load Minecraft version catalog.' });
  }
});

app.get('/api/minecraft/wiki-spotlight', async (req, res) => {
  try {
    const edition = req.query.edition === 'bedrock' ? 'bedrock' : 'java';
    const versionId = String(req.query.version || '').trim();
    const catalog = await getMinecraftVersions(edition, { adminDb });
    const versionMeta = catalog.versions.find((v) => v.id === versionId) || catalog.versions[0];
    const spotlight = await fetchWikiSpotlight(versionMeta);
    res.json({ version: versionMeta, spotlight, source: catalog.source });
  } catch (err) {
    console.error('[api/minecraft/wiki-spotlight]', err);
    res.status(500).json({ error: 'Unable to fetch version spotlight.' });
  }
});

app.post('/api/ai/test', async (req, res) => {
  try {
    const userGeminiKey = typeof req.headers['x-gemini-api-key'] === 'string'
      ? req.headers['x-gemini-api-key'].trim()
      : '';
    const result = await testGeminiConnection(userGeminiKey);
    res.json(result);
  } catch (err) {
    console.error('[api/ai/test]', err);
    res.status(500).json({ ok: false, message: 'Failed to test Gemini connection.' });
  }
});

app.post('/api/quests/generate', async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const edition = body.edition === 'bedrock' ? 'bedrock' : 'java';

    const catalog = await getMinecraftVersions(edition, { adminDb });
    const requestedVersion = String(body.version || catalog.latestRelease || '').trim();
    const versionMeta = catalog.versions.find((v) => v.id === requestedVersion) || catalog.versions[0];

    const excludeTitles = Array.isArray(body.excludeTitles)
      ? body.excludeTitles.slice(0, 30).map((t) => String(t))
      : [];

    const authHeader = req.headers.authorization || '';
    if (authHeader.startsWith('Bearer ') && adminAuth && adminDb) {
      const idToken = authHeader.slice(7).trim();
      try {
        const decoded = await adminAuth.verifyIdToken(idToken);
        const snap = await adminDb
          .collection('quests')
          .where('ownerId', '==', decoded.uid)
          .limit(40)
          .get();
        snap.forEach((doc) => {
          const title = doc.data()?.title;
          if (title) excludeTitles.push(String(title));
        });
      } catch (authErr) {
        console.warn('[api/quests/generate] Optional token verification skipped:', authErr.message);
      }
    }

    const userGeminiKey = typeof req.headers['x-gemini-api-key'] === 'string'
      ? req.headers['x-gemini-api-key'].trim()
      : '';

    const wikiSpotlight = await fetchWikiSpotlight(versionMeta);

    const result = await generateQuestPack(
      {
        worldAge: body.worldAge,
        players: body.players,
        mood: body.mood,
        category: body.category,
        scale: body.scale,
        edition,
        version: versionMeta.id,
        customNote: body.customNote,
        surprise: Boolean(body.surprise)
      },
      {
        versionMeta,
        wikiSpotlight,
        excludeTitles,
        geminiApiKey: userGeminiKey
      }
    );

    res.json({
      ...result,
      versionMeta,
      wikiSpotlight,
      versionSource: catalog.source,
      hasServerAiKey: Boolean(process.env.GEMINI_API_KEY)
    });
  } catch (err) {
    console.error('[api/quests/generate]', err);
    res.status(500).json({ error: 'Failed to forge Minecraft quests. Please try again.' });
  }
});

app.post('/api/quests/generate-image', async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const userGeminiKey = typeof req.headers['x-gemini-api-key'] === 'string'
      ? req.headers['x-gemini-api-key'].trim()
      : '';

    const result = await generateQuestImage({
      prompt: String(body.prompt || '').slice(0, 700),
      title: String(body.title || '').slice(0, 140),
      tagline: String(body.tagline || '').slice(0, 300),
      apiKey: userGeminiKey
    });

    res.json(result);
  } catch (err) {
    console.error('[api/quests/generate-image]', err);
    res.status(500).json({ ok: false, reason: 'server_error', message: 'Image generation failed.' });
  }
});

const distDir = path.join(__dirname, 'dist');
app.use(express.static(distDir, { maxAge: '1h' }));

app.use((_req, res) => {
  res.sendFile(path.join(distDir, 'index.html'));
});

const port = Number(process.env.PORT) || 8080;
const host = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';

app.listen(port, host, () => {
  console.log(`CraftQuest listening on http://localhost:${port}`);
});
