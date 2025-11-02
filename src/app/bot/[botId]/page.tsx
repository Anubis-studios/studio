'use client';

import { useParams, useRouter } from 'next/navigation';
import { useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useDoc } from '@/firebase/firestore/use-doc';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Bot, Loader2 } from 'lucide-react';
import Link from 'next/link';

interface Project {
  id: string;
  name: string;
  platform: 'Telegram' | 'WebApp' | 'Discord';
  status: 'Active' | 'Inactive';
  description?: string;
}

export default function LaunchedBotPage() {
  const params = useParams();
  const router = useRouter();
  const botId = params.botId as string;

  const { user } = useUser();
  const firestore = useFirestore();

  const botDocRef = useMemoFirebase(() => {
    if (!user || !firestore || !botId) return null;
    return doc(firestore, `users/${user.uid}/projects`, botId);
  }, [user, firestore, botId]);

  const { data: bot, isLoading } = useDoc<Project>(botDocRef);

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!bot) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background p-4">
        <Card className="text-center">
          <CardHeader>
            <CardTitle>Bot Not Found</CardTitle>
            <CardDescription>
              The bot you are looking for does not exist or you do not have permission to view it.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/dashboard/bots">
                <ArrowLeft className="mr-2" />
                Back to Bots
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background p-4 md:p-8">
       <header className="mb-8">
            <Button variant="outline" onClick={() => router.back()}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Dashboard
            </Button>
       </header>
      <main className="flex flex-1 items-center justify-center">
        <Card className="w-full max-w-2xl bg-card/60 backdrop-blur-xl border-border/30">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                <Bot className="h-8 w-8 text-primary" />
            </div>
            <CardTitle className="text-4xl font-headline">{bot.name}</CardTitle>
            <CardDescription className="text-lg">({bot.platform} Mini App)</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mt-4 rounded-lg bg-muted p-6 text-center">
              <p className="text-muted-foreground">
                {bot.description || 'No description provided for this bot.'}
              </p>
            </div>
            <div className="mt-8 border-t pt-6 text-center text-sm text-muted-foreground">
              <p>This is the live view of your Mini App.</p>
              <p>You can build out its functionality from here.</p>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
