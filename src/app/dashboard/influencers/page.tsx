'use client';
import { useState } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import DashboardHeader from '@/components/dashboard-header';
import { PlusCircle, User, Loader2, Zap } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useUser, useFirestore, useMemoFirebase } from '@/firebase';
import { useCollection } from '@/firebase/firestore/use-collection';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { generateAIInfluencerHeadshots } from '@/ai/flows/generate-ai-influencer-headshots';
import Paywall from '@/components/Paywall';
import { deductCredits } from '@/firebase/credits';

const INFLUENCER_CREATION_COST = 50;

const influencerSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters."),
    category: z.string().min(1, "Please select a category."),
    description: z.string().min(10, "Description must be at least 10 characters."),
    avatarStyle: z.string().min(1, "Please select an avatar style.")
});

type InfluencerFormData = z.infer<typeof influencerSchema>;

interface AIInfluencer {
    id: string;
    name: string;
    description: string;
    avatarUrl: string;
    category: string;
    userId: string;
}

export default function InfluencersPage() {
    const { toast } = useToast();
    const { user } = useUser();
    const firestore = useFirestore();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const influencersCollectionRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return collection(firestore, `users/${user.uid}/ai_influencers`);
    }, [user, firestore]);

    const { data: influencers, isLoading: isLoadingInfluencers } = useCollection<AIInfluencer>(influencersCollectionRef);

    const form = useForm<InfluencerFormData>({
        resolver: zodResolver(influencerSchema),
        defaultValues: {
            name: '',
            category: '',
            description: '',
            avatarStyle: 'photorealistic'
        }
    });

    const handleCreateInfluencer = async (data: InfluencerFormData) => {
        if (!user || !influencersCollectionRef) {
            toast({
                variant: 'destructive',
                title: "Authentication Error",
                description: 'You must be logged in to create an influencer.',
            });
            return;
        }
        setIsSubmitting(true);

        try {
            toast({ title: "Deducting credits...", description: `Charging ${INFLUENCER_CREATION_COST} credits for new influencer.` });
            await deductCredits(user.uid, INFLUENCER_CREATION_COST);

            toast({ title: "Generating avatar...", description: "The AI is creating a unique look. This may take a moment." });
            
            // 1. Generate the base avatar image
            const { generatedImage } = await generateAIInfluencerHeadshots({
                baseImage: '', 
                age: '25', // Default age for generation
                style: data.avatarStyle,
                emotion: 'neutral',
                prompt: `A headshot of a ${data.category} influencer named ${data.name}. ${data.description}`
            });

            if (!generatedImage) {
                throw new Error("Avatar generation failed. The AI didn't return an image.");
            }

            toast({ title: "Avatar created! Saving influencer...", description: "Your new influencer is being saved." });

            // 2. Save the influencer to Firestore
            await addDoc(influencersCollectionRef, {
                name: data.name,
                category: data.category,
                description: data.description,
                avatarUrl: generatedImage,
                userId: user.uid,
                createdAt: serverTimestamp()
            });

            toast({ title: "Influencer Created!", description: `${data.name} is now live and ${INFLUENCER_CREATION_COST} credits have been deducted.` });
            form.reset();

        } catch (error: any) {
            console.error("Error creating influencer:", error);
            toast({
                variant: 'destructive',
                title: "Error Creating Influencer",
                description: error.message || "An unexpected error occurred.",
            });
        } finally {
            setIsSubmitting(false);
        }
    };


  return (
    <Paywall>
    <div className="flex flex-col h-full">
      <DashboardHeader title="Manage Influencers" />
      <main className="flex-1 p-4 md:p-6 space-y-6">
        <Tabs defaultValue="influencers">
          <TabsList>
            <TabsTrigger value="influencers">My Influencers</TabsTrigger>
            <TabsTrigger value="create">Create New</TabsTrigger>
          </TabsList>
          <TabsContent value="influencers">
            {isLoadingInfluencers ? (
                 <div className="flex justify-center items-center p-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {influencers && influencers.map((influencer) => (
                    <Card key={influencer.id} className="bg-card/60 backdrop-blur-xl border-border/30 overflow-hidden">
                    <CardHeader className="p-0 relative h-48">
                            <Image
                            src={influencer.avatarUrl}
                            alt={influencer.name}
                            fill
                            style={{ objectFit: 'cover' }}
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                            <CardTitle className="absolute bottom-4 left-4 text-primary-foreground font-headline">
                                {influencer.name}
                            </CardTitle>
                        </CardHeader>
                    <CardContent className="p-4">
                        <p className="text-sm text-muted-foreground mb-2 h-10 overflow-hidden text-ellipsis">{influencer.description}</p>
                        <Button variant="outline" className="w-full">Manage</Button>
                    </CardContent>
                    </Card>
                ))}
                </div>
            )}
             {!isLoadingInfluencers && (!influencers || influencers.length === 0) && (
                <Card className="bg-card/60 backdrop-blur-xl border-border/30 mt-4">
                  <CardContent className="p-12 text-center text-muted-foreground">
                    You haven't created any influencers yet. Get started by clicking the 'Create New' tab.
                  </CardContent>
                </Card>
              )}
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
                <form onSubmit={form.handleSubmit(handleCreateInfluencer)} className="space-y-4">
                    <Controller
                        name="name"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <div className="space-y-2">
                                <Label htmlFor="influencer-name">Name</Label>
                                <Input id="influencer-name" placeholder="e.g., Nova Starr" {...field} />
                                {fieldState.error && <p className="text-sm text-destructive">{fieldState.error.message}</p>}
                            </div>
                        )}
                    />
                     <Controller
                        name="category"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <div className="space-y-2">
                                <Label htmlFor="influencer-category">Category</Label>
                                <Select onValueChange={field.onChange} value={field.value}>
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
                                {fieldState.error && <p className="text-sm text-destructive">{fieldState.error.message}</p>}
                            </div>
                        )}
                    />
                    <Controller
                        name="description"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <div className="space-y-2">
                                <Label htmlFor="influencer-description">Personality Description</Label>
                                <Textarea
                                id="influencer-description"
                                placeholder="Describe their personality, tone of voice, and interests."
                                {...field}
                                />
                                {fieldState.error && <p className="text-sm text-destructive">{fieldState.error.message}</p>}
                            </div>
                        )}
                    />
                    <Controller
                        name="avatarStyle"
                        control={form.control}
                        render={({ field, fieldState }) => (
                             <div className="space-y-2">
                                <Label>Avatar Style</Label>
                                <p className="text-sm text-muted-foreground">Choose a base style for your influencer's avatar.</p>
                                <Select onValueChange={field.onChange} value={field.value}>
                                <SelectTrigger id="avatar-style">
                                    <SelectValue placeholder="Select an avatar style" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="photorealistic">Photorealistic</SelectItem>
                                    <SelectItem value="anime">Anime</SelectItem>
                                    <SelectItem value="cartoon">Cartoon</SelectItem>
                                    <SelectItem value="3d_render">3D Render</SelectItem>
                                </SelectContent>
                                </Select>
                                {fieldState.error && <p className="text-sm text-destructive">{fieldState.error.message}</p>}
                            </div>
                        )}
                    />
                    <Button type="submit" className="w-full" disabled={isSubmitting || !user}>
                      {isSubmitting ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <div className="flex items-center gap-2">
                          <Zap />
                          <span>Create ({INFLUENCER_CREATION_COST} credits)</span>
                        </div>
                      )}
                    </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
    </Paywall>
  );
}
