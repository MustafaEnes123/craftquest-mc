import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
  onAuthStateChanged
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  onSnapshot
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

export const OperationType = Object.freeze({
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write'
});

export function handleFirestoreError(error, operationType, path) {
  const u = auth.currentUser;
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    authInfo: {
      userId: u?.uid ?? null,
      email: u?.email ?? null,
      emailVerified: u?.emailVerified ?? null,
      isAnonymous: u?.isAnonymous ?? null,
      tenantId: u?.tenantId ?? null,
      providerInfo: u?.providerData?.map((p) => ({ providerId: p.providerId, email: p.email })) || []
    }
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function getStandaloneBrowserUrl() {
  const url = new URL(window.location.href);
  if (url.hostname === '127.0.0.1') {
    url.hostname = 'localhost';
  }
  return url.toString();
}

export async function signInWithGoogle() {
  const standaloneUrl = new URL(window.location.href);
  if (standaloneUrl.hostname === '127.0.0.1') {
    standaloneUrl.hostname = 'localhost';
    window.location.replace(standaloneUrl.toString());
    return null;
  }

  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const cred = await signInWithPopup(auth, provider);
  return cred.user;
}

export async function signOutPlayer() {
  await firebaseSignOut(auth);
}

export function subscribeAuth(callback) {
  return onAuthStateChanged(auth, callback);
}

export function subscribeUserQuests(uid, onData, onError) {
  const q = query(collection(db, 'quests'), where('ownerId', '==', uid));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
      onData(items);
    },
    (err) => {
      try {
        handleFirestoreError(err, OperationType.LIST, 'quests');
      } catch (wrapped) {
        onError?.(wrapped);
      }
    }
  );
}

export async function saveQuestForUser(quest, user, initialStatus = 'saved') {
  const now = new Date().toISOString();
  const payload = {
    ownerId: user.uid,
    title: String(quest.title || '').slice(0, 140),
    tagline: String(quest.tagline || '').slice(0, 300),
    worldAge: Math.max(1, Math.min(10, parseInt(quest.worldAge, 10) || 6)),
    eraLabel: String(quest.eraLabel || 'Veteran Legacy').slice(0, 60),
    players: ['solo', 'duo', 'squad', 'server'].includes(quest.players) ? quest.players : 'solo',
    mood: String(quest.mood || 'creative').slice(0, 40),
    category: String(quest.category || 'building').slice(0, 40),
    edition: quest.edition === 'bedrock' ? 'bedrock' : 'java',
    version: String(quest.version || '26.4').slice(0, 32),
    status: ['saved', 'in_progress', 'completed'].includes(initialStatus) ? initialStatus : 'saved',
    whyItFits: String(quest.whyItFits || '').slice(0, 600),
    twist: String(quest.twist || '').slice(0, 400),
    estimatedTime: String(quest.estimatedTime || '2–3 hours').slice(0, 60),
    difficulty: String(quest.difficulty || 'Veteran Craft').slice(0, 40),
    imageKey: String(quest.imageKey || 'hero-world').slice(0, 40),
    sourceMode: quest.sourceMode === 'ai_web' ? 'ai_web' : 'live_web_engine',
    steps: Array.isArray(quest.steps) ? quest.steps.slice(0, 10).map((s) => String(s).slice(0, 300)) : [],
    completedSteps: Array.isArray(quest.completedSteps) ? quest.completedSteps.slice(0, 10) : [],
    versionFeatures: Array.isArray(quest.versionFeatures)
      ? quest.versionFeatures.slice(0, 12).map((s) => String(s).slice(0, 160))
      : [],
    materials: Array.isArray(quest.materials)
      ? quest.materials.slice(0, 15).map((s) => String(s).slice(0, 100))
      : [],
    createdAt: now,
    updatedAt: now
  };

  try {
    const ref = await addDoc(collection(db, 'quests'), payload);
    return { id: ref.id, ...payload };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'quests');
  }
}

export async function updateQuestRecord(questId, updates) {
  const path = `quests/${questId}`;
  try {
    await updateDoc(doc(db, 'quests', questId), {
      ...updates,
      updatedAt: new Date().toISOString()
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteQuestRecord(questId) {
  const path = `quests/${questId}`;
  try {
    await deleteDoc(doc(db, 'quests', questId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}
