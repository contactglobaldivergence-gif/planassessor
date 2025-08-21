'use server';
/**
 * @fileOverview A comprehensive planning assessment AI agent.
 *
 * - assessApplication - A function that handles the entire planning application assessment.
 */

import {ai} from '@/ai/genkit';
import { PlanningAssessorInput, PlanningAssessorInputSchema, PlanningAssessorOutput, PlanningAssessorOutputSchema } from '@/ai/schemas';

export async function assessApplication(input: PlanningAssessorInput): Promise<PlanningAssessorOutput> {
  return planningAssessorFlow(input);
}

const prompt = ai.definePrompt({
  name: 'planningAssessorPrompt',
  input: {schema: PlanningAssessorInputSchema},
  output: {schema: PlanningAssessorOutputSchema},
  prompt: `You are a senior planning officer assessing a planning application. 
Your role is to provide professional recommendations based on planning policy and material considerations.

For the application with the following details:
{{{applicationDetails}}}

Provide a complete assessment covering all the following sections. You must cite specific policies and provide professional judgment suitable for a committee report.

1.  **Policy analysis**: Identify specific policy references and provide a compliance assessment.
2.  **Assessment of material considerations**: Cover heritage, neighbor amenity, highway safety, and environmental factors.
3.  **Required consultations**: List statutory consultees and notification requirements.
4.  **Clear recommendation**: State 'Approve' or 'Refuse' with detailed reasoning.
5.  **Proposed conditions and informatives**: If approving, list all necessary conditions and any extra guidance.
6.  **Appeal risk assessment**: Evaluate the risk and determine if a committee referral is necessary.
`,
});

const planningAssessorFlow = ai.defineFlow(
  {
    name: 'planningAssessorFlow',
    inputSchema: PlanningAssessorInputSchema,
    outputSchema: PlanningAssessorOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
