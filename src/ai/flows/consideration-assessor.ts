'use server';

/**
 * @fileOverview A material consideration assessment AI agent.
 *
 * - assessConsiderations - A function that handles the assessment of material considerations.
 * - AssessConsiderationsInput - The input type for the assessConsiderations function.
 * - AssessConsiderationsOutput - The return type for the assessConsiderations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AssessConsiderationsInputSchema = z.object({
  applicationDetails: z
    .string()
    .describe('The details of the planning application.'),
  relevantGuidelines: z
    .string()
    .optional()
    .describe('Relevant guidelines for assessing material considerations.'),
});
export type AssessConsiderationsInput = z.infer<typeof AssessConsiderationsInputSchema>;

const AssessConsiderationsOutputSchema = z.object({
  heritageImpact: z.string().describe('Assessment of heritage impact.'),
  environmentalImpact: z.string().describe('Assessment of environmental impact.'),
  neighborAmenity: z.string().describe('Assessment of neighbor amenity.'),
  expertJudgment: z.string().describe('Overall expert judgment on material considerations.'),
});
export type AssessConsiderationsOutput = z.infer<typeof AssessConsiderationsOutputSchema>;

export async function assessConsiderations(input: AssessConsiderationsInput): Promise<AssessConsiderationsOutput> {
  return assessConsiderationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'assessConsiderationsPrompt',
  input: {schema: AssessConsiderationsInputSchema},
  output: {schema: AssessConsiderationsOutputSchema},
  prompt: `You are a senior planning officer assessing the material considerations of a planning application.\n\nBased on the application details and relevant guidelines, identify and assess the key material considerations, such as heritage impact, environmental impact, and neighbor amenity.\nSynthesize your assessment into an expert judgment, providing a clear and concise evaluation of the material considerations.\n\nApplication Details: {{{applicationDetails}}}\n\nRelevant Guidelines: {{{relevantGuidelines}}}\n\nProvide your assessment in the following format:\nHeritage Impact: [Assessment of heritage impact]\nEnvironmental Impact: [Assessment of environmental impact]\nNeighbor Amenity: [Assessment of neighbor amenity]\nExpert Judgment: [Overall expert judgment on material considerations]`,
});

const assessConsiderationsFlow = ai.defineFlow(
  {
    name: 'assessConsiderationsFlow',
    inputSchema: AssessConsiderationsInputSchema,
    outputSchema: AssessConsiderationsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
