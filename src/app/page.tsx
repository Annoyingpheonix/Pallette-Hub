'use client';

import { useState } from 'react';
import BrandForm from '@/components/brand-form';
import GuidelineDisplay from '@/components/guideline-display';
import { generateGuidelinesAction } from '@/app/actions';
import type { GenerateBrandGuidelinesOutput } from '@/ai/flows/generate-brand-guidelines';
import { Logo } from '@/components/icons';
import { useToast } from '@/hooks/use-toast';

export default function Home() {
  const [guidelines, setGuidelines] = useState<GenerateBrandGuidelinesOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleGenerate = async (data: {
    url: string;
    colorPalette: string[];
    textDescription?: string;
  }) => {
    setIsLoading(true);
    setGuidelines(null);

    try {
      const result = await generateGuidelinesAction(data);
      if (!result.guidelines) {
        throw new Error("The AI returned an empty response. Please try adjusting your inputs.");
      }
      setGuidelines(result);
    } catch (e: unknown) {
      const errorMessage = e instanceof Error ? e.message : 'Failed to generate guidelines. Please try again.';
      toast({
        variant: "destructive",
        title: "Generation Error",
        description: errorMessage,
      });
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="p-4 border-b no-print">
        <div className="container mx-auto flex items-center gap-4">
          <Logo className="h-10 w-10 text-primary" />
          <div>
            <h1 className="text-2xl font-bold font-headline text-primary">Brand Guide AI</h1>
            <p className="text-muted-foreground">Your personal brand identity consultant</p>
          </div>
        </div>
      </header>
      <main className="container mx-auto p-4 md:p-8">
        <div className="grid lg:grid-cols-5 gap-8">
          <div className="lg:col-span-2 no-print">
            <BrandForm onGenerate={handleGenerate} isLoading={isLoading} />
          </div>
          <div className="lg:col-span-3">
            <GuidelineDisplay guidelines={guidelines} isLoading={isLoading} />
          </div>
        </div>
      </main>
    </div>
  );
}
