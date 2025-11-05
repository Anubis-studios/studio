
'use client';
import { useUser, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useDoc } from '@/firebase/firestore/use-doc';
import Script from 'next/script';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Zap, CheckCircle } from 'lucide-react';
import DashboardHeader from '@/components/dashboard-header';
import React, { useEffect } from 'react';


// This is necessary to make TypeScript and React understand the custom stripe-buy-button element.
declare global {
  namespace JSX {
    interface IntrinsicElements {
      'stripe-buy-button': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        'buy-button-id': string;
        'publishable-key': string;
        'client-reference-id'?: string;
      };
    }
  }
  interface Window {
    paypal?: any;
  }
}

const creditBundles = [
    { name: 'Starter Pack', price: '£5.00', credits: 100, paypalHostedButtonId: 'R79TPYQ9FWVMS', features: ['~20 text posts', '~20 images'] },
    { name: 'Creator Bundle', price: '£20.00', credits: 500, buyButtonId: process.env.NEXT_PUBLIC_STRIPE_BUY_BUTTON_ID_500, features: ['~100 text posts', '~50 images'] },
    { name: 'Pro Pack', price: '£50.00', credits: 1500, buyButtonId: process.env.NEXT_PUBLIC_STRIPE_BUY_BUTTON_ID_1500, features: ['~300 text posts', '~150 images', 'Priority Access'] },
    { name: 'Agency Power', price: '£100.00', credits: 4000, buyButtonId: process.env.NEXT_PUBLIC_STRIPE_BUY_BUTTON_ID_4000, features: ['~800 text posts', '~400 images', 'API Access'] },
];

const lifetimeBundle = {
  name: 'Lifetime Unlimited',
  price: '£500',
  credits: 'Unlimited',
  paypalHostedButtonId: 'R79TPYQ9FWVMS',
  features: ['Unlimited credits', 'All AI tools', 'Priority support', 'Lifetime access'],
  featured: true,
};

const PayPalButton = ({ hostedButtonId }: { hostedButtonId: string }) => {
  const containerId = `paypal-container-${hostedButtonId}-${Math.random().toString(36).substring(7)}`;

  useEffect(() => {
    if (window.paypal) {
      // Check if button is already rendered to avoid duplicates on re-renders
      if (document.getElementById(containerId)?.childElementCount === 0) {
        window.paypal.HostedButtons({
          hostedButtonId: hostedButtonId,
        }).render(`#${containerId}`);
      }
    }
  }, [hostedButtonId, containerId]);

  return <div id={containerId} />;
};


function CreditsPage() {
  const { user } = useUser();
  const firestore = useFirestore();

  const userProfileRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user?.uid]);

  const { data: userProfile } = useDoc(userProfileRef);

  const stripePublishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;

  return (
    <>
      <Script src="https://js.stripe.com/v3/buy-button.js" async />
      <Script src="https://www.paypal.com/sdk/js?client-id=BAAsWJ0IgygB12cighdNO-5hjNVkvisCRILAQqu4a-3j_D6n6p20hfMVvMfBHN8t5dPpqI3sJwN3hJmqQw&components=hosted-buttons&disable-funding=venmo&currency=GBP" />
      <div className="flex flex-col h-full">
        <DashboardHeader title="Credits" />
        <main className="flex-1 p-4 md:p-6">
          <div className="max-w-7xl mx-auto space-y-8">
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
                  <CardDescription>Choose a credit bundle that fits your needs. Payments are processed securely.</CardDescription>
              </CardHeader>
              <CardContent className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {creditBundles.map((bundle: any) => (
                      <Card key={bundle.name} className="flex flex-col bg-background/50">
                          <CardHeader className="flex-1">
                              <CardTitle>{bundle.name}</CardTitle>
                              <p className="text-3xl font-bold text-primary pt-2">{bundle.price}</p>
                               <p className="text-sm text-muted-foreground">{bundle.credits.toLocaleString()} credits</p>
                          </CardHeader>
                          <CardContent className="flex-1 space-y-3">
                             {bundle.features.map((feature: string) => (
                                 <div key={feature} className="flex items-center gap-2">
                                     <CheckCircle className="h-4 w-4 text-green-500" />
                                     <span className="text-sm text-muted-foreground">{feature}</span>
                                 </div>
                             ))}
                          </CardContent>
                          <div className="p-6 pt-0">
                            {bundle.buyButtonId && stripePublishableKey && user ? (
                                <stripe-buy-button
                                    buy-button-id={bundle.buyButtonId}
                                    publishable-key={stripePublishableKey}
                                    client-reference-id={user.uid}
                                />
                            ) : bundle.paypalHostedButtonId && user ? (
                                <PayPalButton hostedButtonId={bundle.paypalHostedButtonId} />
                            ) : (
                                <div className="text-center text-xs text-muted-foreground p-3 bg-muted rounded-md h-[40px] flex items-center justify-center">
                                    Product not available.
                                </div>
                            )}
                          </div>
                      </Card>
                  ))}
              </CardContent>
            </Card>
             <Card className={`bg-card/60 backdrop-blur-xl border-2 border-primary shadow-2xl`}>
                <CardHeader>
                    <CardTitle>Lifetime Deal</CardTitle>
                    <CardDescription>A one-time payment for unlimited access forever.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid md:grid-cols-3 items-center gap-6">
                        <div className="md:col-span-1">
                            <p className="text-5xl font-bold text-primary">{lifetimeBundle.price}</p>
                            <p className="text-muted-foreground">One-time payment</p>
                        </div>
                        <div className="md:col-span-2 space-y-3">
                             {lifetimeBundle.features.map(feature => (
                                 <div key={feature} className="flex items-center gap-2">
                                     <CheckCircle className="h-5 w-5 text-green-500" />
                                     <span className="font-medium">{feature}</span>
                                 </div>
                             ))}
                        </div>
                    </div>
                     <div className="mt-6 max-w-xs mx-auto">
                        {lifetimeBundle.paypalHostedButtonId && user ? (
                            <PayPalButton hostedButtonId={lifetimeBundle.paypalHostedButtonId} />
                        ) : (
                            <div className="text-center text-xs text-muted-foreground p-3 bg-muted rounded-md h-[40px] flex items-center justify-center">
                                Product not available.
                            </div>
                        )}
                    </div>
                </CardContent>
             </Card>
          </div>
        </main>
      </div>
    </>
  );
}

export default CreditsPage;
