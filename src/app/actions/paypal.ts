'use server';

import { initializeFirebase } from '@/firebase/server-init';
import { FieldValue } from 'firebase-admin/firestore';
import fs from 'fs';
import path from 'path';

// Helper function to parse .env file
function getPayPalCredentials() {
  try {
    const envPath = path.resolve(process.cwd(), '.env');
    const envFileContent = fs.readFileSync(envPath, { encoding: 'utf8' });
    const envVars = envFileContent.split('\n').reduce((acc, line) => {
      const [key, ...valueParts] = line.split('=');
      if (key && valueParts.length > 0) {
        const value = valueParts.join('=').trim();
        acc[key.trim()] = value;
      }
      return acc;
    }, {} as Record<string, string>);

    const clientId = envVars['PAYPAL_CLIENT_ID'];
    const clientSecret = envVars['PAYPAL_CLIENT_SECRET'];

    if (!clientId || !clientSecret) {
      throw new Error('.env file is missing PAYPAL_CLIENT_ID or PAYPAL_CLIENT_SECRET');
    }
    
    return { clientId, clientSecret };
  } catch (error) {
    console.error("Failed to read or parse .env file:", error);
    throw new Error("Server configuration error: Could not load PayPal credentials.");
  }
}


const PAYPAL_API_BASE = 'https://api.sandbox.paypal.com';

const priceToCreditsMap: Record<string, number> = {
  '3.00': 100,
  '50.00': 500,
  '75.00': 750,
  '200.00': 4000,
  '400.00': 9500,
};

const PRICE_PER_CREDIT = 0.15;


export async function createPayPalOrder(data: { amount: number, currency: string }) {
  try {
    const { clientId, clientSecret } = getPayPalCredentials();

    const auth = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
    const tokenResponse = await fetch(`${PAYPAL_API_BASE}/v1/oauth2/token`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            Authorization: `Basic ${auth}`,
        },
        body: 'grant_type=client_credentials',
    });

    const tokenData = await tokenResponse.json();
    if (!tokenResponse.ok) {
        console.error('PayPal getAccessToken error:', tokenData);
        throw new Error(tokenData.error_description || 'Failed to get PayPal access token.');
    }
    const accessToken = tokenData.access_token;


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
    if (!response.ok) {
      console.error('PayPal createOrder error:', order);
      throw new Error(order.message || 'Failed to create PayPal order.');
    }
    return { orderId: order.id };
  } catch (error: any) {
    console.error('Error in createPayPalOrder:', error);
    throw new Error(error.message || 'Server error creating PayPal order.');
  }
}

export async function capturePayPalOrder(data: { orderId: string; userId: string }) {
 try {
    const { clientId, clientSecret } = getPayPalCredentials();
    
    const auth = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
    const tokenResponse = await fetch(`${PAYPAL_API_BASE}/v1/oauth2/token`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            Authorization: `Basic ${auth}`,
        },
        body: 'grant_type=client_credentials',
    });

    const tokenData = await tokenResponse.json();
    if (!tokenResponse.ok) {
        console.error('PayPal getAccessToken error:', tokenData);
        throw new Error(tokenData.error_description || 'Failed to get PayPal access token.');
    }
    const accessToken = tokenData.access_token;

    const response = await fetch(`${PAYPAL_API_BASE}/v2/checkout/orders/${data.orderId}/capture`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
    });

    const capturedData = await response.json();

    if (!response.ok) {
      console.error('PayPal captureOrder error:', capturedData);
      throw new Error(capturedData.message || 'Failed to capture PayPal order.');
    }
    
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
  } catch (error: any) {
    console.error('Error in capturePayPalOrder:', error);
    throw new Error(error.message || 'Server error capturing PayPal order.');
  }
}
