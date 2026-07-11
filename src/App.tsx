/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { UserRole, DepartmentId } from './types';
import { DEPARTEMENTS } from './data/mockData';
import { UserProfileRecord, getStoredCurrentUser, saveStoredCurrentUser } from './lib/authStore';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import PublicPortal from './components/PublicPortal';
import AgentBackoffice from './components/AgentBackoffice';
import ChefDashboard from './components/ChefDashboard';
import NationalSupervision from './components/NationalSupervision';
import AdminPanel from './components/AdminPanel';
import LoginModal from './components/LoginModal';
import SignupModal from './components/SignupModal';
import PasswordChangeModal from './components/PasswordChangeModal';
import ProfileModal from './components/ProfileModal';
import ForgotPasswordModal from './components/ForgotPasswordModal';
import SaasPricingPortal from './components/SaasPricingPortal';
import Footer from './components/Footer';
import WhatsappFloatingButton from './components/WhatsappFloatingButton';
import { logPageVisit } from './lib/analyticsTracker';

export default function App() {
  const [currentDept, setCurrentDept] = useState<DepartmentId>('atlantique');
  const [currentUser, setCurrentUser] = useState<UserProfileRecord | null>(getStoredCurrentUser());
  const [currentRole, setCurrentRole] = useState<UserRole>(currentUser ? currentUser.role : 'usager');
  const [activeTab, setActiveTab] = useState<string>('accueil');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isSignupOpen, setIsSignupOpen] = useState(false);
  const [isForgotOpen, setIsForgotOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isSaasPricingOpen, setIsSaasPricingOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return (localStorage.getItem('oriane_theme') as 'light' | 'dark') || 'light';
  });

  const handleToggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    localStorage.setItem('oriane_theme', nextTheme);
  };

  const handleSelectRole = (role: UserRole) => {
    setCurrentRole(role);
    switch (role) {
      case 'usager': setActiveTab('accueil'); break;
      case 'agent': setActiveTab('dashboard_agent'); break;
      case 'chef': setActiveTab('dashboard_chef'); break;
      case 'direction_generale': setActiveTab('dashboard_national'); break;
      case 'admin': setActiveTab('admin_tenants'); break;
    }
  };

  const handleLoginSuccess = (user: UserProfileRecord) => {
    setCurrentUser(user);
    setCurrentRole(user.role);
    if (user.departement_id) {
      setCurrentDept(user.departement_id);
    }
    // Set default tab per role
    switch (user.role) {
      case 'usager': setActiveTab('espace_perso'); break;
      case 'agent': setActiveTab('dashboard_agent'); break;
      case 'chef': setActiveTab('dashboard_chef'); break;
      case 'direction_generale': setActiveTab('dashboard_national'); break;
      case 'admin': setActiveTab('admin_tenants'); break;
    }
  };

  const handleLogout = () => {
    saveStoredCurrentUser(null);
    setCurrentUser(null);
    setCurrentRole('usager');
    setActiveTab('accueil');
  };

  const handleTabSelect = (tab: string) => {
    const secureTabs = ['rendez_vous', 'espace_perso', 'suivi_dossier', 'messagerie', 'notifications', 'documents'];
    if (currentRole === 'usager' && secureTabs.includes(tab) && !currentUser) {
      // Prompt login for secure area
      setIsLoginOpen(true);
      return;
    }
    if (tab === 'saas_proforma' || tab === 'saas_proforma_dg' || tab === 'admin_saas') {
      setIsSaasPricingOpen(true);
      return;
    }
    setActiveTab(tab);
    logPageVisit(tab, tab, currentRole, currentDept);
  };

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-colors duration-200 ${theme === 'dark' ? 'bg-slate-950 text-slate-100 dark' : 'bg-slate-100 text-slate-900'} selection:bg-emerald-600 selection:text-white`}>
      <Navbar 
        currentDept={currentDept}
        onSelectDept={setCurrentDept}
        currentRole={currentRole}
        onSelectRole={handleSelectRole}
        currentUser={currentUser}
        onOpenLogin={() => setIsLoginOpen(true)}
        onOpenSignup={() => setIsSignupOpen(true)}
        onLogout={handleLogout}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onOpenProfile={() => setIsProfileOpen(true)}
        onToggleMobileSidebar={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
        activeTab={activeTab}
        onSelectTab={handleTabSelect}
      />

      <div className="flex flex-1 relative">
        <Sidebar 
          currentRole={currentRole}
          activeTab={activeTab}
          onSelectTab={handleTabSelect}
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
          isOpenMobile={isMobileSidebarOpen}
          onCloseMobile={() => setIsMobileSidebarOpen(false)}
          currentDept={currentDept}
          currentUser={currentUser}
        />

        <main className="flex-1 p-4 sm:p-6 md:p-8 max-w-7xl mx-auto overflow-y-auto">
          {currentRole === 'usager' && (
            <PublicPortal currentDept={currentDept} activeTab={activeTab} currentUser={currentUser} onRequireLogin={() => setIsLoginOpen(true)} />
          )}
          {currentRole === 'agent' && (
            <AgentBackoffice currentDept={currentDept} activeTab={activeTab} />
          )}
          {currentRole === 'chef' && (
            <ChefDashboard currentDept={currentDept} activeTab={activeTab} onOpenSaas={() => setIsSaasPricingOpen(true)} />
          )}
          {currentRole === 'direction_generale' && (
            <NationalSupervision currentDept={currentDept} activeTab={activeTab} onOpenSaas={() => setIsSaasPricingOpen(true)} />
          )}
          {currentRole === 'admin' && (
            <AdminPanel currentDept={currentDept} activeTab={activeTab} onOpenSaas={() => setIsSaasPricingOpen(true)} />
          )}
        </main>
      </div>

      <LoginModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        onLoginSuccess={handleLoginSuccess}
        onOpenSignup={() => setIsSignupOpen(true)}
        onOpenForgotPassword={() => setIsForgotOpen(true)}
      />

      <ForgotPasswordModal
        isOpen={isForgotOpen}
        onClose={() => setIsForgotOpen(false)}
        onBackToLogin={() => setIsLoginOpen(true)}
      />

      <SignupModal
        isOpen={isSignupOpen}
        onClose={() => setIsSignupOpen(false)}
        onOpenLogin={() => setIsLoginOpen(true)}
        onSignupSuccess={(user) => {
          setCurrentUser(user);
          setCurrentRole('usager');
          if (user.departement_id) setCurrentDept(user.departement_id);
          setActiveTab('espace_perso');
        }}
      />

      {currentUser && (
        <ProfileModal
          isOpen={isProfileOpen}
          onClose={() => setIsProfileOpen(false)}
          currentUser={currentUser}
          onUpdateSuccess={(updated) => setCurrentUser(updated)}
        />
      )}

      {currentUser && currentUser.must_change_password && (
        <PasswordChangeModal
          user={currentUser}
          onSuccess={(updated) => setCurrentUser(updated)}
        />
      )}

      <Footer currentDept={currentDept} theme={theme} currentUser={currentUser} />

      <SaasPricingPortal
        isOpen={isSaasPricingOpen}
        onClose={() => setIsSaasPricingOpen(false)}
        currentUser={currentUser}
      />

      <WhatsappFloatingButton 
        currentUser={currentUser} 
        currentDeptName={DEPARTEMENTS.find(d => d.id === currentDept)?.name || 'Atlantique'} 
      />
    </div>
  );
}

