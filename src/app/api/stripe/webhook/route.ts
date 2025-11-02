import { NextRequest, NextResponse } from 'next/server';
import { headers } from 'next/headers';
import Stripe from 'stripe';
import { getStripe } from '@/lib/stripe';
import { initializeFirebase } from '@/firebase/server-init';
import { FieldValue } from 'firebase-admin/firestore';

// This function handles the 'checkout.session.completed' event from Stripe.
async function handleSuccessfulPayment(session: Stripe.Checkout.Session) {
  // The user's ID is passed via client_reference_id from the <stripe-buy-button>.
  const userId = session.client_reference_id;

  if (!userId) {
    console.error('Webhook Error: Missing client_reference_id (userId) in session.', session.id);
    return;
  }
  
  // To determine how many credits to add, we need to fetch the line items.
  const stripe = getStripe();
  const lineItems = await stripe.checkout.sessions.listLineItems(session.id, { limit: 1 });
  const priceId = lineItems.data[0]?.price?.id;

  if (!priceId) {
    console.error(`Webhook Error: Could not find Price ID in line items for session: ${session.id}`);
    return;
  }
  
  // Fetch the price object to get the 'credits' metadata.
  const price = await stripe.prices.retrieve(priceId);
  const creditsToAdd = price.metadata.credits ? parseInt(price.metadata.credits, 10) : 0;
  
  if (!creditsToAdd) {
      console.error(`Webhook Error: No 'credits' metadata found or is zero for Price ID: ${priceId}`);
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
    console.error(`❌ Webhook signature verification failed: ${err.message}`);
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
