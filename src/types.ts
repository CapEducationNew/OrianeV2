export type UserRole = 'usager' | 'agent' | 'chef' | 'direction_generale' | 'admin';

export type DepartmentId = 'atlantique' | 'oueme' | 'littoral' | 'borgou' | 'zou';

export interface DepartmentInfo {
  id: DepartmentId;
  name: string;
  code: string;
  city: string;
  isPilot: boolean;
  phone: string;
  email: string;
}

export interface UserProfile {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  role: UserRole;
  departementId: DepartmentId;
  avatar?: string;
}

export interface Etablissement {
  id: string;
  departementId: DepartmentId;
  nom: string;
  type: 'Public' | 'Privé' | 'Technique et Professionnel';
  commune: string;
  filiereList: string[];
  capaciteAccueil: number;
  contact: string;
  description: string;
}

export interface FormationFiliere {
  id: string;
  code: string;
  nom: string;
  secteur: 'Industriel' | 'Tertiaire' | 'Agricole' | 'Artisanat';
  description: string;
  debouches: string[];
  conditionsAcces: string;
}

export interface Interaction {
  id: string;
  departementId: DepartmentId;
  dossierId?: string;
  usagerNom: string;
  usagerTelephone: string;
  canal: 'Appel Téléphonique' | 'WhatsApp' | 'Portail Web' | 'Visite Physique';
  motif: 'Information' | 'Prise de RDV' | 'Réclamation' | 'Orientation' | 'Inscription' | 'Autre';
  resume: string;
  statut: 'Nouveau' | 'En cours' | 'RDV pris' | 'Orienté' | 'Clôturé';
  agentNom: string;
  dateCreation: string;
  dateRappel?: string;
}

export interface DossierUsager {
  id: string;
  numeroDossier: string;
  departementId: DepartmentId;
  nom: string;
  prenom: string;
  telephone: string;
  email?: string;
  niveauActuel: string;
  serieSouhaitee: string;
  statut: 'Nouvelle demande' | 'En cours' | 'RDV pris' | 'Orientation proposée' | 'Affectation confirmée' | 'Clôturé';
  dateSoumission: string;
  dernierAgent?: string;
  notes: string;
}

export interface RendezVous {
  id: string;
  departementId: DepartmentId;
  dossierId?: string;
  usagerNom: string;
  telephone: string;
  dateHeure: string;
  motif: string;
  statut: 'En attente' | 'Confirmé' | 'Terminé' | 'Annélé';
  agentAssigne?: string;
}

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  isConnected: boolean;
}

export interface Publication {
  id: string;
  departementId: DepartmentId;
  titre: string;
  categorie: 'Orientation' | 'Inscriptions' | 'Calendrier' | 'Communiqués';
  contenu: string;
  dateDebut: string;
  dateFin: string;
  statut: 'Publié' | 'Archivé';
  auteur: string;
  pieceJointe?: string;
}

export interface SatisfactionFeedback {
  id: string;
  departementId: DepartmentId;
  dossierId?: string;
  usagerNom: string;
  agentNom: string;
  note: number;
  commentaire?: string;
  date: string;
}

export interface RappelAutomatique {
  id: string;
  departementId: DepartmentId;
  type: 'Rendez-vous' | 'Pièces complémentaires';
  usagerNom: string;
  telephone: string;
  message: string;
  dateProgrammee: string;
  statut: 'Programmé' | 'Envoyé avec succès' | 'Échec';
  canal: 'SMS' | 'WhatsApp';
}

