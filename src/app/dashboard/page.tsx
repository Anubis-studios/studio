'use client';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { PlusCircle, Loader2 } from 'lucide-react';
import DashboardHeader from '@/components/dashboard-header';
import { useUser } from '@/firebase';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Paywall from '@/components/Paywall';

export default function DashboardPage() {
  const influencers = PlaceHolderImages;
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  const [followers, setFollowers] = useState<string[]>([]);
  const [posts, setPosts] = useState<string[]>([]);

  useEffect(() => {
    // This effect runs on the client. If the user is not logged in after the auth state
    // has been checked, it redirects them to the login page.
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  useEffect(() => {
    // Generate random data only on client-side after initial mount
    const randomFollowers = influencers.map(() => (Math.random() * 10).toFixed(1));
    const randomPosts = influencers.map(() => Math.floor(Math.random() * 100).toString());
    setFollowers(randomFollowers);
    setPosts(randomPosts);
  }, []); // Empty dependency array ensures this runs once on the client after mounting

  // Display a loading spinner while checking auth state.
  if (isUserLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  // If there's no user, render nothing while the redirect happens.
  if (!user) {
    return null;
  }

  return (
    <Paywall>
      <div className="flex flex-col h-full">
        <DashboardHeader title="Home" />
        <main className="flex-1 p-4 md:p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-headline">Welcome Back, {user.displayName || user.email}!</h1>
              <p className="text-muted-foreground">Here are your AI influencer projects.</p>
            </div>
            <Button asChild>
              <Link href="/dashboard/influencers">
                 <PlusCircle className="mr-2 h-4 w-4" />
                  New Influencer
              </Link>
            </Button>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {influencers.map((influencer, index) => (
              <Card key={influencer.id} className="bg-card/60 backdrop-blur-xl border-border/30 overflow-hidden">
                <CardHeader className="p-0 relative h-48">
                  <Image
                    src={influencer.imageUrl}
                    alt={influencer.description}
                    fill
                    style={{ objectFit: 'cover' }}
                    data-ai-hint={influencer.imageHint}
                  />
                   <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                   <CardTitle className="absolute bottom-4 left-4 text-primary-foreground font-headline">
                      {influencer.description.split(" ")[0]} AI
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 space-y-4">
                  <div className="flex justify-between text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                          <span>Posts: <strong>{posts[index] || 0}</strong></span>
                      </div>
                      <div className="flex items-center gap-1">
                          <span>Followers: <strong>{followers[index] || 0}k</strong></span>
                      </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                      <Badge variant="secondary">Fitness</Badge>
                      <Badge variant="secondary">Tech</Badge>
                      <Badge variant="secondary">Lifestyle</Badge>
                  </div>
                   <Button variant="outline" className="w-full">Manage</Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </main>
      </div>
    </Paywall>
  );
}
