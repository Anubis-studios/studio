'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Code, Globe, Sparkles } from 'lucide-react';
import { generateWebsite, type GenerateWebsiteOutput } from '@/ai/flows/generate-website';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/firebase';
import { Label } from '../ui/label';

export default function WebsiteBuilderTool() {
  const { toast } = useToast();
  const { user } = useUser();
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [websiteOutput, setWebsiteOutput] = useState<GenerateWebsiteOutput | null>(null);

  const generationCost = 30;

  const handleGenerate = async () => {
    if (!prompt) {
      toast({
        variant: 'destructive',
        title: 'A prompt is required',
        description: 'Please describe the website you want to build.',
      });
      return;
    }

    if (!user) {
      toast({
        variant: 'destructive',
        title: 'Authentication Error',
        description: 'You must be logged in to generate a website.',
      });
      return;
    }

    setIsLoading(true);
    setWebsiteOutput(null);

    try {
      const result = await generateWebsite({
        prompt,
        userId: user.uid,
      });
      setWebsiteOutput(result);
    } catch (error: any) {
      console.error('Website Generation Error:', error);
      toast({
        variant: 'destructive',
        title: 'Uh oh! Something went wrong.',
        description: error.message || 'Could not generate the website.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <Card className="bg-card/60 backdrop-blur-xl border-border/30">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="text-primary" />
            AI Website Architect (Cost: {generationCost} Credits)
          </CardTitle>
          <CardDescription>
            Describe the website you want to build, and let AI do the rest.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="prompt">Website Description</Label>
            <Textarea
              id="prompt"
              placeholder="e.g., A modern landing page for a new coffee shop in San Francisco called 'The Foggy Bean'. Include a hero section, an 'about us' section, a menu, and a contact form."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              disabled={!user}
              rows={8}
            />
          </div>
          <Button onClick={handleGenerate} disabled={isLoading || !user} className="w-full">
            {isLoading ? 'Building your website...' : `Generate for ${generationCost} Credits`}
          </Button>
        </CardContent>
      </Card>

      <Card className="bg-card/60 backdrop-blur-xl border-border/30">
        <CardHeader>
          <CardTitle>Website Preview</CardTitle>
          <CardDescription>
            Your generated website will appear in a sandboxed iframe below.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="w-full aspect-[9/16] bg-muted rounded-lg border flex items-center justify-center">
            {isLoading && (
              <div className="flex flex-col items-center justify-center h-full">
                <Sparkles className="h-10 w-10 text-primary animate-pulse" />
                <p className="text-muted-foreground mt-2">Building...</p>
              </div>
            )}
            {websiteOutput ? (
              <iframe
                srcDoc={websiteOutput.html}
                className="w-full h-full rounded-lg"
                sandbox="allow-scripts"
                title="Generated Website Preview"
              />
            ) : (
              !isLoading && (
                <div className="h-full flex items-center justify-center text-muted-foreground">
                    Your website preview will appear here...
                </div>
              )
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
