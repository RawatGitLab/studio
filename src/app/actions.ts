'use server';

import {
  evaluatePasswordStrength,
  type EvaluatePasswordStrengthOutput,
} from '@/ai/flows/password-strength-evaluation';
import {
  providePasswordFeedback,
  type PasswordFeedbackOutput,
} from '@/ai/flows/real-time-password-feedback';

export async function getStrengthEvaluation(
  password: string
): Promise<EvaluatePasswordStrengthOutput | null> {
  if (!password || password.length < 1) {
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

export async function getRealtimeFeedback(
  password: string
): Promise<PasswordFeedbackOutput | null> {
  if (!password || password.length < 1) {
    return null;
  }
  try {
    const result = await providePasswordFeedback({ password });
    return result;
  } catch (error) {
    console.error('Error providing real-time feedback:', error);
    return null;
  }
}
