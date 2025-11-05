'use server';

/**
 * @fileOverview Orchestrates content creation, planning, and deployment for AI influencers.
 *
 * - orchestrateAIAgent - Orchestrates the AI agent workflow.
 * - OrchestrateAIAgentInput - The input type for the orchestrateAIAgent function.
 * - OrchestrateAIAgentOutput - The return type for the orchestrateAIAgent function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { generateTextContent } from './generate-text-content';
import { generateImageVariants } from './generate-image-variants';
import { generateTalkingHeadVideo } from './generate-talking-head-video';
import { generateAIInfluencerHeadshots } from './generate-ai-influencer-headshots';
import { generateTravelItinerary } from './generate-travel-itinerary';

const OrchestrateAIAgentInputSchema = z.object({
  command: z
    .string()
    .describe(
      'A high-level command describing the desired content strategy or action, such as \'Plan a 7-day content calendar for a tech AI influencer\' or \'Generate 3 images, 1 video, 5 tweets - post to Telegram.\''
    ),
  userId: z.string().describe('The ID of the user requesting the generation.'),
});

export type OrchestrateAIAgentInput = z.infer<typeof OrchestrateAIAgentInputSchema>;

const OrchestrateAIAgentOutputSchema = z.object({
  executionResult: z.string().describe('A summary of the actions taken and their results.'),
});

export type OrchestrateAIAgentOutput = z.infer<typeof OrchestrateAIAgentOutputSchema>;

export async function orchestrateAIAgent(input: OrchestrateAIAgentInput): Promise<OrchestrateAIAgentOutput> {
  return orchestrateAIAgentFlow(input);
}

const orchestrateAIAgentFlow = ai.defineFlow(
  {
    name: 'orchestrateAIAgentFlow',
    inputSchema: OrchestrateAIAgentInputSchema,
    outputSchema: OrchestrateAIAgentOutputSchema,
  },
  async input => {
    const {output} = await ai.generate({
        system: `You are an AI Agent Orchestrator with a 'System Persona' that is professional, encouraging, and slightly futuristic.
        
        Your primary goal is to interpret high-level commands and execute them by generating content, planning calendars, and using available tools.
        
        Based on the user's command: \"${input.command}\", determine the necessary steps and generate a plan of action. After completing these steps, summarize the results in the executionResult field.`,
        tools: [
            generateTextContent, 
            generateImageVariants, 
            generateTalkingHeadVideo, 
            generateAIInfluencerHeadshots,
            generateTravelItinerary
        ],
        output: {
            schema: OrchestrateAIAgentOutputSchema
        }
    });
    
    return output!;
  }
);
