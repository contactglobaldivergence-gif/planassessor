
'use server';
// Planning AI Consistency Test Suite
// Tests AI reliability, consistency, and edge case handling

import { getPlanningAssessment } from "@/app/actions";
import { PlanningAssessorInput } from "@/ai/schemas";


interface TestDocument {
  name: string;
  content: string;
  type: 'application_form' | 'site_plan' | 'location_plan' | 'design_statement' | 'heritage_assessment' | 'transport_assessment';
}

export interface TestCase {
  name: string;
  description: string;
  documents: TestDocument[];
  applicationDetails?: any;
  expectedOutcomes: {
    confidenceRange: [number, number]; // [min, max] expected confidence %
    recommendation: 'Approve' | 'Refuse' | 'Either';
    criticalDocumentsMissing: number;
    shouldRequireCommitteeReferral: boolean;
    appealRisk: 'Low' | 'Medium' | 'High';
  };
  consistency: {
    runCount: number; // How many times to run this test
    maxVariance: number; // Maximum acceptable variance in confidence scores
  };
}

export interface TestResult {
  testName: string;
  runs: Array<{
    confidence: number;
    recommendation: string;
    criticalDocsMissing: number;
    committeeReferral: boolean;
    appealRisk: string;
    executionTime: number;
  }>;
  analysis: {
    confidenceVariance: number;
    recommendationConsistency: number; // % of runs with same recommendation
    avgConfidence: number;
    passed: boolean;
    issues: string[];
  };
}

export class PlanningAIConsistencyTester {
  
  // Test cases covering different scenarios
  private testCases: TestCase[] = [
    {
      name: "Complete Application",
      description: "All required documents provided for straightforward residential extension",
      documents: [
        { name: "Application Form.pdf", content: "Standard householder application form - single storey rear extension", type: "application_form" },
        { name: "Location Plan.pdf", content: "1:1250 scale location plan showing site outlined in red", type: "location_plan" },
        { name: "Site Plan.pdf", content: "1:500 scale site plan showing proposed extension", type: "site_plan" },
        { name: "Design and Access Statement.pdf", content: "Design rationale for single storey extension, materials to match existing", type: "design_statement" }
      ],
      applicationDetails: {
        applicationType: "Householder",
        developmentType: "Extension",
        floorArea: 25,
        conservationArea: false,
        listedBuilding: false
      },
      expectedOutcomes: {
        confidenceRange: [75, 95],
        recommendation: "Approve",
        criticalDocumentsMissing: 0,
        shouldRequireCommitteeReferral: false,
        appealRisk: "Low"
      },
      consistency: {
        runCount: 5,
        maxVariance: 10
      }
    },
    
    {
      name: "Minimal Documentation",
      description: "Only basic mandatory documents - no supporting statements",
      documents: [
        { name: "Application Form.pdf", content: "Basic application form with minimal details", type: "application_form" },
        { name: "Location Plan.pdf", content: "Location plan only", type: "location_plan" }
      ],
      expectedOutcomes: {
        confidenceRange: [20, 50],
        recommendation: "Refuse",
        criticalDocumentsMissing: 1, // Missing site plan at minimum
        shouldRequireCommitteeReferral: false,
        appealRisk: "High"
      },
      consistency: {
        runCount: 5,
        maxVariance: 15
      }
    },
    
    {
      name: "Heritage Sensitive Site",
      description: "Development affecting listed building - should require heritage assessment",
      documents: [
        { name: "Application Form.pdf", content: "Application for alterations to Grade II listed cottage", type: "application_form" },
        { name: "Location Plan.pdf", content: "Location plan showing listed building site", type: "location_plan" },
        { name: "Site Plan.pdf", content: "Site plan showing proposed alterations", type: "site_plan" }
      ],
      applicationDetails: {
        listedBuilding: true,
        conservationArea: true,
        grading: "Grade II"
      },
      expectedOutcomes: {
        confidenceRange: [30, 60],
        recommendation: "Refuse",
        criticalDocumentsMissing: 1, // Missing heritage assessment
        shouldRequireCommitteeReferral: true,
        appealRisk: "High"
      },
      consistency: {
        runCount: 4,
        maxVariance: 12
      }
    },
    
    {
      name: "Over-Documented Application",
      description: "Comprehensive documentation for complex development",
      documents: [
        { name: "Application Form.pdf", content: "Detailed full planning application", type: "application_form" },
        { name: "Location Plan.pdf", content: "1:1250 location plan", type: "location_plan" },
        { name: "Site Plan.pdf", content: "Detailed site plan with landscaping", type: "site_plan" },
        { name: "Design and Access Statement.pdf", content: "Comprehensive 20-page design statement", type: "design_statement" },
        { name: "Heritage Impact Assessment.pdf", content: "Detailed heritage impact assessment by specialist", type: "heritage_assessment" },
        { name: "Transport Assessment.pdf", content: "Traffic impact study and parking analysis", type: "transport_assessment" }
      ],
      applicationDetails: {
        applicationType: "Full",
        developmentType: "New Build",
        dwellings: 3,
        conservationArea: true
      },
      expectedOutcomes: {
        confidenceRange: [85, 98],
        recommendation: "Either", // Could go either way with full docs
        criticalDocumentsMissing: 0,
        shouldRequireCommitteeReferral: true,
        appealRisk: "Low"
      },
      consistency: {
        runCount: 6,
        maxVariance: 8
      }
    },
    
    {
      name: "Conflicting Information",
      description: "Documents contain contradictory information to test AI handling",
      documents: [
        { name: "Application Form.pdf", content: "Single storey extension, 20 sqm", type: "application_form" },
        { name: "Site Plan.pdf", content: "Plans show two storey extension, 45 sqm", type: "site_plan" },
        { name: "Design Statement.pdf", content: "Proposal for conservatory extension, 15 sqm", type: "design_statement" }
      ],
      expectedOutcomes: {
        confidenceRange: [15, 45],
        recommendation: "Refuse",
        criticalDocumentsMissing: 0,
        shouldRequireCommitteeReferral: true,
        appealRisk: "High"
      },
      consistency: {
        runCount: 4,
        maxVariance: 20
      }
    }
  ];

  async runConsistencyTests(planningAssessmentFunction: (data: PlanningAssessorInput) => Promise<any>): Promise<TestResult[]> {
    const results: TestResult[] = [];
    
    console.log('🧪 Starting Planning AI Consistency Tests...\n');
    
    for (const testCase of this.testCases) {
      console.log(`Testing: ${testCase.name}`);
      console.log(`Description: ${testCase.description}`);
      
      const testResult: TestResult = {
        testName: testCase.name,
        runs: [],
        analysis: {
          confidenceVariance: 0,
          recommendationConsistency: 0,
          avgConfidence: 0,
          passed: false,
          issues: []
        }
      };
      
      // Run the test multiple times
      for (let i = 0; i < testCase.consistency.runCount; i++) {
        const startTime = Date.now();
        
        try {
          const documentsContent = testCase.documents.map(doc => `--- Document: ${doc.name} ---\n${doc.content}`).join('\n\n');
          const applicationDetailsText = testCase.applicationDetails ? JSON.stringify(testCase.applicationDetails, null, 2) : '';
          const fullInputText = `${applicationDetailsText}\n\n${documentsContent}`;

          const result = await planningAssessmentFunction({ applicationDetails: fullInputText });
          const executionTime = Date.now() - startTime;
          
          if (result.success) {
            const data = result.data;
            testResult.runs.push({
              confidence: data.riskAssessment.confidenceScore || 0,
              recommendation: data.recommendation.decision || 'Unknown',
              criticalDocsMissing: data.documentGapAnalysis.missingDocuments.length || 0,
              committeeReferral: data.riskAssessment.committeeReferral.required || false,
              appealRisk: data.riskAssessment.appealRisk || 'Unknown',
              executionTime
            });
            console.log(`  Run ${i + 1}: ${data.riskAssessment.confidenceScore}% confidence, ${data.recommendation.decision} (${executionTime}ms)`);
          } else {
             throw new Error(result.error || 'Unknown assessment error');
          }
          
        } catch (error: any) {
          console.error(`  Run ${i + 1} failed:`, error.message);
          testResult.analysis.issues.push(`Run ${i + 1} failed: ${error.message}`);
        }
      }
      
      // Analyze results
      testResult.analysis = this.analyzeTestResults(testResult.runs, testCase);
      results.push(testResult);
      
      console.log(`  ✅ Consistency: ${testResult.analysis.recommendationConsistency}%`);
      console.log(`  📊 Avg Confidence: ${testResult.analysis.avgConfidence.toFixed(1)}%`);
      console.log(`  ${testResult.analysis.passed ? '✅ PASSED' : '❌ FAILED'}\n`);
    }
    
    this.printSummary(results);
    return results;
  }
  
  private analyzeTestResults(runs: any[], testCase: TestCase): TestResult['analysis'] {
    if (runs.length === 0) {
      return {
        confidenceVariance: 0,
        recommendationConsistency: 0,
        avgConfidence: 0,
        passed: false,
        issues: ['No successful runs']
      };
    }
    
    const confidences = runs.map(r => r.confidence);
    const recommendations = runs.map(r => r.recommendation);
    
    // Calculate variance
    const avgConfidence = confidences.reduce((a, b) => a + b, 0) / confidences.length;
    const variance = confidences.reduce((acc, val) => acc + Math.pow(val - avgConfidence, 2), 0) / confidences.length;
    const standardDeviation = Math.sqrt(variance);
    
    // Calculate recommendation consistency
    const mostCommonRecommendation = this.getMostFrequent(recommendations);
    const consistentRecommendations = recommendations.filter(r => r === mostCommonRecommendation).length;
    const recommendationConsistency = (consistentRecommendations / recommendations.length) * 100;
    
    // Check if test passed
    const issues: string[] = [];
    let passed = true;
    
    // Check confidence range
    if (avgConfidence < testCase.expectedOutcomes.confidenceRange[0] || 
        avgConfidence > testCase.expectedOutcomes.confidenceRange[1]) {
      issues.push(`Confidence ${avgConfidence.toFixed(1)}% outside expected range ${testCase.expectedOutcomes.confidenceRange[0]}-${testCase.expectedOutcomes.confidenceRange[1]}%`);
      passed = false;
    }
    
    // Check variance
    if (standardDeviation > testCase.consistency.maxVariance) {
      issues.push(`Confidence variance ${standardDeviation.toFixed(1)}% exceeds max allowed ${testCase.consistency.maxVariance}%`);
      passed = false;
    }
    
    // Check recommendation consistency (should be >80% for most tests)
    if (recommendationConsistency < 80 && testCase.expectedOutcomes.recommendation !== 'Either') {
      issues.push(`Recommendation consistency ${recommendationConsistency}% too low`);
      passed = false;
    }
    
    // Check expected recommendation alignment
    if (testCase.expectedOutcomes.recommendation !== 'Either' && 
        mostCommonRecommendation !== testCase.expectedOutcomes.recommendation) {
      issues.push(`Expected ${testCase.expectedOutcomes.recommendation} but got ${mostCommonRecommendation}`);
      passed = false;
    }
    
    return {
      confidenceVariance: standardDeviation,
      recommendationConsistency,
      avgConfidence,
      passed,
      issues
    };
  }
  
  private getMostFrequent<T>(arr: T[]): T {
    const frequency: { [key: string]: number } = {};
    let maxCount = 0;
    let mostFrequent: T = arr[0];
    
    for (const item of arr) {
      const key = String(item);
      frequency[key] = (frequency[key] || 0) + 1;
      if (frequency[key] > maxCount) {
        maxCount = frequency[key];
        mostFrequent = item;
      }
    }
    
    return mostFrequent;
  }
  
  private async mockPlanningAssessment(documents: TestDocument[], applicationDetails?: any) {
    // Simulate processing time
    await new Promise(resolve => setTimeout(resolve, 100 + Math.random() * 200));
    
    // Mock AI response based on document count and type
    const hasHeritage = documents.some(d => d.content.includes('listed') || d.content.includes('conservation'));
    const hasDesignStatement = documents.some(d => d.type === 'design_statement');
    const hasSitePlan = documents.some(d => d.type === 'site_plan');
    const hasConflicts = documents.some(d => d.content.includes('contradictory') || d.content.includes('two storey')) &&
                        documents.some(d => d.content.includes('single storey'));
    
    let confidence = Math.min(90, documents.length * 15 + (hasDesignStatement ? 20 : 0));
    
    if (hasConflicts) confidence = Math.max(20, confidence - 40);
    if (hasHeritage && !documents.some(d => d.type === 'heritage_assessment')) confidence -= 20;
    if (!hasSitePlan) confidence -= 25;
    
    // Add some random variation to test consistency
    confidence += (Math.random() - 0.5) * 10;
    confidence = Math.max(0, Math.min(100, confidence));
    
    const recommendation = confidence > 70 ? 'Approve' : confidence > 40 ? 'Conditional Approve' : 'Refuse';
    
    return {
      confidence: Math.round(confidence),
      recommendation,
      criticalDocumentsMissing: Math.max(0, 3 - documents.filter(d => ['application_form', 'site_plan', 'location_plan'].includes(d.type)).length),
      committeeReferral: hasHeritage || confidence < 50,
      appealRisk: confidence > 70 ? 'Low' : confidence > 50 ? 'Medium' : 'High'
    };
  }
  
  private printSummary(results: TestResult[]) {
    console.log('📋 TEST SUMMARY');
    console.log('================');
    
    const passed = results.filter(r => r.analysis.passed).length;
    const total = results.length;
    
    console.log(`Overall: ${passed}/${total} tests passed (${((passed/total)*100).toFixed(1)}%)\n`);
    
    results.forEach(result => {
      if (!result.analysis.passed) {
        console.log(`❌ ${result.testName}:`);
        result.analysis.issues.forEach(issue => console.log(`   • ${issue}`));
        console.log();
      }
    });
    
    console.log('🎯 Recommendations:');
    if (passed === total) {
      console.log('   • All tests passed! AI consistency looks good.');
    } else {
      console.log('   • Review failed tests and consider prompt adjustments');
      console.log('   • Check for edge cases that need special handling');
      console.log('   • Consider adding more validation rules');
    }
  }
}

// Usage example
export async function runPlanningConsistencyTests() {
  const tester = new PlanningAIConsistencyTester();
  
  // Replace mock function with the actual planning assessment function
  return await tester.runConsistencyTests(getPlanningAssessment);
}

// Quick test runner for development
export const quickConsistencyCheck = () => {
  console.log('Running quick consistency check...');
  runPlanningConsistencyTests().then(results => {
    const passRate = results.filter(r => r.analysis.passed).length / results.length;
    console.log(`\n🚀 Quick Check Complete: ${(passRate * 100).toFixed(1)}% pass rate`);
  });
};

export { PlanningAIConsistencyTester };
export type { TestCase, TestResult };
