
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
import { Progress } from '@/components/ui/progress';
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
  X,
  FileWarning
} from 'lucide-react';

import type { PlanningAssessorOutput } from '@/ai/schemas';
import { getPlanningAssessment } from '@/app/actions';
import { Badge } from './ui/badge';
import { Input } from './ui/input';

const MAX_FILES = 50;
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ACCEPTED_FILE_TYPES = [
    "text/plain",
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "text/markdown",
];


const fileSchema = z.object({
  fileName: z.string(),
  dataUri: z.string(),
});

const formSchema = z.object({
  applicationDetails: z
    .string()
    .max(5000, {
      message: 'Application details must not exceed 5000 characters.',
    })
    .optional(),
  files: z.array(fileSchema)
    .max(MAX_FILES, { message: `You can upload a maximum of ${MAX_FILES} files.` })
    .optional(),
}).refine(data => !!data.applicationDetails || (!!data.files && data.files.length > 0), {
  message: "Please enter application details or upload at least one file.",
  path: ["applicationDetails"],
});

type FormValues = z.infer<typeof formSchema>;


export function PlanningAssessor() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<PlanningAssessorOutput | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      applicationDetails: '',
      files: [],
    },
  });

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = event.target.files;
    if (!selectedFiles) return;

    const currentFiles = form.getValues('files') || [];
    if (currentFiles.length + selectedFiles.length > MAX_FILES) {
      form.setError('files', { message: `Cannot upload more than ${MAX_FILES} files.` });
      return;
    }
    
    // Clear previous errors before processing new files
    form.clearErrors('files');

    const newFilesPromises = Array.from(selectedFiles).map(file => {
      return new Promise<{ fileName: string, dataUri: string }>((resolve, reject) => {
        if (file.size > MAX_FILE_SIZE) {
          return reject(new Error(`"${file.name}" (${(file.size / 1024 / 1024).toFixed(2)}MB) exceeds the 10MB size limit.`));
        }

        if (!ACCEPTED_FILE_TYPES.includes(file.type)) {
          return reject(new Error(`"${file.name}" has an unsupported file type.`));
        }

        const reader = new FileReader();
        reader.onload = (e) => {
          const dataUrl = e.target?.result as string;
          resolve({ fileName: file.name, dataUri: dataUrl });
        };
        reader.onerror = () => reject(new Error(`Failed to read file "${file.name}".`));
        reader.readAsDataURL(file);
      });
    });

    Promise.all(newFilesPromises)
      .then(newFiles => {
        const updatedFiles = [...currentFiles, ...newFiles];
        form.setValue('files', updatedFiles, { shouldValidate: true });
      })
      .catch(err => {
        form.setError('files', { message: err.message });
      });


    event.target.value = ''; // Reset file input
  };
  
  const removeFile = (index: number) => {
    const currentFiles = form.getValues('files') || [];
    const updatedFiles = currentFiles.filter((_, i) => i !== index);
    form.setValue('files', updatedFiles, { shouldValidate: true });
    // Clear file-specific errors if any exist
    if (form.formState.errors.files) {
        form.clearErrors('files');
    }
  }

  const handleDownload = () => {
    if (!results) return;

    const reportParts: string[] = [];

    reportParts.push(`# Planning Assessment Report`);

    if (!results.documentGapAnalysis.isComplete) {
      reportParts.push(`\n## Document Gap Analysis`);
      reportParts.push(`**Warning:** The following documents may be missing:`);
      reportParts.push(results.documentGapAnalysis.missingDocuments.map(doc => `- **${doc.documentName}**: ${doc.reason}`).join('\n'));
    }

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
    reportParts.push(`- **Confidence Score:** ${results.riskAssessment.confidenceScore}%`);
    reportParts.push(`- **Confidence Summary:** ${results.riskAssessment.confidenceSummary}`);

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


  async function onSubmit(values: FormValues) {
    setIsLoading(true);
    setError(null);
    setResults(null);
    
    try {
      const assessmentResult = await getPlanningAssessment({
          applicationDetails: values.applicationDetails || '',
          files: values.files || [],
      });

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

  const uploadedFiles = form.watch('files') || [];

  return (
    <div className="container mx-auto p-4 sm:p-6 lg:p-8">
      <div className="grid grid-cols-1 gap-8">
        <div>
          <Card>
            <CardHeader>
              <CardTitle className="font-headline">
                Planning Application
              </CardTitle>
              <CardDescription>
                Enter details below or upload documents to begin the assessment.
              </CardDescription>
            </CardHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)}>
                <CardContent className="space-y-6">
                   <FormField
                    control={form.control}
                    name="applicationDetails"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Application Details (Optional)</FormLabel>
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
                  
                  <FormField
                    control={form.control}
                    name="files"
                    render={() => (
                      <FormItem>
                        <FormLabel>Upload Documents ({uploadedFiles.length}/{MAX_FILES})</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Button type="button" variant="outline" className="w-full justify-start text-muted-foreground" asChild>
                               <label htmlFor="file-upload" className="flex items-center cursor-pointer w-full">
                                <Upload className="mr-2" />
                                 Click to select files...
                               </label>
                            </Button>
                            <Input
                                id="file-upload"
                                type="file"
                                className="sr-only"
                                onChange={handleFileChange}
                                accept={ACCEPTED_FILE_TYPES.join(',')}
                                multiple
                                disabled={isLoading || uploadedFiles.length >= MAX_FILES}
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                   {uploadedFiles.length > 0 && (
                        <div className="space-y-2">
                            <h4 className="font-medium text-sm">Selected Files:</h4>
                            <div className="rounded-md border p-2 space-y-2 max-h-60 overflow-y-auto">
                                {uploadedFiles.map((file, index) => (
                                    <div key={index} className="flex items-center justify-between text-sm p-1 bg-muted/50 rounded-md">
                                        <span className="truncate">{file.fileName}</span>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            className="h-6 w-6"
                                            onClick={() => removeFile(index)}
                                            disabled={isLoading}
                                        >
                                            <X className="h-4 w-4" />
                                            <span className="sr-only">Remove file</span>
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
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

               {!results.documentGapAnalysis.isComplete && (
                  <Card className="border-amber-500 bg-amber-50/50">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 font-headline text-amber-900">
                            <FileWarning className="text-amber-600"/> Document Gap Analysis
                        </CardTitle>
                        <CardDescription className="text-amber-800">The following documents may be missing or incomplete. The assessment below is based on the information provided, but a final decision may require these documents.</CardDescription>
                    </CardHeader>
                    <CardContent>
                         <ul className="space-y-2 list-disc list-inside text-sm text-amber-900/80 mt-2">
                            {results.documentGapAnalysis.missingDocuments.map((doc, i) => (
                                <li key={i}>
                                    <span className="font-semibold">{doc.documentName}:</span> {doc.reason}
                                </li>
                            ))}
                        </ul>
                    </CardContent>
                </Card>
              )}
              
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
                       <div>
                          <div className="flex justify-between items-center mb-1">
                             <h4 className="font-semibold">Confidence Score</h4>
                             <span className="font-bold text-lg text-primary">{results.riskAssessment.confidenceScore}%</span>
                          </div>
                          <Progress value={results.riskAssessment.confidenceScore} className="h-2" />
                          <p className="text-sm text-muted-foreground mt-2">{results.riskAssessment.confidenceSummary}</p>
                      </div>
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
  );
}

    