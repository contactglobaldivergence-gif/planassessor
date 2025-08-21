'use server';

/**
 * @fileOverview An AI agent that generates a recommendation for a planning application.
 *
 * - generateRecommendation - A function that handles the recommendation generation.
 * - GenerateRecommendationInput - The input type for the generateRecommendation function.
 * - GenerateRecommendationOutput - The return type for the generateRecommendation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateRecommendationInputSchema = z.object({
    applicationDetails: z.string().describe('The details of the planning application.'),
    policyAnalysis: z.string().describe('The analysis of relevant planning policies.'),
    materialConsiderations: z.string().describe('The assessment of material considerations.'),
});
export type GenerateRecommendationInput = z.infer<typeof GenerateRecommendationInputSchema>;

const GenerateRecommendationOutputSchema = z.object({
  recommendation: z.enum(['Approve', 'Refuse']).describe('The recommendation for the planning application.'),
  reasons: z.string().describe('The supporting reasons for the recommendation.'),
  conditions: z.array(z.string()).describe('A list of proposed conditions if approving.'),
  appealRisk: z.enum(['Low', 'Medium', 'High']).describe('The assessed risk of an appeal.'),
});
export type GenerateRecommendationOutput = z.infer<typeof GenerateRecommendationOutputSchema>;


export async function generateRecommendation(input: GenerateRecommendationInput): Promise<GenerateRecommendationOutput> {
    return generateRecommendationFlow(input);
}


const prompt = ai.definePrompt({
    name: 'generateRecommendationPrompt',
    input: {schema: GenerateRecommendationInputSchema},
    output: {schema: GenerateRecommendationOutputSchema},
    prompt: `You are a senior planning officer tasked with making a final recommendation on a planning application.

You have been provided with the following information:
- Application Details: The original proposal.
- Policy Analysis: An assessment of how the proposal complies with national and local planning policies.
- Material Considerations: An assessment of factors like environmental impact, heritage, and neighbor amenity.

Based on all this information, you must now formulate a final recommendation.

Application Details:
{{{applicationDetails}}}

Policy Analysis:
{{{policyAnalysis}}}

Material Considerations:
{{{materialConsiderations}}}

Your recommendation must be either 'Approve' or 'Refuse'.
- If you recommend 'Approve', you must provide a list of reasonable and enforceable conditions.
- For either recommendation, you must provide clear reasons based on the policy and material considerations.
- Finally, assess the likelihood of a successful appeal against your decision as 'Low', 'Medium', or 'High'.

Synthesize all of this into a structured recommendation.
`,
});


const generateRecommendationFlow = ai.defineFlow(
    {
        name: 'generateRecommendationFlow',
        inputSchema: GenerateRecommendationInputSchema,
        outputSchema: GenerateRecommendationOutputSchema,
    },
    async (input) => {
        const {output} = await prompt(input);
        return output!;
    }
);
