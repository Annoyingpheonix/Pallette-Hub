'use server';

import { generateBrandGuidelines } from '@/ai/flows/generate-brand-guidelines';
import type { GenerateBrandGuidelinesInput, GenerateBrandGuidelinesOutput } from '@/ai/flows/generate-brand-guidelines';
import { z } from 'zod';

const ActionInputSchema = z.object({
  url: z.string().url(),
  colorPalette: z.array(z.string()).min(1),
  textDescription: z.string().optional(),
});

export async function generateGuidelinesAction(
  input: GenerateBrandGuidelinesInput
): Promise<GenerateBrandGuidelinesOutput> {
  const validation = ActionInputSchema.safeParse(input);
  if (!validation.success) {
    throw new Error('Invalid input: ' + validation.error.message);
  }
  
  try {
    const output = await generateBrandGuidelines(validation.data);
    return output;
  } catch (error) {
    console.error('Error generating brand guidelines:', error);
    throw new Error('An unexpected error occurred while generating the brand guidelines. Please check the server logs.');
  }
}
