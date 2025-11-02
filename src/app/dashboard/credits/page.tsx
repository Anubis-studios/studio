'use client';

import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Check, CreditCard, Zap } from 'lucide-react';
import DashboardHeader from '@/components/dashboard-header';
import { useUser, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useDoc } from '@/firebase/firestore/use-doc';
import { createStripeCheckoutSession } from '@/app/actions/stripe';
import { useToast } from '@/hooks/use-toast';

const creditBundles = [
  {
    name: 'Starter Pack',
    credits: 100,
    price: 5,
    currency: 'gbp',
    currencySymbol: '£',
    priceId: process.env.NEXT_PUBLIC_PRICE_ID_STARTER_PACK || 'price_starter_pack_001',
    features: ['Generate ~100 text posts', 'Generate ~25 images'],
  },
  {
    name: 'Creator Bundle',
    credits: 500,
    price: 20,
    currency: 'gbp',
    currencySymbol: '£',
    priceId: process.env.NEXT_PUBLIC_PRICE_ID_CREATOR_BUNDLE || 'price_creator_bundle_001',
    features: ['Generate ~500 text posts', 'Generate ~125 images', 'Create 5 AI influencers'],
    popular: true,
  },
  {
    name: 'Agency Power',
    credits: 2500,
    price: 75,
    currency: 'gbp',
    currencySymbol: '£',
    priceId: process.env.NEXT_PUBLIC_PRICE_ID_AGENCY_POWER || 'price_agency_power_001',
    features: ['Generate ~2500 text posts', 'Generate ~625 images', 'Unlimited AI influencers'],
  },
];

export default function CreditsPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [loadingPriceId, setLoadingPriceId] = useState<string | null>(null);

  const userProfileRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user?.uid]);

  const { data: userProfile } = useDoc(userProfileRef);

  const handlePurchase = async (priceId: string, currency: string) => {
    if (!user) {
      toast({ variant: 'destructive', title: 'You must be logged in to purchase credits.' });
      return;
    }
    
    if (!priceId || priceId.startsWith('price_...')) {
        toast({
            variant: 'destructive',
            title: 'Stripe Price ID not configured',
            description: 'Please set the Stripe Price IDs in your .env file.',
        });
        return;
    }

    setLoadingPriceId(priceId);

    try {
      const { sessionId, url } = await createStripeCheckoutSession({
        priceId,
        userId: user.uid,
        currency,
      });

      if (url) {
        window.location.href = url;
      } else {
        toast({ variant: 'destructive', title: 'Could not create a checkout session.' });
      }
    } catch (error) {
      console.error(error);
      toast({ variant: 'destructive', title: 'An error occurred during purchase.' });
    } finally {
      setLoadingPriceId(null);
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
            <h2 className="text-2xl font-headline text-center mb-2">Purchase Credits</h2>
            <p className="text-muted-foreground text-center mb-8">
              One-time payment.
            </p>
            <div className="grid gap-6 md:grid-cols-3">
              {creditBundles.map((bundle) => (
                <Card
                  key={bundle.name}
                  className={`bg-card/60 backdrop-blur-xl border-border/30 flex flex-col ${bundle.popular ? 'border-primary' : ''}`}
                >
                  <CardHeader>
                    <CardTitle>{bundle.name}</CardTitle>
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl font-bold">{bundle.currencySymbol}{bundle.price}</span>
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
                      className="w-full"
                      onClick={() => handlePurchase(bundle.priceId, bundle.currency)}
                      disabled={loadingPriceId === bundle.priceId}
                    >
                      {loadingPriceId === bundle.priceId ? 'Processing...' : 'Purchase Bundle'}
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
