import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthStore } from '../../store/useAuthStore.js';
import { Button } from '../ui/Button.jsx';
import { Input, PasswordInput } from '../ui/Input.jsx';
import { RPGStatPanel } from '../ui/RPGStatPanel.jsx';
import { SakugaButton } from '../ui/SakugaButton.jsx';
import { ErrorState } from '../ui/ErrorState.jsx';
import { useToast } from '../ui/toastContext.js';

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

const registerSchema = z.object({
  displayName: z.string().trim().min(2, 'Display name must be at least 2 characters').max(60),
  email: z.string().trim().email('Enter a valid email'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password cannot exceed 128 characters')
    .regex(/[A-Za-z]/, 'Password must include at least one letter')
    .regex(/[0-9]/, 'Password must include at least one number'),
});

export function AuthPanel({ onSuccess }) {
  const [mode, setMode] = useState('login');
  const { login, register: registerAccount, loading, error } = useAuthStore();
  const { showToast } = useToast();

  const loginForm = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const registerForm = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { displayName: '', email: '', password: '' },
  });

  async function onLoginSubmit(values) {
    const user = await login(values);
    showToast(`Signed in as ${user.displayName}`);
    onSuccess?.(user);
  }

  async function onRegisterSubmit(values) {
    const user = await registerAccount(values);
    showToast(`Account created for ${user.displayName}`);
    onSuccess?.(user);
  }

  return (
    <RPGStatPanel
      title={mode === 'login' ? 'Sign In to Save Profiles' : 'Create Account'}
      tamilLabel="User Account"
    >
      <div className="mb-4 flex gap-2">
        <Button
          size="sm"
          variant={mode === 'login' ? 'secondary' : 'outline'}
          onClick={() => setMode('login')}
        >
          Sign In
        </Button>
        <Button
          size="sm"
          variant={mode === 'register' ? 'secondary' : 'outline'}
          onClick={() => setMode('register')}
        >
          Register
        </Button>
      </div>

      {error && (
        <div className="mb-4">
          <ErrorState title="Authentication Error" message={error} />
        </div>
      )}

      {mode === 'login' ? (
        <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-3" noValidate>
          <Input
            id="auth-login-email"
            type="email"
            autoComplete="email"
            label="Email"
            error={loginForm.formState.errors.email?.message}
            {...loginForm.register('email')}
          />
          <PasswordInput
            id="auth-login-password"
            autoComplete="current-password"
            label="Password"
            error={loginForm.formState.errors.password?.message}
            {...loginForm.register('password')}
          />
          <SakugaButton type="submit" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign In'}
          </SakugaButton>
        </form>
      ) : (
        <form
          onSubmit={registerForm.handleSubmit(onRegisterSubmit)}
          className="space-y-3"
          noValidate
        >
          <Input
            id="auth-reg-name"
            type="text"
            autoComplete="name"
            label="Display Name"
            error={registerForm.formState.errors.displayName?.message}
            {...registerForm.register('displayName')}
          />
          <Input
            id="auth-reg-email"
            type="email"
            autoComplete="email"
            label="Email"
            error={registerForm.formState.errors.email?.message}
            {...registerForm.register('email')}
          />
          <PasswordInput
            id="auth-reg-password"
            autoComplete="new-password"
            label="Password (min 8 chars)"
            error={registerForm.formState.errors.password?.message}
            {...registerForm.register('password')}
          />
          <SakugaButton type="submit" disabled={loading}>
            {loading ? 'Creating Account…' : 'Create Account'}
          </SakugaButton>
        </form>
      )}
    </RPGStatPanel>
  );
}
