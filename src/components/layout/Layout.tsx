import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { MobileNav } from './MobileNav';
import type { StaffUser } from '../auth/StaffLoginScreen';

interface LayoutProps {
  children: React.ReactNode;
  currentUser?: StaffUser;
}

export const Layout: React.FC<LayoutProps> = ({ children, currentUser }) => {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Desktop Sidebar */}
      <Sidebar />

      {/* Mobile Drawer */}
      <MobileNav isOpen={mobileNavOpen} onClose={() => setMobileNavOpen(false)} />

      {/* Main Wrapper */}
      <div className="lg:pl-64 flex-1 flex flex-col min-w-0">
        <Header onOpenMobileNav={() => setMobileNavOpen(true)} currentUser={currentUser} />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>

        <footer className="bg-white border-t border-slate-200 py-4 px-6 text-center text-xs text-slate-500">
          MarkFlow — College Academic Mark Calculation &amp; Assessment System &copy; {new Date().getFullYear()}
        </footer>
      </div>
    </div>
  );
};
