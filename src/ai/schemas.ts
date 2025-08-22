/**
 * @fileOverview Schemas for the planning assessor AI agent.
 */

import {z} from 'genkit';

export const PlanningAssessorInputSchema = z.object({
  applicationDetails: z
    .string()
    .describe('The full text details of the planning application, which may include content extracted from an uploaded document.'),
  files: z.array(z.object({
    fileName: z.string(),
    dataUri: z.string().describe('A base64 encoded data URI of an uploaded file. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.'),
  })).optional().describe('An array of uploaded files.'),
});
export type PlanningAssessorInput = z.infer<typeof PlanningAssessorInputSchema>;

export const PlanningAssessorOutputSchema = z.object({
  documentGapAnalysis: z.object({
      isComplete: z.boolean().describe("Whether the provided documentation appears to be complete for a typical application of this nature."),
      missingDocuments: z.array(z.object({
          documentName: z.string().describe("The name of the likely missing document (e.g., 'Flood Risk Assessment', 'Design and Access Statement')."),
          reason: z.string().describe("The reason why this document is likely required."),
      })).describe("A list of documents that are likely missing and required for a full assessment.")
  }),
  policyAnalysis: z.object({
    relevantPolicies: z
      .array(z.string())
      .describe('A list of specific policy references relevant to the application (e.g., "Policy H1.1", "NPPF Para 127").'),
    complianceAssessment: z
      .string()
      .describe('A detailed assessment of how the application complies or conflicts with each of the identified policies.'),
  }),
  materialConsiderations: z.object({
    heritageImpact: z
      .string()
      .describe('Assessment of the impact on heritage assets.'),
    neighborAmenity: z
      .string()
      .describe('Assessment of the impact on neighbor amenity (e.g., light, privacy).'),
    highwaySafety: z
      .string()
      .describe('Assessment of highway safety and traffic implications.'),
    environmentalFactors: z
      .string()
      .describe('Assessment of environmental factors (e.g., trees, ecology, flood risk).'),
  }),
  consultationRequired: z.object({
    statutoryConsultees: z
      .array(z.string())
      .describe('A list of statutory consultees that must be notified (e.g., "Highways Authority", "Environment Agency").'),
    notificationRequirements: z
      .string()
      .describe('Description of other notification requirements, like site notices or neighbor letters.'),
  }),
  recommendation: z.object({
    decision: z
      .enum(['Approve', 'Refuse'])
      .describe("The clear recommendation: 'Approve' or 'Refuse'."),
    reasons: z
      .string()
      .describe('Detailed reasoning for the recommendation, citing specific policies.'),
    conditions: z
      .array(z.string())
      .optional()
      .describe('If approving, a list of necessary planning conditions.'),
    informatives: z
      .array(z.string())
      .optional()
      .describe('If approving, a list of any extra guidance or informatives for the applicant.'),
  }),
  riskAssessment: z.object({
    appealRisk: z
      .string()
      .describe("Evaluation of the risk of a successful appeal against the decision."),
    committeeReferral: z.object({
      required: z.boolean().describe('Whether a committee referral is necessary.'),
      reason: z.string().optional().describe('The reason for the committee referral if required.'),
    }),
    confidenceScore: z.number().min(0).max(100).describe("A score from 0 to 100 indicating the confidence in the assessment based on the completeness and quality of the provided documents."),
    confidenceSummary: z.string().describe("A brief summary explaining the confidence score, highlighting any major gaps or assumptions made."),
  }),
});
export type PlanningAssessorOutput = z.infer<typeof PlanningAssessorOutputSchema>;
