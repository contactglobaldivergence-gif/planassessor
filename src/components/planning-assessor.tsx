'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import {
  Bot,
  Building,
  Download,
  FileText,
  Gavel,
  Lightbulb,
  ListChecks,
  Shield,
  Trees,
  TriangleAlert,
  Users,
} from 'lucide-react';

import type { AssessConsiderationsOutput } from '@/ai/flows/consideration-assessor';
import type { AnalyzePoliciesOutput } from '@/ai/flows/policy-analyzer';
import type { GenerateRecommendationOutput } from '@/ai/flows/recommendation-generator';
import { getMaterialConsiderations, getPolicyAnalysis, getRecommendation } from '@/app/actions';

const formSchema = z.object({
  applicationDetails: z
    .string()
    .min(50, {
      message: 'Application details must be at least 50 characters.',
    })
    .max(5000, {
      message: 'Application details must not exceed 5000 characters.',
    }),
});

type AssesmentResults = {
  policies: AnalyzePoliciesOutput;
  considerations: AssessConsiderationsOutput;
  recommendation: GenerateRecommendationOutput;
};

export function PlanningAssessor() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<AssesmentResults | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      applicationDetails: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setError(null);
    setResults(null);

    try {
      const policiesResult = await getPolicyAnalysis(values);
      if (!policiesResult.success) {
        throw new Error(policiesResult.error || "Failed to analyze policies.");
      }

      const considerationsResult = await getMaterialConsiderations({
        applicationDetails: values.applicationDetails,
      });

      if (!considerationsResult.success) {
        throw new Error(considerationsResult.error || "Failed to assess material considerations.");
      }
      
      const recommendationResult = await getRecommendation({
        applicationDetails: values.applicationDetails,
        policyAnalysis: policiesResult.data.relevantPolicies,
        materialConsiderations: JSON.stringify(considerationsResult.data),
      });

      if(!recommendationResult.success) {
        throw new Error(recommendationResult.error || "Failed to generate recommendation.");
      }

      setResults({ 
        policies: policiesResult.data, 
        considerations: considerationsResult.data,
        recommendation: recommendationResult.data,
      });

    } catch (e: any) {
      setError(e.message || 'An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  const renderSkeleton = () => (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
       <Card>
        <CardHeader>
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="h-4 w-3/4" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-full" />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="h-4 w-3/4" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-full" />
        </CardContent>
      </Card>
    </div>
  );

  return (
    <div className="container mx-auto p-4 sm:p-6 lg:p-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <Card className="sticky top-24">
            <CardHeader>
              <CardTitle className="font-headline">
                Planning Application
              </CardTitle>
              <CardDescription>
                Enter the details of the application to begin the assessment.
              </CardDescription>
            </CardHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)}>
                <CardContent>
                  <FormField
                    control={form.control}
                    name="applicationDetails"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Application Details</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="e.g., Proposal for a two-storey rear extension at 123 Planning Lane..."
                            className="min-h-[200px] resize-y"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
                <CardFooter>
                  <Button type="submit" disabled={isLoading} className="w-full">
                    {isLoading ? 'Assessing...' : 'Assess Application'}
                    <Bot className="ml-2 h-4 w-4" />
                  </Button>
                </CardFooter>
              </form>
            </Form>
          </Card>
        </div>
        <div className="lg:col-span-2">
          <div className="space-y-8">
            {isLoading && renderSkeleton()}
            {error && (
               <Alert variant="destructive">
                <TriangleAlert className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            {results && (
              <>
                <div className="flex justify-between items-center">
                    <h2 className="text-2xl font-headline font-bold text-primary">Assessment Report</h2>
                    <Button variant="outline">
                        <Download className="mr-2 h-4 w-4" />
                        Download Report
                    </Button>
                </div>
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 font-headline">
                                <FileText className="text-primary"/> Policy Analysis
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ul className="space-y-2 list-disc list-inside text-sm">
                                {results.policies.relevantPolicies.split('\n').map((policy, i) => policy.trim() && <li key={i}>{policy}</li>)}
                            </ul>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 font-headline">
                                <ListChecks className="text-primary"/> Consultation Requirements
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-muted-foreground mb-4">Suggested statutory consultees based on typical application triggers:</p>
                            <ul className="space-y-2 list-disc list-inside text-sm">
                                <li>Highways Authority</li>
                                <li>Environmental Health</li>
                                <li>Lead Local Flood Authority</li>
                                <li>Conservation Officer (if applicable)</li>
                            </ul>
                        </CardContent>
                    </Card>
                </div>

                <Card>
                    <CardHeader>
                         <CardTitle className="flex items-center gap-2 font-headline">
                            <Trees className="text-primary"/> Material Considerations
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="p-4 rounded-md border bg-card/50">
                            <h4 className="font-semibold flex items-center gap-2"><Building className="h-4 w-4"/>Heritage Impact</h4>
                            <p className="text-sm text-muted-foreground mt-1">{results.considerations.heritageImpact}</p>
                        </div>
                         <div className="p-4 rounded-md border bg-card/50">
                            <h4 className="font-semibold flex items-center gap-2"><Users className="h-4 w-4"/>Neighbor Amenity</h4>
                            <p className="text-sm text-muted-foreground mt-1">{results.considerations.neighborAmenity}</p>
                        </div>
                        <div className="p-4 rounded-md border bg-card/50">
                            <h4 className="font-semibold flex items-center gap-2"><Trees className="h-4 w-4"/>Environmental Impact</h4>
                            <p className="text-sm text-muted-foreground mt-1">{results.considerations.environmentalImpact}</p>
                        </div>
                        <div className="p-4 rounded-md border bg-accent/20">
                            <h4 className="font-semibold flex items-center gap-2 text-primary"><Lightbulb className="h-4 w-4"/>Expert Judgment</h4>
                            <p className="text-sm text-primary/90 mt-1">{results.considerations.expertJudgment}</p>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 font-headline">
                            <Gavel className="text-primary"/> Recommendation & Risk
                        </CardTitle>
                         <CardDescription>This section provides a potential recommendation structure. Final decision remains with the planning officer.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <h4 className="font-semibold">Recommendation</h4>
                            <p className="text-sm text-muted-foreground">{results.recommendation.recommendation}</p>
                        </div>
                         <div>
                            <h4 className="font-semibold">Reasons</h4>
                            <p className="text-sm text-muted-foreground">{results.recommendation.reasons}</p>
                        </div>
                         <div>
                            <h4 className="font-semibold">Proposed Conditions</h4>
                            <ol className="list-decimal list-inside text-sm text-muted-foreground space-y-1">
                                {results.recommendation.conditions.map((condition, i) => <li key={i}>{condition}</li>)}
                            </ol>
                        </div>
                        <div>
                            <h4 className="font-semibold flex items-center gap-2">
                                <Shield className="h-4 w-4"/>Appeal Risk
                            </h4>
                            <p className="text-sm text-muted-foreground">{results.recommendation.appealRisk}</p>
                        </div>
                    </CardContent>
                </Card>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
