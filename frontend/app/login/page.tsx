"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "../../components/AuthContext";

export default function Login() {
  const router = useRouter();
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const success = await login(formData.email, formData.password);
    setIsSubmitting(false);

    if (!success) {
      setError("Invalid email address or password. Please try again.");
    }
  };

  return (
    <div className="bg-background text-on-surface min-h-screen flex flex-col font-body-md text-body-md bg-medical-pattern">
      <main className="flex-grow flex items-center justify-center p-margin-mobile md:p-margin-desktop">
        <div className="w-full max-w-4xl bg-surface-container-lowest rounded-xl shadow-sm border border-surface-variant overflow-hidden flex flex-col md:flex-row">
          {/* Left Branding/Visual Panel */}
          <div className="w-full md:w-5/12 bg-surface-container flex flex-col justify-between p-lg relative overflow-hidden group">
            <div className="absolute -top-24 -left-24 w-64 h-64 bg-primary-container rounded-full blur-3xl opacity-10"></div>
            <div className="relative z-10">
              <Link href="/" className="flex items-center gap-xs mb-xl">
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
              <h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface mb-md">
                Welcome Back to the Network
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant mb-lg">
                Log in to manage blood logistics, track donations, and ensure
                critical supplies reach those in need with precision.
              </p>
            </div>
            <div className="relative z-10 rounded-lg overflow-hidden h-48 w-full mt-auto hidden md:block">
              <div className="w-full h-full bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center group-hover:scale-105 transition-transform duration-700">
                <div className="text-center">
                  <span className="material-symbols-outlined text-6xl text-primary/30">water_drop</span>
                  <p className="text-on-surface-variant/40 font-label-sm mt-2">Damu Salama</p>
                </div>
              </div>
            </div>
          </div>
          {/* Right Login Form Panel */}
          <div className="w-full md:w-7/12 p-lg bg-surface-container-lowest flex flex-col justify-center">
            <div className="mb-md">
              <h3 className="font-headline-md text-headline-md text-on-surface mb-xs">
                Welcome Back
              </h3>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Enter your details to continue.
              </p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-md">
              <div className="grid grid-cols-1 gap-md">
                {/* Email */}
                <div className="col-span-1">
                  <label
                    className="block font-label-md text-label-md text-on-surface mb-xs"
                    htmlFor="email"
                  >
                    Email Address
                  </label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-tertiary">
                      mail
                    </span>
                    <input
                      className="w-full pl-10 pr-4 py-3 bg-surface rounded-t-lg border-x-0 border-t-0 border-b-2 border-surface-dim focus:ring-0 focus:border-primary transition-all font-body-md text-body-md text-on-surface placeholder-on-surface-variant/50"
                      id="email"
                      name="email"
                      placeholder="name@example.com"
                      required
                      type="email"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                    />
                  </div>
                </div>
                {error && (
                  <div className="col-span-1 p-3 bg-error-container text-on-error-container rounded-lg font-label-md text-label-md flex items-center gap-2 border border-error">
                    <span className="material-symbols-outlined text-[18px]">warning</span>
                    <span>{error}</span>
                  </div>
                )}
                {/* Password */}
                <div className="col-span-1">
                  <div className="flex justify-between items-center mb-xs">
                    <label
                      className="block font-label-md text-label-md text-on-surface"
                      htmlFor="password"
                    >
                      Password
                    </label>
                    <a
                      className="font-label-sm text-label-sm text-primary hover:underline"
                      href="#"
                    >
                      Forgot Password?
                    </a>
                  </div>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-tertiary">
                      lock
                    </span>
                    <input
                      className="w-full pl-10 pr-4 py-3 bg-surface rounded-t-lg border-x-0 border-t-0 border-b-2 border-surface-dim focus:ring-0 focus:border-primary transition-all font-body-md text-body-md text-on-surface placeholder-on-surface-variant/50"
                      id="password"
                      name="password"
                      placeholder="••••••••"
                      required
                      type="password"
                      value={formData.password}
                      onChange={(e) =>
                        setFormData({ ...formData, password: e.target.value })
                      }
                    />
                  </div>
                </div>
              </div>
              {/* Submit Button */}
              <div className="pt-sm mt-md border-t border-surface-variant/50">
                <button
                  className="w-full py-4 bg-primary-container text-on-primary font-headline-md text-label-md rounded-lg shadow-[0_4px_20px_-2px_rgba(220,38,38,0.4)] hover:bg-secondary-container transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  type="submit"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Logging in..." : "Login"}
                  <span className="material-symbols-outlined text-sm">
                    arrow_forward
                  </span>
                </button>
              </div>
            </form>
            {/* Register Link */}
            <div className="mt-lg text-center">
              <p className="font-body-md text-body-md text-on-surface-variant">
                Don&apos;t have an account?{" "}
                <Link
                  className="font-label-md text-label-md text-primary hover:underline ml-1"
                  href="/register"
                >
                  Register here
                </Link>
              </p>
            </div>
            {/* Back to Home */}
            <div className="mt-md text-center">
              <Link
                href="/"
                className="font-label-sm text-label-sm text-on-surface-variant hover:text-primary transition-colors inline-flex items-center gap-1"
              >
                <span className="material-symbols-outlined text-[16px]">arrow_back</span>
                Back to Home
              </Link>
            </div>
          </div>
        </div>
      </main>

      <style jsx global>{`
        .bg-medical-pattern {
          background-image: radial-gradient(#e0e3e5 1px, transparent 1px);
          background-size: 20px 20px;
        }
      `}</style>
    </div>
  );
}
