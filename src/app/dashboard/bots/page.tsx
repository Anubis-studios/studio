'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import DashboardHeader from '@/components/dashboard-header';
import {
  PlusCircle,
  Bot,
  Zap,
  Settings,
  Loader2,
  Trash2,
  Key,
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  useUser,
  useFirestore,
  useMemoFirebase,
  updateDocumentNonBlocking,
  deleteDocumentNonBlocking,
} from '@/firebase';
import { useCollection } from '@/firebase/firestore/use-collection';
import { collection, addDoc, serverTimestamp, doc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { useForm, Controller, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useRouter } from 'next/navigation';
import Paywall from '@/components/Paywall';

const botSchema = z.object({
  name: z.string().min(1, 'Bot name is required.'),
  platform: z.enum(['Telegram', 'WebApp', 'Discord']),
  description: z.string().optional(),
  telegramBotToken: z.string().optional(),
});

type BotFormData = z.infer<typeof botSchema>;

interface Project {
  id: string;
  name: string;
  platform: 'Telegram' | 'WebApp' | 'Discord';
  status: 'Active' | 'Inactive';
  description?: string;
  telegramBotToken?: string;
}

export default function BotsPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedBot, setSelectedBot] = useState<Project | null>(null);
  const [isConfigDialogOpen, setIsConfigDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const createForm = useForm<BotFormData>({
    resolver: zodResolver(botSchema),
    defaultValues: {
      name: '',
      platform: 'WebApp',
      description: '',
      telegramBotToken: '',
    },
  });

  const editForm = useForm<BotFormData>({
    resolver: zodResolver(botSchema),
  });

  const editFormPlatform = useWatch({
    control: editForm.control,
    name: 'platform',
  });

  const projectsCollectionRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return collection(firestore, `users/${user.uid}/projects`);
  }, [user, firestore]);

  const { data: bots, isLoading: isLoadingBots } =
    useCollection<Project>(projectsCollectionRef);

  const handleCreateBot = async (data: BotFormData) => {
    if (!user || !projectsCollectionRef) {
      toast({
        variant: 'destructive',
        title: 'You must be logged in to create a bot.',
      });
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
      createForm.reset();
    } catch (error: any) {
      console.error('Error creating bot:', error);
      toast({
        variant: 'destructive',
        title: 'Error creating bot',
        description: error.message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const openConfigDialog = (bot: Project) => {
    setSelectedBot(bot);
    editForm.reset({
        name: bot.name,
        platform: bot.platform,
        description: bot.description || '',
        telegramBotToken: bot.telegramBotToken || '',
    });
    setIsConfigDialogOpen(true);
  };
  
  const handleUpdateBot = (data: BotFormData) => {
      if (!user || !firestore || !selectedBot) return;

      const botDocRef = doc(firestore, `users/${user.uid}/projects/${selectedBot.id}`);
      updateDocumentNonBlocking(botDocRef, data);
      
      toast({ title: "Bot Updated", description: `${data.name} has been successfully updated.` });
      setIsConfigDialogOpen(false);
      setSelectedBot(null);
  }

  const handleDeleteBot = () => {
    if (!user || !firestore || !selectedBot) return;

    const botDocRef = doc(firestore, `users/${user.uid}/projects/${selectedBot.id}`);
    deleteDocumentNonBlocking(botDocRef);
    
    toast({ title: "Bot Deleted", description: `${selectedBot.name} has been deleted.` });
    setIsDeleteDialogOpen(false);
    setIsConfigDialogOpen(false);
    setSelectedBot(null);
  };
  
  const handleLaunchBot = (bot: Project) => {
    if (bot.platform === 'WebApp') {
      router.push(`/bot/${bot.id}`);
    } else {
      toast({
        title: 'Coming Soon!',
        description: `Full launch functionality for ${bot.platform} bots is currently under development. Please configure your bot first.`,
      });
    }
  };

  return (
    <Paywall>
    <>
      <div className="flex flex-col h-full">
        <DashboardHeader title="Bot & Mini App Builder" />
        <main className="flex-1 p-4 md:p-6 space-y-6">
          <Tabs defaultValue="bots" className="space-y-4">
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
                  {bots &&
                    bots.map((bot) => (
                      <Card
                        key={bot.id}
                        className="bg-card/60 backdrop-blur-xl border-border/30"
                      >
                        <CardHeader>
                          <div className="flex items-center justify-between">
                            <CardTitle className="flex items-center gap-2">
                              <Bot />
                              {bot.name}
                            </CardTitle>
                            <span
                              className={`px-2 py-1 text-xs rounded-full ${
                                bot.status === 'Active'
                                  ? 'bg-green-500/20 text-green-400'
                                  : 'bg-red-500/20 text-red-400'
                              }`}
                            >
                              {bot.status}
                            </span>
                          </div>
                          <CardDescription>
                            Platform: {bot.platform}
                          </CardDescription>
                        </CardHeader>
                        <CardContent className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openConfigDialog(bot)}
                          >
                            <Settings className="mr-2 h-4 w-4" />
                            Configure
                          </Button>
                          <Button variant="default" size="sm" onClick={() => handleLaunchBot(bot)}>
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
                    You haven't created any bots yet. Get started by clicking the 'Create New' tab.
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
                  <form
                    onSubmit={createForm.handleSubmit(handleCreateBot)}
                    className="space-y-4"
                  >
                    <Controller
                      name="name"
                      control={createForm.control}
                      render={({ field, fieldState }) => (
                        <div className="space-y-2">
                          <Label htmlFor="bot-name">Bot Name</Label>
                          <Input
                            id="bot-name"
                            placeholder="e.g., MyAwesomeBot"
                            {...field}
                          />
                          {fieldState.error && (
                            <p className="text-sm text-destructive">
                              {fieldState.error.message}
                            </p>
                          )}
                        </div>
                      )}
                    />
                    <Controller
                      name="platform"
                      control={createForm.control}
                      render={({ field }) => (
                        <div className="space-y-2">
                          <Label htmlFor="bot-type">Project Type</Label>
                          <Select
                            onValueChange={field.onChange}
                            value={field.value}
                          >
                            <SelectTrigger id="bot-type">
                              <SelectValue placeholder="Select a project type" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Telegram">
                                Telegram Bot
                              </SelectItem>
                              <SelectItem value="WebApp">
                                Mini App (WebApp)
                              </SelectItem>
                              <SelectItem value="Discord">
                                Discord Bot
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      )}
                    />
                    <Controller
                      name="description"
                      control={createForm.control}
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
                    <Button
                      type="submit"
                      className="w-full"
                      disabled={isSubmitting}
                    >
                      {isSubmitting && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      )}
                      Create Project
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </main>
      </div>

    {/* Configuration Dialog */}
    <Dialog open={isConfigDialogOpen} onOpenChange={setIsConfigDialogOpen}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Configure {selectedBot?.name}</DialogTitle>
                <DialogDescription>
                    Update the details for your bot project.
                </DialogDescription>
            </DialogHeader>
            <form onSubmit={editForm.handleSubmit(handleUpdateBot)} className="space-y-4 py-4">
                 <Controller
                    name="name"
                    control={editForm.control}
                    render={({ field, fieldState }) => (
                        <div className="space-y-2">
                            <Label>Bot Name</Label>
                            <Input {...field} />
                            {fieldState.error && <p className="text-sm text-destructive">{fieldState.error.message}</p>}
                        </div>
                    )}
                />
                <Controller
                    name="platform"
                    control={editForm.control}
                    render={({ field }) => (
                        <div className="space-y-2">
                            <Label>Project Type</Label>
                            <Select onValueChange={field.onChange} value={field.value}>
                                <SelectTrigger>
                                    <SelectValue />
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
                    control={editForm.control}
                    render={({ field }) => (
                        <div className="space-y-2">
                            <Label>Description</Label>
                            <Textarea {...field} />
                        </div>
                    )}
                />
                {editFormPlatform === 'Telegram' && (
                    <Controller
                        name="telegramBotToken"
                        control={editForm.control}
                        render={({ field }) => (
                            <div className="space-y-2">
                                <Label>Telegram Bot Token</Label>
                                <div className="relative">
                                    <Key className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <Input {...field} type="password" placeholder="Enter your secret token" className="pl-10"/>
                                </div>
                                <p className="text-xs text-muted-foreground">Get this from the BotFather on Telegram.</p>
                            </div>
                        )}
                    />
                )}
                 <DialogFooter className="!mt-8 flex-col-reverse sm:flex-row gap-2 sm:gap-0">
                    <Button type="button" variant="destructive" onClick={() => setIsDeleteDialogOpen(true)}>
                        <Trash2 className="mr-2" />
                        Delete
                    </Button>
                    <div className="flex-1" />
                    <DialogClose asChild>
                        <Button type="button" variant="outline">Cancel</Button>
                    </DialogClose>
                    <Button type="submit">Save Changes</Button>
                </DialogFooter>
            </form>
        </DialogContent>
    </Dialog>

    {/* Delete Confirmation Dialog */}
     <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete the
                    bot project "{selectedBot?.name}" and all of its associated data.
                </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDeleteBot} className="bg-destructive hover:bg-destructive/90">
                    Yes, delete it
                </AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
    </>
    </Paywall>
  );
}
