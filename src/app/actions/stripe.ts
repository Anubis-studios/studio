'use server';

import { getStripe } from '@/lib/stripe';
import { headers } from 'next/headers';

interface CreateCheckoutSessionInput {
    priceId: string;
    userId: string;
}

export async function createStripeCheckoutSession(input: CreateCheckoutSessionInput): Promise<string> {
    const stripe = getStripe();
    const origin = headers().get('origin') || 'http://localhost:9002';

    try {
        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: [
                {
                    price: input.priceId,
                    quantity: 1,
                },
            ],
            mode: 'payment',
            success_url: `${origin}/dashboard/credits?success=true`,
            cancel_url: `${origin}/dashboard/credits?canceled=true`,
            metadata: {
                userId: input.userId,
                priceId: input.priceId,
            },
        });

        if (!session.id) {
            throw new Error('Could not create Stripe checkout session.');
        }

        return session.id;

    } catch (error: any) {
        console.error('Error creating Stripe session:', error);
        throw new Error(error.message || 'Server error creating Stripe checkout.');
    }
}
