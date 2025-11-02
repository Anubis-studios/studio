import Stripe from 'stripe';

const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

if (!stripeSecretKey) {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('STRIPE_SECRET_KEY is not set in production environment.');
  } else {
    // In development, you might want a less strict check or a mock key.
    // For this case, we'll still throw an error to enforce good practice.
    throw new Error('STRIPE_SECRET_KEY is not set. Please add it to your .env.local file.');
  }
}

export const stripe = new Stripe(stripeSecretKey, {
  apiVersion: '2024-06-20',
  typescript: true,
});
