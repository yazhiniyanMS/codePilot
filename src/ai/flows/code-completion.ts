'use server';

/**
 * @fileOverview AI-powered code completion flow.
 *
 * - codeCompletion - A function that provides code completions based on the current code context.
 * - CodeCompletionInput - The input type for the codeCompletion function.
 * - CodeCompletionOutput - The return type for the codeCompletion function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CodeCompletionInputSchema = z.object({
  codeContext: z
    .string()
    .describe('The current code context in which to provide completions.'),
});
export type CodeCompletionInput = z.infer<typeof CodeCompletionInputSchema>;

const CodeCompletionOutputSchema = z.object({
  completion: z.string().describe('The AI-powered code completion suggestion.'),
});
export type CodeCompletionOutput = z.infer<typeof CodeCompletionOutputSchema>;

export async function codeCompletion(input: CodeCompletionInput): Promise<CodeCompletionOutput> {
  return codeCompletionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'codeCompletionPrompt',
  input: {schema: CodeCompletionInputSchema},
  output: {schema: CodeCompletionOutputSchema},
  prompt: `You are an expert pair programmer. Your goal is to provide intelligent and context-aware code completions.
Analyze the provided code snippet, including the language and existing logic.
Based on the current context, provide the most logical and useful code completion.
The completion can be a single line, a block of code, or an entire function body.
Only return the code to be added. Do not add any explanation or markdown formatting.

Code Context:
{{{codeContext}}}

Completion:`,
});

const codeCompletionFlow = ai.defineFlow(
  {
    name: 'codeCompletionFlow',
    inputSchema: CodeCompletionInputSchema,
    outputSchema: CodeCompletionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
