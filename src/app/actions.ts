'use server';

import { assessApplication, PlanningAssessorInput } from '@/ai/flows/planning-assessor-flow';
import { parseDocument } from '@/app/services/document-parser';

export async function getPlanningAssessment(data: PlanningAssessorInput) {
  try {
    let applicationDetails = data.applicationDetails || '';

    if (data.fileData) {
      const extractedText = await parseDocument(data.fileData);
      applicationDetails += `\n\n--- Document Content ---\n${extractedText}`;
    }

    if (!applicationDetails.trim()) {
        return { success: false, error: 'No application details or file content to assess.' };
    }

    const result = await assessApplication({ applicationDetails });
    return { success: true, data: result };
  } catch (error) {
    console.error('Error in getPlanningAssessment:', error);
    const errorMessage = error instanceof Error ? error.message : 'Failed to get planning assessment.';
    return { success: false, error: errorMessage };
  }
}
