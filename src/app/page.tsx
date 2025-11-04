import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Image from 'next/image';
import { ArrowRight, CheckCircle, Star } from 'lucide-react';
import { Icons } from '@/components/icons';

const features = [
  {
    title: 'AI Influencer Creation',
    description: 'Design unique AI personas with distinct styles, personalities, and backstories. Go from a simple idea to a fully-realized virtual influencer in minutes.',
    icon: Icons.logo,
  },
  {
    title: 'Generative Content Studio',
    description: 'Produce a wide array of content, from social media posts and blog articles to video scripts and ad copy, all tailored to your influencer\'s voice.',
    icon: Icons.logo,
  },
  {
    title: 'AI Agent Orchestrator',
    description: 'Deploy autonomous AI agents to manage content calendars, automate posts, analyze engagement, and execute complex marketing strategies.',
    icon: Icons.logo,
  },
  {
    title: 'Bot & Mini-App Builder',
    description: 'Create interactive Telegram bots or standalone mini-apps for your AI influencers to engage directly with their audience.',
    icon: Icons.logo,
  },
];

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative pt-16 md:pt-24 lg:pt-32">
           <div
            className="absolute top-0 left-0 -z-10 h-full w-full bg-background"
            style={{
              backgroundImage:
                'radial-gradient(circle at top left, hsl(var(--primary) / 0.1), transparent 30%), radial-gradient(circle at bottom right, hsl(var(--accent) / 0.1), transparent 30%)',
            }}
          />
          <div className="container px-4 md:px-6">
            <div className="grid md:grid-cols-2 gap-10 items-center">
              <div className="space-y-4">
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-headline tracking-tighter">
                  Build, Manage, and Deploy AI Influencers
                </h1>
                <p className="max-w-[600px] text-muted-foreground md:text-xl">
                  Creator Surge A.I is the all-in-one platform for creating and monetizing virtual personas. No code, no limits. Just pure creative power.
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Button asChild size="lg">
                    <Link href="/signup">
                      Get Started Free <ArrowRight className="ml-2" />
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="lg">
                    <Link href="/pricing">View Pricing</Link>
                  </Button>
                </div>
              </div>
              <div className="relative h-96">
                 <Image
                    src="https://images.unsplash.com/photo-1557053910-d9eadeed1c58?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxfHx3b21hbiUyMHBvcnRyYWl0fGVufDB8fHx8MTc2MjAzMDE4OXww&ixlib=rb-4.1.0&q=80&w=1080"
                    alt="AI Influencer"
                    fill
                    className="object-cover rounded-2xl shadow-2xl"
                  />
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20 lg:py-32">
          <div className="container px-4 md:px-6">
            <div className="text-center space-y-4">
              <h2 className="text-3xl md:text-4xl font-headline">A New Dimension of Content Creation</h2>
              <p className="max-w-2xl mx-auto text-muted-foreground">
                From autonomous agents to generative content, our platform provides everything you need to build an AI empire.
              </p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mt-12">
              {features.map((feature) => (
                <div key={feature.title} className="p-6 rounded-lg bg-card/60 backdrop-blur-xl border border-border/30">
                  <feature.icon className="h-8 w-8 text-primary mb-4" />
                  <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground text-sm">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section className="bg-card/30 backdrop-blur-sm py-20 lg:py-32">
          <div className="container px-4 md:px-6">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl md:text-4xl font-headline">Loved by Creators Worldwide</h2>
                <p className="text-muted-foreground mt-4">
                  Don't just take our word for it. Here's what leading creators and agencies are saying about Creator Surge A.I.
                </p>
              </div>
              <div className="space-y-8">
                <div className="p-6 rounded-lg bg-card/60 border border-border/30">
                  <div className="flex items-center gap-4">
                    <Image src="https://picsum.photos/seed/user1/48/48" alt="User 1" width={48} height={48} className="rounded-full" />
                    <div>
                      <h4 className="font-semibold">Jenna Tools</h4>
                      <p className="text-sm text-muted-foreground">Digital Agency CEO</p>
                    </div>
                  </div>
                  <p className="mt-4 text-muted-foreground">"This platform has revolutionized our workflow. We can now launch and manage a dozen AI influencers in the time it used to take for one."</p>
                </div>
                 <div className="p-6 rounded-lg bg-card/60 border border-border/30">
                  <div className="flex items-center gap-4">
                    <Image src="https://picsum.photos/seed/user2/48/48" alt="User 2" width={48} height={48} className="rounded-full" />
                    <div>
                      <h4 className="font-semibold">Alex "Cypher" Chen</h4>
                      <p className="text-sm text-muted-foreground">Indie Creator</p>
                    </div>
                  </div>
                  <p className="mt-4 text-muted-foreground">"As a solo creator, the AI agent is a game-changer. It handles my entire content pipeline, letting me focus on the bigger picture."</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 lg:py-32">
          <div className="container px-4 md:px-6 text-center">
            <h2 className="text-3xl md:text-4xl font-headline">Ready to Build the Future?</h2>
            <p className="text-muted-foreground mt-4 max-w-xl mx-auto">
              Start your journey into AI-driven content creation today. Your first influencer is just a few clicks away.
            </p>
            <Button asChild size="lg" className="mt-8">
              <Link href="/signup">
                Sign Up Now <ArrowRight className="ml-2" />
              </Link>
            </Button>
          </div>
        </section>
      </main>
    </div>
  );
}

    