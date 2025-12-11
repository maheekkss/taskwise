'use server';

/**
 * @fileOverview AI-powered deadline suggestion flow.
 *
 * - suggestDeadline - A function that suggests a deadline for a given task.
 * - SuggestDeadlineInput - The input type for the suggestDeadline function.
 * - SuggestDeadlineOutput - The return type for the suggestDeadline function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestDeadlineInputSchema = z.object({
  taskName: z.string().describe('The name of the task.'),
  historicalData: z
    .string()
    .describe('Historical data of similar tasks and their deadlines.'),
});
export type SuggestDeadlineInput = z.infer<typeof SuggestDeadlineInputSchema>;

const SuggestDeadlineOutputSchema = z.object({
  suggestedDeadline: z.string().describe('The suggested deadline for the task.'),
  reasoning: z.string().describe('The reasoning behind the suggested deadline.'),
});
export type SuggestDeadlineOutput = z.infer<typeof SuggestDeadlineOutputSchema>;

export async function suggestDeadline(input: SuggestDeadlineInput): Promise<SuggestDeadlineOutput> {
  return suggestDeadlineFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestDeadlinePrompt',
  input: {schema: SuggestDeadlineInputSchema},
  output: {schema: SuggestDeadlineOutputSchema},
  prompt: `You are a deadline suggestion expert. Consider the task name and historical data to suggest a suitable deadline.

Task Name: {{{taskName}}}
Historical Data: {{{historicalData}}}

Reasoning: Provide a brief explanation of why you suggested this deadline.
Suggested Deadline: Provide the suggested deadline as an ISO date string.
`,
});

const suggestDeadlineFlow = ai.defineFlow(
  {
    name: 'suggestDeadlineFlow',
    inputSchema: SuggestDeadlineInputSchema,
    outputSchema: SuggestDeadlineOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
