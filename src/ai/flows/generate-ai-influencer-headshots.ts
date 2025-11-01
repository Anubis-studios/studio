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

const GenerateAIInfluencerHeadshotsInputSchema = z.object({
  baseImage: z
    .string()
    .describe(
      "A base image of the AI influencer, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  age: z.string().describe('The age of the AI influencer.'),
  style: z.string().describe('The style of the AI influencer (e.g., cartoon, photorealistic).'),
  emotion: z.string().describe('The emotion of the AI influencer (e.g., happy, sad, angry).'),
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

const prompt = ai.definePrompt({
  name: 'generateAIInfluencerHeadshotsPrompt',
  input: {schema: GenerateAIInfluencerHeadshotsInputSchema},
  output: {schema: GenerateAIInfluencerHeadshotsOutputSchema},
  prompt: `Generate an image of an AI influencer based on the following criteria:

Age: {{{age}}}
Style: {{{style}}}
Emotion: {{{emotion}}}
Base Image: {{media url=baseImage}}

Ensure the generated image reflects the specified age, style, and emotion while maintaining the likeness of the person in the base image.

Please return the generated image as a data URI.
`,
});

const generateAIInfluencerHeadshotsFlow = ai.defineFlow(
  {
    name: 'generateAIInfluencerHeadshotsFlow',
    inputSchema: GenerateAIInfluencerHeadshotsInputSchema,
    outputSchema: GenerateAIInfluencerHeadshotsOutputSchema,
  },
  async input => {
    const {media} = await ai.generate({
      model: 'googleai/imagen-4.0-fast-generate-001',
      prompt: [
        {media: {url: input.baseImage}},
        {text: `Generate an image of an AI influencer with age: ${input.age}, style: ${input.style}, and emotion: ${input.emotion}.`},
      ],
      config: {
        responseModalities: ['TEXT', 'IMAGE'],
      },
    });

    if (!media?.url) {
      const {output} = await prompt(input);
      return output!;
    }

    return { generatedImage: media.url };
  }
);
