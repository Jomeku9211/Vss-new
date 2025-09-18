import React, { useState } from 'react';
import { Login } from './components/Login';
import { MainApp } from './components/MainApp';
export function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  return <div className="w-full min-h-screen bg-[#F5F7FA] font-['Inter',sans-serif]">
      {!isLoggedIn ? <Login onLogin={() => setIsLoggedIn(true)} /> : <MainApp />}
    </div>;
}