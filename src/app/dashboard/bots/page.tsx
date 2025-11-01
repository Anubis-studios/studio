'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import DashboardHeader from '@/components/dashboard-header';
import { PlusCircle, Bot, Zap, Settings } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function BotsPage() {
  const [bots, setBots] = useState([
    { id: 1, name: 'SupportBot', platform: 'Telegram', status: 'Active' },
    { id: 2, name: 'LeadGenBot', platform: 'WebApp', status: 'Inactive' },
  ]);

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
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {bots.map((bot) => (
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
                <form className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="bot-name">Bot Name</Label>
                    <Input id="bot-name" placeholder="e.g., MyAwesomeBot" />
                  </div>
                   <div className="space-y-2">
                    <Label htmlFor="bot-type">Project Type</Label>
                    <Select>
                      <SelectTrigger id="bot-type">
                        <SelectValue placeholder="Select a project type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="telegram-bot">Telegram Bot</SelectItem>
                        <SelectItem value="mini-app">Mini App (WebApp)</SelectItem>
                        <SelectItem value="discord-bot">Discord Bot</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bot-description">Description</Label>
                    <Textarea
                      id="bot-description"
                      placeholder="Describe what your bot or mini app does."
                    />
                  </div>
                  <Button type="submit" className="w-full">Create Project</Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
