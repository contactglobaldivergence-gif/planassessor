'use server';

import { assessApplication, PlanningAssessorInput } from '@/ai/flows/planning-assessor-flow';

export async function getPlanningAssessment(data: PlanningAssessorInput) {
  try {
    const result = await assessApplication(data);
    return { success: true, data: result };
  } catch (error) {
    console.error('Error in getPlanningAssessment:', error);
    return { success: false, error: 'Failed to get planning assessment.' };
  }
}
