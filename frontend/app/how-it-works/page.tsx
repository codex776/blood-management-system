"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";

export default function HowItWorks() {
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
              className="text-primary font-label-md text-label-md"
              href="/how-it-works"
            >
              How it Works
            </Link>
            <Link
              className="text-on-surface-variant hover:text-primary transition-colors duration-200 font-label-md text-label-md"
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
          <div className="inline-flex items-center gap-2 bg-primary-container/20 border border-primary/20 rounded-full px-4 py-1.5 mb-6">
            <span className="material-symbols-outlined text-primary text-sm">info</span>
            <span className="text-primary font-label-sm uppercase tracking-widest">Process</span>
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight mb-6">
            How BDMS <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-error">Works</span>
          </h1>
          <p className="text-lg md:text-xl text-slate-600 max-w-3xl mx-auto leading-relaxed">
            Our platform connects donors with those in need seamlessly. Follow these simple steps to start making a life-saving impact in your community today.
          </p>
        </div>

        {/* Steps */}
        <div className="grid md:grid-cols-3 gap-8 relative before:absolute before:inset-0 before:ml-[50%] md:before:ml-0 md:before:top-1/2 md:before:-translate-y-1/2 md:before:h-1 md:before:w-full md:before:bg-surface-variant before:hidden md:before:block">
          {/* Step 1 */}
          <div className="relative bg-white border border-surface-variant rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2 z-10 group">
            <div className="w-16 h-16 bg-primary text-white rounded-full flex items-center justify-center text-2xl font-bold shadow-lg shadow-primary/30 mb-6 mx-auto md:mx-0 group-hover:scale-110 transition-transform">
              1
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-4 text-center md:text-left">Register</h3>
            <p className="text-slate-600 text-center md:text-left leading-relaxed">
              Create your account as a donor or an institution. It takes less than 2 minutes to join our life-saving network.
            </p>
          </div>

          {/* Step 2 */}
          <div className="relative bg-white border border-surface-variant rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2 z-10 group mt-8 md:mt-0">
            <div className="w-16 h-16 bg-primary text-white rounded-full flex items-center justify-center text-2xl font-bold shadow-lg shadow-primary/30 mb-6 mx-auto md:mx-0 group-hover:scale-110 transition-transform">
              2
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-4 text-center md:text-left">Find or Request</h3>
            <p className="text-slate-600 text-center md:text-left leading-relaxed">
              Hospitals can request specific blood types, while donors are notified of urgent needs in their local area immediately.
            </p>
          </div>

          {/* Step 3 */}
          <div className="relative bg-white border border-surface-variant rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2 z-10 group mt-8 md:mt-0">
            <div className="w-16 h-16 bg-primary text-white rounded-full flex items-center justify-center text-2xl font-bold shadow-lg shadow-primary/30 mb-6 mx-auto md:mx-0 group-hover:scale-110 transition-transform">
              3
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-4 text-center md:text-left">Save a Life</h3>
            <p className="text-slate-600 text-center md:text-left leading-relaxed">
              Complete your donation at a verified center. Track your impact and see how many lives you've helped save.
            </p>
          </div>
        </div>

        <div className="mt-20 text-center">
          <Link href="/register" className="inline-flex items-center gap-2 bg-slate-900 text-white px-8 py-4 rounded-full font-semibold hover:bg-slate-800 transition-colors shadow-xl hover:shadow-2xl">
            Join the Network
            <span className="material-symbols-outlined">arrow_forward</span>
          </Link>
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
