'use client';
import { useState } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import DashboardHeader from '@/components/dashboard-header';
import { PlusCircle, User, Users, Bot } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';


export default function InfluencersPage() {
    const [influencers, setInfluencers] = useState(PlaceHolderImages);

  return (
    <div className="flex flex-col h-full">
      <DashboardHeader title="Manage Influencers" />
      <main className="flex-1 p-4 md:p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-headline flex items-center gap-2">
            <Users /> Your AI Influencers
          </h1>
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            Create New Influencer
          </Button>
        </div>

        <Tabs defaultValue="influencers">
          <TabsList>
            <TabsTrigger value="influencers">My Influencers</TabsTrigger>
            <TabsTrigger value="create">Create New</TabsTrigger>
          </TabsList>
          <TabsContent value="influencers">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {influencers.map((influencer) => (
                <Card key={influencer.id} className="bg-card/60 backdrop-blur-xl border-border/30 overflow-hidden">
                   <CardHeader className="p-0 relative h-48">
                        <Image
                        src={influencer.imageUrl}
                        alt={influencer.description}
                        fill
                        style={{ objectFit: 'cover' }}
                        data-ai-hint={influencer.imageHint}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                        <CardTitle className="absolute bottom-4 left-4 text-primary-foreground font-headline">
                            {influencer.description.split(" ")[0]} AI
                        </CardTitle>
                    </CardHeader>
                  <CardContent className="p-4">
                    <p className="text-sm text-muted-foreground mb-2">{influencer.description}</p>
                    <Button variant="outline" className="w-full">Manage</Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
          <TabsContent value="create">
             <Card className="max-w-2xl mx-auto bg-card/60 backdrop-blur-xl border-border/30">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><User /> Create a New AI Influencer</CardTitle>
                <CardDescription>
                  Define the personality and look of your new virtual influencer.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="influencer-name">Name</Label>
                    <Input id="influencer-name" placeholder="e.g., Nova Starr" />
                  </div>
                   <div className="space-y-2">
                    <Label htmlFor="influencer-category">Category</Label>
                    <Select>
                      <SelectTrigger id="influencer-category">
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="fitness">Fitness</SelectItem>
                        <SelectItem value="tech">Tech</SelectItem>
                        <SelectItem value="lifestyle">Lifestyle</SelectItem>
                        <SelectItem value="gaming">Gaming</SelectItem>
                         <SelectItem value="food">Food</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="influencer-description">Personality Description</Label>
                    <Textarea
                      id="influencer-description"
                      placeholder="Describe their personality, tone of voice, and interests."
                    />
                  </div>
                   <div className="space-y-2">
                    <Label>Avatar Style</Label>
                     <p className="text-sm text-muted-foreground">Choose a base style for your influencer's avatar.</p>
                     <div className="grid grid-cols-3 gap-4">
                        <Button variant="outline" className="h-24">Photorealistic</Button>
                        <Button variant="outline" className="h-24">Anime</Button>
                        <Button variant="outline" className="h-24">Cartoon</Button>
                     </div>
                  </div>
                  <Button type="submit" className="w-full">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Create Influencer
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
