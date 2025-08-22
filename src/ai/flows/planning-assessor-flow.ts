'use server';
/**
 * @fileOverview A comprehensive planning assessment AI agent.
 *
 * - assessApplication - A function that handles the entire planning application assessment.
 */

import {ai} from '@/ai/genkit';
import { PlanningAssessorOutput, PlanningAssessorOutputSchema } from '@/ai/schemas';
import {z} from 'genkit';

// This is the function that the UI will call, but it's just a wrapper
// around the Genkit flow. We only export this and the types.
export async function assessApplication(input: { applicationDetails: string }): Promise<PlanningAssessorOutput> {
  // We only pass the applicationDetails to the flow.
  // The file processing happens in the server action before this is called.
  return planningAssessorFlow({ applicationDetails: input.applicationDetails });
}

const prompt = ai.definePrompt({
  name: 'planningAssessorPrompt',
  // The input to the prompt is just the text details.
  input: {schema: z.object({ applicationDetails: z.string() })},
  output: {schema: PlanningAssessorOutputSchema},
  prompt: `You are a senior planning officer assessing a planning application. 
Your role is to provide professional recommendations based on planning policy and material considerations.

For the application with the following details:
{{{applicationDetails}}}

First, perform a document gap analysis. Based on the proposal, identify any standard documents that appear to be missing and state why they are likely required.

Then, provide a complete assessment covering all the following sections. You must cite specific policies and provide professional judgment suitable for a committee report.

1.  **Document Gap Analysis**: Identify if standard documents are missing and why they are needed.
2.  **Policy analysis**: Identify specific policy references and provide a compliance assessment.
3.  **Assessment of material considerations**: Cover heritage, neighbor amenity, highway safety, and environmental factors.
4.  **Required consultations**: List statutory consultees and notification requirements.
5.  **Clear recommendation**: State 'Approve' or 'Refuse' with detailed reasoning.
6.  **Proposed conditions and informatives**: If approving, list all necessary conditions and any extra guidance.
7.  **Risk Assessment**:
    - Evaluate the risk of a successful appeal against the decision.
    - Determine if a committee referral is necessary.
    - Provide a confidence score (0-100) based on the completeness of the documentation, using these criteria:
        - 90-100: All critical documents provided, clear policy compliance.
        - 70-89: Most documents provided, minor gaps are addressable.
        - 50-69: Significant documentation gaps, assessment is conditional.
        - Below 50: Insufficient information for a reliable assessment.
    - Provide a brief summary explaining the confidence score. A complete set of documents should yield a high score (90-100). A lack of critical documents (e.g., no plans) should result in a very low score (0-20).
`,
});

const planningAssessorFlow = ai.defineFlow(
  {
    name: 'planningAssessorFlow',
    // The flow's input schema matches the prompt's input schema.
    inputSchema: z.object({ applicationDetails: z.string() }),
    outputSchema: PlanningAssessorOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
