"use client";

import Link from "next/link";
import { useAuth } from "./AuthContext";

export default function Navbar() {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <header className="fixed top-0 left-0 w-full z-[60] flex justify-between items-center px-margin-desktop h-16 bg-surface/60 backdrop-blur-md border-b border-surface-variant/20 shadow-sm">
      <div className="flex items-center gap-md">
        <Link
          href="/"
          className="font-headline-md text-headline-md font-bold text-primary hover:opacity-80 transition-opacity"
        >
          Lifeline BDMS
        </Link>
      </div>

      {/* Center Search Input (Visual/Functional layout) */}
      <div className="flex-grow max-w-md mx-md hidden md:block">
        <div className="relative flex items-center">
          <span className="material-symbols-outlined absolute left-3 text-on-surface-variant text-[18px]">
            search
          </span>
          <input
            className="w-full bg-surface-container border-none rounded-full py-1.5 pl-10 pr-4 text-label-md font-label-md text-on-surface focus:ring-2 focus:ring-primary focus:outline-none transition-all placeholder:text-on-surface-variant/70"
            placeholder="Search details..."
            type="text"
          />
        </div>
      </div>

      {/* Right Icons */}
      <div className="flex items-center gap-sm">
        <Link
          href={user.role === "donor" ? "/donor/notifications" : "#"}
          className="w-10 h-10 rounded-full flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors cursor-pointer hover:bg-surface-variant/20 relative"
        >
          <span className="material-symbols-outlined">notifications</span>
          {/* Active notification indicator */}
          <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full"></span>
        </Link>
        
        <Link
          href="/support"
          className="w-10 h-10 rounded-full flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors cursor-pointer hover:bg-surface-variant/20"
        >
          <span className="material-symbols-outlined">settings</span>
        </Link>

        {/* User Profile Avatar */}
        <div className="flex items-center gap-2 ml-sm">
          <div className="w-10 h-10 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-bold border-2 border-surface-container-highest overflow-hidden">
            {user.profile_image ? (
              <img
                src={user.profile_image}
                alt="Profile"
                className="w-full h-full object-cover"
              />
            ) : (
              user.name.charAt(0).toUpperCase()
            )}
          </div>
          <div className="hidden lg:block text-left">
            <p className="font-label-md text-label-md font-bold text-on-surface truncate max-w-[120px]">
              {user.name}
            </p>
            <p className="font-label-sm text-label-sm text-on-surface-variant capitalize">
              {user.role.replace("-", " ")}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
