import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';
import { BrandMark } from '../components/BrandMark';
import { COMPANY_INFO } from '../data/seedData';

interface QuickUser {
  username: string;
  password: string;
  name: string;
  role: 'owner' | 'staff';
  color: string;
}

const QUICK_USERS: QuickUser[] = [
  { username: 'vijay', password: 'owner123', name: 'Vijay', role: 'owner', color: 'bg-amber-100 border-amber-400 text-amber-800' },
  { username: 'rahul', password: 'staff123', name: 'Rahul', role: 'staff', color: 'bg-blue-100 border-blue-400 text-blue-800' },
  { username: 'karan', password: 'staff123', name: 'Karan', role: 'staff', color: 'bg-teal-100 border-teal-400 text-teal-800' },
];

const L = {
  en: {
    signIn: 'Sign in',
    username: 'Username',
    password: 'Password',
    quickLogin: 'Quick login (demo)',
    hint: 'Owner: owner123 · Staff: staff123',
    errorInvalid: 'Invalid username or password.',
    errorQuick: 'Quick login failed.',
    owner: 'Owner',
    staff: 'Staff',
  },
  hi: {
    signIn: 'साइन इन',
    username: 'उपयोगकर्ता नाम',
    password: 'पासवर्ड',
    quickLogin: 'त्वरित लॉगिन (डेमो)',
    hint: 'मालिक: owner123 · स्टाफ: staff123',
    errorInvalid: 'अमान्य उपयोगकर्ता नाम या पासवर्ड।',
    errorQuick: 'त्वरित लॉगिन विफल।',
    owner: 'मालिक',
    staff: 'स्टाफ',
  },
};

export const Login: React.FC = () => {
  const { login } = useStore();
  const { lang } = useLanguage();
  const t = L[lang];
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const ok = login(username.trim().toLowerCase(), password);
    if (!ok) setError(t.errorInvalid);
  };

  const handleQuickLogin = (u: QuickUser) => {
    const ok = login(u.username, u.password);
    if (!ok) setError(t.errorQuick);
  };

  return (
    <div className="min-h-screen bg-light-surface flex items-center justify-center px-4">
      <div className="w-full max-w-sm space-y-6">
        {/* Brand */}
        <div className="flex flex-col items-center gap-3">
          <div className="w-14 h-14 rounded-xl bg-light-primary flex items-center justify-center text-light-on-primary">
            <BrandMark size={32} />
          </div>
          <div className="text-center">
            <h1 className="font-headline text-headline-sm text-light-on-surface">
              {COMPANY_INFO.shortName} Ledger
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
              {COMPANY_INFO.companyName}
            </p>
          </div>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 space-y-4 shadow-sm">
          <h2 className="font-headline text-title-md text-light-on-surface">{t.signIn}</h2>

          <div className="space-y-3">
            <div>
              <label className="block font-body text-label-md text-light-on-surface-variant mb-1" htmlFor="username">
                {t.username}
              </label>
              <input
                id="username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={e => { setUsername(e.target.value); setError(''); }}
                placeholder="e.g. vijay"
                className="w-full px-3 py-2 rounded-md border border-light-outline bg-light-surface font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/50 focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </div>
            <div>
              <label className="block font-body text-label-md text-light-on-surface-variant mb-1" htmlFor="password">
                {t.password}
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={e => { setPassword(e.target.value); setError(''); }}
                placeholder="••••••••"
                className="w-full px-3 py-2 rounded-md border border-light-outline bg-light-surface font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/50 focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </div>
          </div>

          {error && (
            <p className="font-body text-body-sm text-light-error">{error}</p>
          )}

          <button
            type="submit"
            className="w-full py-2.5 px-4 bg-light-primary text-light-on-primary font-headline text-label-lg rounded-md hover:opacity-90 transition-opacity"
          >
            {t.signIn}
          </button>
        </form>

        {/* Quick Login */}
        <div className="space-y-2">
          <p className="text-center font-body text-body-sm text-light-on-surface-variant">
            {t.quickLogin}
          </p>
          <div className="grid grid-cols-3 gap-2">
            {QUICK_USERS.map(u => (
              <button
                key={u.username}
                type="button"
                onClick={() => handleQuickLogin(u)}
                className={`flex flex-col items-center gap-1 py-3 px-2 rounded-lg border-2 font-body transition-opacity hover:opacity-80 ${u.color}`}
              >
                <span className="text-xl font-headline">{u.name[0]}</span>
                <span className="text-label-md font-semibold">{u.name}</span>
                <span className="text-body-xs">{u.role === 'owner' ? t.owner : t.staff}</span>
              </button>
            ))}
          </div>
          <p className="text-center font-body text-body-xs text-light-on-surface-variant/60">
            {t.hint}
          </p>
        </div>
      </div>
    </div>
  );
};

