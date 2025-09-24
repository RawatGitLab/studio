'use server';

/**
 * @fileOverview A password strength evaluation AI agent.
 *
 * - evaluatePasswordStrength - A function that evaluates the strength of a password.
 * - EvaluatePasswordStrengthInput - The input type for the evaluatePasswordStrength function.
 * - EvaluatePasswordStrengthOutput - The return type for the evaluatePasswordStrength function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EvaluatePasswordStrengthInputSchema = z.object({
  password: z.string().describe('The password to evaluate.'),
});
export type EvaluatePasswordStrengthInput = z.infer<typeof EvaluatePasswordStrengthInputSchema>;

const EvaluatePasswordStrengthOutputSchema = z.object({
  strength: z
    .string()
    .describe(
      'The strength of the password (e.g., Weak, Moderate, Strong).  Be conservative in assigning a password a strong strength.'
    ),
  feedback: z.string().describe('Feedback on the password strength and suggestions for improvement.'),
  lengthScore: z.number().describe('A score representing the length of the password.'),
  characterVarietyScore:
    z.number().describe('A score representing the variety of characters used in the password.'),
  dictionaryWordScore:
    z.number().describe('A score representing the likelihood the password is a dictionary word.'),
});
export type EvaluatePasswordStrengthOutput = z.infer<typeof EvaluatePasswordStrengthOutputSchema>;

export async function evaluatePasswordStrength(
  input: EvaluatePasswordStrengthInput
): Promise<EvaluatePasswordStrengthOutput> {
  return evaluatePasswordStrengthFlow(input);
}

const prompt = ai.definePrompt({
  name: 'evaluatePasswordStrengthPrompt',
  input: {schema: EvaluatePasswordStrengthInputSchema},
  output: {schema: EvaluatePasswordStrengthOutputSchema},
  prompt: `You are an expert password evaluator.  You will evaluate the strength of a password based on the following criteria:

- Length: Longer passwords are stronger.
- Character Variety: Passwords with a mix of uppercase letters, lowercase letters, numbers, and symbols are stronger.
- Dictionary Words: Passwords that are dictionary words or common patterns are weaker.

You will output a strength (Weak, Moderate, or Strong), and provide feedback to the user with suggestions for improvement.  You will also output a lengthScore, characterVarietyScore, and dictionaryWordScore which are numbers.

Password: {{{password}}}`,
});

const evaluatePasswordStrengthFlow = ai.defineFlow(
  {
    name: 'evaluatePasswordStrengthFlow',
    inputSchema: EvaluatePasswordStrengthInputSchema,
    outputSchema: EvaluatePasswordStrengthOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
