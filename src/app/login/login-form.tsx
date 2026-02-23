// src/app/login/login-form.tsx

'use client';

import { createClient } from '@/utils/supabase/client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSigningUp, setIsSigningUp] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const supabase = createClient();

  const handleAuth = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    const { data, error } = isSigningUp
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setError(error.message);
      return;
    }

    if (data.user) {
      router.push('/');
    }
  };

  return (
    <div className="w-full max-w-md p-8 space-y-6 bg-surface rounded-lg shadow-lg border border-border">
      <h2 className="text-2xl font-bold text-center text-text-primary">
        {isSigningUp ? 'Sign Up' : 'Login'}
      </h2>
      {error && <p className="text-error text-center">{error}</p>}
      <form onSubmit={handleAuth} className="space-y-4">
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-text-secondary">
            Email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="mt-1 block w-full px-3 py-2 bg-surface-hover border border-border rounded-md shadow-sm placeholder-text-muted focus:outline-none focus:ring-primary focus:border-primary"
          />
        </div>
        <div>
          <label htmlFor="password" className="block text-sm font-medium text-text-secondary">
            Password
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="mt-1 block w-full px-3 py-2 bg-surface-hover border border-border rounded-md shadow-sm placeholder-text-muted focus:outline-none focus:ring-primary focus:border-primary"
          />
        </div>
        <button
          type="submit"
          className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-DEFAULT hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
        >
          {isSigningUp ? 'Sign Up' : 'Login'}
        </button>
      </form>
      <p className="text-center text-sm text-text-secondary">
        {isSigningUp ? 'Already have an account?' : 'Don\'t have an account?'}{' '}
        <button
          onClick={() => setIsSigningUp(!isSigningUp)}
          className="font-medium text-primary-DEFAULT hover:text-primary-hover"
        >
          {isSigningUp ? 'Login' : 'Sign Up'}
        </button>
      </p>
    </div>
  );
}
