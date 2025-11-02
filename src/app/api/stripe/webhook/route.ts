import { stripe } from '@/lib/stripe';
import type { Stripe } from 'stripe';
import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import { initializeFirebase } from '@/firebase/server-init';
import { FieldValue } from 'firebase-admin/firestore';

const priceToCreditsMap: Record<string, number> = {
  [process.env.PRICE_ID_STARTER_PACK || '']: 100,
  [process.env.PRICE_ID_CREATOR_BUNDLE || '']: 500,
  [process.env.PRICE_ID_PRO_PACK || '']: 750,
  [process.env.PRICE_ID_AGENCY_POWER || '']: 4000,
  [process.env.PRICE_ID_STUDIO_PLAN || '']: 9500,
};

async function handleCheckoutSessionCompleted(session: Stripe.Checkout.Session) {
  const userId = session.metadata?.userId;
  if (!userId) {
    console.error('Webhook Error: Missing userId in session metadata.');
    return;
  }
  
  const lineItem = (await stripe.checkout.sessions.listLineItems(session.id, { limit: 1 })).data[0];
  const priceId = lineItem?.price?.id;

  if (!priceId) {
    console.error('Webhook Error: Could not find priceId in line items.');
    return;
  }

  const creditsToAdd = priceToCreditsMap[priceId];
  if (creditsToAdd === undefined) {
    console.error(`Webhook Error: No credit amount mapping found for priceId: ${priceId}`);
    return;
  }

  try {
    const { firestore } = initializeFirebase();
    const userRef = firestore.collection('users').doc(userId);
    await userRef.update({
      credits: FieldValue.increment(creditsToAdd),
    });
    console.log(`Successfully added ${creditsToAdd} credits to user ${userId}`);
  } catch (error) {
    console.error(`Webhook Error: Failed to update credits for user ${userId}.`, error);
  }
}

export async function POST(req: Request) {
  const body = await req.text();
  const signature = headers().get('stripe-signature')!;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err: any) {
    console.error(`❌ Webhook signature verification failed: ${err.message}`);
    return NextResponse.json({ error: 'Webhook signature verification failed' }, { status: 400 });
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed':
        await handleCheckoutSessionCompleted(event.data.object as Stripe.Checkout.Session);
        break;
      default:
        // Unhandled event type
    }
  } catch (error) {
     console.error('Webhook handler failed.', error);
     return NextResponse.json({ error: 'Webhook handler failed.' }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
