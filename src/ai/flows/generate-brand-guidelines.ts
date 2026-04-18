'use server';
/**
 * @fileOverview Generates brand identity guidelines based on a URL and color palette.
 *
 * - generateBrandGuidelines - A function that generates brand guidelines.
 * - GenerateBrandGuidelinesInput - The input type for the generateBrandGuidelines function.
 * - GenerateBrandGuidelinesOutput - The return type for the generateBrandGuidelines function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateBrandGuidelinesInputSchema = z.object({
  url: z.string().describe('The URL of the website to extract data from.'),
  colorPalette: z.array(z.string()).describe('The color palette for the brand identity.'),
  textDescription: z
    .string()
    .optional()
    .describe('Optional text descriptions to influence guideline generation.'),
});
export type GenerateBrandGuidelinesInput = z.infer<typeof GenerateBrandGuidelinesInputSchema>;

const GenerateBrandGuidelinesOutputSchema = z.object({
  guidelines: z.string().describe('The generated brand guidelines in Markdown format.'),
  logoSuggestion: z.string().optional().describe('Optional suggestion for a logo.'),
});
export type GenerateBrandGuidelinesOutput = z.infer<typeof GenerateBrandGuidelinesOutputSchema>;

export async function generateBrandGuidelines(
  input: GenerateBrandGuidelinesInput
): Promise<GenerateBrandGuidelinesOutput> {
  return generateBrandGuidelinesFlow(input);
}

const suggestLogoTool = ai.defineTool(
  {
    name: 'suggestLogo',
    description: 'Suggests a logo based on the brand identity if information is insufficient.',
    inputSchema: z.object({
      brandDescription: z.string().describe('A description of the brand based on available information.'),
    }),
    outputSchema: z.string(),
  },
  async ({brandDescription}) => {
    // In a real scenario, this could be a more complex logo generation or suggestion logic.
    const {text} = await ai.generate({
      prompt: `Based on the brand description "${brandDescription}", suggest a simple but creative logo concept. Describe the visual elements, colors, and overall style.`,
    });
    return text;
  }
);

const generateBrandGuidelinesPrompt = ai.definePrompt({
  name: 'generateBrandGuidelinesPrompt',
  input: {schema: GenerateBrandGuidelinesInputSchema},
  output: {schema: GenerateBrandGuidelinesOutputSchema},
  tools: [suggestLogoTool],
  prompt: `You are an expert brand identity consultant. Your task is to generate comprehensive brand guidelines based on the provided website URL, color palette, and any additional text descriptions. Your final output must be a JSON object that conforms to the output schema.

**Input Data:**
- **Website URL:** {{{url}}}
- **Color Palette:** {{#each colorPalette}}{{{this}}} {{/each}}
- **Additional Description:** {{{textDescription}}}

**Instructions:**
1.  **Analyze:** Analyze the provided data to understand the brand.
2.  **Generate Guidelines:** Create Markdown-formatted guidelines for Typography, Color Usage, and Imagery.
3.  **Evaluate Need for Logo:** If the brand identity seems incomplete, you must use the \`suggestLogo\` tool to get a logo suggestion.
4.  **Construct Final Output:**
    - The \`guidelines\` field of the final JSON output must contain the Markdown you generated.
    - If you used the \`suggestLogo\` tool, place its string output into the \`logoSuggestion\` field of the final JSON output. Otherwise, leave it empty.

Generate the final JSON object now.`,
});

const generateBrandGuidelinesFlow = ai.defineFlow(
  {
    name: 'generateBrandGuidelinesFlow',
    inputSchema: GenerateBrandGuidelinesInputSchema,
    outputSchema: GenerateBrandGuidelinesOutputSchema,
  },
  async (input) => {
    // When called within a flow, `generate` (which is what the prompt object does) 
    // will automatically handle the tool-calling loop.
    const response = await generateBrandGuidelinesPrompt(input);
    
    const output = response.output;

    if (!output) {
      throw new Error('Flow failed to produce valid output. The model may have finished without returning the expected JSON structure.');
    }

    return output;
  }
);
