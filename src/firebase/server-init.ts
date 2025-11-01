// IMPORTANT: This file is used for server-side Firebase initializations (e.g., webhooks)
// It uses the Admin SDK, which has different permissions than the client-side SDK.

import { initializeApp, getApps, App, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_KEY
  ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY)
  : undefined;

function getFirebaseAdminApp(): App {
  if (getApps().length > 0) {
    return getApps()[0];
  }

  if (!serviceAccount) {
    throw new Error('Missing FIREBASE_SERVICE_ACCOUNT_KEY for server-side initialization.');
  }

  return initializeApp({
    credential: cert(serviceAccount),
  });
}

export function initializeFirebase() {
  const app = getFirebaseAdminApp();
  const firestore = getFirestore(app);
  return { firestore, app };
}
