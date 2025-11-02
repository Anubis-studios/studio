import Stripe from 'stripe';

let stripe: Stripe;

export const getStripe = (): Stripe => {
  if (!stripe) {
    if (!process.env.STRIPE_SECRET_KEY) {
      // In development, you might want a less strict check or a mock key.
      // For this case, we'll still throw an error to enforce good practice.
      throw new Error('STRIPE_SECRET_KEY is not set. Please add it to your .env file.');
    }
    stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: '2024-06-20',
      typescript: true,
    });
  }
  return stripe;
};
