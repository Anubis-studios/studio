'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Film, Upload, Sparkles } from 'lucide-react';
import { generateTalkingHeadVideo } from '@/ai/flows/generate-talking-head-video';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { useUser } from '@/firebase';

export default function TalkingHeadVideoTool() {
  const { toast } = useToast();
  const { user } = useUser();
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [script, setScript] = useState('');
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const videoCost = 50;

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!image || !script) {
      toast({
        variant: 'destructive',
        title: 'Image and script are required',
        description: 'Please provide both an image and a script.',
      });
      return;
    }

     if (!user) {
      toast({
        variant: 'destructive',
        title: 'Authentication Error',
        description: 'You must be logged in to generate videos.',
      });
      return;
    }

    setIsLoading(true);
    setGeneratedVideoUrl('');

    const reader = new FileReader();
    reader.readAsDataURL(image);
    reader.onload = async () => {
      const imageDataUri = reader.result as string;
      try {
        const result = await generateTalkingHeadVideo({
          image: imageDataUri,
          script: script,
          userId: user.uid,
        });
        setGeneratedVideoUrl(result.videoUrl);
      } catch (error: any) {
        console.error('Video Generation Error:', error);
        toast({
          variant: 'destructive',
          title: 'Uh oh! Something went wrong.',
          description: error.message || 'Could not generate video.',
        });
      } finally {
        setIsLoading(false);
      }
    };
    reader.onerror = (error) => {
        console.error("Error reading file:", error);
        toast({
            variant: "destructive",
            title: "File Read Error",
            description: "Could not read the selected image file.",
        });
        setIsLoading(false);
    }
  };

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <Card className="bg-card/60 backdrop-blur-xl border-border/30">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Film className="text-primary" />
            Talking Head Video (Cost: {videoCost} Credits)
          </CardTitle>
          <CardDescription>
            Create a lip-synced video from an image and a script.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="image-upload">Headshot Image</Label>
            <Input id="image-upload" type="file" accept="image/*" onChange={handleImageChange} disabled={!user}/>
            {imagePreview && (
              <div className="mt-2 relative w-32 h-32">
                <Image src={imagePreview} alt="Image preview" layout="fill" objectFit="cover" className="rounded-md" />
              </div>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="script">Script</Label>
            <Textarea
              id="script"
              placeholder="Enter the script for the video..."
              value={script}
              onChange={(e) => setScript(e.target.value)}
              rows={6}
              disabled={!user}
            />
          </div>
          <Button onClick={handleGenerate} disabled={isLoading || !user} className="w-full">
            {isLoading ? 'Generating Video...' : `Generate for ${videoCost} Credits`}
          </Button>
        </CardContent>
      </Card>

      <Card className="bg-card/60 backdrop-blur-xl border-border/30">
        <CardHeader>
          <CardTitle>Generated Video</CardTitle>
          <CardDescription>
            Your talking head video will appear here.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="w-full aspect-video bg-muted rounded-lg flex items-center justify-center">
            {isLoading && <Sparkles className="h-10 w-10 text-primary animate-pulse" />}
            {generatedVideoUrl && (
              <video src={generatedVideoUrl} controls className="w-full h-full rounded-lg" />
            )}
            {!isLoading && !generatedVideoUrl && (
                <p className="text-muted-foreground">Video will appear here...</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
