'use server';

import { assessApplication } from '@/ai/flows/planning-assessor-flow';
import { PlanningAssessorInput } from '@/ai/schemas';
import { parseDocument } from '@/app/services/document-parser';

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
    return { success: true, data: result };
  } catch (error) {
    console.error('Error in getPlanningAssessment:', error);
    const errorMessage = error instanceof Error ? error.message : 'Failed to get planning assessment.';
    return { success: false, error: errorMessage };
  }
}
