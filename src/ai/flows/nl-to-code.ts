'use server';

/**
 * @fileOverview A natural language to code AI agent.
 *
 * - nlToCode - A function that handles the natural language to code process.
 * - NlToCodeInput - The input type for the nlToCode function.
 * - NlToCodeOutput - The return type for the nlToCode function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const NlToCodeInputSchema = z.object({
  prompt: z.string().describe('The natural language prompt to convert to code.'),
  language: z.string().optional().describe('The desired programming language for the code snippet.'),
});
export type NlToCodeInput = z.infer<typeof NlToCodeInputSchema>;

const NlToCodeOutputSchema = z.object({
  code: z.string().describe('The generated code snippet.'),
});
export type NlToCodeOutput = z.infer<typeof NlToCodeOutputSchema>;

export async function nlToCode(input: NlToCodeInput): Promise<NlToCodeOutput> {
  return nlToCodeFlow(input);
}

const prompt = ai.definePrompt({
  name: 'nlToCodePrompt',
  input: {schema: NlToCodeInputSchema},
  output: {schema: NlToCodeOutputSchema},
  prompt: `You are an AI code generation expert.  You will generate code snippets based on natural language prompts.  The user will provide a prompt and optionally a language.  If a language is provided, you will generate code in that language.  If a language is not provided, you will choose a language that is appropriate for the prompt.\n\nPrompt: {{{prompt}}}\nLanguage: {{{language}}}`, 
});

const nlToCodeFlow = ai.defineFlow(
  {
    name: 'nlToCodeFlow',
    inputSchema: NlToCodeInputSchema,
    outputSchema: NlToCodeOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
