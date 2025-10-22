'use server';

/**
 * @fileOverview Provides prompt refinement suggestions to the user.
 *
 * - getPromptRefinementSuggestions - A function that takes a prompt and returns refinement suggestions.
 * - PromptRefinementInput - The input type for the getPromptRefinementSuggestions function.
 * - PromptRefinementOutput - The return type for the getPromptRefinementSuggestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PromptRefinementInputSchema = z.object({
  prompt: z.string().describe('The original prompt provided by the user.'),
});
export type PromptRefinementInput = z.infer<typeof PromptRefinementInputSchema>;

const PromptRefinementOutputSchema = z.object({
  suggestions: z.array(z.string()).describe('An array of suggested prompt refinements.'),
});
export type PromptRefinementOutput = z.infer<typeof PromptRefinementOutputSchema>;

export async function getPromptRefinementSuggestions(
  input: PromptRefinementInput
): Promise<PromptRefinementOutput> {
  return promptRefinementFlow(input);
}

const prompt = ai.definePrompt({
  name: 'promptRefinementPrompt',
  input: {schema: PromptRefinementInputSchema},
  output: {schema: PromptRefinementOutputSchema},
  prompt: `You are an expert prompt engineer. Given the following prompt, provide three alternative prompts that are more specific and likely to generate a better image.\n\nOriginal Prompt: {{{prompt}}}\n\nRefinement Suggestions:`,
});

const promptRefinementFlow = ai.defineFlow(
  {
    name: 'promptRefinementFlow',
    inputSchema: PromptRefinementInputSchema,
    outputSchema: PromptRefinementOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
