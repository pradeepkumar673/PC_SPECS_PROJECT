import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthStore } from '../../store/useAuthStore.js';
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
      tamilLabel="பயனர் கணக்கு"
    >
      <div className="mb-4 flex gap-2">
        <button
          type="button"
          onClick={() => setMode('login')}
          className={`rounded-md border px-3 py-1.5 text-xs font-semibold ${
            mode === 'login'
              ? 'border-[#c8a25a] bg-[#f2e8d2] text-[#171411]'
              : 'border-[#c8a25a]/30 bg-[#171411] text-[#cbbda2]'
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => setMode('register')}
          className={`rounded-md border px-3 py-1.5 text-xs font-semibold ${
            mode === 'register'
              ? 'border-[#c8a25a] bg-[#f2e8d2] text-[#171411]'
              : 'border-[#c8a25a]/30 bg-[#171411] text-[#cbbda2]'
          }`}
        >
          Register
        </button>
      </div>

      {error && (
        <div className="mb-4">
          <ErrorState title="Authentication Error" message={error} />
        </div>
      )}

      {mode === 'login' ? (
        <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-3" noValidate>
          <div>
            <label
              htmlFor="auth-login-email"
              className="mb-1 block text-xs text-[#cbbda2] uppercase"
            >
              Email
            </label>
            <input
              id="auth-login-email"
              type="email"
              {...loginForm.register('email')}
              className="w-full rounded-lg border border-[#c8a25a]/35 bg-[#171411] px-3 py-2 text-sm text-[#f2e8d2]"
            />
            {loginForm.formState.errors.email && (
              <p role="alert" className="mt-1 text-xs text-[#ee8b7e]">
                {loginForm.formState.errors.email.message}
              </p>
            )}
          </div>
          <div>
            <label
              htmlFor="auth-login-password"
              className="mb-1 block text-xs text-[#cbbda2] uppercase"
            >
              Password
            </label>
            <input
              id="auth-login-password"
              type="password"
              {...loginForm.register('password')}
              className="w-full rounded-lg border border-[#c8a25a]/35 bg-[#171411] px-3 py-2 text-sm text-[#f2e8d2]"
            />
            {loginForm.formState.errors.password && (
              <p role="alert" className="mt-1 text-xs text-[#ee8b7e]">
                {loginForm.formState.errors.password.message}
              </p>
            )}
          </div>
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
          <div>
            <label htmlFor="auth-reg-name" className="mb-1 block text-xs text-[#cbbda2] uppercase">
              Display Name
            </label>
            <input
              id="auth-reg-name"
              type="text"
              {...registerForm.register('displayName')}
              className="w-full rounded-lg border border-[#c8a25a]/35 bg-[#171411] px-3 py-2 text-sm text-[#f2e8d2]"
            />
            {registerForm.formState.errors.displayName && (
              <p role="alert" className="mt-1 text-xs text-[#ee8b7e]">
                {registerForm.formState.errors.displayName.message}
              </p>
            )}
          </div>
          <div>
            <label htmlFor="auth-reg-email" className="mb-1 block text-xs text-[#cbbda2] uppercase">
              Email
            </label>
            <input
              id="auth-reg-email"
              type="email"
              {...registerForm.register('email')}
              className="w-full rounded-lg border border-[#c8a25a]/35 bg-[#171411] px-3 py-2 text-sm text-[#f2e8d2]"
            />
            {registerForm.formState.errors.email && (
              <p role="alert" className="mt-1 text-xs text-[#ee8b7e]">
                {registerForm.formState.errors.email.message}
              </p>
            )}
          </div>
          <div>
            <label
              htmlFor="auth-reg-password"
              className="mb-1 block text-xs text-[#cbbda2] uppercase"
            >
              Password (min 8 chars)
            </label>
            <input
              id="auth-reg-password"
              type="password"
              {...registerForm.register('password')}
              className="w-full rounded-lg border border-[#c8a25a]/35 bg-[#171411] px-3 py-2 text-sm text-[#f2e8d2]"
            />
            {registerForm.formState.errors.password && (
              <p role="alert" className="mt-1 text-xs text-[#ee8b7e]">
                {registerForm.formState.errors.password.message}
              </p>
            )}
          </div>
          <SakugaButton type="submit" disabled={loading}>
            {loading ? 'Creating Account…' : 'Create Account'}
          </SakugaButton>
        </form>
      )}
    </RPGStatPanel>
  );
}
