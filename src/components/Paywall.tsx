'use client';

import React from 'react';
import { useUser, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useDoc } from '@/firebase/firestore/use-doc';
import { Loader2, Lock } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

interface PaywallProps {
  children: React.ReactNode;
}

const Paywall: React.FC<PaywallProps> = ({ children }) => {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const searchParams = useSearchParams();
  const isBypass = searchParams.get('bypass') === 'true';

  const userProfileRef = useMemoFirebase(() => {
    if (isBypass || !firestore || !user?.uid) return null; // Don't fetch if bypassing
    return doc(firestore, 'users', user.uid);
  }, [firestore, user?.uid, isBypass]);

  const { data: userProfile, isLoading: isProfileLoading } = useDoc<{ credits: number }>(userProfileRef);

  const isLoading = isUserLoading || (isProfileLoading && !isBypass);
  
  // Always allow access if bypass is active
  const hasPurchased = isBypass || (userProfile && userProfile.credits > 0);

  if (isLoading) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!hasPurchased) {
    return (
        <main className="flex-1 p-4 md:p-6 flex items-center justify-center">
            <Card className="max-w-md text-center bg-card/60 backdrop-blur-xl border-border/30">
                <CardHeader>
                    <CardTitle className="flex items-center justify-center gap-2">
                        <Lock className="text-primary"/>
                        Content Locked
                    </CardTitle>
                    <CardDescription>
                        You need to purchase credits to access this part of the dashboard.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground mb-4">
                        Your account has no credits. Please visit the credits page to top up your account and unlock all features.
                    </p>
                     <Button asChild>
                        <Link href="/dashboard/credits">
                            Purchase Credits
                        </Link>
                    </Button>
                </CardContent>
            </Card>
        </main>
    );
  }

  return <>{children}</>;
};

export default Paywall;
