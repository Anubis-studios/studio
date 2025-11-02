import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { getFirestore, doc, updateDoc, increment, collection, addDoc } from 'firebase/firestore';
import { initializeFirebase } from '@/firebase/server-init';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
  apiVersion: '2024-06-20',
});

const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET as string;

// Mapping of Stripe Price IDs to the number of credits from environment variables
const priceToCreditsMap: Record<string, number> = {
  [process.env.PRICE_ID_STARTER_PACK as string]: 100,
  [process.env.PRICE_ID_CREATOR_BUNDLE as string]: 500,
  [process.env.PRICE_ID_PRO_PACK as string]: 1000,
  [process.env.PRICE_ID_AGENCY_POWER as string]: 2500,
  [process.env.PRICE_ID_STUDIO_PLAN as string]: 5000,
};


export async function POST(req: NextRequest) {
  const sig = req.headers.get('stripe-signature') as string;
  const body = await req.text();

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, sig, endpointSecret);
  } catch (err: any) {
    console.error(`Webhook signature verification failed: ${err.message}`);
    return new NextResponse(`Webhook Error: ${err.message}`, { status: 400 });
  }

  // Initialize Firebase Admin SDK
  const { firestore } = initializeFirebase();

  // Handle the event
  switch (event.type) {
    case 'checkout.session.completed':
      const session = event.data.object as Stripe.Checkout.Session;
      
      const userId = session.metadata?.userId;
      if (!userId) {
        console.error('Webhook Error: Missing userId in checkout session metadata.');
        return new NextResponse('Webhook Error: Missing userId.', { status: 400 });
      }

      // Find the price ID from the line items. Stripe API might change, so this is a robust way.
      const lineItems = await stripe.checkout.sessions.listLineItems(session.id);
      const priceId = lineItems.data[0]?.price?.id;

      if (!priceId) {
        console.error('Webhook Error: Missing priceId in line items.');
        return new NextResponse('Webhook Error: Missing priceId.', { status: 400 });
      }

      const creditsToAdd = priceToCreditsMap[priceId];
      if (creditsToAdd === undefined) {
        // Handle custom credit purchases here if they are dynamic prices
        // For this example, we assume only predefined bundles are used.
        console.error(`Webhook Error: No credit amount found for priceId: ${priceId}`);
        return new NextResponse(`Webhook Error: Unhandled priceId.`, { status: 400 });
      }

      try {
        // Update user's credits
        const userProfileRef = doc(firestore, 'users', userId);
        await updateDoc(userProfileRef, {
          credits: increment(creditsToAdd),
        });

        // Create a record of the transaction
        const creditsCollectionRef = collection(firestore, `users/${userId}/credits`);
        await addDoc(creditsCollectionRef, {
          amount: creditsToAdd,
          stripeChargeId: session.payment_intent,
          createdAt: new Date(),
          priceId: priceId,
        });

        console.log(`Successfully added ${creditsToAdd} credits to user ${userId}.`);

      } catch (error) {
        console.error(`Error updating Firestore for user ${userId}:`, error);
        return new NextResponse('Internal ServerError', { status: 500 });
      }
      break;

    default:
      console.log(`Unhandled event type ${event.type}`);
  }

  return new NextResponse(null, { status: 200 });
}
