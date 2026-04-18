'use client';

import { type GenerateBrandGuidelinesOutput } from '@/ai/flows/generate-brand-guidelines';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from './ui/button';
import { Download, Image as ImageIcon, Palette, Type, Bot, Wand2 as WandIcon } from 'lucide-react';
import { Skeleton } from './ui/skeleton';
import { Badge } from './ui/badge';

type Props = {
  guidelines: GenerateBrandGuidelinesOutput | null;
  isLoading: boolean;
};

const ParsedGuidelines = ({ content }: { content: string }) => {
  const sections = content.split(/(?=^##\s)/m);

  const getIconForTitle = (title: string) => {
    if (title.toLowerCase().includes('typography')) return <Type className="h-6 w-6 text-primary" />;
    if (title.toLowerCase().includes('color')) return <Palette className="h-6 w-6 text-primary" />;
    if (title.toLowerCase().includes('imagery')) return <ImageIcon className="h-6 w-6 text-primary" />;
    return null;
  };

  return (
    <div className="space-y-8">
      {sections.map((section, i) => {
        if (!section.trim()) return null;
        const lines = section.trim().split('\n');
        const title = lines[0].replace('## ', '');
        const body = lines.slice(1).join('\n');

        return (
          <div key={i}>
            <h2 className="font-headline text-2xl font-bold flex items-center gap-3 border-b pb-3 mb-4">
              {getIconForTitle(title)}
              {title}
            </h2>
            <div
              className="prose prose-lg max-w-none dark:prose-invert"
              dangerouslySetInnerHTML={{ __html: parseMarkdown(body) }}
            />
          </div>
        );
      })}
    </div>
  );
};

function parseMarkdown(text: string): string {
    text = text.replace(/</g, "&lt;").replace(/>/g, "&gt;");
    text = text.replace(/^### (.*$)/gim, '<h3 class="font-headline text-xl font-semibold mt-4 mb-2">$1</h3>');
    text = text.replace(/`([^`]+)`/g, '<code class="bg-muted text-muted-foreground rounded-sm px-1 py-0.5 font-code">$1</code>');
    text = text.replace(/\*\*(.*)\*\*/gim, '<strong>$1</strong>');
    text = text.replace(/\*(.*)\*/gim, '<em>$1</em>');
    
    // Handle lists
    text = text.replace(/^\s*[-*] (.*)/gim, '<ul><li>$1</li></ul>');
    text = text.replace(/<\/ul>\n<ul>/gim, '');

    // Handle paragraphs
    text = text.replace(/\n\n/g, '<br/><br/>');

    return text;
}


export default function GuidelineDisplay({ guidelines, isLoading }: Props) {
  const handlePrint = () => {
    window.print();
  };

  const renderContent = () => {
    if (isLoading) {
      return <LoadingSkeleton />;
    }

    if (guidelines?.guidelines) {
      return (
        <>
          <ParsedGuidelines content={guidelines.guidelines} />
          {guidelines.logoSuggestion && (
            <div className="mt-8">
              <h2 className="font-headline text-2xl font-bold flex items-center gap-3 border-b pb-3 mb-4">
                <Bot className="h-6 w-6 text-primary" />
                Logo Suggestion
              </h2>
              <p className="text-muted-foreground italic">{guidelines.logoSuggestion}</p>
            </div>
          )}
        </>
      );
    }
    
    return (
        <div className="text-center py-20">
            <WandIcon className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-medium text-foreground font-headline">Your Brand Guidelines Appear Here</h3>
            <p className="mt-1 text-sm text-muted-foreground">Fill out the form to generate your brand identity.</p>
        </div>
    );
  };

  return (
    <Card className="shadow-lg print-shadow-none print-container">
      <CardHeader className="flex flex-row items-center justify-between no-print print-hidden">
        <CardTitle className="font-headline text-2xl">Your Guidelines</CardTitle>
        {guidelines && (
          <Button variant="outline" size="sm" onClick={handlePrint}>
            <Download className="mr-2 h-4 w-4" />
            Download PDF
          </Button>
        )}
      </CardHeader>
      <CardContent className="min-h-[600px] print-p-0">
        {renderContent()}
      </CardContent>
    </Card>
  );
}

const LoadingSkeleton = () => (
    <div className="space-y-8">
      <div>
        <Skeleton className="h-8 w-1/2 mb-4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full mt-2" />
        <Skeleton className="h-4 w-3/4 mt-2" />
      </div>
       <div>
        <Skeleton className="h-8 w-1/3 mb-4" />
        <div className="flex gap-4">
            <Skeleton className="h-16 w-16 rounded-full" />
             <Skeleton className="h-16 w-16 rounded-full" />
              <Skeleton className="h-16 w-16 rounded-full" />
        </div>
         <Skeleton className="h-4 w-full mt-4" />
        <Skeleton className="h-4 w-2/3 mt-2" />
      </div>
      <div>
        <Skeleton className="h-8 w-1/2 mb-4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full mt-2" />
      </div>
    </div>
)
