"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "../../components/AuthContext";

export default function Register() {
  const router = useRouter();
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    role: "",
    password: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const errorData = await res.json();
        setError(errorData.detail || "Registration failed. Email might already be in use.");
        setIsSubmitting(false);
        return;
      }

      // Registration successful! Auto login
      const loginSuccess = await login(formData.email, formData.password);
      if (!loginSuccess) {
        router.push("/login");
      }
    } catch (err) {
      console.error("Registration error:", err);
      setError("Unable to connect to the server. Please verify the backend is running.");
      setIsSubmitting(false);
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
                Join the Lifeline Network
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant mb-lg">
                Create an account to start saving lives. Choose your role to
                access specialized tools.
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
          {/* Right Register Form Panel */}
          <div className="w-full md:w-7/12 p-lg bg-surface-container-lowest flex flex-col justify-center">
            <div className="mb-md">
              <h3 className="font-headline-md text-headline-md text-on-surface mb-xs">
                Create Account
              </h3>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Sign up to get started.
              </p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-md">
              <div className="grid grid-cols-1 gap-md">
                {error && (
                  <div className="col-span-1 p-3 bg-error-container text-on-error-container rounded-lg font-label-md text-label-md flex items-center gap-2 border border-error">
                    <span className="material-symbols-outlined text-[18px]">warning</span>
                    <span>{error}</span>
                  </div>
                )}
                {/* Full Name */}
                <div className="col-span-1">
                  <label
                    className="block font-label-md text-label-md text-on-surface mb-xs"
                    htmlFor="name"
                  >
                    Full Name
                  </label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-tertiary">
                      person
                    </span>
                    <input
                      className="w-full pl-10 pr-4 py-3 bg-surface rounded-t-lg border-x-0 border-t-0 border-b-2 border-surface-dim focus:ring-0 focus:border-primary transition-all font-body-md text-body-md text-on-surface placeholder-on-surface-variant/50"
                      id="name"
                      name="name"
                      placeholder="John Doe"
                      required
                      type="text"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                    />
                  </div>
                </div>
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
                {/* Phone */}
                <div className="col-span-1">
                  <label
                    className="block font-label-md text-label-md text-on-surface mb-xs"
                    htmlFor="phone"
                  >
                    Phone Number (Tanzania)
                  </label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-tertiary">
                      phone
                    </span>
                    <input
                      className="w-full pl-10 pr-4 py-3 bg-surface rounded-t-lg border-x-0 border-t-0 border-b-2 border-surface-dim focus:ring-0 focus:border-primary transition-all font-body-md text-body-md text-on-surface placeholder-on-surface-variant/50"
                      id="phone"
                      name="phone"
                      placeholder="+255 XXX XXX XXX"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                    />
                  </div>
                </div>
                {/* Role Selection */}
                <div className="col-span-1">
                  <label
                    className="block font-label-md text-label-md text-on-surface mb-xs"
                    htmlFor="role"
                  >
                    Select Role
                  </label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-tertiary">
                      badge
                    </span>
                    <select
                      className="w-full pl-10 pr-10 py-3 bg-surface rounded-t-lg border-x-0 border-t-0 border-b-2 border-surface-dim focus:ring-0 focus:border-primary transition-all font-body-md text-body-md text-on-surface appearance-none"
                      id="role"
                      name="role"
                      required
                      value={formData.role}
                      onChange={(e) =>
                        setFormData({ ...formData, role: e.target.value })
                      }
                    >
                      <option value="" disabled>
                        Choose your role...
                      </option>
                      <option value="donor">Blood Donor</option>
                      <option value="doctor">Medical Doctor (Hospital)</option>
                      <option value="lab-manager">Lab Manager</option>
                      <option value="lab-tech">Lab Technician</option>
                      <option value="zonal">Zonal Officer</option>
                    </select>
                    <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-tertiary pointer-events-none">
                      expand_more
                    </span>
                  </div>
                </div>
                {/* Password */}
                <div className="col-span-1">
                  <label
                    className="block font-label-md text-label-md text-on-surface mb-xs"
                    htmlFor="password"
                  >
                    Password
                  </label>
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
                  {isSubmitting ? "Registering..." : "Register"}
                  <span className="material-symbols-outlined text-sm">
                    person_add
                  </span>
                </button>
              </div>
            </form>
            {/* Login Link */}
            <div className="mt-lg text-center">
              <p className="font-body-md text-body-md text-on-surface-variant">
                Already have an account?{" "}
                <Link
                  className="font-label-md text-label-md text-primary hover:underline ml-1"
                  href="/login"
                >
                  Login here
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
