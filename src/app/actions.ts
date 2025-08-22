'use server';

import { assessApplication } from '@/ai/flows/planning-assessor-flow';
import { PlanningAssessorInput, PlanningAssessorOutputSchema } from '@/ai/schemas';
import { parseDocument } from '@/app/services/document-parser';
import { z } from 'zod';

export async function getPlanningAssessment(data: PlanningAssessorInput) {
  try {
    let applicationDetails = data.applicationDetails || '';

    if (data.files && data.files.length > 0) {
      const fileContents = await Promise.all(
        data.files.map(async (file) => {
          try {
            const extractedText = await parseDocument(file.dataUri);
            return `--- Document: ${file.fileName} ---\n${extractedText}`;
          } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            return `--- Document: ${file.fileName} ---\n[Error parsing document: ${errorMessage}]`;
          }
        })
      );
      applicationDetails += `\n\n${fileContents.join('\n\n')}`;
    }

    if (!applicationDetails.trim()) {
        return { success: false, error: 'No application details or file content to assess.' };
    }

    const result = await assessApplication({ applicationDetails });

    // Validate the AI's output against our schema
    const validation = PlanningAssessorOutputSchema.safeParse(result);

    if (!validation.success) {
        console.error('AI response validation failed:', validation.error.flatten());
        return { success: false, error: 'The AI returned an unexpected response format. Please try again.' };
    }

    return { success: true, data: validation.data };
  } catch (error) {
    console.error('Error in getPlanningAssessment:', error);
    const errorMessage = error instanceof Error ? error.message : 'Failed to get planning assessment.';
    return { success: false, error: errorMessage };
  }
}
