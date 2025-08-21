import { PlanningAssessor } from '@/components/planning-assessor';
import { Scale } from 'lucide-react';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-10 w-full bg-background/80 backdrop-blur-md border-b">
        <div className="container mx-auto flex h-16 items-center gap-4 px-4 sm:px-6 lg:px-8">
          <Scale className="w-8 h-8 text-primary" />
          <div>
            <h1 className="text-2xl font-headline font-bold text-primary">
              PlanAssessor
            </h1>
            <p className="text-sm text-muted-foreground">
              AI-Powered Planning Decision Support
            </p>
          </div>
        </div>
      </header>
      <main className="flex-1">
        <PlanningAssessor />
      </main>
      <footer className="py-4 border-t">
        <div className="container mx-auto text-center text-sm text-muted-foreground">
          PlanAssessor &copy; {new Date().getFullYear()}
        </div>
      </footer>
    </div>
  );
}
