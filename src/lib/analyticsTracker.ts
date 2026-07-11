export interface PageVisitRecord {
  id: string;
  page_id: string;
  page_title: string;
  role: string;
  department_id?: string;
  timestamp: string;
  ip?: string;
}

const STORAGE_KEY = 'oriane_page_analytics';

const PAGE_TITLE_MAP: Record<string, string> = {
  'accueil': 'Portail Public - Accueil & Actualités Officielles',
  'formations': 'Guide des Formations MESTFP & Débouchés',
  'orientation': 'Module d’Orientation Scolaire & Professionnelle',
  'etablissements': 'Répertoire des Établissements & Collèges',
  'statistiques': 'Statistiques & Indicateurs Nationaux MESTFP',
  'televersement': 'Téléversement Pièces & Soumission Dossier Usager',
  'suivi_dossier': 'Suivi en Temps Réel de l’État des Dossiers',
  'rendez_vous': 'Prise de Rendez-vous en Ligne (Guichet)',
  'messagerie': 'Messagerie & Support Usager',
  'notifications': 'Centre de Notifications & Alertes',
  'documents': 'Documents Téléchargeables & Formulaires',
  'espace_perso': 'Espace Personnel Candidat / Usager',
  'dashboard_agent': 'Tableau de Bord Agent C/SOSP Départemental',
  'dashboard_chef': 'Tableau de Bord Chef de Service SOSP',
  'dashboard_national': 'Tableau de Bord Direction Générale (Vue Nationale)',
  'admin_tenants': 'Administration - Gestion des Départements & Tenants',
  'admin_accounts': 'Administration - Comptes Utilisateurs & Rôles',
  'admin_compta': 'Administration - Comptabilité, Facturation & Recettes',
  'admin_supabase': 'Administration - Modélisation PostgreSQL & RLS',
  'admin_securite': 'Administration - Sécurité & Mots de Passe',
  'admin_logs': 'Administration - Journaux Système & Analytics Décisionnel'
};

export function getStoredPageVisits(): PageVisitRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial: PageVisitRecord[] = [
        { id: 'v-1', page_id: 'accueil', page_title: PAGE_TITLE_MAP['accueil'], role: 'usager', timestamp: new Date(Date.now() - 3600000 * 2).toISOString(), ip: '192.168.1.10' },
        { id: 'v-2', page_id: 'formations', page_title: PAGE_TITLE_MAP['formations'], role: 'usager', timestamp: new Date(Date.now() - 3600000 * 1.5).toISOString(), ip: '192.168.1.22' },
        { id: 'v-3', page_id: 'televersement', page_title: PAGE_TITLE_MAP['televersement'], role: 'usager', department_id: 'atlantique', timestamp: new Date(Date.now() - 3600000).toISOString(), ip: '192.168.1.18' },
        { id: 'v-4', page_id: 'suivi_dossier', page_title: PAGE_TITLE_MAP['suivi_dossier'], role: 'usager', department_id: 'atlantique', timestamp: new Date(Date.now() - 1800000).toISOString(), ip: '192.168.1.18' },
        { id: 'v-5', page_id: 'dashboard_agent', page_title: PAGE_TITLE_MAP['dashboard_agent'], role: 'chef', department_id: 'atlantique', timestamp: new Date(Date.now() - 900000).toISOString(), ip: '192.168.1.15' },
      ];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function logPageVisit(pageId: string, pageTitle?: string, role: string = 'usager', deptId?: string) {
  // Asynchronous non-blocking logging for performance optimization
  setTimeout(() => {
    try {
      const visits = getStoredPageVisits();
      const title = pageTitle || PAGE_TITLE_MAP[pageId] || `Rubrique (${pageId})`;
      const newRecord: PageVisitRecord = {
        id: `vis-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        page_id: pageId,
        page_title: title,
        role: role,
        department_id: deptId,
        timestamp: new Date().toISOString(),
        ip: '192.168.1.' + Math.floor(Math.random() * 50 + 10)
      };
      visits.unshift(newRecord);
      if (visits.length > 250) visits.pop();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(visits));
    } catch (e) {
      console.error("Error logging page visit asynchronously:", e);
    }
  }, 0);
}
