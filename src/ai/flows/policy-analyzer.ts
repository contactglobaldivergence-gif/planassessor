'use server';

/**
 * @fileOverview An AI agent that analyzes planning policies relevant to a given planning application.
 *
 * - analyzePolicies - A function that initiates the policy analysis process.
 * - AnalyzePoliciesInput - The input type for the analyzePolicies function.
 * - AnalyzePoliciesOutput - The return type for the analyzePolicies function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzePoliciesInputSchema = z.object({
  applicationDetails: z
    .string()
    .describe('Details of the planning application, including the proposal, location, and any relevant supporting information.'),
});
export type AnalyzePoliciesInput = z.infer<typeof AnalyzePoliciesInputSchema>;

const AnalyzePoliciesOutputSchema = z.object({
  relevantPolicies: z
    .string()
    .describe('A list of relevant planning policies from national and local sources.'),
});
export type AnalyzePoliciesOutput = z.infer<typeof AnalyzePoliciesOutputSchema>;

export async function analyzePolicies(input: AnalyzePoliciesInput): Promise<AnalyzePoliciesOutput> {
  return analyzePoliciesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzePoliciesPrompt',
  input: {schema: AnalyzePoliciesInputSchema},
  output: {schema: AnalyzePoliciesOutputSchema},
  prompt: `You are a senior planning officer assessing a planning application.
Your role is to provide professional recommendations based on planning policy and material considerations.

Based on the following application details:

{{applicationDetails}}

Generate an initial list of relevant planning policies from national and local sources. Include specific policy numbers and a brief explanation of their relevance to the application.

Format the output as a list of policies with their corresponding explanations.
`,
});

const analyzePoliciesFlow = ai.defineFlow(
  {
    name: 'analyzePoliciesFlow',
    inputSchema: AnalyzePoliciesInputSchema,
    outputSchema: AnalyzePoliciesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
