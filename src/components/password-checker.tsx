'use client';

import { useState, useTransition, useEffect, useRef } from 'react';
import {
  BookText,
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Palette,
  Shield,
  Sparkles,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { getRealtimeFeedback, getStrengthEvaluation } from '@/app/actions';
import { cn } from '@/lib/utils';
import type { EvaluatePasswordStrengthOutput } from '@/ai/flows/password-strength-evaluation';
import type { PasswordFeedbackOutput } from '@/ai/flows/real-time-password-feedback';
import { useToast } from '@/hooks/use-toast';

type Strength = 'weak' | 'moderate' | 'strong' | undefined;

const getStrengthProps = (
  strength: Strength
): { color: string; value: number; label: string } => {
  switch (strength) {
    case 'strong':
      return { color: 'bg-strength-strong', value: 100, label: 'Strong' };
    case 'moderate':
      return { color: 'bg-strength-moderate', value: 66, label: 'Moderate' };
    case 'weak':
      return { color: 'bg-strength-weak', value: 33, label: 'Weak' };
    default:
      return { color: 'bg-muted', value: 0, label: 'Enter a password' };
  }
};

const MetricDisplay = ({
  icon: Icon,
  title,
  score,
  maxScore = 10,
}: {
  icon: React.ElementType;
  title: string;
  score: number;
  maxScore?: number;
}) => {
  const percentage = (score / maxScore) * 100;
  let color = 'bg-strength-weak';
  if (percentage > 66) {
    color = 'bg-strength-strong';
  } else if (percentage > 33) {
    color = 'bg-strength-moderate';
  }

  return (
    <div className="flex flex-col gap-2 rounded-lg bg-secondary p-4">
      <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
        <Icon className="h-4 w-4" />
        <span>{title}</span>
      </div>
      <div className="flex items-center gap-2">
        <Progress value={percentage} className={cn('h-2', color)} />
        <span className="text-sm font-semibold text-foreground">
          {score}/{maxScore}
        </span>
      </div>
    </div>
  );
};

const PasswordRequirement = ({
  isMet,
  children,
}: {
  isMet: boolean;
  children: React.ReactNode;
}) => (
  <div
    className={cn(
      'flex items-center gap-2 text-sm transition-colors',
      isMet ? 'text-strength-strong' : 'text-muted-foreground'
    )}
  >
    {isMet ? (
      <CheckCircle2 className="h-4 w-4" />
    ) : (
      <Circle className="h-4 w-4" />
    )}
    <span>{children}</span>
  </div>
);

export default function PasswordChecker() {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [evaluation, setEvaluation] =
    useState<EvaluatePasswordStrengthOutput | null>(null);
  const [realtimeFeedback, setRealtimeFeedback] =
    useState<PasswordFeedbackOutput | null>(null);

  const [isEvaluating, startEvaluationTransition] = useTransition();
  const [isGettingFeedback, startFeedbackTransition] = useTransition();

  const { toast } = useToast();
  const evaluationTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const feedbackTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newPassword = e.target.value;
    setPassword(newPassword);

    if (feedbackTimeoutRef.current) clearTimeout(feedbackTimeoutRef.current);
    if (evaluationTimeoutRef.current) clearTimeout(evaluationTimeoutRef.current);

    setEvaluation(null);
    setRealtimeFeedback(null);
    if (newPassword.length === 0) return;
    
    if (newPassword.length >= 8) {
      feedbackTimeoutRef.current = setTimeout(() => {
        startFeedbackTransition(async () => {
          const result = await getRealtimeFeedback(newPassword);
          setRealtimeFeedback(result);
        });
      }, 300);

      evaluationTimeoutRef.current = setTimeout(() => {
        startEvaluationTransition(async () => {
          const result = await getStrengthEvaluation(newPassword);
          if (result) {
            setEvaluation(result);
          } else if (newPassword) {
            toast({
              variant: 'destructive',
              title: 'Error',
              description:
                'Could not evaluate password strength. Please try again later.',
            });
          }
        });
      }, 700);
    }
  };

  useEffect(() => {
    return () => {
      if (feedbackTimeoutRef.current) clearTimeout(feedbackTimeoutRef.current);
      if (evaluationTimeoutRef.current)
        clearTimeout(evaluationTimeoutRef.current);
    };
  }, []);

  const strength = evaluation?.strength.toLowerCase() as Strength;
  const strengthProps = getStrengthProps(strength);

  const requirements = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /\d/.test(password),
    special: /[!@#$%^&*]/.test(password),
  };

  const getFeedbackPlaceholder = () => {
    if (password.length > 0 && password.length < 8) {
      const remaining = 8 - password.length;
      return `Add ${remaining} more character${
        remaining > 1 ? 's' : ''
      } to get an AI review.`;
    }
    return 'AI feedback will appear here as you type.';
  };

  return (
    <Card className="w-full max-w-2xl shadow-2xl shadow-primary/10">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="rounded-full bg-primary/10 p-2 text-primary">
            <Shield className="h-6 w-6" />
          </div>
          <CardTitle className="font-headline text-2xl">
            Passage Inspector
          </CardTitle>
        </div>
        <CardDescription>
          Enter a password below to evaluate its strength using AI. Your
          password is not stored.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <div className="relative">
          <Input
            type={showPassword ? 'text' : 'password'}
            placeholder="Enter your password"
            value={password}
            onChange={handlePasswordChange}
            className="pr-12 text-lg"
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 text-muted-foreground"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? (
              <EyeOff className="h-5 w-5" />
            ) : (
              <Eye className="h-5 w-5" />
            )}
          </Button>
        </div>

        <div className="min-h-[2rem] text-sm text-accent-foreground flex items-center gap-2">
          {isGettingFeedback && !realtimeFeedback ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4 text-accent" />
          )}
          <span className="transition-opacity duration-300 opacity-90">
            {realtimeFeedback?.feedback || getFeedbackPlaceholder()}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
                <h3 className="font-semibold text-md mb-2">Password Requirements</h3>
                <div className="flex flex-col gap-1.5">
                    <PasswordRequirement isMet={requirements.length}>At least 8 characters</PasswordRequirement>
                    <PasswordRequirement isMet={requirements.uppercase}>At least one uppercase letter</PasswordRequirement>
                    <PasswordRequirement isMet={requirements.lowercase}>At least one lowercase letter</PasswordRequirement>
                    <PasswordRequirement isMet={requirements.number}>At least one number</PasswordRequirement>
                    <PasswordRequirement isMet={requirements.special}>At least one special character (!@#$%^&*)</PasswordRequirement>
                </div>
            </div>
            <div className="flex flex-col justify-center">
                 <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm font-medium">Strength: {password ? (isEvaluating && !evaluation ? 'Evaluating...' : strengthProps.label) : 'N/A'}</span>
                    {isEvaluating && <Loader2 className="h-4 w-4 animate-spin text-primary" />}
                </div>
                <Progress
                    value={password ? strengthProps.value : 0}
                    className={cn('h-3 transition-all duration-500', password ? strengthProps.color : 'bg-muted')}
                />
            </div>
        </div>

        {evaluation && (
          <div className="flex flex-col gap-4 animate-in fade-in-0 duration-500">
            <Separator />
            <h3 className="font-semibold text-lg">Strength Breakdown</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <MetricDisplay
                icon={KeyRound}
                title="Length"
                score={evaluation.lengthScore}
              />
              <MetricDisplay
                icon={Palette}
                title="Character Variety"
                score={evaluation.characterVarietyScore}
              />
              <MetricDisplay
                icon={BookText}
                title="Dictionary Words"
                score={evaluation.dictionaryWordScore}
              />
            </div>
            <div>
              <h3 className="font-semibold text-lg mb-2">
                Suggestions for Improvement
              </h3>
              <p className="text-sm text-muted-foreground bg-secondary p-4 rounded-lg">
                {evaluation.feedback}
              </p>
            </div>
          </div>
        )}
      </CardContent>
      <CardFooter>
        <p className="text-xs text-muted-foreground">
          This tool uses a generative AI model to evaluate password strength.
          The evaluation is for informational purposes only.
        </p>
      </CardFooter>
    </Card>
  );
}
