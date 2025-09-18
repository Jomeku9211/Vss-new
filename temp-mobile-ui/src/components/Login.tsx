import React, { useState } from 'react';
import { LockIcon, UserIcon } from 'lucide-react';
interface LoginProps {
  onLogin: () => void;
}
export function Login({
  onLogin
}: LoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, you would validate credentials here
    onLogin();
  };
  return <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-gradient-to-b from-[#1A263B] to-[#25354C]">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-white font-['Poppins']">
            Stock Manager
          </h1>
          <p className="mt-2 text-[#7A8899]">Login to manage your inventory</p>
        </div>
        <div className="p-6 bg-white rounded-xl shadow-lg">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label htmlFor="username" className="block text-sm font-medium text-[#1A263B]">
                Username
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                  <UserIcon size={18} className="text-[#7A8899]" />
                </div>
                <input id="username" type="text" value={username} onChange={e => setUsername(e.target.value)} className="w-full py-3 pl-10 pr-3 border border-[#7A8899] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A263B]" placeholder="Enter your username" required />
              </div>
            </div>
            <div className="space-y-2">
              <label htmlFor="password" className="block text-sm font-medium text-[#1A263B]">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                  <LockIcon size={18} className="text-[#7A8899]" />
                </div>
                <input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full py-3 pl-10 pr-3 border border-[#7A8899] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A263B]" placeholder="Enter your password" required />
              </div>
            </div>
            <button type="submit" className="w-full py-3 font-medium text-white transition-colors rounded-lg bg-[#3BAF7A] hover:bg-[#2F9466] focus:outline-none focus:ring-2 focus:ring-[#3BAF7A] focus:ring-offset-2">
              Login
            </button>
          </form>
        </div>
      </div>
    </div>;
}