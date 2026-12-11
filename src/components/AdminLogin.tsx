/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { sendPasswordResetEmail, signInWithEmailAndPassword, User } from 'firebase/auth';
import { AlertCircle, Car, Eye, EyeOff, Lock, Mail, Navigation, ShieldAlert, ShieldCheck } from 'lucide-react';
import { auth } from '../lib/firebase';

interface AdminLoginProps {
  onLoginSuccess: (email: string, user: User) => void;
}

export default function AdminLogin({ onLoginSuccess }: AdminLoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setResetMessage(null);
    setIsLoading(true);

    try {
      const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
      onLoginSuccess(credential.user.email || email.trim(), credential.user);
    } catch (authError) {
      const code = authError instanceof Error && 'code' in authError ? String(authError.code) : '';
      setError(
        code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found'
          ? 'The email or password is incorrect.'
          : authError instanceof Error
            ? authError.message
            : 'Firebase sign-in failed. Check your Firebase configuration and try again.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    setError(null);
    setResetMessage(null);
    if (!email.trim()) {
      setError('Enter your email address first to request a password reset.');
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setResetMessage('A password reset link has been sent to your email address.');
    } catch (resetError) {
      setError(resetError instanceof Error ? resetError.message : 'Unable to send a password reset email.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col lg:flex-row font-sans antialiased text-[#172033]">
      <div className="lg:w-1/2 bg-gradient-to-br from-[#00382E] via-[#004D40] to-[#006B57] text-white p-8 lg:p-14 flex flex-col justify-between relative overflow-hidden">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-96 h-96 rounded-full bg-[#D4A72C]/10 blur-3xl pointer-events-none" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#006B57] to-[#00382E] border-2 border-[#D4A72C] flex items-center justify-center shadow-xl">
              <span className="text-xl font-black tracking-tighter">E<span className="text-[#D4A72C]">7</span></span>
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight flex items-center gap-1.5">E7 <span className="text-[#D4A72C]">TRAVELS</span></h1>
              <p className="text-[11px] font-semibold text-emerald-200 uppercase tracking-widest">Fleet &amp; Transport Management</p>
            </div>
          </div>
        </div>

        <div className="my-10 relative z-10">
          <div className="bg-[#002D24]/70 backdrop-blur-md border border-emerald-500/20 rounded-2xl p-6 lg:p-8 shadow-2xl">
            <div className="flex items-center justify-between mb-4 border-b border-emerald-500/20 pb-3">
              <div className="flex items-center gap-2">
                <Navigation className="h-5 w-5 text-[#D4A72C]" />
                <span className="text-xs font-bold text-emerald-100 uppercase tracking-wider">Chennai Operations Command Hub</span>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">Firebase</span>
            </div>
            <p className="text-sm text-emerald-100/90 leading-relaxed mb-6 font-medium">
              Fleet operations, corporate commute logistics, employee transport services, and financial settlements.
            </p>
            <div className="grid grid-cols-2 gap-3 pt-2">
              {[
                ['Safe', 'Verified fleet'],
                ['Reliable', 'Cloud-backed records'],
                ['Corporate', 'Company operations'],
                ['On-Time', 'Dispatch management'],
              ].map(([label, detail]) => (
                <div key={label} className="flex items-center gap-2.5 bg-[#004D40]/60 border border-emerald-400/20 rounded-xl p-3">
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-300">
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">{label}</p>
                    <p className="text-[10px] text-emerald-200">{detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="text-xs text-emerald-200/80 flex items-center justify-between border-t border-emerald-500/20 pt-4 relative z-10">
          <span>&copy; {new Date().getFullYear()} E7 Travels Chennai</span>
          <span className="flex items-center gap-1.5 text-[11px] font-semibold text-[#D4A72C]"><Car className="h-3.5 w-3.5" /> Fleet &amp; Financial ERP</span>
        </div>
      </div>

      <div className="lg:w-1/2 flex items-center justify-center p-6 sm:p-12 lg:p-16 bg-[#F8FAFC]">
        <div className="w-full max-w-md bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-8 sm:p-10">
          <div className="mb-5">
            <h2 className="text-2xl font-black text-[#172033] tracking-tight">Welcome to E7 Travels</h2>
            <p className="text-xs font-medium text-[#64748B] mt-1">Sign in with your Firebase Authentication account</p>
          </div>

          <div className="mb-5 p-3.5 bg-emerald-50/80 border border-emerald-200/80 rounded-xl flex items-center gap-2.5 text-xs text-[#006B57]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#D4A72C]" />
            <span>Sign-in is verified by Firebase. No local or demo credentials are enabled.</span>
          </div>

          {error && (
            <div role="alert" className="mb-5 p-3.5 bg-rose-50 text-rose-700 text-xs border border-rose-200 rounded-xl flex items-start gap-2.5">
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-rose-600" />
              <div><p className="font-bold">Sign-in failed</p><p className="text-[11px] mt-1 whitespace-pre-line">{error}</p></div>
            </div>
          )}
          {resetMessage && (
            <div role="status" className="mb-5 p-3.5 bg-emerald-50 text-emerald-800 text-xs border border-emerald-200 rounded-xl">{resetMessage}</div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-[11px] font-bold text-[#64748B] uppercase tracking-wider mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="absolute inset-y-0 left-0 ml-3.5 my-auto h-4 w-4 text-slate-400" />
                <input id="admin-email" type="email" required autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@example.com" className="block w-full pl-10 pr-3 py-2.5 text-xs border border-[#E2E8F0] rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#006B57]/30 focus:border-[#006B57] text-[#172033] font-medium" />
              </div>
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-[11px] font-bold text-[#64748B] uppercase tracking-wider mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute inset-y-0 left-0 ml-3.5 my-auto h-4 w-4 text-slate-400" />
                <input id="admin-password" type={showPassword ? 'text' : 'password'} required autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Password" className="block w-full pl-10 pr-10 py-2.5 text-xs border border-[#E2E8F0] rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#006B57]/30 focus:border-[#006B57] text-[#172033] font-medium" />
                <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer">
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <button type="button" onClick={handlePasswordReset} className="text-xs font-bold text-[#006B57] hover:text-[#004D40] cursor-pointer">Forgot password?</button>
            </div>

            <button type="submit" disabled={isLoading} className="w-full mt-2 py-3 px-4 rounded-xl shadow-xs text-xs font-bold text-[#172033] bg-[#D4A72C] hover:bg-[#C09420] active:bg-[#AA8A1F] transition-colors disabled:opacity-60 cursor-pointer">
              {isLoading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <div className="mt-5 flex items-start gap-2 text-[11px] text-slate-500">
            <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
            <p>Enable Email/Password in Firebase Authentication and create an account in your Firebase project before signing in.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
