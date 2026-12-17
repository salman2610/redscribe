'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowUpRight } from 'lucide-react';
import { auth } from '../lib/api';
import { AuthShell } from '../../components/auth/AuthShell';

export default function LoginPage() {
  const router = useRouter();
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const email = emailRef.current?.value || '';
    const password = passwordRef.current?.value || '';
    if (!email || !password) {
      setError('Email and password required');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await auth.login(email, password);
      localStorage.setItem('token', res.data.access_token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      router.push('/dashboard');
    } catch (err: unknown) {
      const detail =
        (err as { response?: { data?: { detail?: string } } })?.response?.data
          ?.detail || 'Invalid credentials';
      setError(detail);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      eyebrow="01 / OPERATOR ACCESS"
      title="Sign in"
      subtitle="Enter your credentials to open your workspace."
    >
      {error && (
        <div className="mb-5 rounded-[2px] border border-[#b81d24]/40 bg-[#b81d24]/10 px-4 py-3 font-code text-[12px] text-[#981219]">
          ⚠ {error}
        </div>
      )}

      <form onSubmit={handleLogin} className="space-y-5">
        <div>
          <label className="mb-2 block font-code text-[10.5px] font-medium tracking-[0.14em] text-[#57534b] uppercase">
            Email
          </label>
          <input
            ref={emailRef}
            type="email"
            placeholder="operator@company.com"
            autoComplete="email"
            required
            className="rs-paper-input w-full rounded-[2px] border border-[#141413]/20 bg-white px-4 py-3 font-code text-[13.5px] text-[#141413] placeholder:text-[#9c968b] focus:border-[#b81d24] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-2 block font-code text-[10.5px] font-medium tracking-[0.14em] text-[#57534b] uppercase">
            Password
          </label>
          <input
            ref={passwordRef}
            type="password"
            placeholder="••••••••••"
            autoComplete="current-password"
            required
            className="rs-paper-input w-full rounded-[2px] border border-[#141413]/20 bg-white px-4 py-3 font-code text-[13.5px] text-[#141413] placeholder:text-[#9c968b] focus:border-[#b81d24] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-[2px] border border-[#141413]/15 bg-[#b81d24] px-6 py-3.5 font-sans text-[13.5px] font-semibold text-white shadow-[4px_4px_0px_rgba(20,20,19,0.18)] transition-all hover:shadow-[6px_6px_0px_rgba(20,20,19,0.22)] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span
            aria-hidden="true"
            className="absolute inset-0 translate-y-full bg-[#141413] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0"
          />
          <span className="relative z-10 flex items-center gap-2">
            <span>{loading ? 'Authenticating...' : 'Sign in'}</span>
            {!loading && (
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            )}
          </span>
        </button>
      </form>

      <div className="my-6 flex items-center gap-4">
        <div className="h-px flex-1 bg-[#141413]/12" />
        <span className="font-code text-[10px] tracking-[0.16em] text-[#7a756b]">
          OR
        </span>
        <div className="h-px flex-1 bg-[#141413]/12" />
      </div>

      <div className="text-center font-code text-[12px] text-[#57534b]">
        New to RedScribe?{' '}
        <Link
          href="/register"
          className="font-semibold text-[#b81d24] underline underline-offset-4 hover:text-[#981219]"
        >
          Create account
        </Link>
      </div>
    </AuthShell>
  );
}
