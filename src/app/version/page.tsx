
import { Icons } from '@/components/icons';
import Link from 'next/link';
import { CheckCircle, Sparkles, Bot, Cpu } from 'lucide-react';

const features = [
    {
        icon: Cpu,
        title: "AI Influencer Creation & Management",
        description: "The core of the platform. Users can design unique AI personas, defining their appearance, voice, personality, and backstory. A central dashboard allows for easy management of all created influencers."
    },
    {
        icon: Sparkles,
        title: "AI Agent Orchestrator",
        description: "A sophisticated AI agent that acts as a creative co-pilot. It can plan content calendars, automate social media posting, analyze engagement, and execute marketing strategies based on high-level user commands."
    },
    {
        icon: Bot,
        title: "Bot & Mini-App Integration",
        description: "Build deeper audience connections by launching interactive Telegram bots or web-based mini-apps, allowing fans to chat directly with an AI influencer's persona."
    },
    {
        icon: CheckCircle,
        title: "Generative Content Studio",
        description: "A powerful suite of tools to generate high-quality, on-brand content. Includes generators for social media posts, ad copy, blog articles, and stunning images from text prompts."
    }
];

export default function VersionPage() {
  return (
    <div className="bg-background text-foreground min-h-screen">
      <header className="py-4 px-4 sm:px-6 lg:px-8 border-b border-border/30 sticky top-0 bg-background/80 backdrop-blur-lg z-10">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
            <Link href="/" className="flex items-center gap-2">
                 <Icons.logo className="h-8 w-8 text-primary" />
                <h1 className="text-2xl font-headline">Creator Surge A.I</h1>
            </Link>
            <Link href="/" className="text-sm font-medium hover:text-primary transition-colors">
                Back to Home
            </Link>
        </div>
      </header>
      <main className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-headline tracking-tighter text-primary">AI Forge v1.0</h1>
            <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
                Welcome to "The Genesis Engine," the foundational version of the AI Forge platform, designed to revolutionize digital creation.
            </p>
        </div>

        <div className="space-y-10">
            <div className="p-8 border border-border/30 rounded-lg bg-card/60 backdrop-blur-xl">
                 <h2 className="text-2xl font-headline mb-4">Platform Mission</h2>
                 <p className="text-muted-foreground">
                    Our mission is to provide creators, marketers, and brands with an end-to-end toolkit for the next generation of digital identity. AI Forge empowers you to build, manage, and deploy sophisticated AI-driven virtual influencers and content streams with zero code, turning your creative vision into a dynamic reality.
                 </p>
            </div>

            <div>
                <h2 className="text-3xl font-headline text-center mb-8">Core Features</h2>
                <div className="grid md:grid-cols-2 gap-8">
                    {features.map((feature) => (
                        <div key={feature.title} className="p-6 rounded-lg bg-card/60 backdrop-blur-xl border border-border/30">
                            <feature.icon className="h-8 w-8 text-primary mb-4" />
                            <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                            <p className="text-muted-foreground text-sm">{feature.description}</p>
                        </div>
                    ))}
                </div>
            </div>

            <div className="text-center pt-8">
                <p className="text-muted-foreground">This is just the beginning. Stay tuned for future updates and more advanced capabilities.</p>
            </div>
        </div>
      </main>
    </div>
  );
}
