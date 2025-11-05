'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Zap } from 'lucide-react';
import DashboardHeader from '@/components/dashboard-header';
import Paywall from '@/components/Paywall';

export default function GamesPage() {
  const games = [
    {
      title: 'Trivia Master',
      description: 'Challenge your AI influencer to a game of trivia. Test its knowledge on various topics.',
      icon: '🧠',
    },
    {
      title: 'Story Weaver',
      description: 'Collaborate with your AI to write a short story. One sentence at a time.',
      icon: '✍️',
    },
    {
      title: 'Riddle Me This',
      description: 'See if you can stump your AI with clever riddles. Or let it try to stump you!',
      icon: '❓',
    },
     {
      title: 'Emoji Pictionary',
      description: 'Describe a movie, book, or phrase using only emojis and see if your AI can guess it.',
      icon: '😀',
    },
  ];

  return (
    <Paywall>
    <div className="flex flex-col h-full">
      <DashboardHeader title="Interactive Games" />
      <main className="flex-1 p-4 md:p-6">
        <div className="mb-6">
            <h1 className="text-2xl font-headline">Games Arcade</h1>
            <p className="text-muted-foreground">Engage with your AI influencer in a fun and interactive way.</p>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {games.map((game, index) => (
            <Card key={index} className="bg-card/60 backdrop-blur-xl border-border/30">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <span className="text-2xl">{game.icon}</span>
                  {game.title}
                </CardTitle>
                <CardDescription>{game.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full">
                  <Zap className="mr-2 h-4 w-4" />
                  Play Now
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>
    </div>
    </Paywall>
  );
}
