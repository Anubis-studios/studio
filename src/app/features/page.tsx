import { Icons } from '@/components/icons';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle } from 'lucide-react';
import Image from 'next/image';

const featureDetails = [
  {
    title: 'AI Influencer Creation & Management',
    description: 'Bring your digital personas to life. Our intuitive editor allows you to define every aspect of your AI influencer, from their appearance and voice to their personality traits and backstory. Manage multiple influencers from a single dashboard.',
    imageUrl: 'https://picsum.photos/seed/feat1/800/600',
    imageHint: 'digital art',
    points: [
      'Customize appearance with advanced style controls.',
      'Define personality with detailed trait settings.',
      'Craft unique backstories and knowledge bases.',
      'Organize all your influencers in one place.',
    ],
  },
  {
    title: 'Autonomous AI Agent Orchestrator',
    description: 'Put your content strategy on autopilot. Deploy sophisticated AI agents that can plan, create, and publish content across multiple platforms, analyze performance, and adapt to audience feedback.',
    imageUrl: 'https://picsum.photos/seed/feat2/800/600',
    imageHint: 'automation network',
    points: [
      'Create and execute multi-day content calendars.',
      'Automatically generate and post images, text, and videos.',
      'Analyze engagement metrics to optimize strategy.',
      'Integrate with platforms like Telegram, Discord, and more.',
    ],
  },
  {
    title: 'Generative Content Studio',
    description: 'Never run out of ideas again. The Content Studio is your creative co-pilot, equipped with templates to generate high-quality, on-brand content for any platform or purpose.',
    imageUrl: 'https://picsum.photos/seed/feat3/800/600',
    imageHint: 'creative studio',
    points: [
      'Generate social media posts, threads, and bios.',
      'Brainstorm blog post ideas and write full articles.',
      'Create compelling video script hooks and outlines.',
      'Generate ad copy that converts.',
    ],
  },
  {
    title: 'Bot & Mini-App Creation',
    description: 'Build deeper connections with your audience through interactive experiences. Launch custom Telegram bots or web-based mini-apps that allow fans to chat directly with your AI influencer.',
    imageUrl: 'https://picsum.photos/seed/feat4/800/600',
    imageHint: 'chat interface',
    points: [
      'No-code builder for Telegram, Discord, and WebApps.',
      'Enable direct, interactive conversations with your AI.',
      'Launch simple games or utility apps for your audience.',
      'Fully integrated with your AI influencer\'s knowledge base.',
    ],
  },
];

export default function FeaturesPage() {
  return (
    <div className="py-12 md:py-20">
      <div className="container px-4 md:px-6">
        <div className="text-center max-w-3xl mx-auto mb-12 md:mb-20">
          <h1 className="text-4xl md:text-5xl font-headline tracking-tighter">The Future of Digital Identity</h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Creator Surge A.I provides an end-to-end toolkit for the next generation of digital creation. Explore the powerful features that set you apart.
          </p>
        </div>

        <div className="space-y-20 md:space-y-32">
          {featureDetails.map((feature, index) => (
            <div
              key={feature.title}
              className={`grid lg:grid-cols-2 gap-8 md:gap-12 items-center ${index % 2 !== 0 ? 'lg:grid-flow-row-dense' : ''}`}
            >
              <div className={`space-y-4 ${index % 2 !== 0 ? 'lg:col-start-2' : ''}`}>
                <h2 className="text-3xl font-headline">{feature.title}</h2>
                <p className="text-muted-foreground">{feature.description}</p>
                <ul className="space-y-2 pt-2">
                  {feature.points.map((point) => (
                    <li key={point} className="flex items-start">
                      <CheckCircle className="h-5 w-5 text-primary mt-1 mr-3 shrink-0" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="relative aspect-video rounded-lg overflow-hidden shadow-xl">
                 <Image
                    src={feature.imageUrl}
                    alt={feature.title}
                    fill
                    className="object-cover"
                    data-ai-hint={feature.imageHint}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

    