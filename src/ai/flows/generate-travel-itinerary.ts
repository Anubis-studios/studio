'use server';
/**
 * @fileOverview A flow for generating personalized travel itineraries.
 *
 * - generateTravelItinerary - A function that handles the itinerary generation process.
 * - GenerateTravelItineraryInput - The input type for the generateTravelItinerary function.
 * - GenerateTravelItineraryOutput - The return type for the generateTravelItinerary function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { deductCredits } from '@/firebase/credits';

const GenerateTravelItineraryInputSchema = z.object({
  destination: z.string().describe('The city and country of the travel destination.'),
  duration: z.number().min(1).describe('The duration of the trip in days.'),
  interests: z.string().describe('A comma-separated list of interests (e.g., history, food, hiking).'),
  userId: z.string().describe('The ID of the user requesting the generation.'),
});
export type GenerateTravelItineraryInput = z.infer<typeof GenerateTravelItineraryInputSchema>;

const DailyPlanSchema = z.object({
  day: z.number(),
  title: z.string().describe('A catchy title for the day\'s plan.'),
  morning: z.string().describe('Activity for the morning.'),
  afternoon: z.string().describe('Activity for the afternoon.'),
  evening: z.string().describe('Activity for the evening.'),
  meal_suggestions: z.string().describe('Suggestions for meals (breakfast, lunch, dinner).'),
});

const GenerateTravelItineraryOutputSchema = z.object({
  itinerary: z.object({
    title: z.string().describe('A creative title for the overall trip itinerary.'),
    summary: z.string().describe('A brief, engaging summary of the trip.'),
    daily_plans: z.array(DailyPlanSchema),
  }),
});
export type GenerateTravelItineraryOutput = z.infer<typeof GenerateTravelItineraryOutputSchema>;

export async function generateTravelItinerary(input: GenerateTravelItineraryInput): Promise<GenerateTravelItineraryOutput> {
  return generateTravelItineraryFlow(input);
}

const ITINERARY_GENERATION_COST = 5;

const generateTravelItineraryTool = ai.defineTool(
    {
        name: 'generateTravelItinerary',
        description: 'Generates a personalized travel itinerary based on a destination, duration, and user interests.',
        inputSchema: GenerateTravelItineraryInputSchema,
        outputSchema: GenerateTravelItineraryOutputSchema,
    },
    async (input) => {
        await deductCredits(input.userId, ITINERARY_GENERATION_COST);

        const {output} = await ai.generate({
            prompt: `You are an expert travel agent. Create a personalized travel itinerary based on the user's input.

            Destination: ${input.destination}
            Duration: ${input.duration} days
            Interests: ${input.interests}
            
            Generate a detailed day-by-day plan. For each day, provide a title, and suggest activities for the morning, afternoon, and evening, along with meal suggestions.
            The final output must be a valid JSON object matching the output schema.`,
            output: {
                schema: GenerateTravelItineraryOutputSchema
            }
        });
        return output!;
    }
)

const generateTravelItineraryFlow = ai.defineFlow(
  {
    name: 'generateTravelItineraryFlow',
    inputSchema: GenerateTravelItineraryInputSchema,
    outputSchema: GenerateTravelItineraryOutputSchema,
  },
  async input => {
    return await generateTravelItineraryTool(input);
  }
);
