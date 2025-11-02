import { NextRequest, NextResponse } from 'next/server';
import { headers } from 'next/headers';
import Stripe from 'stripe';
import { getStripe } from '@/lib/stripe';
import { initializeFirebase } from '@/firebase/server-init';
import { FieldValue } from 'firebase-admin/firestore';

const creditMap: Record<string, number> = {
    [process.env.NEXT_PUBLIC_STRIPE_PRICE_ID_100 || '']: 100,
    [process.env.NEXT_PUBLIC_STRIPE_PRICE_ID_500 || '']: 500,
    [process.env.NEXT_PUBLIC_STRIPE_PRICE_ID_750 || '']: 1500,
    [process.env.NEXT_PUBLIC_STRIPE_PRICE_ID_4000 || '']: 4000,
    [process.env.NEXT_PUBLIC_STRIPE_PRICE_ID_9500 || '']: 9500,
};

async function handleSuccessfulPayment(session: Stripe.Checkout.Session) {
  const { userId, priceId } = session.metadata || {};

  if (!userId || !priceId) {
    console.error('Webhook Error: Missing userId or priceId in session metadata.', session.id);
    return;
  }
  
  const creditsToAdd = creditMap[priceId];

  if (!creditsToAdd) {
      console.error(`Webhook Error: No credit amount found for priceId: ${priceId}`);
      return;
  }

  try {
    const { firestore } = initializeFirebase();
    const userRef = firestore.collection('users').doc(userId);
    
    await userRef.update({
        credits: FieldValue.increment(creditsToAdd)
    });
    console.log(`Successfully added ${creditsToAdd} credits to user ${userId}.`);

  } catch (error) {
    console.error(`Webhook Error: Failed to update credits for user ${userId}.`, error);
  }
}


export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = headers().get('Stripe-Signature') as string;
  const stripe = getStripe();
  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET || ''
    );
  } catch (err: any) {
    console.error(`❌ Error message: ${err.message}`);
    return new NextResponse(`Webhook Error: ${err.message}`, { status: 400 });
  }

  // Handle the event
  switch (event.type) {
    case 'checkout.session.completed':
      const session = event.data.object as Stripe.Checkout.Session;
      await handleSuccessfulPayment(session);
      break;
    default:
      // console.log(`Unhandled event type ${event.type}`);
  }

  // Return a response to acknowledge receipt of the event
  return new NextResponse(null, { status: 200 });
}
