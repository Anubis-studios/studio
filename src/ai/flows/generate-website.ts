'use server';
/**
 * @fileOverview A flow for generating a single-page website from a text prompt.
 *
 * - generateWebsite - A function that handles the website generation process.
 * - GenerateWebsiteInput - The input type for the generateWebsite function.
 * - GenerateWebsiteOutput - The return type for the generateWebsite function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { deductCredits } from '@/firebase/credits';

const GenerateWebsiteInputSchema = z.object({
  prompt: z.string().describe('A detailed description of the website to be generated.'),
  userId: z.string().describe('The ID of the user requesting the generation.'),
});
export type GenerateWebsiteInput = z.infer<typeof GenerateWebsiteInputSchema>;

const GenerateWebsiteOutputSchema = z.object({
  html: z.string().describe('The complete HTML content of the single-page website, including inline or embedded CSS.'),
});
export type GenerateWebsiteOutput = z.infer<typeof GenerateWebsiteOutputSchema>;

export async function generateWebsite(input: GenerateWebsiteInput): Promise<GenerateWebsiteOutput> {
  return generateWebsiteFlow(input);
}

const WEBSITE_GENERATION_COST = 30;

const prompt = ai.definePrompt({
  name: 'generateWebsitePrompt',
  input: {schema: GenerateWebsiteInputSchema},
  output: {schema: GenerateWebsiteOutputSchema},
  prompt: `You are an expert web developer who creates beautiful, single-page websites using HTML and modern CSS (including CSS variables for a theme).
  
  Based on the user's prompt, generate a complete, self-contained HTML document for a single-page website.
  
  **Requirements:**
  1.  **Single File:** The entire website (HTML, CSS) must be in a single HTML file.
  2.  **CSS:** Use a <style> tag in the <head> for all CSS. Use CSS variables for colors to create a clear theme.
  3.  **Content:** The content must be relevant to the user's prompt: {{{prompt}}}.
  4.  **Structure:** Include at least a header, a main content section, and a footer.
  5.  **Images:** Use placeholder images from picsum.photos.
  6.  **No JavaScript:** Do not include any <script> tags or JavaScript code.
  
  Generate the full HTML document now.`,
});

const generateWebsiteFlow = ai.defineFlow(
  {
    name: 'generateWebsiteFlow',
    inputSchema: GenerateWebsiteInputSchema,
    outputSchema: GenerateWebsiteOutputSchema,
  },
  async input => {
    await deductCredits(input.userId, WEBSITE_GENERATION_COST);
    
    const {output} = await prompt(input);
    return output!;
  }
);
