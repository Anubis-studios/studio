import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Check, X } from 'lucide-react';
import Link from 'next/link';

const tiers = [
  {
    name: 'Starter',
    price: '$29',
    pricePeriod: '/month',
    description: 'For individuals and creators getting started with AI influencers.',
    features: [
      { text: '1 AI Influencer' },
      { text: '500,000 Credits/mo' },
      { text: 'Basic Content Generation' },
      { text: '1 Mini-App/Bot' },
      { text: 'Community Support' },
    ],
    cta: 'Get Started',
    href: '/signup',
  },
  {
    name: 'Pro',
    price: '$99',
    pricePeriod: '/month',
    description: 'For power users and small agencies managing multiple personas.',
    features: [
      { text: '5 AI Influencers' },
      { text: '2,500,000 Credits/mo' },
      { text: 'Advanced Content Generation' },
      { text: '5 Mini-Apps/Bots' },
      { text: 'AI Agent Orchestrator' },
      { text: 'Email & Chat Support' },
    ],
    cta: 'Choose Pro',
    href: '/signup',
    featured: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    pricePeriod: '',
    description: 'For large agencies and brands requiring scalable, custom solutions.',
    features: [
      { text: 'Unlimited AI Influencers' },
      { text: 'Custom Credit Allocation' },
      { text: 'All AI Tools & Features' },
      { text: 'Unlimited Mini-Apps/Bots' },
      { text: 'Dedicated API Access' },
      { text: 'Dedicated Account Manager' },
    ],
    cta: 'Contact Sales',
    href: '/contact',
  },
];

const featureComparison = [
    { feature: "AI Influencers", starter: "1", pro: "5", enterprise: "Unlimited" },
    { feature: "Monthly Credits", starter: "500k", pro: "2.5M", enterprise: "Custom" },
    { feature: "Content Studio", starter: true, pro: true, enterprise: true },
    { feature: "Mini-Apps/Bots", starter: "1", pro: "5", enterprise: "Unlimited" },
    { feature: "AI Agent Orchestrator", starter: false, pro: true, enterprise: true },
    { feature: "API Access", starter: false, pro: false, enterprise: true },
    { feature: "Support", starter: "Community", pro: "Email & Chat", enterprise: "Dedicated" },
];

export default function PricingPage() {
  return (
    <div className="py-12 md:py-20">
      <div className="container px-4 md:px-6">
        <div className="text-center max-w-3xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-headline tracking-tighter">Find the Perfect Plan</h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Whether you're just starting out or scaling an empire, we have a plan that fits your creative needs.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 mt-12 md:mt-20 max-w-5xl mx-auto">
          {tiers.map((tier) => (
            <Card key={tier.name} className={`flex flex-col bg-card/60 backdrop-blur-xl border-border/30 ${tier.featured ? 'border-primary shadow-2xl' : ''}`}>
              <CardHeader className="flex-1">
                {tier.featured && <div className="text-primary font-semibold text-sm mb-2">Most Popular</div>}
                <CardTitle className="text-2xl font-headline">{tier.name}</CardTitle>
                <CardDescription>{tier.description}</CardDescription>
                <div className="pt-4">
                  <span className="text-4xl font-bold">{tier.price}</span>
                  <span className="text-muted-foreground">{tier.pricePeriod}</span>
                </div>
              </CardHeader>
              <CardContent className="flex-1">
                <ul className="space-y-3">
                  {tier.features.map((feature) => (
                    <li key={feature.text} className="flex items-center">
                      <Check className="h-5 w-5 text-green-500 mr-3" />
                      <span>{feature.text}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <div className="p-6">
                <Button asChild className="w-full" variant={tier.featured ? 'default' : 'outline'}>
                  <Link href={tier.href}>{tier.cta}</Link>
                </Button>
              </div>
            </Card>
          ))}
        </div>

         <div className="mt-20 md:mt-32">
            <h2 className="text-3xl text-center font-headline mb-10">Full Feature Comparison</h2>
            <div className="overflow-x-auto">
                <table suppressHydrationWarning className="w-full max-w-4xl mx-auto border-collapse">
                    <thead>
                        <tr className="border-b border-border/30">
                            <th className="text-left p-4 font-semibold">Feature</th>
                            <th className="text-center p-4 font-semibold">Starter</th>
                            <th className="text-center p-4 font-semibold">Pro</th>
                            <th className="text-center p-4 font-semibold">Enterprise</th>
                        </tr>
                    </thead>
                    <tbody>
                        {featureComparison.map(item => (
                            <tr key={item.feature} className="border-b border-border/20">
                                <td className="p-4">{item.feature}</td>
                                <td className="text-center p-4">
                                    {typeof item.starter === 'boolean' ? 
                                        (item.starter ? <Check className="h-5 w-5 text-green-500 mx-auto" /> : <X className="h-5 w-5 text-muted-foreground mx-auto" />) 
                                        : item.starter}
                                </td>
                                 <td className="text-center p-4">
                                    {typeof item.pro === 'boolean' ? 
                                        (item.pro ? <Check className="h-5 w-5 text-green-500 mx-auto" /> : <X className="h-5 w-5 text-muted-foreground mx-auto" />) 
                                        : item.pro}
                                </td>
                                <td className="text-center p-4">
                                    {typeof item.enterprise === 'boolean' ? 
                                        (item.enterprise ? <Check className="h-5 w-5 text-green-500 mx-auto" /> : <X className="h-5 w-5 text-muted-foreground mx-auto" />) 
                                        : item.enterprise}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>

      </div>
    </div>
  );
}
