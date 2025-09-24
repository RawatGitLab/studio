'use client';

import { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  Shield,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

const getStrengthProps = (
  password: string
): { color: string; value: number; label: string } => {
  let score = 0;
  if (password.length >= 8) score++;
  if ((password.match(/[A-Z]/g) || []).length >= 2) score++;
  if ((password.match(/[a-z]/g) || []).length >= 2) score++;
  if (/\d/.test(password)) score++;
  if (/[!@#$%^&*]/.test(password)) score++;

  if (password.length === 0) {
     return { color: 'bg-muted', value: 0, label: 'Enter a password' };
  }
  
  const value = Math.round((score / 5) * 100);

  if (password.length < 8) {
    return { color: 'bg-strength-weak', value, label: 'Weak' };
  }

  switch (score) {
    case 5:
      return { color: 'bg-strength-strong', value, label: 'Strong' };
    case 4:
    case 3:
      return { color: 'bg-strength-moderate', value, label: 'Moderate' };
    default:
      return { color: 'bg-strength-weak', value, label: 'Weak' };
  }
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

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value);
  };

  const strengthProps = getStrengthProps(password);

  const requirements = {
    length: password.length >= 8,
    uppercase: (password.match(/[A-Z]/g) || []).length >= 2,
    lowercase: (password.match(/[a-z]/g) || []).length >= 2,
    number: /\d/.test(password),
    special: /[!@#$%^&*]/.test(password),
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
          Enter a password below to evaluate its strength.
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
                <h3 className="font-semibold text-md mb-2">Password Requirements</h3>
                <div className="flex flex-col gap-1.5">
                    <PasswordRequirement isMet={requirements.length}>At least 8 characters</PasswordRequirement>
                    <PasswordRequirement isMet={requirements.uppercase}>At least two uppercase letters</PasswordRequirement>
                    <PasswordRequirement isMet={requirements.lowercase}>At least two lowercase letters</PasswordRequirement>
                    <PasswordRequirement isMet={requirements.number}>At least one number</PasswordRequirement>
                    <PasswordRequirement isMet={requirements.special}>At least one special character (!@#$%^&*)</PasswordRequirement>
                </div>
            </div>
            <div className="flex flex-col justify-center">
                 <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm font-medium">Strength: {strengthProps.label}</span>
                    {password.length > 0 && <span className="text-sm font-medium text-muted-foreground">{strengthProps.value}%</span>}
                </div>
                <Progress
                    value={strengthProps.value}
                    className={cn('h-3 transition-all duration-500', strengthProps.color)}
                />
            </div>
        </div>
      </CardContent>
    </Card>
  );
}
