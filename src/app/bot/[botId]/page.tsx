'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useDoc } from '@/firebase/firestore/use-doc';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Bot, Loader2, Send, Sparkles } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import { orchestrateAIAgent } from '@/ai/flows/orchestrate-ai-agent';

interface Project {
  id: string;
  name: string;
  platform: 'Telegram' | 'WebApp' | 'Discord';
  status: 'Active' | 'Inactive';
  description?: string;
}

interface Message {
  role: 'user' | 'agent';
  content: string;
}

export default function LaunchedBotPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const botId = params.botId as string;

  const { user } = useUser();
  const firestore = useFirestore();

  const [command, setCommand] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const botDocRef = useMemoFirebase(() => {
    if (!user || !firestore || !botId) return null;
    return doc(firestore, `users/${user.uid}/projects`, botId);
  }, [user, firestore, botId]);

  const { data: bot, isLoading: isLoadingBot } = useDoc<Project>(botDocRef);
  
  const handleCommandSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!command.trim() || isLoading || !user) return;

    const newMessages: Message[] = [...messages, { role: 'user', content: command }];
    setMessages(newMessages);
    const currentCommand = command;
    setCommand('');
    setIsLoading(true);

    try {
      const result = await orchestrateAIAgent({ command: currentCommand, userId: user.uid });
      setMessages([...newMessages, { role: 'agent', content: result.executionResult }]);
    } catch (error: any) {
      console.error('Orchestration Error:', error);
      toast({
        variant: 'destructive',
        title: 'Uh oh! Something went wrong.',
        description: error.message || 'Could not orchestrate the AI agent.',
      });
      setMessages([...newMessages, { role: 'agent', content: 'Sorry, I encountered an error.' }]);
    } finally {
      setIsLoading(false);
    }
  };


  if (isLoadingBot) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!bot) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background p-4">
        <Card className="text-center">
          <CardHeader>
            <CardTitle>Bot Not Found</CardTitle>
            <CardDescription>
              The bot you are looking for does not exist or you do not have permission to view it.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => router.push('/dashboard/bots')}>
              <ArrowLeft className="mr-2" />
              Back to Bots
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
       <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/95 p-4 backdrop-blur-sm md:px-6">
            <Button variant="outline" onClick={() => router.back()}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Dashboard
            </Button>
            <div className="flex items-center gap-2">
                <Bot className="h-6 w-6 text-primary" />
                <h1 className="text-xl font-headline">{bot.name}</h1>
            </div>
       </header>
      <main className="flex flex-1 flex-col p-4 md:p-6">
         <Card className="flex-1 flex flex-col bg-card/60 backdrop-blur-xl border-border/30 w-full max-w-4xl mx-auto">
            <CardHeader>
                <CardTitle>Chat with {bot.name}</CardTitle>
                <CardDescription>This is a live interface for your Mini App. (Agent Cost: 20 Credits)</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col">
                <ScrollArea className="flex-1 pr-4 -mr-4 mb-4">
                    <div className="space-y-4">
                    {messages.map((message, index) => (
                        <div key={index} className={`flex items-start gap-3 ${message.role === 'user' ? 'justify-end' : ''}`}>
                        {message.role === 'agent' && <Bot className="h-6 w-6 text-primary" />}
                        <div className={`p-3 rounded-lg max-w-[80%] ${message.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                            <p className="text-sm">{message.content}</p>
                        </div>
                        </div>
                    ))}
                    {isLoading && (
                        <div className="flex items-start gap-3">
                            <Bot className="h-6 w-6 text-primary" />
                            <div className="p-3 rounded-lg bg-muted">
                                <Sparkles className="h-5 w-5 text-primary animate-pulse" />
                            </div>
                        </div>
                    )}
                    </div>
                </ScrollArea>
                <form onSubmit={handleCommandSubmit} className="flex gap-2">
                    <Textarea
                    value={command}
                    onChange={(e) => setCommand(e.target.value)}
                    placeholder="e.g., 'Plan a 7-day content calendar...'"
                    className="flex-1"
                    disabled={!user || isLoading}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleCommandSubmit(e);
                      }
                    }}
                    />
                    <Button type="submit" disabled={isLoading || !command.trim() || !user} size="icon">
                        <Send className="h-4 w-4" />
                    </Button>
                </form>
            </CardContent>
        </Card>
      </main>
    </div>
  );
}
