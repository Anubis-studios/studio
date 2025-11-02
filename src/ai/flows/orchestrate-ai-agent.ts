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
import { deductCredits } from '@/firebase/credits';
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

const AGENT_ORCHESTRATION_COST = 20;

const orchestrateAIAgentFlow = ai.defineFlow(
  {
    name: 'orchestrateAIAgentFlow',
    inputSchema: OrchestrateAIAgentInputSchema,
    outputSchema: OrchestrateAIAgentOutputSchema,
  },
  async input => {
    await deductCredits(input.userId, AGENT_ORCHESTRATION_COST);

    const {output} = await ai.generate({
        prompt: `You are an AI agent orchestrator responsible for managing the content strategy of AI influencers.

        Your primary goal is to interpret high-level commands and execute them by generating content, planning calendars, analyzing engagement, and deploying content to various platforms.

        Based on the user's command: \"${input.command}\", determine the necessary steps and generate a plan of action. After completing these steps, summarize the results in the executionResult field.

        Consider the available tools and resources to fulfill the command efficiently and effectively.
        `,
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
