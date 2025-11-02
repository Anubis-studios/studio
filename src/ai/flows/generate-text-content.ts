'use server';

/**
 * @fileOverview Generates text content for AI influencers using Gemini 1.5 Pro with templates.
 *
 * - generateTextContent - A function that handles the text content generation process.
 * - GenerateTextContentInput - The input type for the generateTextContent function.
 * - GenerateTextContentOutput - The return type for the generateTextContent function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { deductCredits } from '@/firebase/credits';

const GenerateTextContentInputSchema = z.object({
  templateName: z.string().describe('The name of the template to use.'),
  topic: z.string().describe('The topic for the generated content.'),
  additionalInstructions: z.string().optional().describe('Any additional instructions for content generation.'),
  userId: z.string().describe('The ID of the user requesting the generation.'),
});
export type GenerateTextContentInput = z.infer<typeof GenerateTextContentInputSchema>;

const GenerateTextContentOutputSchema = z.object({
  content: z.string().describe('The generated text content.'),
});
export type GenerateTextContentOutput = z.infer<typeof GenerateTextContentOutputSchema>;

export async function generateTextContent(input: GenerateTextContentInput): Promise<GenerateTextContentOutput> {
  return generateTextContentFlow(input);
}

const TEXT_GENERATION_COST = 1;

const generateTextContentTool = ai.defineTool(
    {
        name: 'generateTextContent',
        description: 'Generates text content based on a template, topic, and additional instructions.',
        inputSchema: GenerateTextContentInputSchema,
        outputSchema: GenerateTextContentOutputSchema,
    },
    async (input) => {
        await deductCredits(input.userId, TEXT_GENERATION_COST);

        const {output} = await ai.generate({
            prompt: `You are an AI content creation assistant. Your task is to generate text content based on the provided template and topic.

            Template Name: ${input.templateName}
            Topic: ${input.topic}
            
            Additional Instructions: ${input.additionalInstructions}
            
            Content:`,
            output: {
                schema: GenerateTextContentOutputSchema,
            },
        });
        return output!;
    }
);

const generateTextContentFlow = ai.defineFlow(
  {
    name: 'generateTextContentFlow',
    inputSchema: GenerateTextContentInputSchema,
    outputSchema: GenerateTextContentOutputSchema,
  },
  async input => {
    return await generateTextContentTool(input);
  }
);
