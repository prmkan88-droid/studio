'use server';

/**
 * @fileOverview Provides art style and artist suggestions for image customization.
 *
 * - getStyleSuggestions - A function to get art style suggestions.
 * - StyleSuggestionsInput - The input type for the getStyleSuggestions function.
 * - StyleSuggestionsOutput - The return type for the getStyleSuggestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const StyleSuggestionsInputSchema = z.object({
  prompt: z.string().describe('The user input prompt.'),
});
export type StyleSuggestionsInput = z.infer<typeof StyleSuggestionsInputSchema>;

const StyleSuggestionsOutputSchema = z.object({
  suggestions: z.array(
    z.object({
      style: z.string().describe('Suggested art style.'),
      artist: z.string().describe('Suggested artist.'),
      description: z.string().describe('A short description of the style.'),
    })
  ).describe('A list of art style and artist suggestions.'),
});
export type StyleSuggestionsOutput = z.infer<typeof StyleSuggestionsOutputSchema>;

export async function getStyleSuggestions(input: StyleSuggestionsInput): Promise<StyleSuggestionsOutput> {
  return styleSuggestionsFlow(input);
}

const styleSuggestionsPrompt = ai.definePrompt({
  name: 'styleSuggestionsPrompt',
  input: {schema: StyleSuggestionsInputSchema},
  output: {schema: StyleSuggestionsOutputSchema},
  prompt: `You are an art style suggestion assistant. Provide a list of art styles and artists that would be appropriate for the prompt.

Prompt: {{{prompt}}}

Return the suggestions as a list of styles, artists and short descriptions.

Example:
[{
  "style": "Steampunk",
  "artist": "Phil Foglio",
  "description": "Victorian science fantasy"
}]
`,
});

const styleSuggestionsFlow = ai.defineFlow(
  {
    name: 'styleSuggestionsFlow',
    inputSchema: StyleSuggestionsInputSchema,
    outputSchema: StyleSuggestionsOutputSchema,
  },
  async input => {
    const {output} = await styleSuggestionsPrompt(input);
    return output!;
  }
);
