'use client';
import { useState } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import DashboardHeader from '@/components/dashboard-header';
import { UploadCloud, Film, Image as ImageIcon, Music, FileText } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import Paywall from '@/components/Paywall';

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  return (
    <Paywall>
    <div className="flex flex-col h-full">
      <DashboardHeader title="Upload Content" />
      <main className="flex-1 p-4 md:p-6 flex items-center justify-center">
        <Card className="w-full max-w-2xl bg-card/60 backdrop-blur-xl border-border/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UploadCloud className="text-primary" />
              Upload Your Next Viral Hit
            </CardTitle>
            <CardDescription>
              Drag and drop your video, image, or audio file here to get started.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="file-upload" className="block">
                <div className="w-full h-48 border-2 border-dashed border-border/50 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:bg-muted/50 transition-colors">
                  {preview ? (
                     <Image src={preview} alt="File preview" width={192} height={192} className="h-full w-auto object-contain rounded-md" />
                  ) : (
                    <>
                      <UploadCloud className="h-12 w-12 text-muted-foreground" />
                      <p className="text-muted-foreground mt-2">Click or drag file to upload</p>
                    </>
                  )}
                </div>
              </Label>
              <Input id="file-upload" type="file" className="hidden" onChange={handleFileChange} accept="video/*,image/*,audio/*"/>
            </div>

            <div className="space-y-2">
              <Label htmlFor="caption">Caption</Label>
              <Textarea id="caption" placeholder="Describe your content..." />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <div className="space-y-2">
                <Label htmlFor="influencer">AI Influencer</Label>
                <Select>
                  <SelectTrigger id="influencer">
                    <SelectValue placeholder="Select an AI Influencer" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="nova-starr">Nova Starr</SelectItem>
                    <SelectItem value="aiden-cybersmith">Aiden Cybersmith</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                 <Label htmlFor="platform">Platform</Label>
                <Select>
                  <SelectTrigger id="platform">
                    <SelectValue placeholder="Select a Platform" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="tiktok">TikTok</SelectItem>
                    <SelectItem value="youtube-shorts">YouTube Shorts</SelectItem>
                    <SelectItem value="instagram-reels">Instagram Reels</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button className="w-full" size="lg">
              Upload and Post
            </Button>
          </CardContent>
        </Card>
      </main>
    </div>
    </Paywall>
  );
}
