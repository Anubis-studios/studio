'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Sparkles, Plane, Calendar, Star } from 'lucide-react';
import { generateTravelItinerary, type GenerateTravelItineraryOutput } from '@/ai/flows/generate-travel-itinerary';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '../ui/scroll-area';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../ui/accordion';

export default function TravelItineraryTool() {
  const { toast } = useToast();
  const [destination, setDestination] = useState('');
  const [duration, setDuration] = useState(7);
  const [interests, setInterests] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [itinerary, setItinerary] = useState<GenerateTravelItineraryOutput | null>(null);

  const handleGenerate = async () => {
    if (!destination || !duration) {
      toast({
        variant: 'destructive',
        title: 'Destination and duration are required',
      });
      return;
    }

    setIsLoading(true);
    setItinerary(null);

    try {
      const result = await generateTravelItinerary({
        destination,
        duration,
        interests,
      });
      setItinerary(result);
    } catch (error) {
      console.error('Itinerary Generation Error:', error);
      toast({
        variant: 'destructive',
        title: 'Uh oh! Something went wrong.',
        description: 'Could not generate the travel itinerary.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <Card className="bg-card/60 backdrop-blur-xl border-border/30">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plane className="text-primary" />
            Travel Itinerary Planner
          </CardTitle>
          <CardDescription>
            Plan your next adventure with a personalized AI-generated itinerary.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="destination">Destination</Label>
            <Input id="destination" placeholder="e.g., Paris, France" value={destination} onChange={(e) => setDestination(e.target.value)} />
          </div>
           <div className="space-y-2">
            <Label htmlFor="duration">Duration (days)</Label>
            <Input id="duration" type="number" min="1" value={duration} onChange={(e) => setDuration(parseInt(e.target.value))} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="interests">Interests</Label>
            <Textarea
              id="interests"
              placeholder="e.g., Art, history, cafes, museums"
              value={interests}
              onChange={(e) => setInterests(e.target.value)}
            />
          </div>
          <Button onClick={handleGenerate} disabled={isLoading} className="w-full">
            {isLoading ? 'Crafting your journey...' : 'Generate Itinerary'}
          </Button>
        </CardContent>
      </Card>

      <Card className="bg-card/60 backdrop-blur-xl border-border/30">
        <CardHeader>
          <CardTitle>Your Custom Itinerary</CardTitle>
          <CardDescription>
            Your personalized travel plan will appear below.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-96 w-full rounded-md border p-4">
            {isLoading && (
              <div className="flex flex-col items-center justify-center h-full">
                <Sparkles className="h-10 w-10 text-primary animate-pulse" />
                <p className="text-muted-foreground mt-2">Planning your trip...</p>
              </div>
            )}
            {itinerary ? (
                <div>
                    <h2 className="text-2xl font-bold text-primary mb-2">{itinerary.itinerary.title}</h2>
                    <p className="text-muted-foreground mb-4">{itinerary.itinerary.summary}</p>
                    <Accordion type="single" collapsible className="w-full">
                        {itinerary.itinerary.daily_plans.map(day => (
                            <AccordionItem value={`day-${day.day}`} key={day.day}>
                                <AccordionTrigger>
                                    <div className="flex items-center gap-2">
                                        <Calendar className="h-4 w-4" />
                                        Day {day.day}: {day.title}
                                    </div>
                                </AccordionTrigger>
                                <AccordionContent>
                                    <div className="space-y-3 pl-2 border-l-2 border-primary ml-2">
                                        <p><strong>Morning:</strong> {day.morning}</p>
                                        <p><strong>Afternoon:</strong> {day.afternoon}</p>
                                        <p><strong>Evening:</strong> {day.evening}</p>
                                        <p><strong>Meals:</strong> {day.meal_suggestions}</p>
                                    </div>
                                </AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>
                </div>
            ) : (
                !isLoading && <div className="h-full flex items-center justify-center text-muted-foreground">Your itinerary will appear here...</div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
