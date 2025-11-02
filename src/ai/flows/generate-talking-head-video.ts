'use server';
/**
 * @fileOverview Flow for generating lip-synced talking-head videos.
 *
 * - generateTalkingHeadVideo - A function that handles the video generation process.
 * - GenerateTalkingHeadVideoInput - The input type for the generateTalkingHeadVideo function.
 * - GenerateTalkingHeadVideoOutput - The return type for the generateTalkingHeadVideo function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { deductCredits } from '@/firebase/credits';

const GenerateTalkingHeadVideoInputSchema = z.object({
  image: z
    .string()
    .describe(
      "Base64 encoded image data URI of the person who will be talking in the video. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  script: z.string().describe('The script for the talking-head video.'),
  voiceCloneDataUri: z
    .string()
    .optional()
    .describe(
      'Optional: Base64 encoded audio data URI for voice cloning using ElevenLabs.  Expected format: \'data:<mimetype>;base64,<encoded_data>\'.'
    ),
  userId: z.string().describe('The ID of the user requesting the generation.'),
});
export type GenerateTalkingHeadVideoInput = z.infer<typeof GenerateTalkingHeadVideoInputSchema>;

const GenerateTalkingHeadVideoOutputSchema = z.object({
  videoUrl: z.string().describe('The URL of the generated talking-head video.'),
});

export type GenerateTalkingHeadVideoOutput = z.infer<typeof GenerateTalkingHeadVideoOutputSchema>;

export async function generateTalkingHeadVideo(
  input: GenerateTalkingHeadVideoInput
): Promise<GenerateTalkingHeadVideoOutput> {
  return generateTalkingHeadVideoFlow(input);
}

const VIDEO_GENERATION_COST = 50;

const generateTalkingHeadVideoTool = ai.defineTool(
    {
        name: 'generateTalkingHeadVideo',
        description: 'Generates a lip-synced talking head video from an image and a script.',
        inputSchema: GenerateTalkingHeadVideoInputSchema,
        outputSchema: GenerateTalkingHeadVideoOutputSchema,
    },
    async (input) => {
        await deductCredits(input.userId, VIDEO_GENERATION_COST);

        let {operation} = await ai.generate({
          model: 'googleai/veo-2.0-generate-001',
          prompt: [
            {
              text: `Create a talking-head video from the provided script: ${input.script}`,
            },
            {
              media: {url: input.image},
            },
          ],
          config: {
            durationSeconds: 5,
            aspectRatio: '9:16',
            personGeneration: 'allow_adult',
          },
        });

        if (!operation) {
          throw new Error('Expected the model to return an operation');
        }

        // Wait until the operation completes.
        while (!operation.done) {
          operation = await ai.checkOperation(operation);
          // Sleep for 5 seconds before checking again.
          await new Promise(resolve => setTimeout(resolve, 5000));
        }

        if (operation.error) {
          throw new Error('failed to generate video: ' + operation.error.message);
        }

        const video = operation.output?.message?.content.find(p => !!p.media);

        if (!video) {
          throw new Error('Failed to find the generated video');
        }

        return {videoUrl: video.media!.url};
    }
);

const generateTalkingHeadVideoFlow = ai.defineFlow(
  {
    name: 'generateTalkingHeadVideoFlow',
    inputSchema: GenerateTalkingHeadVideoInputSchema,
    outputSchema: GenerateTalkingHeadVideoOutputSchema,
  },
  async input => {
    return await generateTalkingHeadVideoTool(input);
  }
);
