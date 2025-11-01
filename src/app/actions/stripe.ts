'use server';

import { Stripe } from 'stripe';
import { headers } from 'next/headers';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
  apiVersion: '2024-06-20',
});

interface CreateCheckoutSessionArgs {
  priceId: string;
  userId: string;
}

export async function createStripeCheckoutSession(args: CreateCheckoutSessionArgs) {
  const { priceId, userId } = args;
  const host = headers().get('host');
  const protocol = process.env.NODE_ENV === 'development' ? 'http' : 'https';
  const origin = `${protocol}://${host}`;

  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${origin}/dashboard/credits?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/dashboard/credits`,
      metadata: {
        userId,
      },
    });

    return { sessionId: session.id, url: session.url };
  } catch (error) {
    console.error('Stripe Checkout Error:', error);
    throw new Error('Could not create Stripe checkout session.');
  }
}
