import React, { useState } from 'react';
import { Shield, Eye, EyeOff, Lock, UserCheck } from 'lucide-react';
import CustomButton from '../shared/CustomButton';

interface LoginFormProps {
  onLogin: (role: 'admin' | 'police', userName: string) => void;
}

export default function LoginForm({ onLogin }: LoginFormProps) {
  const [role, setRole] = useState<'admin' | 'police'>('admin');
  const [username, setUsername] = useState('admin_central');
  const [password, setPassword] = useState('password123');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleRoleChange = (newRole: 'admin' | 'police') => {
    setRole(newRole);
    if (newRole === 'admin') {
      setUsername('admin_central');
    } else {
      setUsername('off_james_p');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onLogin(role, username);
    }, 600);
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#F1F5F9] px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
        {/* Banner with Sleek styling */}
        <div className="bg-slate-900 p-8 text-center text-slate-300 border-b border-slate-800">
          <div className="mx-auto w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center font-bold text-white text-2xl mb-3 shadow-md shadow-blue-500/20">
            VN
          </div>
          <h1 className="text-base font-bold text-white tracking-wider uppercase">VNPR SYSTEM</h1>
          <p className="text-[10px] opacity-60 uppercase tracking-widest mt-1">Vehicle Recognition Terminal v2.1</p>
        </div>

        {/* LoginForm Content */}
        <div className="p-8">
          {/* Tab Selector */}
          <div className="flex bg-slate-100 p-1 rounded-lg mb-6">
            <button
              type="button"
              onClick={() => handleRoleChange('admin')}
              className={`flex-1 py-2 text-xs font-bold rounded-md transition-all duration-150 uppercase tracking-wider ${
                role === 'admin'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              System Admin
            </button>
            <button
              type="button"
              onClick={() => handleRoleChange('police')}
              className={`flex-1 py-2 text-xs font-bold rounded-md transition-all duration-150 uppercase tracking-wider ${
                role === 'police'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Police Officer
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Username / Terminal ID
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <UserCheck className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  required
                  className="w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-lg text-xs bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 font-medium"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Security Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  className="w-full pl-9 pr-10 py-2.5 border border-slate-200 rounded-lg text-xs bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 font-medium"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <CustomButton
              type="submit"
              variant="secondary"
              className="w-full mt-6 py-3 uppercase tracking-wider text-[11px]"
              disabled={loading}
            >
              {loading ? 'Authenticating...' : `Sign In as ${role === 'admin' ? 'Administrator' : 'Police Officer'}`}
            </CustomButton>
          </form>

          {/* Quick info credentials */}
          <div className="mt-6 pt-4 border-t border-slate-100 text-center">
            <p className="text-[10px] text-slate-400 font-medium">
              Demo Mode: Just click sign in to continue with preloaded accounts.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
