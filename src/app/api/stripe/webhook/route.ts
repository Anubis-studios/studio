import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { getFirestore, doc, updateDoc, increment, collection, addDoc } from 'firebase/firestore';
import { initializeFirebase } from '@/firebase/server-init';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
  apiVersion: '2024-06-20',
});

const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET as string;

// Mapping of Stripe Price IDs to the number of credits
const priceToCreditsMap: Record<string, number> = {
  'price_starter_pack_001': 100, // Replace with your actual Price ID
  'price_creator_bundle_001': 500, // Replace with your actual Price ID
  'price_agency_power_001': 2500, // Replace with your actual Price ID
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

      const lineItem = session.line_items?.data[0];
      const priceId = lineItem?.price?.id;
      if (!priceId) {
        console.error('Webhook Error: Missing priceId in line items.');
        return new NextResponse('Webhook Error: Missing priceId.', { status: 400 });
      }

      const creditsToAdd = priceToCreditsMap[priceId];
      if (creditsToAdd === undefined) {
        console.error(`Webhook Error: No credit amount found for priceId: ${priceId}`);
        return new NextResponse(`Webhook Error: Unhandled priceId.`, { status: 400 });
      }

      try {
        // Update user's credits
        const userProfileRef = doc(firestore, `users/${userId}/userProfile`);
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
        return new NextResponse('Internal Server Error', { status: 500 });
      }
      break;

    default:
      console.log(`Unhandled event type ${event.type}`);
  }

  return new NextResponse(null, { status: 200 });
}
