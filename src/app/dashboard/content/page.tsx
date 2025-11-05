'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import DashboardHeader from '@/components/dashboard-header';
import { FileText, Sparkles, Zap } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { generateTextContent } from '@/ai/flows/generate-text-content';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/firebase';
import Paywall from '@/components/Paywall';
import { deductCredits } from '@/firebase/credits';

const TEXT_GENERATION_COST = 5;

export default function ContentPage() {
  const { toast } = useToast();
  const { user } = useUser();
  const [topic, setTopic] = useState('');
  const [template, setTemplate] = useState('social-media-post');
  const [instructions, setInstructions] = useState('');
  const [generatedContent, setGeneratedContent] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleGenerate = async () => {
    if (!topic) {
      toast({
        variant: 'destructive',
        title: 'Topic is required',
        description: 'Please provide a topic for content generation.',
      });
      return;
    }

    if (!user) {
        toast({
            variant: 'destructive',
            title: 'Authentication Error',
            description: 'You must be logged in to generate content.',
        });
        return;
    }

    setIsLoading(true);
    setGeneratedContent('');

    try {
      await deductCredits(user.uid, TEXT_GENERATION_COST);
      const result = await generateTextContent({
        templateName: template,
        topic: topic,
        additionalInstructions: instructions,
        userId: user.uid,
      });
      setGeneratedContent(result.content);
      toast({
        title: 'Content Generated!',
        description: `${TEXT_GENERATION_COST} credits were deducted.`,
      });
    } catch (error: any) {
      console.error('Content Generation Error:', error);
      toast({
        variant: 'destructive',
        title: 'Uh oh! Something went wrong.',
        description: error.message || 'Could not generate text content.',
      });
    } finally {
      setIsLoading(false);
    }
  };


  return (
    <Paywall>
    <div className="flex flex-col h-full">
      <DashboardHeader title="Content Studio" />
      <main className="flex-1 p-4 md:p-6 grid md:grid-cols-2 gap-6 max-w-7xl mx-auto">
        <Card className="bg-card/60 backdrop-blur-xl border-border/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="text-primary" />
              Content Generator
            </CardTitle>
            <CardDescription>
              Create compelling text content for your AI influencer.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="topic">Topic</Label>
              <Input id="topic" placeholder="e.g., The future of AI in content creation" value={topic} onChange={(e) => setTopic(e.target.value)} disabled={!user} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="template">Template</Label>
               <Select value={template} onValueChange={setTemplate} disabled={!user}>
                <SelectTrigger id="template">
                  <SelectValue placeholder="Select a template" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="social-media-post">Social Media Post</SelectItem>
                  <SelectItem value="blog-post-idea">Blog Post Idea</SelectItem>
                  <SelectItem value="video-script-hook">Video Script Hook</SelectItem>
                  <SelectItem value="twitter-thread">Twitter Thread</SelectItem>
                </SelectContent>
              </Select>
            </div>
             <div className="space-y-2">
              <Label htmlFor="instructions">Additional Instructions (Optional)</Label>
              <Textarea
                id="instructions"
                placeholder="e.g., Make it sound enthusiastic and use emojis."
                value={instructions} 
                onChange={(e) => setInstructions(e.target.value)}
                disabled={!user}
              />
            </div>
            <Button onClick={handleGenerate} disabled={isLoading || !user} className="w-full">
               {isLoading ? 'Generating...' : (
                <div className="flex items-center gap-2">
                  <Zap />
                  <span>Generate ({TEXT_GENERATION_COST} credits)</span>
                </div>
              )}
            </Button>
          </CardContent>
        </Card>

        <Card className="bg-card/60 backdrop-blur-xl border-border/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText />
              Generated Output
            </CardTitle>
             <CardDescription>
              Your generated content will appear here.
            </CardDescription>
          </CardHeader>
          <CardContent>
             <Textarea
                readOnly
                value={generatedContent}
                className="h-64 flex-1 bg-muted"
                placeholder="AI output..."
              />
               <Button variant="outline" className="mt-4 w-full" disabled={!generatedContent}>
                Copy to Clipboard
              </Button>
          </CardContent>
        </Card>
      </main>
    </div>
    </Paywall>
  );
}
