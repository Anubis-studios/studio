'use client';

import { useState, useMemo, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Check, CreditCard, Zap } from 'lucide-react';
import DashboardHeader from '@/components/dashboard-header';
import { useUser, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useDoc } from '@/firebase/firestore/use-doc';
import { createStripeCheckoutSession } from '@/app/actions/stripe';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const creditBundles = [
  {
    name: 'Starter Pack',
    credits: 100,
    price: 2.50,
    currency: 'gbp',
    currencySymbol: '£',
    priceId: process.env.NEXT_PUBLIC_PRICE_ID_STARTER_PACK || '',
    features: ['Generate ~20 text posts', 'Generate ~20 images'],
  },
  {
    name: 'Creator Bundle',
    credits: 500,
    price: 50,
    currency: 'gbp',
    currencySymbol: '£',
    priceId: process.env.NEXT_PUBLIC_PRICE_ID_CREATOR_BUNDLE || '',
    features: ['Generate ~500 text posts', 'Generate ~125 images', 'Create 2 AI influencers'],
    popular: true,
  },
  {
    name: 'Pro Pack',
    credits: 750,
    price: 75,
    currency: 'gbp',
    currencySymbol: '£',
    priceId: process.env.NEXT_PUBLIC_PRICE_ID_PRO_PACK || '',
    features: ['Generate ~750 text posts', 'Generate ~200 images', 'Create 5 AI influencers'],
  },
  {
    name: 'Agency Power',
    credits: 4000,
    price: 200,
    currency: 'gbp',
    currencySymbol: '£',
    priceId: process.env.NEXT_PUBLIC_PRICE_ID_AGENCY_POWER || '',
    features: ['Generate ~4000 text posts', 'Generate ~1000 images', 'Create 10 AI influencers'],
  },
    {
    name: 'Studio Plan',
    credits: 9500,
    price: 400,
    currency: 'gbp',
    currencySymbol: '£',
    priceId: process.env.NEXT_PUBLIC_PRICE_ID_STUDIO_PLAN || '',
    features: ['Generate ~9500 text posts', 'Generate ~2375 images', 'Unlimited AI influencers', 'API Access'],
  },
];

const PRICE_PER_CREDIT = 0.15;
const MIN_CREDIT_PURCHASE = 50;


export default function CreditsPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [loadingPriceId, setLoadingPriceId] = useState<string | null>(null);
  const [customCreditAmount, setCustomCreditAmount] = useState('500');
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customPrice, setCustomPrice] = useState<number | null>(null);
  const [creditError, setCreditError] = useState<string | null>(null);


  const userProfileRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user?.uid]);

  const { data: userProfile } = useDoc(userProfileRef);

  useEffect(() => {
    const amount = parseInt(customCreditAmount);
    if (!isNaN(amount)) {
      if (amount < MIN_CREDIT_PURCHASE) {
        setCustomPrice(null);
        setCreditError(`Credit amount must be ${MIN_CREDIT_PURCHASE} or higher.`);
      } else {
        const calculatedPrice = amount * PRICE_PER_CREDIT;
        setCustomPrice(calculatedPrice);
        setCreditError(null);
      }
    } else {
      setCustomPrice(null);
      if (customCreditAmount.trim() !== '') {
        setCreditError('Please enter a valid number.');
      } else {
        setCreditError(null);
      }
    }
  }, [customCreditAmount]);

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

  const handleCustomCreditSelect = (value: string) => {
    if (value === 'custom') {
      setShowCustomInput(true);
      setCustomCreditAmount('');
    } else {
      setShowCustomInput(false);
      setCustomCreditAmount(value);
    }
  };

  const formattedCustomPrice = useMemo(() => {
    if (customPrice === null || creditError) return '';
    return new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(customPrice);
  }, [customPrice, creditError]);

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
              One-time payment for pre-defined bundles.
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

          <Card className="bg-card/60 backdrop-blur-xl border-border/30">
            <CardHeader>
              <CardTitle>Buy Custom Credits</CardTitle>
              <CardDescription>Choose a preset amount or enter a custom number of credits you want to buy.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
               <div className="space-y-2">
                <Label htmlFor="custom-credits">Number of Credits</Label>
                <Select onValueChange={handleCustomCreditSelect} defaultValue="500">
                  <SelectTrigger id="custom-credits">
                    <SelectValue placeholder="Select amount" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="100">100 Credits</SelectItem>
                    <SelectItem value="500">500 Credits</SelectItem>
                    <SelectItem value="1000">1000 Credits</SelectItem>
                    <SelectItem value="2500">2500 Credits</SelectItem>
                    <SelectItem value="custom">Custom Amount</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {showCustomInput && (
                <div className="space-y-2">
                  <Label htmlFor="custom-input">Enter Amount</Label>
                  <Input 
                    id="custom-input"
                    type="number"
                    value={customCreditAmount}
                    onChange={(e) => setCustomCreditAmount(e.target.value)}
                    placeholder={`e.g., 1250 (min ${MIN_CREDIT_PURCHASE})`}
                    min={MIN_CREDIT_PURCHASE}
                  />
                </div>
              )}
              {creditError && (
                <p className="text-sm text-destructive">{creditError}</p>
              )}
               <Button className="w-full" disabled={!customCreditAmount || !!creditError}>
                Buy {customCreditAmount && !creditError ? `${parseInt(customCreditAmount).toLocaleString()} Credits` : 'Credits'}
                {formattedCustomPrice && ` for ${formattedCustomPrice}`}
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
