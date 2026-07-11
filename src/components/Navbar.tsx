import React, { useState } from 'react';
import { UserRole, DepartmentId, DepartmentInfo } from '../types';
import { DEPARTEMENTS } from '../data/mockData';
import { getSupabaseConfig } from '../lib/supabase';
import { UserProfileRecord } from '../lib/authStore';
import { Database, Shield, ChevronDown, User, Building2, Bell, Sparkles, CheckCircle2, AlertCircle, LogIn, LogOut, UserPlus, Sun, Moon, Settings, ShieldCheck, Mail, Menu } from 'lucide-react';
import SupabaseConfigModal from './SupabaseConfigModal';

interface Props {
  currentDept: DepartmentId;
  onSelectDept: (dept: DepartmentId) => void;
  currentRole: UserRole;
  onSelectRole: (role: UserRole) => void;
  currentUser: UserProfileRecord | null;
  onOpenLogin: () => void;
  onOpenSignup: () => void;
  onLogout: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenProfile: () => void;
  onToggleMobileSidebar: () => void;
  activeTab: string;
  onSelectTab: (tab: string) => void;
}

export default function Navbar({ 
  currentDept, 
  onSelectDept, 
  currentRole, 
  onSelectRole, 
  currentUser, 
  onOpenLogin, 
  onOpenSignup, 
  onLogout,
  theme,
  onToggleTheme,
  onOpenProfile,
  onToggleMobileSidebar,
  activeTab,
  onSelectTab
}: Props) {
  const [isSupabaseModalOpen, setIsSupabaseModalOpen] = useState(false);
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showDeptMenu, setShowDeptMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const supabaseConfig = getSupabaseConfig();

  const currentDepartmentObj = DEPARTEMENTS.find(d => d.id === currentDept) || DEPARTEMENTS[0];
  const isAdmin = currentUser?.role === 'admin';

  const getRoleLabel = (role: UserRole) => {
    switch (role) {
      case 'usager': return 'Portail Public (Usager)';
      case 'agent': return 'Agent SOSP';
      case 'chef': return 'Chef de Service';
      case 'direction_generale': return 'Direction Générale';
      case 'admin': return 'Administrateur';
    }
  };

  const getNavItemsForRole = () => {
    switch (currentRole) {
      case 'usager':
        return [
          { id: 'accueil', label: 'Accueil & Actualités' },
          { id: 'annuaire', label: 'Annuaire Établissements' },
          { id: 'formations', label: 'Guide des Formations' },
          { id: 'ai_assistant', label: 'Assistant IA ORIANE' },
          { id: 'rendez_vous', label: 'Prendre Rendez-vous' },
          { id: 'suivi_dossier', label: 'Suivi de mon Dossier' },
        ];
      case 'agent':
        return [
          { id: 'dashboard_agent', label: 'Tableau de Bord Agent' },
          { id: 'saisie_appel', label: 'Enregistrement Appel' },
          { id: 'whatsapp_logs', label: 'Échanges WhatsApp' },
          { id: 'dossiers_usagers', label: 'Gestion des Dossiers' },
          { id: 'agenda_agent', label: 'Agenda & Rappels' },
        ];
      case 'chef':
        return [
          { id: 'dashboard_chef', label: 'Pilotage & KPIs' },
          { id: 'suivi_agents', label: 'Performance Équipe' },
          { id: 'dossiers_souffrance', label: 'Dossiers en Souffrance' },
          { id: 'rapports', label: 'Génération Rapports' },
          { id: 'configuration_dept', label: 'Paramètres du Service' },
        ];
      case 'direction_generale':
        return [
          { id: 'dashboard_national', label: 'Tableau de Bord National' },
          { id: 'comparaison_depts', label: 'Comparaison Départements' },
          { id: 'cartographie_activite', label: 'Cartographie des Flux' },
          { id: 'rapport_ministere', label: 'Rapport Consolidé' },
        ];
      case 'admin':
        return [
          { id: 'admin_tenants', label: 'Gestion des Départements' },
          { id: 'admin_tarifs', label: 'Tarifs & Paramètres SaaS' },
          { id: 'admin_supabase', label: 'Base de Données Supabase' },
          { id: 'admin_securite', label: 'Sécurité & RLS' },
          { id: 'admin_logs', label: 'Journaux & Système' },
        ];
      default:
        return [];
    }
  };

  const navItems = getNavItemsForRole();

  return (
    <>
      <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-40 shadow-md">
        {/* Top institutional banner - ONLY FOR ADMIN */}
        {isAdmin && (
          <div className="bg-emerald-950/60 border-b border-emerald-900/40 px-4 py-1.5 text-xs text-emerald-200 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 truncate">
              <span className="font-semibold uppercase tracking-wider text-amber-400">BÉNIN</span>
              <span className="text-slate-400">|</span>
              <span className="truncate">Ministère des Enseignements Secondaire, Technique et de la Formation Professionnelle</span>
            </div>
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setIsSupabaseModalOpen(true)}
                className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium transition-colors ${supabaseConfig.isConnected ? 'bg-emerald-900/80 text-emerald-300 border border-emerald-700' : 'bg-amber-950/80 text-amber-300 border border-amber-700'}`}
              >
                <Database className="w-3.5 h-3.5" />
                <span>{supabaseConfig.isConnected ? 'Supabase Connecté' : 'Configurer Supabase'}</span>
                {supabaseConfig.isConnected ? <CheckCircle2 className="w-3 h-3 text-emerald-400" /> : <AlertCircle className="w-3 h-3 text-amber-400" />}
              </button>
              <span className="text-slate-400 hidden sm:inline">Plateforme ORIANE v1.0</span>
            </div>
          </div>
        )}

        {/* Main Header Navigation */}
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {/* Mobile Sidebar Toggle Button */}
            <button
              onClick={onToggleMobileSidebar}
              className="md:hidden p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
              title="Ouvrir le menu de navigation"
            >
              <Menu className="w-5 h-5 text-emerald-400" />
            </button>

            <div className="w-10 h-10 rounded-lg bg-emerald-700 flex items-center justify-center font-bold text-white shadow-inner tracking-tight text-lg border border-emerald-600 shrink-0">
              OR
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-base sm:text-lg tracking-tight text-white">ORIANE</h1>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-900/80 text-emerald-300 border border-emerald-800 font-semibold tracking-wide hidden sm:inline">
                  ORIentation Autonome et Numérique pour l'Education
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden md:block">Ministère des Enseignements Secondaire, Technique et de la Formation Professionnelle</p>
            </div>
          </div>



          <div className="flex items-center gap-2 sm:gap-3 relative">
            {/* Department selector & Role Switcher - ONLY FOR ADMIN */}
            {isAdmin && (
              <>
                {/* Department selector dropdown */}
                <div className="relative">
                  <button 
                    onClick={() => { setShowDeptMenu(!showDeptMenu); setShowRoleMenu(false); }}
                    className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 px-2.5 py-2 rounded-lg text-xs font-medium border border-slate-700 transition-colors"
                  >
                    <Building2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span className="font-semibold text-white truncate max-w-[100px] sm:max-w-none">{currentDepartmentObj.name}</span>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  </button>

                  {showDeptMenu && (
                    <div className="absolute right-0 mt-2 w-64 bg-slate-900 border border-slate-700 rounded-xl shadow-xl py-2 z-50">
                      <div className="px-3 py-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-800 mb-1">
                        Sélectionner l'instance
                      </div>
                      {DEPARTEMENTS.map((dept) => (
                        <button
                          key={dept.id}
                          onClick={() => { onSelectDept(dept.id); setShowDeptMenu(false); }}
                          className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-slate-800 transition-colors ${currentDept === dept.id ? 'text-emerald-400 font-semibold bg-emerald-950/40' : 'text-slate-300'}`}
                        >
                          <span>{dept.name}</span>
                          {dept.isPilot && <span className="text-[10px] bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded font-mono">Pilote</span>}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Role switcher dropdown */}
                <div className="relative hidden sm:block">
                  <button 
                    onClick={() => { setShowRoleMenu(!showRoleMenu); setShowDeptMenu(false); }}
                    className="flex items-center gap-1.5 bg-emerald-900/60 hover:bg-emerald-900 px-2.5 py-2 rounded-lg text-xs font-medium border border-emerald-700 text-emerald-200 transition-colors"
                  >
                    <User className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span className="font-semibold text-white">{getRoleLabel(currentRole)}</span>
                    <ChevronDown className="w-3.5 h-3.5 text-emerald-300" />
                  </button>

                  {showRoleMenu && (
                    <div className="absolute right-0 mt-2 w-60 bg-slate-900 border border-slate-700 rounded-xl shadow-xl py-2 z-50">
                      <div className="px-3 py-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-800 mb-1">
                        Changer de Profil Actif
                      </div>
                      {[
                        { role: 'usager' as UserRole, label: 'Portail Public (Usager)', desc: 'Élève, parent, citoyen' },
                        { role: 'agent' as UserRole, label: 'Agent SOSP / Call Center', desc: 'Saisie appels & WhatsApp' },
                        { role: 'chef' as UserRole, label: 'Chef de Service (C/SOSP)', desc: 'Pilotage Atlantique' },
                        { role: 'direction_generale' as UserRole, label: 'Direction Générale', desc: 'Supervision nationale' },
                        { role: 'admin' as UserRole, label: 'Administrateur ISKF', desc: 'Maintenance & configuration' },
                      ].map((item) => (
                        <button
                          key={item.role}
                          onClick={() => { onSelectRole(item.role); setShowRoleMenu(false); }}
                          className={`w-full text-left px-3 py-2 text-xs hover:bg-slate-800 transition-colors ${currentRole === item.role ? 'bg-emerald-950/60 text-emerald-300 font-medium border-l-2 border-emerald-500' : 'text-slate-300'}`}
                        >
                          <div className="font-semibold text-white">{item.label}</div>
                          <div className="text-[10px] text-slate-400">{item.desc}</div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}

            {/* Theme Toggle (Nuit / Clair) */}
            <button
              onClick={onToggleTheme}
              title={theme === 'dark' ? 'Passer en mode Clair' : 'Passer en mode Nuit'}
              className="flex items-center gap-1 bg-slate-800 hover:bg-slate-700 px-2.5 py-2 rounded-lg text-xs font-medium border border-slate-700 text-slate-300 transition-colors"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-indigo-400" />
              )}
            </button>

            {/* User Profile Menu / Auth status */}
            {currentUser ? (
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-2 bg-slate-800 border border-slate-700 hover:border-emerald-500 px-2.5 py-1.5 rounded-lg text-xs cursor-pointer transition-colors group"
                >
                  <div className="w-7 h-7 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center text-xs group-hover:scale-105 transition-transform shrink-0">
                    {currentUser.prenom[0]}{currentUser.nom[0]}
                  </div>
                  <div className="hidden lg:block text-left">
                    <div className="font-semibold text-white truncate max-w-[120px] group-hover:text-emerald-300 transition-colors">{currentUser.prenom} {currentUser.nom}</div>
                    <div className="text-[10px] text-emerald-400 truncate max-w-[120px]">{currentUser.titre}</div>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {/* User Profile Dropdown Menu */}
                {showUserMenu && (
                  <div className="absolute right-0 mt-2 w-64 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl py-2 z-50">
                    <div className="px-4 py-2.5 border-b border-slate-800">
                      <div className="font-bold text-white text-xs">{currentUser.prenom} {currentUser.nom}</div>
                      <div className="text-[11px] text-slate-400 truncate">{currentUser.email}</div>
                      <span className="mt-1 inline-block px-2 py-0.5 bg-emerald-950 text-emerald-400 border border-emerald-800 text-[10px] font-semibold rounded uppercase">
                        {currentUser.role}
                      </span>
                    </div>

                    <div className="py-1">
                      <button
                        onClick={() => { setShowUserMenu(false); onOpenProfile(); }}
                        className="w-full text-left px-4 py-2 text-xs text-slate-300 hover:bg-slate-800 flex items-center gap-2.5 transition-colors"
                      >
                        <Settings className="w-4 h-4 text-emerald-400" />
                        <span>Mon Profil & Mot de passe</span>
                      </button>

                      <button
                        onClick={() => { setShowUserMenu(false); setShowNotifications(!showNotifications); }}
                        className="w-full text-left px-4 py-2 text-xs text-slate-300 hover:bg-slate-800 flex items-center gap-2.5 transition-colors"
                      >
                        <Bell className="w-4 h-4 text-amber-400" />
                        <span>Notifications & Alertes</span>
                        <span className="ml-auto bg-amber-500/20 text-amber-300 text-[10px] px-1.5 py-0.2 rounded-full font-bold">2</span>
                      </button>
                    </div>

                    <div className="pt-1 border-t border-slate-800">
                      <button
                        onClick={() => { setShowUserMenu(false); onLogout(); }}
                        className="w-full text-left px-4 py-2 text-xs text-red-400 hover:bg-red-950/40 flex items-center gap-2.5 transition-colors font-medium"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Se déconnecter</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={onOpenLogin}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Connexion</span>
                </button>
                <button
                  onClick={onOpenSignup}
                  className="bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-emerald-700/60 px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors hidden sm:flex"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>S'inscrire</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Notifications modal/dropdown overlay if triggered */}
        {showNotifications && currentUser && (
          <div className="absolute right-4 top-16 w-80 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-4 z-50 text-xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div className="font-bold text-white flex items-center gap-2">
                <Bell className="w-4 h-4 text-amber-400" />
                <span>Notifications & Activités</span>
              </div>
              <button onClick={() => setShowNotifications(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>
            <div className="space-y-2">
              <div className="p-2.5 bg-slate-800/80 rounded-lg border border-slate-700/50 space-y-1">
                <div className="font-semibold text-emerald-400">Dossier SOSP Validé</div>
                <p className="text-slate-300 text-[11px]">Votre demande d'orientation a été traitée par le service Atlantique.</p>
                <span className="text-[9px] text-slate-500">Il y a 2 heures</span>
              </div>
              <div className="p-2.5 bg-slate-800/80 rounded-lg border border-slate-700/50 space-y-1">
                <div className="font-semibold text-amber-400">Sécurité Compte</div>
                <p className="text-slate-300 text-[11px]">Rappel : Vous pouvez modifier votre mot de passe à tout moment depuis votre profil.</p>
                <span className="text-[9px] text-slate-500">Hier</span>
              </div>
            </div>
          </div>
        )}
      </header>

      <SupabaseConfigModal 
        isOpen={isSupabaseModalOpen} 
        onClose={() => setIsSupabaseModalOpen(false)} 
      />
    </>
  );
}


