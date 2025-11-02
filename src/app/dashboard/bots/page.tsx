'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import DashboardHeader from '@/components/dashboard-header';
import { PlusCircle, Bot, Zap, Settings, Loader2 } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useUser, useFirestore, useMemoFirebase } from '@/firebase';
import { useCollection } from '@/firebase/firestore/use-collection';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

const botSchema = z.object({
  name: z.string().min(1, 'Bot name is required.'),
  platform: z.enum(['Telegram', 'WebApp', 'Discord']),
  description: z.string().optional(),
});

type BotFormData = z.infer<typeof botSchema>;

interface Project {
  id: string;
  name: string;
  platform: 'Telegram' | 'WebApp' | 'Discord';
  status: 'Active' | 'Inactive';
  description?: string;
}

export default function BotsPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { control, handleSubmit, reset } = useForm<BotFormData>({
    resolver: zodResolver(botSchema),
    defaultValues: {
      name: '',
      platform: 'WebApp',
      description: '',
    },
  });
  
  const projectsCollectionRef = useMemoFirebase(() => {
      if (!user || !firestore) return null;
      return collection(firestore, `users/${user.uid}/projects`);
  }, [user, firestore]);

  const { data: bots, isLoading: isLoadingBots } = useCollection<Project>(projectsCollectionRef);

  const handleCreateBot = async (data: BotFormData) => {
    if (!user || !projectsCollectionRef) {
        toast({ variant: 'destructive', title: 'You must be logged in to create a bot.' });
        return;
    }
    
    setIsSubmitting(true);
    
    try {
        await addDoc(projectsCollectionRef, {
            ...data,
            userId: user.uid,
            status: 'Active',
            createdAt: serverTimestamp(),
        });
        toast({ title: 'Bot project created!', description: `${data.name} is ready.` });
        reset();
    } catch (error: any) {
        console.error("Error creating bot:", error);
        toast({ variant: 'destructive', title: 'Error creating bot', description: error.message });
    } finally {
        setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <DashboardHeader title="Bot & Mini App Builder" />
      <main className="flex-1 p-4 md:p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-headline">Your Bots & Mini Apps</h1>
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            Create New
          </Button>
        </div>

        <Tabs defaultValue="bots">
          <TabsList>
            <TabsTrigger value="bots">My Bots</TabsTrigger>
            <TabsTrigger value="create">Create New</TabsTrigger>
          </TabsList>
          <TabsContent value="bots">
            {isLoadingBots ? (
                 <div className="flex justify-center items-center p-12">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                 </div>
            ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {bots && bots.map((bot) => (
                    <Card key={bot.id} className="bg-card/60 backdrop-blur-xl border-border/30">
                    <CardHeader>
                        <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                            <Bot />
                            {bot.name}
                        </CardTitle>
                        <span className={`px-2 py-1 text-xs rounded-full ${bot.status === 'Active' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                            {bot.status}
                        </span>
                        </div>
                        <CardDescription>Platform: {bot.platform}</CardDescription>
                    </CardHeader>
                    <CardContent className="flex justify-end gap-2">
                        <Button variant="outline" size="sm">
                        <Settings className="mr-2 h-4 w-4" />
                        Configure
                        </Button>
                        <Button variant="default" size="sm">
                        <Zap className="mr-2 h-4 w-4" />
                        Launch
                        </Button>
                    </CardContent>
                    </Card>
                ))}
                </div>
            )}
            {!isLoadingBots && (!bots || bots.length === 0) && (
                <Card className="bg-card/60 backdrop-blur-xl border-border/30 mt-4">
                    <CardContent className="p-12 text-center text-muted-foreground">
                        You haven't created any bots yet.
                    </CardContent>
                </Card>
            )}
          </TabsContent>
          <TabsContent value="create">
            <Card className="max-w-2xl mx-auto bg-card/60 backdrop-blur-xl border-border/30">
              <CardHeader>
                <CardTitle>Create a New Bot or Mini App</CardTitle>
                <CardDescription>
                  Fill out the details below to get started.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit(handleCreateBot)} className="space-y-4">
                   <Controller
                        name="name"
                        control={control}
                        render={({ field, fieldState }) => (
                            <div className="space-y-2">
                                <Label htmlFor="bot-name">Bot Name</Label>
                                <Input id="bot-name" placeholder="e.g., MyAwesomeBot" {...field} />
                                {fieldState.error && <p className="text-sm text-destructive">{fieldState.error.message}</p>}
                            </div>
                        )}
                    />
                  <Controller
                    name="platform"
                    control={control}
                    render={({ field }) => (
                         <div className="space-y-2">
                            <Label htmlFor="bot-type">Project Type</Label>
                            <Select onValueChange={field.onChange} value={field.value}>
                                <SelectTrigger id="bot-type">
                                    <SelectValue placeholder="Select a project type" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Telegram">Telegram Bot</SelectItem>
                                    <SelectItem value="WebApp">Mini App (WebApp)</SelectItem>
                                    <SelectItem value="Discord">Discord Bot</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    )}
                  />
                  <Controller
                        name="description"
                        control={control}
                        render={({ field }) => (
                            <div className="space-y-2">
                                <Label htmlFor="bot-description">Description</Label>
                                <Textarea
                                id="bot-description"
                                placeholder="Describe what your bot or mini app does."
                                {...field}
                                />
                            </div>
                        )}
                    />
                  <Button type="submit" className="w-full" disabled={isSubmitting}>
                    {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Create Project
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
