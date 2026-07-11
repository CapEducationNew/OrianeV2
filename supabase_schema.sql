-- ==============================================================================
-- SYSTÈME ORIANE - SCHÉMA COMPLET SUPABASE (PRODUCTION-READY)
-- Ministère des Enseignements Secondaire, Technique et de la Formation Professionnelle
-- République du Bénin
-- ==============================================================================

-- 1. EXTENSIONS & CONFIGURATION
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. SUPPRESSION DES TABLES EXISTANTES (Ordre inverse des dépendances)
DROP TABLE IF EXISTS public.rendez_vous CASCADE;
DROP TABLE IF EXISTS public.interactions CASCADE;
DROP TABLE IF EXISTS public.dossiers_usagers CASCADE;
DROP TABLE IF EXISTS public.etablissements CASCADE;
DROP TABLE IF EXISTS public.formations CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;
DROP TABLE IF EXISTS public.departements CASCADE;

-- 3. TABLE DES DÉPARTEMENTS
CREATE TABLE public.departements (
    id VARCHAR(50) PRIMARY KEY,
    code VARCHAR(10) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    city VARCHAR(100) NOT NULL,
    is_pilot BOOLEAN DEFAULT FALSE,
    phone VARCHAR(30),
    email VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Insertion des départements pilotes et nationaux
INSERT INTO public.departements (id, code, name, city, is_pilot, phone, email) VALUES
('atlantique', 'ATL', 'Atlantique', 'Allada / Cotonou', TRUE, '+229 21 30 00 00', 'sosp.atlantique@enseignement.bj'),
('oueme', 'OUÉ', 'Ouémé', 'Porto-Novo', FALSE, '+229 20 21 00 00', 'sosp.oueme@enseignement.bj'),
('littoral', 'LIT', 'Littoral', 'Cotonou', FALSE, '+229 21 31 00 00', 'sosp.littoral@enseignement.bj'),
('borgou', 'BOR', 'Borgou', 'Parakou', FALSE, '+229 23 61 00 00', 'sosp.borgou@enseignement.bj'),
('zou', 'ZOU', 'Zou', 'Abomey', FALSE, '+229 22 50 00 00', 'sosp.zou@enseignement.bj');

-- 4. TABLE DES PROFILS UTILISATEURS (Liée à auth.users)
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    telephone VARCHAR(30),
    role VARCHAR(50) NOT NULL CHECK (role IN ('usager', 'agent', 'chef', 'direction_generale', 'admin')),
    departement_id VARCHAR(50) REFERENCES public.departements(id) DEFAULT 'atlantique',
    titre VARCHAR(150),
    must_change_password BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. TABLE DES ÉTABLISSEMENTS SCOLAIRES ET TECHNIQUES
CREATE TABLE public.etablissements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    departement_id VARCHAR(50) REFERENCES public.departements(id) NOT NULL,
    nom VARCHAR(200) NOT NULL,
    type VARCHAR(50) CHECK (type IN ('Public', 'Privé', 'Technique et Professionnel')) NOT NULL,
    commune VARCHAR(100) NOT NULL,
    filiere_list TEXT[] DEFAULT '{}',
    capacite_accueil INTEGER DEFAULT 150,
    contact VARCHAR(50),
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Insertion d'établissements de référence
INSERT INTO public.etablissements (departement_id, nom, type, commune, filiere_list, capacite_accueil, contact, description) VALUES
('atlantique', 'Lycée Technique d\'Abomey-Calavi (LTA)', 'Technique et Professionnel', 'Abomey-Calavi', ARRAY['Électrotechnique', 'Génie Civil', 'Maintenance Industrielle', 'Informatique'], 350, '+229 97 00 11 22', 'Établissement pilote de référence pour l\'enseignement technique et professionnel dans l\'Atlantique.'),
('atlantique', 'Lycée Béhanzin (Porto-Novo / Antenne)', 'Public', 'Abomey-Calavi', ARRAY['Séries Scientifiques (C & D)', 'Séries Littéraires (A1 & A2)'], 400, '+229 97 00 33 44', 'Grand lycée public offrant un enseignement secondaire général de haute qualité.'),
('oueme', 'Lycée Technique de Porto-Novo (LTPN)', 'Technique et Professionnel', 'Porto-Novo', ARRAY['Comptabilité', 'Secrétariat', 'Électronique', 'Construction'], 300, '+229 20 22 11 00', 'Pôle d\'excellence pour les filières tertiaires et industrielles dans l\'Ouémé.'),
('littoral', 'Lycée Technique Coulibly', 'Technique et Professionnel', 'Cotonou', ARRAY['Informatique de Gestion', 'Réseaux et Télécoms', 'Froid et Climatisation'], 450, '+229 21 32 44 55', 'Centre majeur de formation professionnelle au cœur de Cotonou.');

-- 6. TABLE DES FORMATIONS ET FILIÈRES
CREATE TABLE public.formations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50) NOT NULL UNIQUE,
    nom VARCHAR(200) NOT NULL,
    secteur VARCHAR(50) CHECK (secteur IN ('Industriel', 'Tertiaire', 'Agricole', 'Artisanat')) NOT NULL,
    description TEXT,
    debouches TEXT[] DEFAULT '{}',
    conditions_acces TEXT,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Insertion de formations phares
INSERT INTO public.formations (code, nom, secteur, description, debouches, conditions_acces) VALUES
('IND-ELEC', 'Électrotechnique et Énergies Renouvelables', 'Industriel', 'Formation aux métiers de l\'électricité industrielle, des installations solaires photovoltaïques et de la maintenance.', ARRAY['Électricien Industriel', 'Technicien Solaire', 'Chef d\'équipe maintenance'], 'Niveau 3ème ou équivalent, bon niveau en Physique-Chimie et Mathématiques.'),
('TER-COMP', 'Comptabilité et Gestion des Entreprises', 'Tertiaire', 'Maîtrise de la comptabilité générale, fiscale, de la paie et des outils de gestion informatisés.', ARRAY['Assistant Comptable', 'Gestionnaire de paie', 'Secrétaire comptable'], 'Niveau 3ème, aptitudes pour les chiffres et la rigueur administrative.'),
('AGR-TECH', 'Technproductions Végétales et Aménagement Rural', 'Agricole', 'Techniques modernes d\'agriculture durable, irrigation, gestion des exploitations et entrepreneuriat agricole.', ARRAY['Technicien Agricole', 'Conseiller en production', 'Entrepreneur Agri-Tech'], 'Goût pour le travail de terrain et les sciences de la vie.'),
('IND-INFO', 'Maintenance et Systèmes Informatiques', 'Industriel', 'Maintenance des équipements informatiques, réseaux locaux, administration de base et cybersécurité de premier niveau.', ARRAY['Technicien Support', 'Administrateur Réseau Junior', 'Développeur web débutant'], 'Curiosité pour l\'informatique et logique analytique.');

-- 7. TABLE DES DOSSIERS USAGERS (Demandes d'orientation, affectation, réclamation)
CREATE TABLE public.dossiers_usagers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    numero_dossier VARCHAR(50) NOT NULL UNIQUE,
    departement_id VARCHAR(50) REFERENCES public.departements(id) NOT NULL,
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    telephone VARCHAR(30) NOT NULL,
    email VARCHAR(255),
    niveau_actuel VARCHAR(100) NOT NULL,
    serie_souhaitee VARCHAR(200) NOT NULL,
    statut VARCHAR(50) CHECK (statut IN ('Nouvelle demande', 'En cours', 'RDV pris', 'Orientation proposée', 'Affectation confirmée', 'Clôturé')) DEFAULT 'Nouvelle demande',
    date_soumission TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    dernier_agent VARCHAR(150),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Insertion de dossiers d'exemple
INSERT INTO public.dossiers_usagers (numero_dossier, departement_id, nom, prenom, telephone, email, niveau_actuel, serie_souhaitee, statut, dernier_agent, notes) VALUES
('DOS-2026-001', 'atlantique', 'AGOSSOU', 'Koffi Marc', '+229 97 12 34 56', 'koffi.agossou@gmail.com', 'Classe de 3ème', 'Électrotechnique et Énergies Renouvelables', 'Orientation proposée', 'Agent Call Center SOSP', 'Excellent dossier en mathématiques et physique. Recommandé pour la filière technique.'),
('DOS-2026-002', 'atlantique', 'HOUEDANOU', 'Afiwa Sarah', '+229 96 45 78 12', 'sarah.houedanou@yahoo.fr', 'Classe de 3ème', 'Comptabilité et Gestion des Entreprises', 'En cours', 'Agent SOSP Atlantique', 'Demande d\'information sur les débouchés professionnels.'),
('DOS-2026-003', 'oueme', 'DOSSOU', 'Codjo Marius', '+229 95 88 77 66', 'marius.dossou@gmail.com', 'Classe de 3ème', 'Maintenance et Systèmes Informatiques', 'Nouvelle demande', NULL, 'Souhaite un rendez-vous téléphonique pour orientation.');

-- 8. TABLE DES INTERACTIONS (Appels SOSP, WhatsApp, Portail)
CREATE TABLE public.interactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    departement_id VARCHAR(50) REFERENCES public.departements(id) NOT NULL,
    dossier_id UUID REFERENCES public.dossiers_usagers(id) ON DELETE SET NULL,
    usager_nom VARCHAR(100) NOT NULL,
    usager_telephone VARCHAR(30) NOT NULL,
    canal VARCHAR(50) CHECK (canal IN ('Appel Téléphonique', 'WhatsApp', 'Portail Web', 'Visite Physique')) NOT NULL,
    motif VARCHAR(50) CHECK (motif IN ('Information', 'Prise de RDV', 'Réclamation', 'Orientation', 'Inscription', 'Autre')) NOT NULL,
    resume TEXT NOT NULL,
    statut VARCHAR(50) CHECK (statut IN ('Nouveau', 'En cours', 'RDV pris', 'Orienté', 'Clôturé')) DEFAULT 'Nouveau',
    agent_nom VARCHAR(150) NOT NULL,
    date_creation TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    date_rappel TIMESTAMPTZ
);

-- Insertion d'interactions d'exemple
INSERT INTO public.interactions (departement_id, usager_nom, usager_telephone, canal, motif, resume, statut, agent_nom) VALUES
('atlantique', 'Koffi Marc', '+229 97 12 34 56', 'Appel Téléphonique', 'Orientation', 'Appel entrant concernant les conditions d\'accès au Lycée Technique d\'Abomey-Calavi.', 'Orienté', 'Agent SOSP Atlantique'),
('atlantique', 'Afiwa Sarah', '+229 96 45 78 12', 'WhatsApp', 'Information', 'Demande de précision sur les pièces à fournir pour l\'inscription en filière tertiaire.', 'En cours', 'Superviseur SOSP');

-- 9. TABLE DES RENDEZ-VOUS (SOSP & Antennes)
CREATE TABLE public.rendez_vous (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    departement_id VARCHAR(50) REFERENCES public.departements(id) NOT NULL,
    dossier_id UUID REFERENCES public.dossiers_usagers(id) ON DELETE SET NULL,
    usager_nom VARCHAR(100) NOT NULL,
    telephone VARCHAR(30) NOT NULL,
    date_heure TIMESTAMPTZ NOT NULL,
    motif VARCHAR(255) NOT NULL,
    statut VARCHAR(50) CHECK (statut IN ('En attente', 'Confirmé', 'Terminé', 'Annélé')) DEFAULT 'En attente',
    agent_assigne VARCHAR(150),
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Insertion de RDV d'exemple
INSERT INTO public.rendez_vous (departement_id, usager_nom, telephone, date_heure, motif, statut, agent_assigne) VALUES
('atlantique', 'Koffi Marc', '+229 97 12 34 56', NOW() + INTERVAL '1 day', 'Entretien d\'orientation personnalisé', 'Confirmé', 'C/SOSP Atlantique');

-- ==============================================================================
-- 10. FONCTION ET TRIGGER DE SYNCHRONISATION AUTH -> PROFILES
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, nom, prenom, email, telephone, role, departement_id, titre, must_change_password)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'nom', 'Utilisateur'),
    COALESCE(NEW.raw_user_meta_data->>'prenom', 'Nouveau'),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'telephone', ''),
    COALESCE(NEW.raw_user_meta_data->>'role', 'usager'),
    COALESCE(NEW.raw_user_meta_data->>'departement_id', 'atlantique'),
    COALESCE(NEW.raw_user_meta_data->>'titre', 'Citoyen / Usager'),
    FALSE
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Supprimer le trigger s'il existe déjà
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Créer le trigger sur auth.users
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ==============================================================================
-- 11. ACTIVATION DE LA SÉCURITÉ ROW LEVEL SECURITY (RLS) & POLITIQUES SÉCURISÉES
-- ==============================================================================

ALTER TABLE public.departements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.etablissements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.formations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dossiers_usagers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rendez_vous ENABLE ROW LEVEL SECURITY;

-- Politiques pour les départements (Lecture publique, écriture admin)
CREATE POLICY "Lecture publique des départements" ON public.departements FOR SELECT USING (true);
CREATE POLICY "Gestion admin départements" ON public.departements FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
);

-- Politiques pour les profils
CREATE POLICY "Lecture des profils par authentifiés" ON public.profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Mise à jour de son propre profil" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id);
CREATE POLICY "Gestion admin des profils" ON public.profiles FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'direction_generale'))
);

-- Politiques pour les établissements et formations (Lecture publique)
CREATE POLICY "Lecture publique établissements" ON public.etablissements FOR SELECT USING (true);
CREATE POLICY "Gestion admin établissements" ON public.etablissements FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'chef'))
);

CREATE POLICY "Lecture publique formations" ON public.formations FOR SELECT USING (true);
CREATE POLICY "Gestion admin formations" ON public.formations FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'direction_generale'))
);

-- Politiques pour les dossiers usagers (Filtrées par département ou rôle hiérarchique)
CREATE POLICY "Lecture dossiers par rôle ou département" ON public.dossiers_usagers FOR SELECT TO authenticated USING (
  EXISTS (
    SELECT 1 FROM public.profiles p 
    WHERE p.id = auth.uid() 
    AND (
      p.role IN ('admin', 'direction_generale') 
      OR (p.role IN ('chef', 'agent') AND p.departement_id = dossiers_usagers.departement_id)
      OR p.email = dossiers_usagers.email
    )
  )
);

CREATE POLICY "Insertion dossiers authentifiés" ON public.dossiers_usagers FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Mise à jour dossiers par agents et admins" ON public.dossiers_usagers FOR UPDATE TO authenticated USING (
  EXISTS (
    SELECT 1 FROM public.profiles p 
    WHERE p.id = auth.uid() 
    AND (p.role IN ('admin', 'chef', 'agent'))
  )
);

-- Politiques pour les interactions
CREATE POLICY "Lecture interactions par département" ON public.interactions FOR SELECT TO authenticated USING (
  EXISTS (
    SELECT 1 FROM public.profiles p 
    WHERE p.id = auth.uid() 
    AND (p.role IN ('admin', 'direction_generale') OR p.departement_id = interactions.departement_id)
  )
);

CREATE POLICY "Gestion interactions par agents et admins" ON public.interactions FOR ALL TO authenticated USING (
  EXISTS (
    SELECT 1 FROM public.profiles p 
    WHERE p.id = auth.uid() 
    AND p.role IN ('admin', 'chef', 'agent')
  )
);

-- Politiques pour les rendez-vous
CREATE POLICY "Lecture rendez-vous par département" ON public.rendez_vous FOR SELECT TO authenticated USING (
  EXISTS (
    SELECT 1 FROM public.profiles p 
    WHERE p.id = auth.uid() 
    AND (p.role IN ('admin', 'direction_generale') OR p.departement_id = rendez_vous.departement_id)
  )
);

CREATE POLICY "Gestion rendez-vous par agents et admins" ON public.rendez_vous FOR ALL TO authenticated USING (
  EXISTS (
    SELECT 1 FROM public.profiles p 
    WHERE p.id = auth.uid() 
    AND (p.role IN ('admin', 'chef', 'agent'))
  )
);

-- ==============================================================================
-- 12. CRÉATION DU COMPTE ADMINISTRATEUR PRINCIPAL DANS AUTH.USERS
-- Note : L'insertion directe dans auth.users nécessite les droits superuser (postgres).
-- Si exécuté depuis l'interface SQL Editor Supabase, la fonction ci-dessous crée l'admin.
-- ==============================================================================
DO $$
DECLARE
  admin_uid UUID := uuid_generate_v4();
  existing_user_id UUID;
BEGIN
  SELECT id INTO existing_user_id FROM auth.users WHERE email = 'synnfourup@gmail.com';
  
  IF existing_user_id IS NULL THEN
    INSERT INTO auth.users (
      id,
      instance_id,
      email,
      encrypted_password,
      email_confirmed_at,
      raw_app_meta_data,
      raw_user_meta_data,
      created_at,
      updated_at,
      confirmation_token,
      recovery_token
    ) VALUES (
      admin_uid,
      '00000000-0000-0000-0000-000000000000',
      'synnfourup@gmail.com',
      crypt('AdminPass2026!', gen_salt('bf')),
      NOW(),
      '{"provider":"email","providers":["email"]}',
      '{"nom":"ADMINISTRATEUR","prenom":"Principal ISKF","role":"admin","departement_id":"atlantique","titre":"Administrateur Système ISKF","telephone":"+229 97 00 00 00"}',
      NOW(),
      NOW(),
      '',
      ''
    );
    
    INSERT INTO public.profiles (id, nom, prenom, email, telephone, role, departement_id, titre, must_change_password)
    VALUES (
      admin_uid,
      'ADMINISTRATEUR',
      'Principal ISKF',
      'synnfourup@gmail.com',
      '+229 97 00 00 00',
      'admin',
      'atlantique',
      'Administrateur Système ISKF',
      FALSE
    )
    ON CONFLICT (id) DO UPDATE SET
      role = 'admin',
      departement_id = 'atlantique';
  ELSE
    UPDATE public.profiles 
    SET role = 'admin', departement_id = 'atlantique', titre = 'Administrateur Système ISKF'
    WHERE id = existing_user_id;
  END IF;
END $$;
