'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Zap, CheckCircle } from 'lucide-react';
import DashboardHeader from '@/components/dashboard-header';
import { useUser, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useDoc } from '@/firebase/firestore/use-doc';
import { createStripeCheckoutSession } from '@/app/actions/stripe';
import { useToast } from '@/hooks/use-toast';
import { loadStripe } from '@stripe/stripe-js';

const creditBundles = [
    { name: 'Starter Pack', price: '£5.00', credits: 100, priceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_ID_100, features: ['Generate ~20 text posts', 'Generate ~20 images'] },
    { name: 'Creator Bundle', price: '£20.00', credits: 500, priceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_ID_500, features: ['Generate ~100 text posts', 'Generate ~50 images'] },
    { name: 'Pro Pack', price: '£50.00', credits: 1500, priceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_ID_750, features: ['Generate ~300 text posts', 'Generate ~150 images', 'Priority Access'] },
    { name: 'Agency Power', price: '£100.00', credits: 4000, priceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_ID_4000, features: ['Generate ~800 text posts', 'Generate ~400 images', 'API Access'] },
];

function CreditsPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const userProfileRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user?.uid]);

  const { data: userProfile } = useDoc(userProfileRef);

  const handlePurchase = async (priceId: string | undefined) => {
    if (!user) {
      toast({ variant: 'destructive', title: 'You must be logged in to purchase credits.' });
      return;
    }
    if (!priceId) {
        toast({ variant: 'destructive', title: 'This product is not configured yet.', description: 'Please ask the administrator to set the Stripe Price ID.' });
        return;
    }

    try {
      const sessionId = await createStripeCheckoutSession({
        priceId: priceId,
        userId: user.uid,
      });

      const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);
      const stripe = await stripePromise;

      if (!stripe) {
        throw new Error('Stripe.js failed to load.');
      }
      
      const { error } = await stripe.redirectToCheckout({ sessionId });

      if (error) {
        throw error;
      }
    } catch (error: any) {
      console.error("Stripe Checkout Error:", error);
      toast({
        variant: 'destructive',
        title: 'Error creating checkout session',
        description: error.message || 'An unexpected error occurred.',
      });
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

          <Card className="bg-card/60 backdrop-blur-xl border-border/30">
            <CardHeader>
                <CardTitle>Purchase Credits</CardTitle>
                <CardDescription>Choose a credit bundle that fits your needs.</CardDescription>
            </CardHeader>
            <CardContent className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                {creditBundles.map((bundle) => (
                    <Card key={bundle.name} className="flex flex-col">
                        <CardHeader>
                            <CardTitle>{bundle.name}</CardTitle>
                            <CardDescription className="text-3xl font-bold text-primary">{bundle.price}</CardDescription>
                             <p className="text-sm text-muted-foreground">{bundle.credits} credits</p>
                        </CardHeader>
                        <CardContent className="flex-1 space-y-3">
                           {bundle.features.map(feature => (
                               <div key={feature} className="flex items-center gap-2">
                                   <CheckCircle className="h-4 w-4 text-green-500" />
                                   <span className="text-sm">{feature}</span>
                               </div>
                           ))}
                        </CardContent>
                        <div className="p-6 pt-0">
                            <Button className="w-full" onClick={() => handlePurchase(bundle.priceId)}>
                                Buy Now
                            </Button>
                        </div>
                    </Card>
                ))}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

export default CreditsPage;
