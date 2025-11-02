import Stripe from 'stripe';
import dotenv from 'dotenv';
import path from 'path';

// Explicitly load .env file from the root directory
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

let stripe: Stripe;

export const getStripe = (): Stripe => {
  if (!stripe) {
    const secretKey = process.env.STRIPE_SECRET_KEY;
    if (!secretKey) {
      // Throw an error if the key is not found after attempting to load the .env file.
      throw new Error('STRIPE_SECRET_KEY is not set. Please add it to your .env file.');
    }
    stripe = new Stripe(secretKey, {
      apiVersion: '2024-06-20',
      typescript: true,
    });
  }
  return stripe;
};
