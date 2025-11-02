'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Check, CreditCard, Zap, Sparkles } from 'lucide-react';
import DashboardHeader from '@/components/dashboard-header';
import { useUser, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useDoc } from '@/firebase/firestore/use-doc';
import { useToast } from '@/hooks/use-toast';
import { createCheckoutSession } from '@/app/actions/stripe';
import { loadStripe } from '@stripe/stripe-js';
import { useSearchParams } from 'next/navigation';

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '');

const creditBundles = [
  {
    name: 'Starter Pack',
    credits: 100,
    price: 3.00,
    priceId: process.env.NEXT_PUBLIC_PRICE_ID_STARTER_PACK,
    currencySymbol: '£',
    features: ['Generate ~20 text posts', 'Generate ~20 images'],
  },
  {
    name: 'Creator Bundle',
    credits: 500,
    price: 50,
    priceId: process.env.NEXT_PUBLIC_PRICE_ID_CREATOR_BUNDLE,
    currencySymbol: '£',
    features: ['Generate ~500 text posts', 'Generate ~125 images', 'Create 2 AI influencers'],
    popular: true,
  },
  {
    name: 'Pro Pack',
    credits: 750,
    price: 75,
    priceId: process.env.NEXT_PUBLIC_PRICE_ID_PRO_PACK,
    currencySymbol: '£',
    features: ['Generate ~750 text posts', 'Generate ~200 images', 'Create 5 AI influencers'],
  },
  {
    name: 'Agency Power',
    credits: 4000,
    price: 200,
    priceId: process.env.NEXT_PUBLIC_PRICE_ID_AGENCY_POWER,
    currencySymbol: '£',
    features: ['Generate ~4000 text posts', 'Generate ~1000 images', 'Create 10 AI influencers'],
  },
  {
    name: 'Studio Plan',
    credits: 9500,
    price: 400,
    priceId: process.env.NEXT_PUBLIC_PRICE_ID_STUDIO_PLAN,
    currencySymbol: '£',
    features: ['Generate ~9500 text posts', 'Generate ~2375 images', 'Unlimited AI influencers', 'API Access'],
  },
];


function CreditsPageContent() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const searchParams = useSearchParams();

  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (searchParams.get('payment_status') === 'success') {
      toast({
        title: 'Payment Successful!',
        description: 'Your credits have been added to your account.',
      });
    } else if (searchParams.get('payment_status') === 'cancelled') {
        toast({
            variant: 'destructive',
            title: 'Payment Cancelled',
            description: 'Your payment was cancelled. You have not been charged.',
        });
    }
  }, [searchParams, toast]);

  const userProfileRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user?.uid]);

  const { data: userProfile } = useDoc(userProfileRef);

  const handlePurchase = async (priceId: string) => {
    if (!user) {
      toast({
        variant: 'destructive',
        title: 'Authentication Error',
        description: 'You must be logged in to make a purchase.',
      });
      return;
    }

    setIsProcessing(true);

    try {
      const { sessionId } = await createCheckoutSession({
        priceId,
        userId: user.uid,
        userEmail: user.email || '',
      });
      
      const stripe = await stripePromise;
      if (!stripe) {
        throw new Error('Stripe.js has not loaded yet.');
      }
      
      const { error } = await stripe.redirectToCheckout({ sessionId });

      if (error) {
        throw new Error(error.message);
      }
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Purchase Failed',
        description: error.message || 'Could not initiate the purchase process.',
      });
    } finally {
        setIsProcessing(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <DashboardHeader title="Credits" />
      <main className="flex-1 p-4 md:p-6">
        <div className="max-w-5xl mx-auto space-y-8">
          <Card className="bg-card/60 backdrop-blur-xl border-border/30">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Your Credit Balance</CardTitle>
                <CardDescription>Use credits to generate content and use AI features.</CardDescription>
              </div>
              <div className="text-4xl font-bold text-primary flex items-center gap-2">
                <Zap className="h-8 w-8" />
                <span>{userProfile?.credits ?? 0}</span>
              </div>
            </CardHeader>
          </Card>

          <div>
            <h2 className="text-2xl font-headline text-center mb-2">Purchase Credit Bundles</h2>
            <p className="text-muted-foreground text-center mb-8">
              One-time secure payment via Stripe.
            </p>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {creditBundles.map((bundle) => (
                <Card
                  key={bundle.name}
                  className={`bg-card/60 backdrop-blur-xl border-border/30 flex flex-col ${bundle.popular ? 'border-primary' : ''}`}
                >
                  <CardHeader>
                    <CardTitle>{bundle.name}</CardTitle>
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl font-bold">{bundle.currencySymbol}{bundle.price.toFixed(2)}</span>
                      <span className="text-muted-foreground">/ {bundle.credits} credits</span>
                    </div>
                  </CardHeader>
                  <CardContent className="flex-1 flex flex-col justify-between">
                    <ul className="space-y-2 text-sm text-muted-foreground mb-6">
                      {bundle.features.map((feature) => (
                        <li key={feature} className="flex items-center gap-2">
                          <Check className="h-4 w-4 text-primary" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                     <Button 
                        onClick={() => handlePurchase(bundle.priceId || '')}
                        disabled={isProcessing || !bundle.priceId || !user}
                        className="w-full"
                    >
                        {isProcessing ? 'Processing...' : 'Buy Now'}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function CreditsPage() {
    const areStripeKeysMissing = !process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || !process.env.NEXT_PUBLIC_PRICE_ID_STARTER_PACK;

    if (areStripeKeysMissing) {
        return (
            <div className="flex flex-col h-full">
                <DashboardHeader title="Credits" />
                <main className="flex-1 p-4 md:p-6 flex items-center justify-center">
                    <Card className="bg-card/60 backdrop-blur-xl border-border/30">
                    <CardHeader>
                        <CardTitle className="text-destructive">Configuration Error</CardTitle>
                        <CardDescription>
                        The Stripe payment gateway is not configured correctly.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground">
                            Please ensure the <code className="bg-muted px-1 py-0.5 rounded-sm">NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY</code> and all <code className="bg-muted px-1 py-0.5 rounded-sm">PRICE_ID</code> environment variables are set.
                        </p>
                    </CardContent>
                    </Card>
                </main>
            </div>
        );
    }

    return <CreditsPageContent />;
}
