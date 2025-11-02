'use server';
import { initializeFirebase } from '@/firebase/server-init';
import { FieldValue } from 'firebase-admin/firestore';

const PAYPAL_API_BASE = 'https://api.sandbox.paypal.com';

async function getPayPalAccessToken() {
  const clientId = process.env.PAYPAL_CLIENT_ID;
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error('PayPal client ID or secret is not configured.');
  }

  const auth = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
  const response = await fetch(`${PAYPAL_API_BASE}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Authorization: `Basic ${auth}`,
    },
    body: 'grant_type=client_credentials',
  });

  const data = await response.json();
  return data.access_token;
}

const priceToCreditsMap: Record<string, number> = {
  '3.00': 100,
  '50.00': 500,
  '75.00': 750,
  '200.00': 4000,
  '400.00': 9500,
};

const PRICE_PER_CREDIT = 0.15;


export async function createPayPalOrder(data: { amount: number, currency: string }) {
  const accessToken = await getPayPalAccessToken();
  const response = await fetch(`${PAYPAL_API_BASE}/v2/checkout/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({
      intent: 'CAPTURE',
      purchase_units: [
        {
          amount: {
            currency_code: data.currency,
            value: data.amount.toFixed(2),
          },
        },
      ],
    }),
  });

  const order = await response.json();
  return { orderId: order.id };
}

export async function capturePayPalOrder(data: { orderId: string; userId: string }) {
  const accessToken = await getPayPalAccessToken();
  const response = await fetch(`${PAYPAL_API_BASE}/v2/checkout/orders/${data.orderId}/capture`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
  });

  const capturedData = await response.json();
  
  if (capturedData.status === 'COMPLETED') {
    const { firestore } = initializeFirebase();
    const purchaseUnit = capturedData.purchase_units[0];
    const amount = purchaseUnit.payments.captures[0].amount.value;

    let creditsToAdd = priceToCreditsMap[amount];
    
    if (!creditsToAdd) {
        creditsToAdd = Math.floor(parseFloat(amount) / PRICE_PER_CREDIT);
    }
    
    if (creditsToAdd > 0) {
        const userRef = firestore.collection('users').doc(data.userId);
        await userRef.update({
            credits: FieldValue.increment(creditsToAdd),
        });
    }

    return { success: true };
  }

  return { success: false, error: 'Payment not completed' };
}
