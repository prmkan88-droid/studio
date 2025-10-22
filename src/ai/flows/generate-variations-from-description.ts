'use server';
/**
 * @fileOverview Generates three distinct but related images based on a text description.
 *
 * - generateVariationsFromDescription - A function that generates three images from a text description.
 * - GenerateVariationsFromDescriptionInput - The input type for the generateVariationsFromDescription function.
 * - GenerateVariationsFromDescriptionOutput - The return type for the generateVariationsFromDescription function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateVariationsFromDescriptionInputSchema = z.object({
  description: z.string().describe('The text description to generate images from.'),
});
export type GenerateVariationsFromDescriptionInput = z.infer<typeof GenerateVariationsFromDescriptionInputSchema>;

const GenerateVariationsFromDescriptionOutputSchema = z.object({
  imageUrls: z.array(z.string()).length(3).describe('An array containing three image data URIs.'),
});
export type GenerateVariationsFromDescriptionOutput = z.infer<typeof GenerateVariationsFromDescriptionOutputSchema>;

export async function generateVariationsFromDescription(
  input: GenerateVariationsFromDescriptionInput
): Promise<GenerateVariationsFromDescriptionOutput> {
  return generateVariationsFromDescriptionFlow(input);
}

const generateVariationsFromDescriptionFlow = ai.defineFlow(
  {
    name: 'generateVariationsFromDescriptionFlow',
    inputSchema: GenerateVariationsFromDescriptionInputSchema,
    outputSchema: GenerateVariationsFromDescriptionOutputSchema,
  },
  async input => {
    const imageUrls: string[] = [];
    for (let i = 0; i < 3; i++) {
      const {media} = await ai.generate({
        model: 'googleai/imagen-4.0-fast-generate-001',
        prompt: input.description,
      });
      if (media) {
        imageUrls.push(media.url);
      } else {
        throw new Error(`Failed to generate image ${i + 1}`);
      }
    }
    return {imageUrls};
  }
);
