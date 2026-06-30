"use client";

import Navbar from "../../components/Navbar";
import Sidebar from "../../components/Sidebar";
import MobileBottomNav from "../../components/MobileBottomNav";

export default function LabManagerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background antialiased font-body-md text-body-md">
      <Navbar />
      <Sidebar />
      <MobileBottomNav />
      <main className="lg:ml-64 pt-[80px] min-h-screen bg-surface flex flex-col pb-16 lg:pb-0">
        {children}
      </main>
    </div>
  );
}
