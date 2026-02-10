
import React, { useState } from 'react';
import { Role, User } from '../types';

interface LoginProps {
  onLogin: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [role, setRole] = useState<Role>('Member');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }
    
    // Simulate authentication
    const mockUser: User = {
      email,
      role,
      name: email.split('@')[0].charAt(0).toUpperCase() + email.split('@')[0].slice(1),
    };
    onLogin(mockUser);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-overlay font-display">
      <div className="w-full max-w-[480px] bg-[#1c271f] rounded-xl shadow-2xl overflow-hidden border border-white/5 animate-in fade-in zoom-in duration-300">
        
        {/* Header section */}
        <div className="p-8 pb-4 flex flex-col items-center">
          <div className="mb-6 flex items-center justify-center bg-[#13ec5b]/20 w-16 h-16 rounded-full">
            <span className="material-symbols-outlined text-primary text-4xl">lock</span>
          </div>
          <div className="flex flex-col gap-2 text-center w-full">
            <h1 className="text-white text-3xl font-black leading-tight tracking-tight">Secure Login</h1>
            <p className="text-[#9db9a6] text-base font-normal">Admin-Managed Access Only</p>
          </div>
        </div>

        {/* Role Selector */}
        <div className="px-8 py-2">
          <div className="flex h-12 items-center justify-center rounded-lg bg-[#28392e] p-1">
            {(['Member', 'Trainer', 'Admin'] as Role[]).map((r) => (
              <button
                key={r}
                onClick={() => setRole(r)}
                className={`flex h-full grow items-center justify-center overflow-hidden rounded-lg px-2 text-sm font-semibold transition-all duration-200 ${
                  role === r 
                  ? 'bg-[#102216] text-white shadow-sm' 
                  : 'text-[#9db9a6] hover:text-white'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {/* Form section */}
        <form onSubmit={handleSignIn} className="px-8 py-4 flex flex-col gap-4">
          <div className="flex flex-col w-full">
            <label className="text-white text-sm font-medium pb-2">Email Address</label>
            <div className="relative">
              <input
                className="flex w-full rounded-lg text-white focus:outline-0 focus:ring-2 focus:ring-primary/50 border border-[#3b5443] bg-[#102216] h-12 placeholder:text-[#9db9a6]/50 px-4 text-base font-normal transition-all"
                placeholder="name@gym.com"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="flex flex-col w-full">
            <div className="flex justify-between items-center pb-2">
              <label className="text-white text-sm font-medium">Password</label>
              <button type="button" className="text-primary text-xs font-semibold hover:underline">Forgot password?</button>
            </div>
            <div className="relative">
              <input
                className="flex w-full rounded-lg text-white focus:outline-0 focus:ring-2 focus:ring-primary/50 border border-[#3b5443] bg-[#102216] h-12 placeholder:text-[#9db9a6]/50 px-4 text-base font-normal transition-all"
                placeholder="••••••••"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          {error && <p className="text-red-400 text-xs mt-1">{error}</p>}

          <button
            type="submit"
            className="mt-4 w-full h-12 bg-primary text-[#102216] font-bold text-lg rounded-lg hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
          >
            <span>Sign In</span>
            <span className="material-symbols-outlined">login</span>
          </button>
        </form>

        {/* Footer info */}
        <div className="px-8 py-6 border-t border-[#28392e] bg-[#102216]/50">
          <div className="flex gap-3 items-start">
            <span className="material-symbols-outlined text-primary text-xl mt-0.5">info</span>
            <p className="text-[#9db9a6] text-sm leading-relaxed">
              Access is restricted to registered members only. Please contact your administrator for credentials.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
