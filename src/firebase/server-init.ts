// IMPORTANT: This file is used for server-side Firebase initializations (e.g., webhooks)
// It uses the Admin SDK, which has different permissions than the client-side SDK.

import { initializeApp, getApps, App, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_KEY
  ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY)
  : undefined;

// Use a default app name for this initialization context
const aiapp = 'firebase-ai-forge-server';

function getFirebaseAdminApp(): App {
  // Check if the app with the specific name is already initialized
  const existingApp = getApps().find(app => app.name === aiapp);
  if (existingApp) {
    return existingApp;
  }

  if (!serviceAccount) {
    throw new Error('Missing FIREBASE_SERVICE_ACCOUNT_KEY for server-side initialization.');
  }

  // Initialize the app with a specific name
  return initializeApp({
    credential: cert(serviceAccount),
  }, aiapp);
}

export function initializeFirebase() {
  const app = getFirebaseAdminApp();
  const firestore = getFirestore(app);
  return { firestore, app };
}
