'use client';

import { useState } from 'react';
import Sidebar from '../../components/layout/Sidebar';
import MobileNav from '../../components/layout/MobileNav';
import LoginModal from '../../components/Auth/LoginModal';

export default function TabsLayout({ 
  children 
}: { 
  children: React.ReactNode 
}) {
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [activeTab, setActiveTab] = useState('pulse');

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-900">
      {/* Desktop */}
      <div className="hidden lg:flex">
        <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
        <main className="flex-1 ml-64">{children}</main>
      </div>

      {/* Mobile */}
      <div className="lg:hidden">
        <main className="pt-16">{children}</main>
        <MobileNav activeTab={activeTab} onTabChange={setActiveTab} />
      </div>

      <LoginModal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)} />
    </div>
  );
}