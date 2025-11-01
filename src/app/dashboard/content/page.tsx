'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import DashboardHeader from '@/components/dashboard-header';
import { FileText, Sparkles } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { generateTextContent } from '@/ai/flows/generate-text-content';
import { useToast } from '@/hooks/use-toast';

export default function ContentPage() {
  const { toast } = useToast();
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

    setIsLoading(true);
    setGeneratedContent('');

    try {
      const result = await generateTextContent({
        templateName: template,
        topic: topic,
        additionalInstructions: instructions,
      });
      setGeneratedContent(result.content);
    } catch (error) {
      console.error('Content Generation Error:', error);
      toast({
        variant: 'destructive',
        title: 'Uh oh! Something went wrong.',
        description: 'Could not generate text content.',
      });
    } finally {
      setIsLoading(false);
    }
  };


  return (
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
              <Input id="topic" placeholder="e.g., The future of AI in content creation" value={topic} onChange={(e) => setTopic(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="template">Template</Label>
               <Select value={template} onValueChange={setTemplate}>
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
              />
            </div>
            <Button onClick={handleGenerate} disabled={isLoading} className="w-full">
              {isLoading ? 'Generating...' : 'Generate Content'}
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
  );
}
