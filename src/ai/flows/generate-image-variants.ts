'use server';

/**
 * @fileOverview A flow for generating multiple image variants based on a text prompt.
 *
 * - generateImageVariants - A function that handles the image variant generation process.
 * - GenerateImageVariantsInput - The input type for the generateImageVariants function yolks.
 * - GenerateImageVariantsOutput - The return type for the generateImageVariants function.
 */

import {ai} from '@/ai/genkit';
import {z}from 'genkit';
import { deductCredits } from '@/firebase/credits';

const GenerateImageVariantsInputSchema = z.object({
  prompt: z.string().describe('The text prompt to use for generating the image variants.'),
  numVariants: z
    .number()
    .min(1)
    .max(10)
    .default(5)
    .describe('The number of image variants to generate.'),
  userId: z.string().describe('The ID of the user requesting the generation.'),
});
export type GenerateImageVariantsInput = z.infer<typeof GenerateImageVariantsInputSchema>;

const GenerateImageVariantsOutputSchema = z.object({
  imageUrls: z.array(z.string()).describe('An array of data URIs containing the generated images.'),
});
export type GenerateImageVariantsOutput = z.infer<typeof GenerateImageVariantsOutputSchema>;

export async function generateImageVariants(input: GenerateImageVariantsInput): Promise<GenerateImageVariantsOutput> {
  return generateImageVariantsFlow(input);
}

const IMAGE_VARIANT_COST = 5;

const generateImageVariantsTool = ai.defineTool(
    {
        name: 'generateImageVariants',
        description: 'Generates a specified number of image variants based on a text prompt.',
        inputSchema: GenerateImageVariantsInputSchema,
        outputSchema: GenerateImageVariantsOutputSchema,
    },
    async (input) => {
        const totalCost = input.numVariants * IMAGE_VARIANT_COST;
        await deductCredits(input.userId, totalCost);
        
        const imageUrls: string[] = [];
        for (let i = 0; i < input.numVariants; i++) {
            const {media} = await ai.generate({
                model: 'googleai/imagen-4.0-fast-generate-001',
                prompt: input.prompt,
            });
            if (media?.url) {
                imageUrls.push(media.url);
            }
        }
        return {imageUrls};
    }
)

const generateImageVariantsFlow = ai.defineFlow(
  {
    name: 'generateImageVariantsFlow',
    inputSchema: GenerateImageVariantsInputSchema,
    outputSchema: GenerateImageVariantsOutputSchema,
  },
  async input => {
    return await generateImageVariantsTool(input);
  }
);
