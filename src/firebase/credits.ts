'use server';

import { initializeFirebase } from './server-init';
import { FieldValue } from 'firebase-admin/firestore';

export async function deductCredits(userId: string, amount: number) {
  if (!userId) {
    throw new Error('User not authenticated.');
  }

  const { firestore } = initializeFirebase();
  const userRef = firestore.collection('users').doc(userId);

  try {
    await firestore.runTransaction(async (transaction) => {
      const userDoc = await transaction.get(userRef);
      if (!userDoc.exists) {
        throw new Error('User profile not found.');
      }

      const currentCredits = userDoc.data()?.credits ?? 0;

      if (currentCredits < amount) {
        throw new Error('Insufficient credits.');
      }

      transaction.update(userRef, {
        credits: FieldValue.increment(-amount),
      });
    });
  } catch (error: any) {
    console.error('Credit deduction failed:', error);
    // Re-throw the original error message or a generic one
    throw new Error(error.message || 'Failed to deduct credits.');
  }
}
