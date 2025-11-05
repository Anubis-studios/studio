'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import DashboardHeader from '@/components/dashboard-header';
import { Bot, Cpu, Send, Sparkles, Zap } from 'lucide-react';
import { orchestrateAIAgent } from '@/ai/flows/orchestrate-ai-agent';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useUser } from '@/firebase';
import Paywall from '@/components/Paywall';
import { deductCredits } from '@/firebase/credits';

const AGENT_COMMAND_COST = 25;

interface Message {
  role: 'user' | 'agent';
  content: string;
}

export default function AgentPage() {
  const { toast } = useToast();
  const { user } = useUser();
  const [command, setCommand] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleCommandSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!command.trim() || isLoading || !user) return;

    const newMessages: Message[] = [...messages, { role: 'user', content: command }];
    setMessages(newMessages);
    const currentCommand = command;
    setCommand('');
    setIsLoading(true);

    try {
      await deductCredits(user.uid, AGENT_COMMAND_COST);
      const result = await orchestrateAIAgent({ command: currentCommand, userId: user.uid });
      setMessages([...newMessages, { role: 'agent', content: result.executionResult }]);
       toast({
        title: 'Agent Executed Command!',
        description: `${AGENT_COMMAND_COST} credits were deducted.`,
      });
    } catch (error: any) {
      console.error('Orchestration Error:', error);
      let errorMessage = error.message || 'Could not orchestrate the AI agent.';
      if (error.message.includes('Insufficient credits')) {
        errorMessage = 'You have insufficient credits to run this command.';
      }
      toast({
        variant: 'destructive',
        title: 'Uh oh! Something went wrong.',
        description: errorMessage,
      });
      setMessages([...newMessages, { role: 'agent', content: `Sorry, I encountered an error: ${errorMessage}` }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Paywall>
    <div className="flex flex-col h-full">
      <DashboardHeader title="AI Agent Orchestrator" />
      <main className="flex-1 p-4 md:p-6 flex flex-col">
        <div className="flex-1 flex flex-col gap-4 max-w-4xl mx-auto w-full">
            <Card className="flex-1 flex flex-col bg-card/60 backdrop-blur-xl border-border/30">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Cpu className="text-primary" />
                        AI Agent Chat
                    </CardTitle>
                    <CardDescription>
                        Give high-level commands to your AI agent to plan and generate content using its available tools.
                    </CardDescription>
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
                        placeholder="e.g., 'Generate 3 images of a robot influencer, then write a tweet about them.'"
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
                     <p className="text-xs text-muted-foreground text-center mt-2">
                        Cost: {AGENT_COMMAND_COST} credits per command.
                    </p>
                </CardContent>
            </Card>
        </div>
      </main>
    </div>
    </Paywall>
  );
}
