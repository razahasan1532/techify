'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Terminal, LogOut, GraduationCap, UserPlus, LogIn } from 'lucide-react';
import { authAPI } from '@/lib/api';
import { User } from '@/lib/types';

export default function Navbar() {
  const router = useRouter();
  const [studentUser, setStudentUser] = useState<User | null>(null);

  useEffect(() => {
    setStudentUser(authAPI.getCurrentUser());
  }, []);

  const handleStudentLogout = () => {
    authAPI.logout();
    setStudentUser(null);
    router.push('/');
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-violet-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform">
            <Terminal className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight text-white flex items-center gap-1.5">
              Techify
              <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold uppercase tracking-wider border bg-indigo-500/10 text-indigo-400 border-indigo-500/30">
                Assessment
              </span>
            </span>
          </div>
        </Link>

        {/* User Navigation Links */}
        <nav className="flex items-center gap-2.5 sm:gap-4">
          <Link
            href="/#join"
            className="text-xs sm:text-sm text-zinc-400 hover:text-white transition-colors hidden md:block"
          >
            Take Test
          </Link>
          <Link
            href="/#languages"
            className="text-xs sm:text-sm text-zinc-400 hover:text-white transition-colors hidden md:block"
          >
            5 Languages
          </Link>
          <Link
            href="/#about"
            className="text-xs sm:text-sm text-zinc-400 hover:text-white transition-colors hidden md:block"
          >
            About
          </Link>
          <Link
            href="/#faq"
            className="text-xs sm:text-sm text-zinc-400 hover:text-white transition-colors hidden md:block"
          >
            FAQ
          </Link>

          {/* Student Portal Link if student is logged in */}
          {studentUser && (
            <Link
              href="/candidate"
              className="text-xs sm:text-sm text-indigo-400 hover:text-indigo-300 font-semibold transition-colors flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20"
            >
              <GraduationCap className="w-4 h-4" />
              Student Portal
            </Link>
          )}

          {/* If NOT logged in as Student */}
          {!studentUser ? (
            <div className="flex items-center gap-2 sm:gap-3">
              <Link
                href="/login"
                className="text-xs font-semibold px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-zinc-300 hover:text-white hover:bg-zinc-900 border border-transparent hover:border-zinc-800 transition-all flex items-center gap-1.5"
              >
                <LogIn className="w-3.5 h-3.5 text-zinc-400" />
                Sign In
              </Link>
              <Link
                href="/signup"
                className="text-xs font-semibold px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-md shadow-indigo-600/30 transition-all flex items-center gap-1.5"
              >
                <UserPlus className="w-3.5 h-3.5" />
                Student Sign Up
              </Link>
            </div>
          ) : (
            /* Student User Profile Avatar & Logout */
            <div className="flex items-center gap-3 pl-2 border-l border-zinc-800">
              <div className="flex items-center gap-2 text-xs sm:text-sm text-zinc-300">
                <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs border bg-indigo-600/20 border-indigo-500/30 text-indigo-300">
                  {studentUser.name.charAt(0).toUpperCase()}
                </div>
                <div className="hidden sm:flex flex-col">
                  <span className="font-semibold text-white leading-tight">{studentUser.name}</span>
                  <span className="text-[10px] text-zinc-500 uppercase">Student</span>
                </div>
              </div>

              <button
                onClick={handleStudentLogout}
                title="Student Sign Out"
                className="p-2 rounded-xl text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
