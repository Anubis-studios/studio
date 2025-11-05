'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import DashboardHeader from '@/components/dashboard-header';
import { Send, MessageSquare, User } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import Paywall from '@/components/Paywall';

interface Message {
  id: number;
  sender: 'me' | 'them';
  text: string;
  timestamp: string;
}

interface Conversation {
  id: number;
  name: string;
  avatar: string;
  lastMessage: string;
  messages: Message[];
}

export default function MessagesPage() {
  const [conversations, setConversations] = useState<Conversation[]>([
    {
      id: 1,
      name: 'Nova Starr',
      avatar: 'https://images.unsplash.com/photo-1557053910-d9eadeed1c58?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxfHx3b21hbiUyMHBvcnRyYWl0fGVufDB8fHx8MTc2MjAzMDE4OXww&ixlib=rb-4.1.0&q=80&w=100',
      lastMessage: 'Sounds good! Let\'s do it.',
      messages: [
        { id: 1, sender: 'them', text: 'Hey, how is the content plan for next week looking?', timestamp: '10:30 AM' },
        { id: 2, sender: 'me', text: 'Almost done! Just finalizing the video scripts.', timestamp: '10:31 AM' },
        { id: 3, sender: 'them', text: 'Sounds good! Let\'s do it.', timestamp: '10:32 AM' },
      ],
    },
    {
      id: 2,
      name: 'Aiden Cybersmith',
      avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxfHxtYW4lMjBwb3J0cmFpdHxlbnwwfHx8fDE3NjE5OTU4ODd8MA&ixlib=rb-4.1.0&q=80&w=100',
      lastMessage: 'Can you check the analytics?',
      messages: [
         { id: 1, sender: 'them', text: 'Can you check the analytics?', timestamp: 'Yesterday' },
      ]
    },
  ]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation>(conversations[0]);
  const [newMessage, setNewMessage] = useState('');

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const updatedConversation = {
      ...selectedConversation,
      messages: [...selectedConversation.messages, {
        id: Date.now(),
        sender: 'me' as const,
        text: newMessage,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]
    };
    
    setSelectedConversation(updatedConversation);

    const updatedConversations = conversations.map(c => c.id === updatedConversation.id ? updatedConversation : c);
    setConversations(updatedConversations);

    setNewMessage('');
  };


  return (
    <Paywall>
    <div className="flex flex-col h-full">
      <DashboardHeader title="Direct Messages" />
      <main className="flex-1 p-4 md:p-6 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-7xl mx-auto h-[calc(100vh_-_100px)]">
        <Card className="md:col-span-1 bg-card/60 backdrop-blur-xl border-border/30 flex flex-col">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare /> Conversations
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 p-0">
             <ScrollArea className="h-full">
                <div className="space-y-1">
                    {conversations.map(convo => (
                         <Button
                            key={convo.id}
                            variant={selectedConversation.id === convo.id ? 'secondary' : 'ghost'}
                            className="w-full justify-start h-auto p-3"
                            onClick={() => setSelectedConversation(convo)}
                        >
                            <Avatar className="h-10 w-10 mr-3">
                                <AvatarImage src={convo.avatar} />
                                <AvatarFallback>{convo.name[0]}</AvatarFallback>
                            </Avatar>
                            <div className="text-left">
                                <p className="font-semibold">{convo.name}</p>
                                <p className="text-xs text-muted-foreground truncate">{convo.lastMessage}</p>
                            </div>
                        </Button>
                    ))}
                </div>
            </ScrollArea>
          </CardContent>
        </Card>

        <Card className="md:col-span-2 bg-card/60 backdrop-blur-xl border-border/30 flex flex-col">
          <CardHeader className="border-b">
            <CardTitle className="flex items-center gap-3">
                <Avatar className="h-10 w-10">
                    <AvatarImage src={selectedConversation.avatar} />
                    <AvatarFallback>{selectedConversation.name[0]}</AvatarFallback>
                </Avatar>
                {selectedConversation.name}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 p-4 flex flex-col">
            <ScrollArea className="flex-1 mb-4 pr-4 -mr-4">
              <div className="space-y-4">
                {selectedConversation.messages.map(msg => (
                  <div key={msg.id} className={`flex items-end gap-2 ${msg.sender === 'me' ? 'justify-end' : ''}`}>
                    {msg.sender === 'them' && (
                         <Avatar className="h-8 w-8">
                            <AvatarImage src={selectedConversation.avatar} />
                            <AvatarFallback>{selectedConversation.name[0]}</AvatarFallback>
                        </Avatar>
                    )}
                    <div className={`p-3 rounded-lg max-w-[70%] ${msg.sender === 'me' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                      <p className="text-sm">{msg.text}</p>
                       <p className={`text-xs mt-1 ${msg.sender === 'me' ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>{msg.timestamp}</p>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
            <form onSubmit={handleSendMessage} className="flex gap-2">
              <Input value={newMessage} onChange={e => setNewMessage(e.target.value)} placeholder="Type a message..." />
              <Button type="submit" size="icon">
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
    </Paywall>
  );
}
