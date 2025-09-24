'use server';
/**
 * @fileOverview Provides real-time feedback and suggestions for improving password strength as the user types.
 *
 * - providePasswordFeedback - A function that provides real-time feedback on password strength and suggestions for improvement.
 * - PasswordFeedbackInput - The input type for the providePasswordFeedback function.
 * - PasswordFeedbackOutput - The return type for the providePasswordFeedback function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PasswordFeedbackInputSchema = z.object({
  password: z
    .string()
    .describe('The password to be evaluated and for which to provide feedback.'),
});
export type PasswordFeedbackInput = z.infer<typeof PasswordFeedbackInputSchema>;

const PasswordFeedbackOutputSchema = z.object({
  feedback: z.string().describe('Real-time feedback and suggestions for improving password strength.'),
});
export type PasswordFeedbackOutput = z.infer<typeof PasswordFeedbackOutputSchema>;

export async function providePasswordFeedback(input: PasswordFeedbackInput): Promise<PasswordFeedbackOutput> {
  return providePasswordFeedbackFlow(input);
}

const prompt = ai.definePrompt({
  name: 'passwordFeedbackPrompt',
  input: {schema: PasswordFeedbackInputSchema},
  output: {schema: PasswordFeedbackOutputSchema},
  prompt: `You are a password security expert. Provide feedback on the strength of the given password and suggest improvements, if needed. Be concise and helpful.

Password: {{{password}}}`,
});

const providePasswordFeedbackFlow = ai.defineFlow(
  {
    name: 'providePasswordFeedbackFlow',
    inputSchema: PasswordFeedbackInputSchema,
    outputSchema: PasswordFeedbackOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
