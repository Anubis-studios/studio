
'use client';
import { useParams } from 'next/navigation';
import { aiToolsCategories } from '@/lib/ai-tools-data';
import DashboardHeader from '@/components/dashboard-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Zap } from 'lucide-react';
import Link from 'next/link';
import { unslugify } from '@/lib/utils';
import ImageGeneratorTool from '@/components/ai-tools/image-generator-tool';
import TextContentTool from '@/components/ai-tools/text-content-tool';
import AgentOrchestratorTool from '@/components/ai-tools/agent-orchestrator-tool';
import TalkingHeadVideoTool from '@/components/ai-tools/talking-head-video-tool';
import TravelItineraryTool from '@/components/ai-tools/travel-itinerary-tool';
import WebsiteBuilderTool from '@/components/ai-tools/website-builder-tool';

const toolComponentMap: Record<string, React.ComponentType> = {
  'Image Generators': ImageGeneratorTool,
  'Text to Video': TalkingHeadVideoTool,
  'Writing Generators': TextContentTool,
  'AI Agents': AgentOrchestratorTool,
  'MagicTrips': TravelItineraryTool,
  'AI Website Architect': WebsiteBuilderTool,
};

const findTool = (toolId: string) => {
    if (!toolId) return null;
    const toolName = unslugify(toolId);
    for (const category of aiToolsCategories) {
      for (const subCategory of category.subCategories) {
        const foundTool = subCategory.tools.find(t => t.name === toolName);
        if (foundTool) {
          return foundTool;
        }
      }
    }
    return null;
}

export default function AiToolDetailsPage() {
  const params = useParams();
  const toolId = params.toolId as string;
  const tool = findTool(toolId);

  const ToolComponent = tool ? toolComponentMap[tool.name] : null;


  if (!tool) {
    return (
      <div className="flex flex-col h-full">
        <DashboardHeader title="Tool Not Found" />
        <main className="flex-1 p-4 md:p-6 flex flex-col items-center justify-center">
            <Card>
                <CardHeader>
                    <CardTitle>Tool Not Found</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground mb-4">The AI tool you're looking for doesn't seem to exist.</p>
                    <Button asChild>
                        <Link href="/dashboard/ai-tools">
                            <ArrowLeft className="mr-2" />
                            Back to Tools Directory
                        </Link>
                    </Button>
                </CardContent>
            </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <DashboardHeader title={tool.name} />
      <main className="flex-1 p-4 md:p-6">
        <div className="max-w-6xl mx-auto space-y-6">
            <Button variant="outline" asChild>
                <Link href="/dashboard/ai-tools">
                    <ArrowLeft className="mr-2" />
                    Back to Directory
                </Link>
            </Button>
            
            {ToolComponent ? (
              <ToolComponent />
            ) : (
                <Card className="bg-card/60 backdrop-blur-xl border-border/30">
                    <CardHeader>
                        <CardTitle className="text-3xl font-headline">{tool.name}</CardTitle>
                        <CardDescription className="text-lg">{tool.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <p>This tool is not yet integrated. Detailed information about how to use {tool.name}, its features, and examples will be available here soon.</p>
                            <Button size="lg" disabled>
                                <Zap className="mr-2" />
                                Launch {tool.name}
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
      </main>
    </div>
  );
}
