'use server';
/**
 * @fileOverview Generates three distinct image variations from a user-provided photo.
 *
 * - generateVariationsFromPhoto - A function that takes a photo and generates three image variations.
 * - GenerateVariationsFromPhotoInput - The input type for the generateVariationsFromPhoto function.
 * - GenerateVariationsFromPhotoOutput - The return type for the generateVariationsFromPhoto function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateVariationsFromPhotoInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      'A photo to generate variations from, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' 
    ),
});
export type GenerateVariationsFromPhotoInput = z.infer<typeof GenerateVariationsFromPhotoInputSchema>;

const GenerateVariationsFromPhotoOutputSchema = z.object({
  image1DataUri: z.string().describe('The first generated image variation as a data URI.'),
  image2DataUri: z.string().describe('The second generated image variation as a data URI.'),
  image3DataUri: z.string().describe('The third generated image variation as a data URI.'),
});
export type GenerateVariationsFromPhotoOutput = z.infer<typeof GenerateVariationsFromPhotoOutputSchema>;

export async function generateVariationsFromPhoto(
  input: GenerateVariationsFromPhotoInput
): Promise<GenerateVariationsFromPhotoOutput> {
  return generateVariationsFromPhotoFlow(input);
}

const generateVariationsFromPhotoFlow = ai.defineFlow(
  {
    name: 'generateVariationsFromPhotoFlow',
    inputSchema: GenerateVariationsFromPhotoInputSchema,
    outputSchema: GenerateVariationsFromPhotoOutputSchema,
  },
  async input => {
    const {photoDataUri} = input;

    // Generate three image variations using the Gemini 2.5 Flash Image model
    const [image1, image2, image3] = await Promise.all([
      ai.generate({
        model: 'googleai/gemini-2.5-flash-image-preview',
        prompt: [
          {media: {url: photoDataUri}},
          {text: 'Generate a similar image with a slightly different style.'},
        ],
        config: {
          responseModalities: ['TEXT', 'IMAGE'],
        },
      }),
      ai.generate({
        model: 'googleai/gemini-2.5-flash-image-preview',
        prompt: [
          {media: {url: photoDataUri}},
          {text: 'Generate a similar image with a different color palette.'},
        ],
        config: {
          responseModalities: ['TEXT', 'IMAGE'],
        },
      }),
      ai.generate({
        model: 'googleai/gemini-2.5-flash-image-preview',
        prompt: [
          {media: {url: photoDataUri}},
          {text: 'Generate a similar image with a different background.'},
        ],
        config: {
          responseModalities: ['TEXT', 'IMAGE'],
        },
      }),
    ]);

    return {
      image1DataUri: image1.media!.url,
      image2DataUri: image2.media!.url,
      image3DataUri: image3.media!.url,
    };
  }
);
