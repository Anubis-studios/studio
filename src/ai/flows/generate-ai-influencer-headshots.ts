'use server';
/**
 * @fileOverview Generates AI influencer headshot variants with different ages, styles, and emotions.
 *
 * - generateAIInfluencerHeadshots - A function that generates AI influencer headshot variants.
 * - GenerateAIInfluencerHeadshotsInput - The input type for the generateAIInfluencerHeadshots function.
 * - GenerateAIInfluencerHeadshotsOutput - The return type for the generateAIInfluencerHeadshots function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { deductCredits } from '@/firebase/credits';

const GenerateAIInfluencerHeadshotsInputSchema = z.object({
  baseImage: z
    .string()
    .describe(
      "A base image of the AI influencer, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  age: z.string().describe('The age of the AI influencer.'),
  style: z.string().describe('The style of the AI influencer (e.g., cartoon, photorealistic).'),
  emotion: z.string().describe('The emotion of the AI influencer (e.g., happy, sad, angry).'),
  userId: z.string().describe('The ID of the user requesting the generation.'),
});
export type GenerateAIInfluencerHeadshotsInput = z.infer<typeof GenerateAIInfluencerHeadshotsInputSchema>;

const GenerateAIInfluencerHeadshotsOutputSchema = z.object({
  generatedImage: z
    .string()
    .describe("The generated image of the AI influencer with the specified age, style, and emotion, as a data URI."),
});
export type GenerateAIInfluencerHeadshotsOutput = z.infer<typeof GenerateAIInfluencerHeadshotsOutputSchema>;

export async function generateAIInfluencerHeadshots(input: GenerateAIInfluencerHeadshotsInput): Promise<GenerateAIInfluencerHeadshotsOutput> {
  return generateAIInfluencerHeadshotsFlow(input);
}

const IMAGE_GENERATION_COST = 10;

const generateAIInfluencerHeadshotsTool = ai.defineTool(
  {
    name: 'generateAIInfluencerHeadshots',
    description: 'Generates a headshot for an AI influencer with a specified age, style, and emotion from a base image.',
    inputSchema: GenerateAIInfluencerHeadshotsInputSchema,
    outputSchema: GenerateAIInfluencerHeadshotsOutputSchema,
  },
  async input => {
    await deductCredits(input.userId, IMAGE_GENERATION_COST);

    const {media} = await ai.generate({
      model: 'googleai/gemini-2.5-flash-image-preview',
      prompt: [
        {media: {url: input.baseImage}},
        {text: `Generate an image of an AI influencer with age: ${input.age}, style: ${input.style}, and emotion: ${input.emotion}.`},
      ],
      config: {
        responseModalities: ['IMAGE'],
      },
    });

    if (!media?.url) {
      throw new Error('Image generation failed.');
    }

    return { generatedImage: media.url };
  }
);


const generateAIInfluencerHeadshotsFlow = ai.defineFlow(
  {
    name: 'generateAIInfluencerHeadshotsFlow',
    inputSchema: GenerateAIInfluencerHeadshotsInputSchema,
    outputSchema: GenerateAIInfluencerHeadshotsOutputSchema,
  },
  async input => {
    return await generateAIInfluencerHeadshotsTool(input);
  }
);
