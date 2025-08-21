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
  TrafficCone,
  Trees,
  TriangleAlert,
  Users,
  Upload,
} from 'lucide-react';

import type { PlanningAssessorOutput } from '@/ai/schemas';
import { getPlanningAssessment } from '@/app/actions';
import { Badge } from './ui/badge';
import { Input } from './ui/input';

const formSchema = z.object({
  applicationDetails: z
    .string()
    .max(5000, {
      message: 'Application details must not exceed 5000 characters.',
    })
    .optional(),
  fileData: z.string().optional(),
  fileName: z.string().optional(),
}).refine(data => !!data.applicationDetails || !!data.fileData, {
  message: "Please enter application details or upload a file.",
  path: ["applicationDetails"],
});


export function PlanningAssessor() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<PlanningAssessorOutput | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      applicationDetails: '',
    },
  });

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      form.setValue('fileName', file.name);
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target?.result as string;
        form.setValue('fileData', dataUrl);
      };
      reader.readAsDataURL(file);
    } else {
      form.setValue('fileName', undefined);
      form.setValue('fileData', undefined);
    }
  };

  const handleDownload = () => {
    if (!results) return;

    const reportParts: string[] = [];

    reportParts.push(`# Planning Assessment Report`);
    reportParts.push(`\n## Policy Analysis`);
    reportParts.push(`**Relevant Policies:**`);
    reportParts.push(results.policyAnalysis.relevantPolicies.map(p => `- ${p}`).join('\n'));
    reportParts.push(`\n**Compliance Assessment:**`);
    reportParts.push(results.policyAnalysis.complianceAssessment);

    reportParts.push(`\n## Material Considerations`);
    reportParts.push(`- **Heritage Impact:** ${results.materialConsiderations.heritageImpact}`);
    reportParts.push(`- **Neighbor Amenity:** ${results.materialConsiderations.neighborAmenity}`);
    reportParts.push(`- **Highway Safety:** ${results.materialConsiderations.highwaySafety}`);
    reportParts.push(`- **Environmental Factors:** ${results.materialConsiderations.environmentalFactors}`);

    reportParts.push(`\n## Consultation Required`);
    reportParts.push(`**Statutory Consultees:**`);
    reportParts.push(results.consultationRequired.statutoryConsultees.map(c => `- ${c}`).join('\n'));
    reportParts.push(`\n**Notification Requirements:**`);
    reportParts.push(results.consultationRequired.notificationRequirements);

    reportParts.push(`\n## Recommendation`);
    reportParts.push(`- **Decision:** ${results.recommendation.decision}`);
    reportParts.push(`- **Reasons:** ${results.recommendation.reasons}`);
    if (results.recommendation.conditions?.length) {
      reportParts.push(`\n**Proposed Conditions:**`);
      reportParts.push(results.recommendation.conditions.map((c, i) => `${i + 1}. ${c}`).join('\n'));
    }
    if (results.recommendation.informatives?.length) {
      reportParts.push(`\n**Informatives:**`);
      reportParts.push(results.recommendation.informatives.map((inf, i) => `${i + 1}. ${inf}`).join('\n'));
    }

    reportParts.push(`\n## Risk Assessment`);
    reportParts.push(`- **Appeal Risk:** ${results.riskAssessment.appealRisk}`);
    reportParts.push(`- **Committee Referral:** ${results.riskAssessment.committeeReferral.required ? `Yes - ${results.riskAssessment.committeeReferral.reason}` : 'No'}`);

    const reportContent = reportParts.join('\n\n');
    const blob = new Blob([reportContent], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'planning-assessment-report.md';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };


  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setError(null);
    setResults(null);

    let submissionData: { applicationDetails: string; fileData?: string } = {
        applicationDetails: values.applicationDetails || '',
    };
    if (values.fileData) {
        submissionData.fileData = values.fileData;
    }

    try {
      // If there are no application details, but there is a file,
      // populate the details with a placeholder message.
      if (!submissionData.applicationDetails && submissionData.fileData) {
        submissionData.applicationDetails = `File uploaded: ${values.fileName}.\nContent will be processed on the server.`
      }
      
      const assessmentResult = await getPlanningAssessment(submissionData);

      if (!assessmentResult.success) {
        throw new Error(assessmentResult.error || "Failed to get planning assessment.");
      }

      setResults(assessmentResult.data);

    } catch (e: any) {
      setError(e.message || 'An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  const renderSkeleton = () => (
    <div className="space-y-6">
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

  const fileName = form.watch('fileName');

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
                Enter details below or upload a document to begin the assessment.
              </CardDescription>
            </CardHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)}>
                <CardContent className="space-y-4">
                   <FormField
                    control={form.control}
                    name="applicationDetails"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Application Details</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="e.g., Proposal for a two-storey rear extension at 123 Planning Lane..."
                            className="min-h-[150px] resize-y"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="text-center text-sm text-muted-foreground">OR</div>
                  <FormField
                    control={form.control}
                    name="fileData"
                    render={() => (
                      <FormItem>
                        <FormLabel>Upload Document</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Button type="button" variant="outline" className="w-full justify-start text-muted-foreground">
                               <Upload className="mr-2" />
                               {fileName || 'Select a file...'}
                            </Button>
                            <Input
                                type="file"
                                className="absolute top-0 left-0 w-full h-full opacity-0 cursor-pointer"
                                onChange={handleFileChange}
                                accept=".txt,.md,.pdf,.doc,.docx"
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
                <CardFooter>
                  <Button type="submit" disabled={isLoading} className="w-full">
                    {isLoading ? 'Assessing...' : 'Upload and Analyse'}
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
                <div className="flex justify-between items-start">
                    <h2 className="text-2xl font-headline font-bold text-primary">Assessment Report</h2>
                    <Button variant="outline" onClick={handleDownload}>
                        <Download className="mr-2 h-4 w-4" />
                        Download Report
                    </Button>
                </div>
                
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 font-headline">
                            <FileText className="text-primary"/> Policy Analysis
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <h4 className="font-semibold">Relevant Policies</h4>
                            <ul className="space-y-2 list-disc list-inside text-sm text-muted-foreground mt-2">
                                {results.policyAnalysis.relevantPolicies.map((policy, i) => policy.trim() && <li key={i}>{policy}</li>)}
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-semibold">Compliance Assessment</h4>
                            <p className="text-sm text-muted-foreground mt-1">{results.policyAnalysis.complianceAssessment}</p>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                         <CardTitle className="flex items-center gap-2 font-headline">
                            <Lightbulb className="text-primary"/> Material Considerations
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="p-4 rounded-md border bg-card/50">
                            <h4 className="font-semibold flex items-center gap-2"><Building className="h-4 w-4"/>Heritage Impact</h4>
                            <p className="text-sm text-muted-foreground mt-1">{results.materialConsiderations.heritageImpact}</p>
                        </div>
                         <div className="p-4 rounded-md border bg-card/50">
                            <h4 className="font-semibold flex items-center gap-2"><Users className="h-4 w-4"/>Neighbor Amenity</h4>
                            <p className="text-sm text-muted-foreground mt-1">{results.materialConsiderations.neighborAmenity}</p>
                        </div>
                        <div className="p-4 rounded-md border bg-card/50">
                            <h4 className="font-semibold flex items-center gap-2"><Trees className="h-4 w-4"/>Environmental Factors</h4>
                            <p className="text-sm text-muted-foreground mt-1">{results.materialConsiderations.environmentalFactors}</p>
                        </div>
                        <div className="p-4 rounded-md border bg-card/50">
                            <h4 className="font-semibold flex items-center gap-2"><TrafficCone className="h-4 w-4"/>Highway Safety</h4>
                            <p className="text-sm text-muted-foreground mt-1">{results.materialConsiderations.highwaySafety}</p>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 font-headline">
                            <ListChecks className="text-primary"/> Consultation Required
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <h4 className="font-semibold">Statutory Consultees</h4>
                            <ul className="space-y-2 list-disc list-inside text-sm text-muted-foreground mt-2">
                                {results.consultationRequired.statutoryConsultees.map((consultee, i) => <li key={i}>{consultee}</li>)}
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-semibold">Notification Requirements</h4>
                            <p className="text-sm text-muted-foreground mt-1">{results.consultationRequired.notificationRequirements}</p>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 font-headline">
                            <Gavel className="text-primary"/> Recommendation
                        </CardTitle>
                         <CardDescription>This section provides a potential recommendation structure. Final decision remains with the planning officer.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center gap-4">
                            <h4 className="font-semibold">Decision</h4>
                            <Badge variant={results.recommendation.decision === 'Approve' ? 'default' : 'destructive'}>{results.recommendation.decision}</Badge>
                        </div>
                         <div>
                            <h4 className="font-semibold">Reasons</h4>
                            <p className="text-sm text-muted-foreground whitespace-pre-wrap">{results.recommendation.reasons}</p>
                        </div>
                        {results.recommendation.conditions && results.recommendation.conditions.length > 0 && (
                          <div>
                              <h4 className="font-semibold">Proposed Conditions</h4>
                              <ol className="list-decimal list-inside text-sm text-muted-foreground space-y-1 mt-2">
                                  {results.recommendation.conditions.map((condition, i) => <li key={i}>{condition}</li>)}
                              </ol>
                          </div>
                        )}
                        {results.recommendation.informatives && results.recommendation.informatives.length > 0 && (
                          <div>
                              <h4 className="font-semibold">Informatives</h4>
                              <ol className="list-decimal list-inside text-sm text-muted-foreground space-y-1 mt-2">
                                  {results.recommendation.informatives.map((informative, i) => <li key={i}>{informative}</li>)}
                              </ol>
                          </div>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 font-headline">
                            <Shield className="text-primary"/> Risk Assessment
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className='flex items-center gap-4'>
                            <h4 className="font-semibold">Appeal Risk</h4>
                            <p className="text-sm text-muted-foreground">{results.riskAssessment.appealRisk}</p>
                        </div>
                        <div>
                            <h4 className="font-semibold">Committee Referral</h4>
                             <p className="text-sm text-muted-foreground">{results.riskAssessment.committeeReferral.required ? `Yes - ${results.riskAssessment.committeeReferral.reason}` : 'No'}</p>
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
