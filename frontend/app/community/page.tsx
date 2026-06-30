"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";

export default function Community() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="bg-background text-on-background font-body-md text-body-md antialiased overflow-x-hidden min-h-screen flex flex-col">
      {/* TopNavBar */}
      <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-xl border-b border-surface-variant shadow-sm">
        <div className="flex justify-between items-center w-full px-4 md:px-8 py-4 max-w-7xl mx-auto">
          <Link href="/" className="flex items-center gap-2">
            <Image
              src="/logo.png"
              alt="BDMS Logo"
              width={32}
              height={32}
              className="w-8 h-8 rounded-full"
            />
            <span className="font-headline-md text-headline-md font-bold text-primary">
              BDMS
            </span>
          </Link>
          <div className="hidden md:flex items-center gap-6">
            <Link
              className="text-on-surface-variant hover:text-primary transition-colors duration-200 font-label-md text-label-md"
              href="/how-it-works"
            >
              How it Works
            </Link>
            <Link
              className="text-primary font-label-md text-label-md"
              href="/community"
            >
              Community
            </Link>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/" className="bg-primary text-on-primary font-label-md text-label-md px-4 py-2 rounded-full shadow-[0_0_12px_rgba(220,38,38,0.4)] hover:bg-secondary-container transition-colors duration-200">
              Home
            </Link>
            <button
              className="md:hidden p-2 text-on-surface-variant hover:text-primary transition-colors"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu"
            >
              <span className="material-symbols-outlined">{mobileMenuOpen ? "close" : "menu"}</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 top-[72px] z-40 bg-white/95 backdrop-blur-xl md:hidden">
          <div className="flex flex-col items-center gap-6 py-8 px-margin-mobile">
            <Link
              className="text-on-surface-variant hover:text-primary transition-colors font-label-md text-label-md"
              href="/how-it-works"
              onClick={() => setMobileMenuOpen(false)}
            >
              How it Works
            </Link>
            <Link
              className="text-on-surface-variant hover:text-primary transition-colors font-label-md text-label-md"
              href="/community"
              onClick={() => setMobileMenuOpen(false)}
            >
              Community
            </Link>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <main className="flex-grow pt-32 pb-16 px-4 md:px-8 max-w-7xl mx-auto w-full">
        <div className="text-center mb-16 animate-fade-in">
          <div className="inline-flex items-center gap-2 bg-secondary-container/30 border border-secondary/20 rounded-full px-4 py-1.5 mb-6">
            <span className="material-symbols-outlined text-secondary text-sm">group</span>
            <span className="text-secondary font-label-sm uppercase tracking-widest">Our Network</span>
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight mb-6">
            The Lifeline <span className="text-transparent bg-clip-text bg-gradient-to-r from-secondary to-primary">Community</span>
          </h1>
          <p className="text-lg md:text-xl text-slate-600 max-w-3xl mx-auto leading-relaxed">
            Join thousands of everyday heroes making a profound difference. Together, we are building a robust network to ensure nobody dies due to a lack of blood.
          </p>
        </div>

        {/* Community Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-20">
          <div className="bg-white p-6 rounded-2xl border border-surface-variant shadow-sm text-center hover:shadow-md transition-shadow">
            <div className="text-4xl font-black text-primary mb-2">10k+</div>
            <div className="text-slate-500 font-medium text-sm uppercase tracking-wider">Active Donors</div>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-surface-variant shadow-sm text-center hover:shadow-md transition-shadow">
            <div className="text-4xl font-black text-primary mb-2">50+</div>
            <div className="text-slate-500 font-medium text-sm uppercase tracking-wider">Hospitals</div>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-surface-variant shadow-sm text-center hover:shadow-md transition-shadow">
            <div className="text-4xl font-black text-primary mb-2">25k</div>
            <div className="text-slate-500 font-medium text-sm uppercase tracking-wider">Lives Impacted</div>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-surface-variant shadow-sm text-center hover:shadow-md transition-shadow">
            <div className="text-4xl font-black text-primary mb-2">12</div>
            <div className="text-slate-500 font-medium text-sm uppercase tracking-wider">Regions Active</div>
          </div>
        </div>

        {/* Community Events */}
        <h2 className="text-3xl font-bold text-slate-900 mb-8 text-center">Upcoming Blood Drives</h2>
        <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-white rounded-2xl overflow-hidden border border-surface-variant shadow-lg flex flex-col sm:flex-row group cursor-pointer hover:border-primary/50 transition-colors">
            <div className="bg-primary/10 p-6 flex flex-col justify-center items-center text-center sm:w-1/3 group-hover:bg-primary/20 transition-colors">
              <span className="text-primary font-bold text-lg uppercase tracking-wider">Oct</span>
              <span className="text-4xl font-black text-primary my-1">15</span>
              <span className="text-primary/80 font-medium text-sm">Dar es Salaam</span>
            </div>
            <div className="p-6 flex-1 flex flex-col justify-center">
              <h3 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-primary transition-colors">Muhimbili Central Drive</h3>
              <p className="text-slate-600 text-sm mb-4">Join our largest monthly drive at the national hospital. All blood types urgently needed.</p>
              <div className="flex items-center gap-2 text-sm font-semibold text-primary mt-auto">
                Register to attend <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl overflow-hidden border border-surface-variant shadow-lg flex flex-col sm:flex-row group cursor-pointer hover:border-primary/50 transition-colors">
            <div className="bg-secondary/10 p-6 flex flex-col justify-center items-center text-center sm:w-1/3 group-hover:bg-secondary/20 transition-colors">
              <span className="text-secondary font-bold text-lg uppercase tracking-wider">Oct</span>
              <span className="text-4xl font-black text-secondary my-1">22</span>
              <span className="text-secondary/80 font-medium text-sm">Dodoma</span>
            </div>
            <div className="p-6 flex-1 flex flex-col justify-center">
              <h3 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-secondary transition-colors">University Campus Run</h3>
              <p className="text-slate-600 text-sm mb-4">Special community event for students and faculty members. Refreshments provided.</p>
              <div className="flex items-center gap-2 text-sm font-semibold text-secondary mt-auto">
                Register to attend <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-surface-container-high py-8 border-t border-surface-variant mt-auto">
        <div className="max-w-7xl mx-auto px-4 md:px-8 text-center text-on-surface-variant font-label-sm">
          © 2026 BDMS (Blood Management System). All rights reserved.
        </div>
      </footer>
    </div>
  );
}
