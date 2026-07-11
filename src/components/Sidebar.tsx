import React from 'react';
import { DepartmentId, UserRole } from '../types';
import { DEPARTEMENTS } from '../data/mockData';
import { getStoredDepartments, UserProfileRecord } from '../lib/authStore';
import { 
  Home, 
  BookOpen, 
  Building, 
  Calendar, 
  MessageSquare, 
  PhoneCall, 
  BarChart3, 
  Users, 
  ShieldCheck, 
  Database, 
  Sparkles,
  Search,
  FileText,
  Activity,
  Layers,
  ChevronLeft,
  ChevronRight,
  X,
  Bell,
  Receipt,
  Award,
  Upload
} from 'lucide-react';

interface Props {
  currentRole: UserRole;
  activeTab: string;
  onSelectTab: (tab: string) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  currentDept: DepartmentId;
  currentUser?: UserProfileRecord | null;
}

export default function Sidebar({ 
  currentRole, 
  activeTab, 
  onSelectTab, 
  isCollapsed, 
  onToggleCollapse,
  isOpenMobile,
  onCloseMobile,
  currentDept,
  currentUser
}: Props) {
  const storedDepts = getStoredDepartments();
  const currentDeptObj = storedDepts.find(d => d.id === currentDept) || DEPARTEMENTS.find(d => d.id === currentDept) || DEPARTEMENTS[0];
  const rawDeptName = 'nom' in currentDeptObj ? currentDeptObj.nom : currentDeptObj.name;
  const cleanDeptName = rawDeptName
    .replace(/ORIANE\s+/i, '')
    .replace(/\s*\(.*?\)/g, '')
    .trim()
    .toUpperCase();
  const deptTitle = `DDESTFP-${cleanDeptName}`;

  const getNavCategories = () => {
    switch (currentRole) {
      case 'usager':
        return [
          {
            title: '📰 Information & Orientation',
            items: [
              { id: 'accueil', label: 'Accueil', icon: Home },
              { id: 'actualites', label: 'Actualités & Archives', icon: FileText },
              { id: 'annuaire', label: 'Annuaire des Établissements', icon: Building },
              { id: 'formations', label: 'Guide des Formations', icon: BookOpen },
            ]
          },
          {
            title: '⚙️ Démarches & Services',
            items: [
              { id: 'ai_assistant', label: 'Assistant IA ORIANE', icon: Sparkles },
              { id: 'televersement', label: '📤 Téléversement Pièces', icon: Upload },
              { id: 'suivi_dossier', label: '📊 Suivi & État Dossier', icon: Search },
              { id: 'messagerie_usager', label: '💬 Canal WhatsApp Usager', icon: MessageSquare },
              { id: 'rendez_vous', label: 'Prendre Rendez-vous', icon: Calendar },
            ]
          }
        ];
      case 'agent':
        return [
          {
            title: '🎯 Traitement & Appels',
            items: [
              { id: 'dashboard_agent', label: 'Tableau de Bord Agent', icon: Activity },
              { id: 'saisie_appel', label: 'Enregistrement Appel', icon: PhoneCall },
              { id: 'whatsapp_logs', label: 'Échange WhatsApp', icon: MessageSquare },
              { id: 'tracabilite_phase6', label: 'Traçabilité Globale', icon: Layers },
              { id: 'dossiers_usagers', label: 'Gestion des Dossiers', icon: Users },
              { id: 'agenda_agent', label: 'Agenda & Rappels', icon: Calendar },
            ]
          },
          {
            title: '📊 Suivi & Pilotage',
            items: [
              { id: 'gestion_publications', label: 'Gestion Publications', icon: FileText },
              { id: 'kpis_satisfaction', label: 'KPIs & Satisfaction', icon: BarChart3 },
              { id: 'rappels_auto', label: 'Rappels Automatiques', icon: Bell },
            ]
          }
        ];
      case 'chef':
        return [
          {
            title: '📈 Pilotage & Équipe',
            items: [
              { id: 'dashboard_chef', label: 'Pilotage & KPIs', icon: BarChart3 },
              { id: 'suivi_agents', label: 'Performance Équipe', icon: Users },
              { id: 'dossiers_souffrance', label: 'Dossiers en Souffrance', icon: Layers },
              { id: 'rapports', label: 'Génération Rapports', icon: FileText },
              { id: 'configuration_dept', label: 'Gestion des Agents', icon: Building },
              { id: 'gestion_publications', label: 'Gestion Publications', icon: FileText },
              { id: 'kpis_satisfaction_chef', label: 'Satisfaction & KPIs Équipe', icon: Award },
            ]
          },
          {
            title: '💎 Offre & Abonnements',
            items: [
              { id: 'saas_proforma', label: 'Abonnement SaaS & Devis', icon: Sparkles },
            ]
          }
        ];
      case 'direction_generale':
        return [
          {
            title: '🌐 Supervision Nationale',
            items: [
              { id: 'dashboard_national', label: 'Tableau de Bord National', icon: BarChart3 },
              { id: 'comparaison_depts', label: 'Comparaison Départements', icon: Layers },
              { id: 'cartographie_activite', label: 'Cartographie des Flux', icon: Activity },
              { id: 'rapport_ministere', label: 'Rapport Consolidé', icon: FileText },
            ]
          },
          {
            title: '💎 Offre & Abonnements',
            items: [
              { id: 'saas_proforma_dg', label: 'Abonnement SaaS & Devis', icon: Sparkles },
            ]
          }
        ];
      case 'admin':
        return [
          {
            title: '🛡️ Administration Système',
            items: [
              { id: 'admin_tenants', label: 'Gestion Départements', icon: Building },
              { id: 'admin_accounts', label: 'Comptes & Utilisateurs', icon: Users },
              { id: 'admin_compta', label: 'Comptabilité & Abonnements', icon: Receipt },
              { id: 'admin_supabase', label: 'Base de Données', icon: Database },
              { id: 'admin_securite', label: 'Sécurité & RLS', icon: ShieldCheck },
              { id: 'admin_logs', label: 'Journaux & Système', icon: Activity },
            ]
          },
          {
            title: '💎 Offre & Abonnements',
            items: [
              { id: 'admin_saas', label: 'Abonnement SaaS & Devis', icon: Sparkles },
              { id: 'admin_tarifs', label: 'Tarifs & Paramètres SaaS', icon: Receipt },
            ]
          }
        ];
      default:
        return [];
    }
  };

  const categories = getNavCategories();

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpenMobile && (
        <div 
          onClick={onCloseMobile}
          className="fixed inset-0 bg-slate-950/60 z-40 md:hidden backdrop-blur-sm"
        />
      )}

      {/* Sidebar container - sticky on desktop to prevent scrolling with main page */}
      <aside className={`
        fixed md:sticky md:top-[65px] md:h-[calc(100vh-65px)] inset-y-0 left-0 z-50 md:z-30
        bg-slate-900 text-slate-300 border-r border-slate-800 flex flex-col shrink-0 
        transition-all duration-300 shadow-2xl md:shadow-none
        ${isCollapsed ? 'md:w-20' : 'md:w-64'}
        ${isOpenMobile ? 'w-72 translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="p-4 border-b border-slate-800/80 flex items-center justify-between gap-2">
          {!isCollapsed && (
            <div className="overflow-hidden">
              <div className="text-[10px] uppercase tracking-widest text-emerald-400 font-semibold mb-0.5 truncate">
                Espace actif
              </div>
              <div className="font-semibold text-xs sm:text-sm text-white capitalize truncate">
                {currentRole === 'usager' && 'Portail Public Usager'}
                {currentRole === 'agent' && 'Back-Office SOSP'}
                {currentRole === 'chef' && 'Chef de Service (C/SOSP)'}
                {currentRole === 'direction_generale' && 'Direction Générale'}
                {currentRole === 'admin' && 'Administration MESTFP'}
              </div>
            </div>
          )}

          {/* Close mobile button */}
          <button 
            onClick={onCloseMobile}
            className="md:hidden text-slate-400 hover:text-white p-1"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Desktop collapse toggle button */}
          <button
            onClick={onToggleCollapse}
            className="hidden md:flex items-center justify-center w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            title={isCollapsed ? 'Déployer la barre latérale' : 'Réduire la barre latérale'}
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        <nav className="p-3 space-y-4 flex-1 overflow-y-auto">
          {categories.map((cat, catIdx) => (
            <div key={catIdx} className="space-y-1">
              {!isCollapsed && (
                <div className="px-3 py-1 text-[10px] font-bold text-emerald-400/90 uppercase tracking-wider">
                  {cat.title}
                </div>
              )}
              <div className="space-y-1">
                {cat.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        onSelectTab(item.id);
                        onCloseMobile();
                      }}
                      title={isCollapsed ? item.label : undefined}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-medium transition-all ${isActive ? 'bg-emerald-600 text-white shadow-xs font-semibold' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
                    >
                      <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-emerald-400'}`} />
                      {!isCollapsed && <span className="truncate">{item.label}</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {!isCollapsed && currentUser && (
          <div className="p-4 border-t border-slate-800 text-[11px] text-slate-500 bg-slate-950/40 hidden md:block">
            <div className="font-medium text-slate-400 mb-0.5">{deptTitle}</div>
            <p className="truncate">République du Bénin</p>
          </div>
        )}
      </aside>
    </>
  );
}
