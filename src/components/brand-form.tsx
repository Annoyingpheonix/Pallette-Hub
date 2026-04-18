'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, Link as LinkIcon, Loader2, Palette, Wand2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Checkbox } from './ui/checkbox';

const brandFormSchema = z.object({
  url: z.string().url({ message: 'Please enter a valid URL (e.g., https://example.com).' }),
  colorPalette: z.array(z.string()).min(1, { message: 'Please select at least one color palette.' }).max(5, {message: 'Please select up to 5 colors'}),
  textDescription: z.string().optional(),
});

type BrandFormValues = z.infer<typeof brandFormSchema>;

const colorPalettes = [
    { name: 'Professional Blues', colors: ['#0D253F', '#1D4A7E', '#4A85C8', '#8DB9E2', '#D1E3F5'] },
    { name: 'Vibrant & Creative', colors: ['#E63946', '#F1FAEE', '#A8DADC', '#457B9D', '#1D3557'] },
    { name: 'Earthy & Natural', colors: ['#283618', '#606C38', '#FEFAE0', '#DDA15E', '#BC6C25'] },
    { name: 'Modern & Minimal', colors: ['#0B090A', '#495057', '#F8F9FA', '#E5E5E5', '#ADB5BD'] },
    { name: 'Luxury & Gold', colors: ['#D4AF37', '#F5E6A3', '#6A5B23', '#231F0E', '#FFFFFF'] },
];

type Props = {
  onGenerate: (data: BrandFormValues) => void;
  isLoading: boolean;
};

export default function BrandForm({ onGenerate, isLoading }: Props) {
  const [selectedPalette, setSelectedPalette] = useState<string[]>(colorPalettes[2].colors);

  const form = useForm<BrandFormValues>({
    resolver: zodResolver(brandFormSchema),
    defaultValues: {
      url: '',
      colorPalette: selectedPalette,
      textDescription: '',
    },
  });

  useEffect(() => {
    form.setValue('colorPalette', selectedPalette);
  }, [selectedPalette, form]);

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="font-headline text-2xl flex items-center gap-2"><Wand2 className="text-accent" /> Create Your Brand Guide</CardTitle>
        <CardDescription>Provide a URL and a color palette to get started.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onGenerate)} className="space-y-8">
            <FormField
              control={form.control}
              name="url"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2 font-semibold"><LinkIcon size={16}/> Website URL</FormLabel>
                  <FormControl>
                    <Input placeholder="https://your-website.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormItem>
              <FormLabel className="flex items-center gap-2 font-semibold"><Palette size={16}/> Choose a Color Palette</FormLabel>
                <div className="space-y-4 pt-2">
                    {colorPalettes.map((palette) => (
                        <div key={palette.name} className="flex items-center space-x-3">
                             <Checkbox
                                id={palette.name}
                                checked={JSON.stringify(selectedPalette) === JSON.stringify(palette.colors)}
                                onCheckedChange={(checked) => {
                                    if(checked) {
                                        setSelectedPalette(palette.colors);
                                    }
                                }}
                            />
                            <label htmlFor={palette.name} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 flex-1 cursor-pointer">
                                <span>{palette.name}</span>
                                <div className="flex space-x-1 mt-1">
                                    {palette.colors.map((color) => (
                                        <div key={color} className="h-6 w-full rounded" style={{ backgroundColor: color }} />
                                    ))}
                                </div>
                            </label>
                        </div>
                    ))}
                </div>
                 <FormMessage>{form.formState.errors.colorPalette?.message}</FormMessage>
            </FormItem>

            <FormField
              control={form.control}
              name="textDescription"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2 font-semibold"><FileText size={16}/> Additional Context (Optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="e.g., We are a playful brand targeting young professionals. Our tone is witty and fun."
                      className="resize-none"
                      rows={4}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={isLoading} className="w-full font-bold">
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  Generate Guidelines
                </>
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
