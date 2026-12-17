'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowUpRight } from 'lucide-react';
import { auth } from '../lib/api';
import { AuthShell } from '../../components/auth/AuthShell';

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      setError('Passwords do not match');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await auth.register(name, email, password);
      localStorage.setItem('token', res.data.access_token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      router.push('/dashboard');
    } catch (err: unknown) {
      const detail =
        (err as { response?: { data?: { detail?: string } } })?.response?.data
          ?.detail || 'Registration failed';
      setError(detail);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      eyebrow="02 / NEW WORKSPACE"
      title="Create account"
      subtitle="Start turning raw scans into client-ready reports."
    >
      {error && (
        <div className="mb-5 rounded-[2px] border border-[#b81d24]/40 bg-[#b81d24]/10 px-4 py-3 font-code text-[12px] text-[#981219]">
          ⚠ {error}
        </div>
      )}

      <form onSubmit={handleRegister} className="space-y-4">
        <div>
          <label className="mb-1.5 block font-code text-[10.5px] font-medium tracking-[0.14em] text-[#57534b] uppercase">
            Full Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Salman Faris"
            required
            className="rs-paper-input w-full rounded-[2px] border border-[#141413]/20 bg-white px-4 py-2.5 font-code text-[13.5px] text-[#141413] placeholder:text-[#9c968b] focus:border-[#b81d24] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block font-code text-[10.5px] font-medium tracking-[0.14em] text-[#57534b] uppercase">
            Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="operator@company.com"
            autoComplete="email"
            required
            className="rs-paper-input w-full rounded-[2px] border border-[#141413]/20 bg-white px-4 py-2.5 font-code text-[13.5px] text-[#141413] placeholder:text-[#9c968b] focus:border-[#b81d24] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block font-code text-[10.5px] font-medium tracking-[0.14em] text-[#57534b] uppercase">
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••••"
            autoComplete="new-password"
            required
            className="rs-paper-input w-full rounded-[2px] border border-[#141413]/20 bg-white px-4 py-2.5 font-code text-[13.5px] text-[#141413] placeholder:text-[#9c968b] focus:border-[#b81d24] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block font-code text-[10.5px] font-medium tracking-[0.14em] text-[#57534b] uppercase">
            Confirm Password
          </label>
          <input
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="••••••••••"
            autoComplete="new-password"
            required
            className="rs-paper-input w-full rounded-[2px] border border-[#141413]/20 bg-white px-4 py-2.5 font-code text-[13.5px] text-[#141413] placeholder:text-[#9c968b] focus:border-[#b81d24] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="group relative mt-2 flex w-full items-center justify-center gap-2 overflow-hidden rounded-[2px] border border-[#141413]/15 bg-[#b81d24] px-6 py-3.5 font-sans text-[13.5px] font-semibold text-white shadow-[4px_4px_0px_rgba(20,20,19,0.18)] transition-all hover:shadow-[6px_6px_0px_rgba(20,20,19,0.22)] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span
            aria-hidden="true"
            className="absolute inset-0 translate-y-full bg-[#141413] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0"
          />
          <span className="relative z-10 flex items-center gap-2">
            <span>{loading ? 'Creating account...' : 'Create account'}</span>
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
        Already have an account?{' '}
        <Link
          href="/login"
          className="font-semibold text-[#b81d24] underline underline-offset-4 hover:text-[#981219]"
        >
          Sign in
        </Link>
      </div>
    </AuthShell>
  );
}
