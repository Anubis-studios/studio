'use client';
import { useState } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { generateImageVariants } from '@/ai/flows/generate-image-variants';
import { useToast } from '@/hooks/use-toast';
import { Sparkles, Download, Zap } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useUser } from '@/firebase';
import { deductCredits } from '@/firebase/credits';

const IMAGE_GENERATION_COST = 10;

export default function ImageGeneratorTool() {
  const { toast } = useToast();
  const { user } = useUser();
  const [prompt, setPrompt] = useState('');
  const [numVariants, setNumVariants] = useState(1);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleGenerate = async () => {
    if (!prompt) {
      toast({
        variant: 'destructive',
        title: 'Prompt is required',
        description: 'Please provide a prompt for image generation.',
      });
      return;
    }

    if (!user) {
      toast({
        variant: 'destructive',
        title: 'Authentication Error',
        description: 'You must be logged in to generate images.',
      });
      return;
    }
    
    const totalCost = numVariants * IMAGE_GENERATION_COST;

    setIsLoading(true);
    setImageUrls([]);

    try {
      await deductCredits(user.uid, totalCost);
      const result = await generateImageVariants({
        prompt: prompt,
        numVariants: numVariants,
        userId: user.uid,
      });
      setImageUrls(result.imageUrls);
      toast({
        title: 'Images Generated!',
        description: `${totalCost} credits were deducted.`,
      });
    } catch (error: any) {
      console.error('Image Generation Error:', error);
      toast({
        variant: 'destructive',
        title: 'Uh oh! Something went wrong.',
        description: error.message || 'Could not generate images.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const downloadImage = (url: string, index: number) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = `${prompt.substring(0, 20).replace(/\s/g, '_')}_${index}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <Card className="bg-card/60 backdrop-blur-xl border-border/30">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="text-primary" />
            Image Generator
          </CardTitle>
          <CardDescription>
            Create stunning images from a text prompt.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="prompt">Prompt</Label>
            <Input id="prompt" placeholder="e.g., A majestic lion in a futuristic city" value={prompt} onChange={(e) => setPrompt(e.target.value)} disabled={!user}/>
          </div>
          <div className="space-y-2">
            <Label htmlFor="variants">Number of Images</Label>
            <Input id="variants" type="number" min="1" max="4" value={numVariants} onChange={(e) => setNumVariants(parseInt(e.target.value))} disabled={!user} />
          </div>
          <Button onClick={handleGenerate} disabled={isLoading || !user} className="w-full">
             {isLoading ? 'Generating...' : (
              <div className="flex items-center gap-2">
                <Zap />
                <span>Generate ({numVariants * IMAGE_GENERATION_COST} credits)</span>
              </div>
            )}
          </Button>
        </CardContent>
      </Card>

      <Card className="bg-card/60 backdrop-blur-xl border-border/30">
        <CardHeader>
          <CardTitle>Generated Images</CardTitle>
          <CardDescription>
            Your generated images will appear here.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-80 w-full rounded-md border">
            <div className="p-4 grid grid-cols-2 gap-4">
              {isLoading && Array.from({ length: numVariants }).map((_, i) => (
                <div key={i} className="aspect-square bg-muted rounded-lg flex items-center justify-center">
                  <Sparkles className="h-8 w-8 text-primary animate-pulse" />
                </div>
              ))}
              {imageUrls.map((url, index) => (
                <div key={index} className="relative group aspect-square">
                  <Image src={url} alt={`Generated image ${index + 1}`} fill className="rounded-lg object-cover" />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Button size="icon" variant="ghost" onClick={() => downloadImage(url, index)}>
                      <Download className="h-6 w-6 text-white" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
            {!isLoading && imageUrls.length === 0 && (
                 <div className="h-full flex items-center justify-center text-muted-foreground">
                    Images will appear here...
                </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
