import { DepartmentInfo, Etablissement, FormationFiliere, DossierUsager, Interaction, RendezVous, Publication, SatisfactionFeedback, RappelAutomatique } from '../types';

export const DEPARTEMENTS: DepartmentInfo[] = [
  { id: 'atlantique', name: 'ORIANE Atlantique (Pilote)', code: 'ATL', city: 'Allada / Abomey-Calavi', isPilot: true, phone: '+229 01 21 38 00 00', email: 'contact@oriane-atlantique.bj' },
  { id: 'oueme', name: 'ORIANE Ouémé', code: 'OUE', city: 'Porto-Novo', isPilot: false, phone: '+229 01 22 21 00', email: 'contact@oriane-oueme.bj' },
  { id: 'littoral', name: 'ORIANE Littoral', code: 'LIT', city: 'Cotonou', isPilot: false, phone: '+229 01 21 31 00', email: 'contact@oriane-littoral.bj' },
  { id: 'borgou', name: 'ORIANE Borgou', code: 'BOR', city: 'Parakou', isPilot: false, phone: '+229 01 23 61 00', email: 'contact@oriane-borgou.bj' },
  { id: 'zou', name: 'ORIANE Zou', code: 'ZOU', city: 'Abomey', isPilot: false, phone: '+229 01 22 50 00', email: 'contact@oriane-zou.bj' },
];

export const ETABLISSEMENTS_INITIAL: Etablissement[] = [
  {
    id: 'eta-1',
    departementId: 'atlantique',
    nom: 'Lycée Technique et Professionnel d’Abomey-Calavi (LTPAC)',
    type: 'Technique et Professionnel',
    commune: 'Abomey-Calavi',
    filiereList: ['F3: Électrotechnique', 'F4: Génie Civil', 'G2: Techniques Quantitatives de Gestion', 'Mécanique Automobile'],
    capaciteAccueil: 1200,
    contact: '+229 01 97 00 11 00',
    description: 'Établissement public de référence dans l’Atlantique formant aux métiers industriels, du bâtiment et du tertiaire.'
  },
  {
    id: 'eta-2',
    departementId: 'atlantique',
    nom: 'Lycée Technique Coulibaly (LTC Cotonou / Atlantique limitrophe)',
    type: 'Technique et Professionnel',
    commune: 'Cotonou / Abomey-Calavi',
    filiereList: ['F1: Construction Mécanique', 'F2: Électronique', 'F3: Électrotechnique', 'Fabrication Mécanique'],
    capaciteAccueil: 1500,
    contact: '+229 01 21 30 45 00',
    description: 'Historique des lycées techniques du Bénin, doté de plateaux techniques modernes.'
  },
  {
    id: 'eta-3',
    departementId: 'atlantique',
    nom: 'Lycée Technique d’Allada',
    type: 'Technique et Professionnel',
    commune: 'Allada',
    filiereList: ['Agroalimentaire', 'F4: Génie Civil', 'G1: Techniques Secrétariat', 'Élevage et Végétal'],
    capaciteAccueil: 800,
    contact: '+229 01 95 44 33 00',
    description: 'Pôle d’excellence agricole et technique de l’Atlantique, favorisant l’insertion professionnelle rurale et urbaine.'
  },
  {
    id: 'eta-4',
    departementId: 'oueme',
    nom: 'Lycée Technique de Porto-Novo (LTPN)',
    type: 'Technique et Professionnel',
    commune: 'Porto-Novo',
    filiereList: ['F3: Électrotechnique', 'G2: Gestion', 'Informatique de Gestion', 'Menuiserie Bâtiment'],
    capaciteAccueil: 1400,
    contact: '+229 01 22 24 11',
    description: 'Grand établissement technique de la capitale.'
  },
  {
    id: 'eta-5',
    departementId: 'littoral',
    nom: 'Lycée Technique Commercial de Cotonou (LTCC)',
    type: 'Technique et Professionnel',
    commune: 'Cotonou',
    filiereList: ['G2: Comptabilité', 'G3: Techniques Commerciales', 'Informatique & Réseaux'],
    capaciteAccueil: 2000,
    contact: '+229 01 21 32 89',
    description: 'Référence nationale pour les formations tertiaires et administratives.'
  }
];

export const FORMATIONS_INITIALES: FormationFiliere[] = [
  {
    id: 'form-1',
    code: 'F3',
    nom: 'Électrotechnique',
    secteur: 'Industriel',
    description: 'Étude, installation, utilisation et maintenance des équipements électriques (installations industrielles, réseaux BT/HT, énergies renouvelables).',
    debouches: ['Technicien de maintenance électrique', 'Installateur solaire photovoltaïque', 'Chef d’équipe en électricité industrielle'],
    conditionsAcces: 'BEPC ou équivalent, bon niveau en mathématiques et physique-chimie.'
  },
  {
    id: 'form-2',
    code: 'F4',
    nom: 'Génie Civil (Bâtiment et Travaux Publics)',
    secteur: 'Industriel',
    description: 'Conception, calcul, dessin et suivi de réalisation d’ouvrages de bâtiment et d’infrastructures routières.',
    debouches: ['Dessinateur projeteur en BTP', 'Conducteur de travaux adjoint', 'Technicien de laboratoire géotechnique'],
    conditionsAcces: 'BEPC, aptitude en dessin technique et sciences physiques.'
  },
  {
    id: 'form-3',
    code: 'G2',
    nom: 'Techniques Quantitatives de Gestion (Comptabilité)',
    secteur: 'Tertiaire',
    description: 'Maîtrise de la comptabilité générale, analytique, de la fiscalité d’entreprise et de la gestion financière informatisée.',
    debouches: ['Assistant comptable', 'Aide-comptable en cabinet ou entreprise', 'Gestionnaire de stock'],
    conditionsAcces: 'BEPC, bonnes aptitudes en expression écrite et calcul numérique.'
  },
  {
    id: 'form-4',
    code: 'AGRO',
    nom: 'Transformation Agroalimentaire & Production',
    secteur: 'Agricole',
    description: 'Techniques de conservation, transformation des produits agricoles, contrôle qualité hygiène et sécurité alimentaire.',
    debouches: ['Technicien en industries agroalimentaires', 'Contrôleur qualité en unité de production', 'Entrepreneur agro-transformateur'],
    conditionsAcces: 'BEPC ou Certificat d’Études Agricoles.'
  }
];

export const DOSSIERS_INITIAUX: DossierUsager[] = [
  {
    id: 'dos-1',
    numeroDossier: 'ATL-2026-001',
    departementId: 'atlantique',
    nom: 'AGOSSOU',
    prenom: 'Koffi Marc',
    telephone: '+229 01 97 12 34',
    email: 'koffi.agossou@gmail.com',
    niveauActuel: 'Classe de 3ème',
    serieSouhaitee: 'F3: Électrotechnique',
    statut: 'En cours',
    dateSoumission: '2026-07-06 09:30',
    dernierAgent: 'M. CHIDIKOFAN (C/SOSP)',
    notes: 'Élève motivé, bon résultats en sciences physiques. Souhaite intégrer le LTP Abomey-Calavi.'
  },
  {
    id: 'dos-2',
    numeroDossier: 'ATL-2026-002',
    departementId: 'atlantique',
    nom: 'DOSSOU',
    prenom: 'Ahouéfa Mireille',
    telephone: '+229 01 95 88 77',
    email: 'mireille.dossou@yahoo.fr',
    niveauActuel: 'Classe de 3ème',
    serieSouhaitee: 'G2: Techniques Quantitatives de Gestion',
    statut: 'RDV pris',
    dateSoumission: '2026-07-07 11:15',
    dernierAgent: 'Agent Call Center ATL',
    notes: 'Demande de rendez-vous de conseil en orientation programmée pour le 10 juillet 2026.'
  },
  {
    id: 'dos-3',
    numeroDossier: 'ATL-2026-003',
    departementId: 'atlantique',
    nom: 'HOUNDJO',
    prenom: 'Codjo Jean',
    telephone: '+229 01 96 44 22',
    email: 'jean.houndjo@outlook.com',
    niveauActuel: 'BEPC obtenu',
    serieSouhaitee: 'F4: Génie Civil',
    statut: 'Orientation proposée',
    dateSoumission: '2026-07-05 14:00',
    dernierAgent: 'Conseiller SOSP Allada',
    notes: 'Dossier examiné, orientation recommandée vers le Lycée Technique d’Allada.'
  }
];

export const INTERACTIONS_INITIALES: Interaction[] = [
  {
    id: 'int-1',
    departementId: 'atlantique',
    dossierId: 'dos-1',
    usagerNom: 'AGOSSOU Koffi Marc',
    usagerTelephone: '+229 01 97 12 34',
    canal: 'Appel Téléphonique',
    motif: 'Orientation',
    resume: 'Appel entrant au Call Center DDESTFP Atlantique. Demande de renseignement sur les conditions d’accès à la filière F3 Électrotechnique au LTP Abomey-Calavi.',
    statut: 'En cours',
    agentNom: 'M. CHIDIKOFAN',
    dateCreation: '2026-07-06 09:30',
    dateRappel: '2026-07-12'
  },
  {
    id: 'int-2',
    departementId: 'atlantique',
    dossierId: 'dos-2',
    usagerNom: 'DOSSOU Ahouéfa Mireille',
    usagerTelephone: '+229 01 95 88 77',
    canal: 'WhatsApp',
    motif: 'Prise de RDV',
    resume: 'Échange WhatsApp. Le parent demande un entretien physique pour sa fille hésitante entre G2 et G3.',
    statut: 'RDV pris',
    agentNom: 'Agent Call Center ATL',
    dateCreation: '2026-07-07 11:15'
  }
];

export const RDV_INITIAUX: RendezVous[] = [
  {
    id: 'rdv-1',
    departementId: 'atlantique',
    dossierId: 'dos-2',
    usagerNom: 'DOSSOU Ahouéfa Mireille',
    telephone: '+229 01 95 88 77',
    dateHeure: '2026-07-10 10:00',
    motif: 'Conseil en orientation tertiaire (G2/G3)',
    statut: 'Confirmé',
    agentAssigne: 'M. CHIDIKOFAN (C/SOSP)'
  }
];

export const PUBLICATIONS_INITIALES: Publication[] = [
  {
    id: 'pub-1',
    departementId: 'atlantique',
    titre: 'Communiqué officiel : Lancement de la campagne d’orientation post-BEPC 2026',
    categorie: 'Communiqués',
    contenu: 'La DDESTFP Atlantique informe les parents d’élèves et candidats au BEPC que la campagne d’orientation vers l’enseignement technique et la formation professionnelle est ouverte. Les guichets d’accueil et la plateforme numérique ORIANE sont disponibles pour tout accompagnement.',
    dateDebut: '2026-07-01',
    dateFin: '2026-07-31',
    statut: 'Publié',
    auteur: 'Direction Départementale (DDESTFP Atlantique)',
    pieceJointe: 'Communique_Orientation_2026.pdf'
  },
  {
    id: 'pub-2',
    departementId: 'atlantique',
    titre: 'Calendrier des visites guidées des lycées techniques de l’Atlantique',
    categorie: 'Calendrier',
    contenu: 'Du 10 au 20 juillet 2026, les lycées techniques d’Abomey-Calavi, d’Allada et de Cotonou ouvrent leurs portes aux élèves de 3ème pour des sessions de découverte des plateaux techniques industriels et tertiaires.',
    dateDebut: '2026-07-03',
    dateFin: '2026-07-20',
    statut: 'Publié',
    auteur: 'M. CHIDIKOFAN (Chef Service SOSP)',
    pieceJointe: 'Calendrier_Portes_Ouvertes.pdf'
  },
  {
    id: 'pub-3',
    departementId: 'atlantique',
    titre: 'Guide pratique des filières industrielles et tertiaires prioritaires',
    categorie: 'Orientation',
    contenu: 'Découvrez les débouchés professionnels des séries F3 (Électrotechnique), F4 (Génie Civil) et G2 (Gestion). Ces filières bénéficient d’un taux d’insertion élevé dans le tissu économique béninois.',
    dateDebut: '2026-06-25',
    dateFin: '2026-08-15',
    statut: 'Publié',
    auteur: 'Cellule Pédagogique DDESTFP',
    pieceJointe: 'Guide_Filieres_2026.pdf'
  },
  {
    id: 'pub-4',
    departementId: 'atlantique',
    titre: 'Rappel : Pièces à fournir pour la confirmation des dossiers d’inscription',
    categorie: 'Inscriptions',
    contenu: 'Pour la finalisation des dossiers d’orientation et d’inscription dans les lycées techniques, veuillez préparer : extrait de naissance, relevé de notes du BEPC et certificat de visite médicale.',
    dateDebut: '2026-06-15',
    dateFin: '2026-06-30',
    statut: 'Archivé',
    auteur: 'Secrétariat Général DDESTFP'
  }
];

export const SATISFACTION_INITIALE: SatisfactionFeedback[] = [
  {
    id: 'sat-1',
    departementId: 'atlantique',
    dossierId: 'dos-1',
    usagerNom: 'KIKI Jean-Paul',
    agentNom: 'Agent SOSP Atlantique',
    note: 5,
    commentaire: 'Excellent accueil téléphonique et conseils très précis sur la série F3.',
    date: '2026-07-06 14:30'
  },
  {
    id: 'sat-2',
    departementId: 'atlantique',
    dossierId: 'dos-2',
    usagerNom: 'DOSSOU Ahouéfa Mireille',
    agentNom: 'M. CHIDIKOFAN (C/SOSP)',
    note: 4,
    commentaire: 'Bonne orientation, prise de RDV rapide.',
    date: '2026-07-07 10:00'
  }
];

export const RAPPELS_INITIAUX: RappelAutomatique[] = [
  {
    id: 'rap-1',
    departementId: 'atlantique',
    type: 'Rendez-vous',
    usagerNom: 'KIKI Jean-Paul',
    telephone: '+229 01 97 12 34',
    message: 'Rappel SOSP : Votre entretien d’orientation est programmé demain à 10h00 au bureau DDESTFP Atlantique.',
    dateProgrammee: '2026-07-09 08:00',
    statut: 'Envoyé avec succès',
    canal: 'WhatsApp'
  },
  {
    id: 'rap-2',
    departementId: 'atlantique',
    type: 'Pièces complémentaires',
    usagerNom: 'GBAGUIDI Marc',
    telephone: '+229 01 95 88 77',
    message: 'Rappel ORIANE : Il manque le certificat de visite médicale pour valider votre dossier n° DOS-2026-003.',
    dateProgrammee: '2026-07-09 09:30',
    statut: 'Programmé',
    canal: 'SMS'
  }
];


