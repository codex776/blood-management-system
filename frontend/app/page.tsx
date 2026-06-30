"use client";

import Image from "next/image";
import Link from "next/link";
import LanguageSwitcher from "@/components/LanguageSwitcher";

export default function Home() {
  return (
    <div className="bg-background text-on-background font-body-md text-body-md antialiased overflow-x-hidden">
      {/* ─── NAVBAR ─── */}
      <nav className="fixed top-0 w-full z-50 bg-white/70 backdrop-blur-xl border-b border-white/20 shadow-sm">
        <div className="flex justify-between items-center w-full px-margin-mobile md:px-margin-desktop py-4 max-w-7xl mx-auto">
          <Link href="/" className="flex items-center gap-sm group">
            <div className="relative">
              <Image
                src="/logo.png"
                alt="Damu Salama Logo"
                width={36}
                height={36}
                className="w-9 h-9 rounded-full ring-2 ring-primary/20 group-hover:ring-primary/40 transition-all"
              />
            </div>
            <span className="font-headline-md text-headline-md font-bold text-primary tracking-tight">
              Damu Salama
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-lg">
            <Link className="text-on-surface-variant hover:text-primary transition-colors font-label-md" href="/how-it-works">How it Works</Link>
            <Link className="text-on-surface-variant hover:text-primary transition-colors font-label-md" href="/community">Community</Link>
            <Link className="text-on-surface-variant hover:text-primary transition-colors font-label-md" href="/support">Support</Link>
          </div>

          <div className="flex items-center gap-sm">
            <div className="hidden md:flex"><LanguageSwitcher /></div>
            <Link
              href="/register"
              className="bg-primary text-on-primary font-label-md text-label-md px-5 py-2.5 rounded-full shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all duration-200"
            >
              Donate Now
            </Link>
          </div>
        </div>
      </nav>

      {/* ─── HERO ─── */}
      <section className="relative w-full min-h-screen flex items-center">
        <div className="absolute inset-0">
          <Image
            src="/damu-hero.png"
            alt="Blood donation hero"
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-900/80 via-slate-900/50 to-slate-900/30" />
        </div>

        <div className="relative z-10 w-full max-w-7xl mx-auto px-margin-mobile md:px-margin-desktop py-32">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 mb-6 backdrop-blur-sm">
            <span className="material-symbols-outlined text-primary fill text-base">water_drop</span>
            <span className="text-white/80 font-label-md uppercase tracking-wider text-xs">Damu Salama — TZ Blood Network</span>
          </div>

          <h1 className="font-display-lg text-display-lg text-white leading-[1.1] mb-6 max-w-4xl">
            Your Blood Can Save{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-300 to-red-400">
              Three Lives
            </span>
          </h1>

          <p className="font-body-lg text-body-lg text-white/70 max-w-2xl mb-8 leading-relaxed">
            Tanzania&apos;s trusted blood management network. Connect with hospitals in need,
            track your impact, and become a hero in your community.
          </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href="/register"
                className="bg-primary text-on-primary font-headline-md text-label-md px-8 py-4 rounded-full shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition-all duration-300 flex items-center justify-center gap-2 group"
              >
                Become a Donor
                <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform">arrow_forward</span>
              </Link>
              <Link
                href="/login"
                className="bg-white/10 backdrop-blur-sm border border-white/30 text-white font-label-md text-label-md px-8 py-4 rounded-full hover:bg-white/20 transition-all duration-300 flex items-center justify-center gap-2"
              >
                Sign In
              </Link>
            </div>

            <div className="flex items-center gap-6 mt-8 text-sm text-white/50">
              <span className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-primary text-base">verified</span>
                Free Registration
              </span>
              <span className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-primary text-base">schedule</span>
                30-Min Process
              </span>
              <span className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-primary text-base">favorite</span>
                Save Lives
              </span>
            </div>
          </div>

        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent" />
      </section>

      {/* ─── STATS ─── */}
      <section className="relative z-10 -mt-16 pb-16">
        <div className="max-w-7xl mx-auto px-margin-mobile md:px-margin-desktop">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { icon: "water_drop", value: "10k+", label: "Active Donors", color: "text-primary", bg: "bg-primary/10" },
              { icon: "local_hospital", value: "50+", label: "Partner Hospitals", color: "text-error", bg: "bg-error/10" },
              { icon: "favorite", value: "25k+", label: "Lives Saved", color: "text-tertiary", bg: "bg-tertiary/10" },
              { icon: "map", value: "12", label: "Regions Covered", color: "text-secondary", bg: "bg-secondary/10" },
            ].map((stat, i) => (
              <div key={i} className="bg-white rounded-2xl p-6 shadow-lg shadow-slate-200/50 border border-slate-100 text-center hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300">
                <div className={`w-12 h-12 ${stat.bg} rounded-xl flex items-center justify-center mx-auto mb-3`}>
                  <span className={`material-symbols-outlined ${stat.color} fill text-2xl`}>{stat.icon}</span>
                </div>
                <div className={`text-3xl md:text-4xl font-display-lg font-bold ${stat.color} leading-none`}>{stat.value}</div>
                <div className="text-on-surface-variant font-label-sm uppercase tracking-wider mt-1.5">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── HOW IT WORKS ─── */}
      <section className="py-20 md:py-28 px-margin-mobile md:px-margin-desktop max-w-7xl mx-auto">
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 bg-primary/5 border border-primary/10 rounded-full px-4 py-1.5 mb-4">
            <span className="material-symbols-outlined text-primary text-sm">sync_alt</span>
            <span className="text-primary font-label-sm uppercase tracking-widest font-semibold">Process</span>
          </div>
          <h2 className="font-headline-lg text-headline-lg text-on-background">
            How <span className="text-primary">Damu Salama</span> Works
          </h2>
          <p className="text-on-surface-variant font-body-lg mt-3 max-w-2xl mx-auto">
            Three simple steps to start saving lives.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {[
            { num: "01", icon: "person_add", title: "Register", desc: "Create your account as a donor or institution in under 2 minutes. Free for all Tanzanians." },
            { num: "02", icon: "search_insights", title: "Connect", desc: "Hospitals request blood. Donors get instant notifications about urgent needs nearby." },
            { num: "03", icon: "favorite", title: "Donate & Save", desc: "Donate at a verified center. Track your impact and see lives you've helped save." },
          ].map((step, i) => (
            <div key={i} className="relative bg-white rounded-2xl p-8 border border-slate-100 shadow-md hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group">
              <span className="text-5xl font-display-lg font-black text-primary/5 absolute top-4 right-6 leading-none select-none">{step.num}</span>
              <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center mb-5">
                <span className="material-symbols-outlined text-primary text-2xl">{step.icon}</span>
              </div>
              <h3 className="font-headline-md text-headline-md text-on-surface mb-3">{step.title}</h3>
              <p className="text-on-surface-variant font-body-md leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ─── WHY DAMU SALAMA ─── */}
      <section className="py-20 md:py-28 bg-surface-container-low">
        <div className="max-w-7xl mx-auto px-margin-mobile md:px-margin-desktop">
          <div className="text-center mb-14">
            <div className="inline-flex items-center gap-2 bg-primary/5 border border-primary/10 rounded-full px-4 py-1.5 mb-4">
              <span className="material-symbols-outlined text-primary text-sm">verified</span>
              <span className="text-primary font-label-sm uppercase tracking-widest font-semibold">Why Choose Us</span>
            </div>
            <h2 className="font-headline-lg text-headline-lg text-on-background">
              Built for <span className="text-primary">Tanzania</span>
            </h2>
            <p className="text-on-surface-variant font-body-lg mt-3 max-w-2xl mx-auto">
              Every feature designed for Tanzanian hospitals, donors, and communities.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: "devices", title: "Real-Time Dashboard", desc: "Track donations, inventory, and demand from any device. Role-based access for all stakeholders." },
              { icon: "notifications_active", title: "SMS Alerts", desc: "Critical shortage alerts sent directly to donor phones. Instant mobilization when it counts." },
              { icon: "psychology", title: "AI Predictions", desc: "Machine learning forecasts regional blood demand, helping prevent shortages before they happen." },
            ].map((feat, i) => (
              <div key={i} className="bg-white rounded-2xl p-8 border border-slate-100 shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300">
                <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center mb-5">
                  <span className="material-symbols-outlined text-primary text-2xl">{feat.icon}</span>
                </div>
                <h3 className="font-headline-md text-headline-md text-on-surface mb-3">{feat.title}</h3>
                <p className="text-on-surface-variant font-body-md leading-relaxed">{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA ─── */}
      <section className="py-20 md:py-28 px-margin-mobile md:px-margin-desktop bg-primary">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="font-headline-lg text-headline-lg text-on-primary mb-5">
            Ready to Save Lives?
          </h2>
          <p className="font-body-lg text-body-lg text-on-primary/80 max-w-2xl mx-auto mb-8 leading-relaxed">
            Join thousands of Tanzanians already making a difference. Sign up in less than 2 minutes.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/register"
              className="bg-white text-primary font-headline-md text-label-md px-8 py-4 rounded-full shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all duration-300 flex items-center gap-2 group"
            >
              Become a Donor
              <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform">arrow_forward</span>
            </Link>
            <Link
              href="/how-it-works"
              className="border-2 border-white/30 text-on-primary font-label-md text-label-md px-8 py-4 rounded-full hover:bg-white/10 hover:border-white/50 transition-all duration-300"
            >
              Learn More
            </Link>
          </div>
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer className="bg-slate-900 text-white py-14">
        <div className="max-w-7xl mx-auto px-margin-mobile md:px-margin-desktop">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
            <div className="md:col-span-1">
              <div className="flex items-center gap-sm mb-4">
                <Image src="/logo.png" alt="Damu Salama" width={36} height={36} className="w-9 h-9 rounded-full ring-2 ring-primary/30" />
                <span className="font-headline-md text-headline-md font-bold text-white">Damu Salama</span>
              </div>
              <p className="text-slate-400 font-body-md leading-relaxed">
                Tanzania&apos;s trusted Blood Donor Management System.
              </p>
            </div>

            <div>
              <h4 className="font-label-md text-label-md text-white mb-5 uppercase tracking-wider font-semibold">Quick Links</h4>
              <ul className="space-y-3 text-slate-400 font-body-md">
                <li><Link href="/how-it-works" className="hover:text-white transition-colors">How it Works</Link></li>
                <li><Link href="/community" className="hover:text-white transition-colors">Community</Link></li>
                <li><Link href="/register" className="hover:text-white transition-colors">Register</Link></li>
                <li><Link href="/login" className="hover:text-white transition-colors">Login</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-label-md text-label-md text-white mb-5 uppercase tracking-wider font-semibold">Contact</h4>
              <ul className="space-y-3 text-slate-400 font-body-md">
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px] text-primary">mail</span>
                  <a href="mailto:sabinamwango@gmail.com" className="hover:text-white transition-colors">sabinamwango@gmail.com</a>
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px] text-primary">mail</span>
                  <a href="mailto:augustinomagnus@gmail.com" className="hover:text-white transition-colors">augustinomagnus@gmail.com</a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-label-md text-label-md text-white mb-5 uppercase tracking-wider font-semibold">Resources</h4>
              <ul className="space-y-3 text-slate-400 font-body-md">
                <li>
                  <a className="hover:text-white transition-colors flex items-center gap-1" href="https://www.moh.go.tz/" rel="noopener noreferrer" target="_blank">
                    Ministry of Health <span className="material-symbols-outlined text-[16px]">open_in_new</span>
                  </a>
                </li>
                <li><Link href="/support" className="hover:text-white transition-colors">Support</Link></li>
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-white/10 text-center text-slate-500 font-label-sm">
            &copy; 2026 Damu Salama (BDMS). All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
