// src/ai/flows/suggest-logo-elements.ts
'use server';

/**
 * @fileOverview This file defines a Genkit flow for suggesting logo elements based on website content and a color palette.
 *
 * - suggestLogoElements - A function that takes URL content and a color palette, and suggests logo elements.
 * - SuggestLogoElementsInput - The input type for the suggestLogoElements function.
 * - SuggestLogoElementsOutput - The return type for the suggestLogoElements function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestLogoElementsInputSchema = z.object({
  websiteContent: z.string().describe('The content of the website.').optional(),
  colorPalette: z.array(z.string()).describe('The color palette for the brand.'),
});
export type SuggestLogoElementsInput = z.infer<typeof SuggestLogoElementsInputSchema>;

const SuggestLogoElementsOutputSchema = z.object({
  logoSuggestions: z
    .array(z.string())
    .describe('Suggestions for logo elements based on the website content and color palette.'),
});
export type SuggestLogoElementsOutput = z.infer<typeof SuggestLogoElementsOutputSchema>;

export async function suggestLogoElements(input: SuggestLogoElementsInput): Promise<SuggestLogoElementsOutput> {
  return suggestLogoElementsFlow(input);
}

const suggestLogoElementsPrompt = ai.definePrompt({
  name: 'suggestLogoElementsPrompt',
  input: {schema: SuggestLogoElementsInputSchema},
  output: {schema: SuggestLogoElementsOutputSchema},
  prompt: `Based on the following website content and color palette, suggest some logo elements for the brand:

Website Content: {{{websiteContent}}}
Color Palette: {{#each colorPalette}}{{{this}}} {{/each}}

Logo Element Suggestions:`, 
});

const suggestLogoElementsFlow = ai.defineFlow(
  {
    name: 'suggestLogoElementsFlow',
    inputSchema: SuggestLogoElementsInputSchema,
    outputSchema: SuggestLogoElementsOutputSchema,
  },
  async input => {
    const {output} = await suggestLogoElementsPrompt(input);
    return output!;
  }
);
