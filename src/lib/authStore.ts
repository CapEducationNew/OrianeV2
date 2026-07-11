import { UserRole, DepartmentId, Publication, SatisfactionFeedback, RappelAutomatique } from '../types';
import { PUBLICATIONS_INITIALES, SATISFACTION_INITIALE, RAPPELS_INITIAUX } from '../data/mockData';

export interface DepartmentConfig {
  id: DepartmentId;
  nom: string;
  code: string;
  est_actif: boolean;
  date_activation: string;
}

export interface UserProfileRecord {
  id: string;
  email: string;
  role: UserRole;
  departement_id: DepartmentId | null; // NULL for admin and DG national
  nom: string;
  prenom: string;
  telephone: string;
  titre: string;
  structure?: string;
  created_by?: string;
  must_change_password: boolean;
  last_login?: string;
  password?: string; // stored for demo simulation
}

export const INITIAL_DEPARTEMENTS: DepartmentConfig[] = [
  { id: 'atlantique', nom: 'ORIANE Atlantique (Pilote)', code: 'ATL', est_actif: true, date_activation: '2026-01-15' },
  { id: 'oueme', nom: 'ORIANE Ouémé', code: 'OUE', est_actif: true, date_activation: '2026-03-01' },
  { id: 'littoral', nom: 'ORIANE Littoral', code: 'LIT', est_actif: false, date_activation: '' },
  { id: 'borgou', nom: 'ORIANE Borgou', code: 'BOR', est_actif: false, date_activation: '' },
  { id: 'zou', nom: 'ORIANE Zou', code: 'ZOU', est_actif: false, date_activation: '' },
];

export const INITIAL_PROFILES: UserProfileRecord[] = [
  {
    id: 'prof-admin',
    email: 'synnfourup@gmail.com',
    role: 'admin',
    departement_id: null,
    nom: 'GANDO',
    prenom: 'V. Isaïe Modeste',
    telephone: '+229 01 97 00 01',
    titre: 'Administrateur Principal ISKF',
    must_change_password: false,
    password: 'Is@ieModes205'
  },
  {
    id: 'prof-admin-2',
    email: 'admin.iskf@oriane.bj',
    role: 'admin',
    departement_id: null,
    nom: 'KOUASSI',
    prenom: 'Gildas',
    telephone: '+229 01 97 00 02',
    titre: 'Administrateur Adjoint ISKF',
    must_change_password: false,
    password: 'AdminPassword123'
  },
  {
    id: 'prof-dg',
    email: 'dg.enseignement@oriane.bj',
    role: 'direction_generale',
    departement_id: null,
    nom: 'GBAGUIDI',
    prenom: 'Bernadette',
    telephone: '+229 01 95 11 22',
    titre: 'Directrice Générale de l’Enseignement Secondaire et Technique',
    structure: 'Ministère MESTFP',
    must_change_password: false,
    password: 'DgPassword123'
  },
  {
    id: 'prof-chef-atl',
    email: 'chef.atlantique@oriane.bj',
    role: 'chef',
    departement_id: 'atlantique',
    nom: 'CHIDIKOFAN',
    prenom: 'Sylvain',
    telephone: '+229 01 96 22 33',
    titre: 'Chef de Service SOSP Atlantique',
    must_change_password: false,
    password: 'ChefPassword123'
  },
  {
    id: 'prof-agent-atl',
    email: 'agent.atlantique@oriane.bj',
    role: 'agent',
    departement_id: 'atlantique',
    nom: 'HOUNGBO',
    prenom: 'Clarisse',
    telephone: '+229 01 97 33 44',
    titre: 'Conseillère / Agent Call Center',
    created_by: 'chef.atlantique@oriane.bj',
    must_change_password: false,
    password: 'AgentPassword123'
  },
  {
    id: 'prof-usager',
    email: 'usager@gmail.com',
    role: 'usager',
    departement_id: 'atlantique',
    nom: 'AGOSSOU',
    prenom: 'Koffi Marc',
    telephone: '+229 01 97 12 34',
    titre: 'Élève',
    must_change_password: false,
    password: 'UserPassword123'
  }
];

// LocalStorage helpers
const STORAGE_KEY_PROFILES = 'oriane_profiles_v1';
const STORAGE_KEY_DEPT = 'oriane_departements_v1';
const STORAGE_KEY_CURRENT_USER = 'oriane_current_user_v1';

export function getStoredProfiles(): UserProfileRecord[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY_PROFILES);
    if (data) {
      const parsed: UserProfileRecord[] = JSON.parse(data);
      const adminExists = parsed.some(p => p.email === 'synnfourup@gmail.com');
      if (!adminExists) {
        parsed.unshift(INITIAL_PROFILES[0]);
        saveStoredProfiles(parsed);
      }
      return parsed;
    }
  } catch (e) {
    console.error(e);
  }
  return INITIAL_PROFILES;
}

export function saveStoredProfiles(profiles: UserProfileRecord[]) {
  try {
    localStorage.setItem(STORAGE_KEY_PROFILES, JSON.stringify(profiles));
  } catch (e) {
    console.error(e);
  }
}

export function getStoredDepartments(): DepartmentConfig[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY_DEPT);
    if (data) return JSON.parse(data);
  } catch (e) {
    console.error(e);
  }
  return INITIAL_DEPARTEMENTS;
}

export function saveStoredDepartments(depts: DepartmentConfig[]) {
  try {
    localStorage.setItem(STORAGE_KEY_DEPT, JSON.stringify(depts));
  } catch (e) {
    console.error(e);
  }
}

export function getStoredCurrentUser(): UserProfileRecord | null {
  try {
    const data = localStorage.getItem(STORAGE_KEY_CURRENT_USER);
    if (data) return JSON.parse(data);
  } catch (e) {
    console.error(e);
  }
  // Default to usager or logged out (null) so user experiences login prompt properly
  return null;
}

export function saveStoredCurrentUser(user: UserProfileRecord | null) {
  try {
    if (user) {
      localStorage.setItem(STORAGE_KEY_CURRENT_USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEY_CURRENT_USER);
    }
  } catch (e) {
    console.error(e);
  }
}

const STORAGE_KEY_PUBLICATIONS = 'oriane_publications_v1';

export function getStoredPublications(): Publication[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY_PUBLICATIONS);
    if (data) return JSON.parse(data);
  } catch (e) {
    console.error(e);
  }
  return PUBLICATIONS_INITIALES;
}

export function saveStoredPublications(pubs: Publication[]) {
  try {
    localStorage.setItem(STORAGE_KEY_PUBLICATIONS, JSON.stringify(pubs));
  } catch (e) {
    console.error(e);
  }
}

const STORAGE_KEY_SATISFACTION = 'oriane_satisfaction_v1';

export function getStoredSatisfaction(): SatisfactionFeedback[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY_SATISFACTION);
    if (data) return JSON.parse(data);
  } catch (e) {
    console.error(e);
  }
  return SATISFACTION_INITIALE;
}

export function saveStoredSatisfaction(feedbacks: SatisfactionFeedback[]) {
  try {
    localStorage.setItem(STORAGE_KEY_SATISFACTION, JSON.stringify(feedbacks));
  } catch (e) {
    console.error(e);
  }
}

const STORAGE_KEY_RAPPELS = 'oriane_rappels_v1';

export function getStoredRappels(): RappelAutomatique[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY_RAPPELS);
    if (data) return JSON.parse(data);
  } catch (e) {
    console.error(e);
  }
  return RAPPELS_INITIAUX;
}

export function saveStoredRappels(rappels: RappelAutomatique[]) {
  try {
    localStorage.setItem(STORAGE_KEY_RAPPELS, JSON.stringify(rappels));
  } catch (e) {
    console.error(e);
  }
}

