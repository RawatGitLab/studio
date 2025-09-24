'use server';

import {
  evaluatePasswordStrength,
  type EvaluatePasswordStrengthOutput,
} from '@/ai/flows/password-strength-evaluation';

export async function getStrengthEvaluation(
  password: string
): Promise<EvaluatePasswordStrengthOutput | null> {
  if (!password || password.length < 8) {
    return null;
  }
  try {
    const result = await evaluatePasswordStrength({ password });
    return result;
  } catch (error) {
    console.error('Error evaluating password strength:', error);
    return null;
  }
}
