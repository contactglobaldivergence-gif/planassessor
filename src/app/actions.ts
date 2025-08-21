'use server';

import { analyzePolicies, AnalyzePoliciesInput } from '@/ai/flows/policy-analyzer';
import { assessConsiderations, AssessConsiderationsInput } from '@/ai/flows/consideration-assessor';
import { generateRecommendation, GenerateRecommendationInput } from '@/ai/flows/recommendation-generator';

export async function getPolicyAnalysis(data: AnalyzePoliciesInput) {
  try {
    const result = await analyzePolicies(data);
    return { success: true, data: result };
  } catch (error) {
    console.error('Error in getPolicyAnalysis:', error);
    return { success: false, error: 'Failed to analyze policies.' };
  }
}

export async function getMaterialConsiderations(data: AssessConsiderationsInput) {
  try {
    const result = await assessConsiderations(data);
    return { success: true, data: result };
  } catch (error) {
    console.error('Error in getMaterialConsiderations:', error);
    return { success: false, error: 'Failed to assess material considerations.' };
  }
}

export async function getRecommendation(data: GenerateRecommendationInput) {
    try {
        const result = await generateRecommendation(data);
        return { success: true, data: result };
    } catch (error) {
        console.error('Error in getRecommendation:', error);
        return { success: false, error: 'Failed to generate recommendation.' };
    }
}
