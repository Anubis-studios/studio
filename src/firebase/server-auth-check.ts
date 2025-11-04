// This file is for server-side auth checking, e.g. in layouts
import { initializeApp, getApps, App, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { cookies } from 'next/headers';

const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_KEY
  ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY)
  : undefined;

function getFirebaseAdminApp(): App {
  if (getApps().length > 0 && getApps().some(app => app.name === 'admin-auth-check')) {
    return getApps().find(app => app.name === 'admin-auth-check')!;
  }
  
  if (!serviceAccount) {
    throw new Error('Missing FIREBASE_SERVICE_ACCOUNT_KEY for server-side initialization.');
  }

  return initializeApp({
    credential: cert(serviceAccount),
  }, 'admin-auth-check');
}

async function getAuthenticatedUser() {
    const app = getFirebaseAdminApp();
    const auth = getAuth(app);

    const sessionCookie = cookies().get('__session')?.value;

    if (!sessionCookie) {
        return null;
    }

    try {
        const decodedIdToken = await auth.verifySessionCookie(sessionCookie, true);
        const user = await auth.getUser(decodedIdToken.uid);
        return user;
    } catch (error) {
        // Session cookie is invalid or expired.
        return null;
    }
}


export async function useFirebase() {
    const user = await getAuthenticatedUser();
    return { user };
}

    