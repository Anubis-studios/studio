
'use client';
import DashboardHeader from '@/components/dashboard-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { aiToolsCategories } from '@/lib/ai-tools-data';
import { Wand2 } from 'lucide-react';
import Link from 'next/link';
import { slugify } from '@/lib/utils';
import Paywall from '@/components/Paywall';

export default function AiToolsPage() {
  return (
    <Paywall>
    <div className="flex flex-col h-full">
      <DashboardHeader title="AI Tools Directory" />
      <main className="flex-1 p-4 md:p-6">
        <div className="max-w-7xl mx-auto">
            <Card className="mb-6 bg-card/60 backdrop-blur-xl border-border/30">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Wand2 className="text-primary" />
                        Explore the AI Universe
                    </CardTitle>
                    <CardDescription>
                        A curated list of powerful AI tools to supercharge your productivity, creativity, and business.
                    </CardDescription>
                </CardHeader>
            </Card>

            <Accordion type="multiple" className="w-full space-y-4">
            {aiToolsCategories.map((category, index) => (
                <AccordionItem key={index} value={`item-${index}`} className="bg-card/60 backdrop-blur-xl border-border/30 rounded-lg px-4">
                <AccordionTrigger className="text-lg font-headline hover:no-underline">
                    <div className="flex items-center gap-3">
                        <category.icon className="h-6 w-6 text-primary" />
                        {category.category}
                    </div>
                </AccordionTrigger>
                <AccordionContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-4">
                    {category.subCategories.map((sub, subIndex) => (
                        <Card key={subIndex} className="bg-background/50">
                            <CardHeader>
                                <CardTitle className="text-md">{sub.title}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <ul className="space-y-3">
                                {sub.tools.map((tool, toolIndex) => (
                                    <li key={toolIndex}>
                                      <Link href={`/dashboard/ai-tools/${slugify(tool.name)}`} className="group">
                                        <p className="font-semibold group-hover:text-primary transition-colors">{tool.name}</p>
                                        <p className="text-sm text-muted-foreground">{tool.description}</p>
                                      </Link>
                                    </li>
                                ))}
                                </ul>
                            </CardContent>
                        </Card>
                    ))}
                    </div>
                </AccordionContent>
                </AccordionItem>
            ))}
            </Accordion>
        </div>
      </main>
    </div>
    </Paywall>
  );
}
