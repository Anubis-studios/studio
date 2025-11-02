'use server';

import { stripe } from '@/lib/stripe';
import { headers } from 'next/headers';

type CreateCheckoutSessionParams = {
  priceId: string;
  userId: string;
  userEmail: string;
};

export async function createCheckoutSession({ priceId, userId, userEmail }: CreateCheckoutSessionParams): Promise<{ sessionId: string }> {
  const host = headers().get('host');
  const protocol = process.env.NODE_ENV === 'development' ? 'http' : 'https';
  const redirectUrl = `${protocol}://${host}/dashboard/credits`;

  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{
        price: priceId,
        quantity: 1,
      }],
      mode: 'payment',
      success_url: `${redirectUrl}?payment_status=success`,
      cancel_url: `${redirectUrl}?payment_status=cancelled`,
      metadata: {
        userId: userId,
      },
      customer_email: userEmail,
    });

    if (!session.id) {
        throw new Error('Could not create Stripe checkout session.');
    }

    return { sessionId: session.id };
  } catch (error: any) {
    console.error('Error creating Stripe checkout session:', error);
    throw new Error(error.message || 'Server error creating Stripe checkout session.');
  }
}
