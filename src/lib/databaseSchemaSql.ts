export const SUPABASE_PHASE1_SQL_SCHEMA = `
-- =====================================================================
-- ORIANE ATLANTIQUE / MESTFP - SUPABASE PRODUCTION SQL SCHEMA & RLS
-- Phase 1 : Modélisation de la Base de Données & Sécurité RLS (Mise à jour complète)
-- =====================================================================

-- 1. Table des Départements (Tenants)
CREATE TABLE IF NOT EXISTS public.departements (
    id VARCHAR(50) PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    code VARCHAR(10) NOT NULL UNIQUE,
    est_actif BOOLEAN DEFAULT TRUE,
    date_activation DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 2. Table des Profils Utilisateurs (Liaison Supabase Auth & Rôles)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email VARCHAR(255) NOT NULL UNIQUE,
    role VARCHAR(50) NOT NULL CHECK (role IN ('admin', 'direction_generale', 'chef', 'agent', 'usager')),
    departement_id VARCHAR(50) REFERENCES public.departements(id),
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    telephone VARCHAR(30),
    titre VARCHAR(150),
    structure VARCHAR(150),
    must_change_password BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 3. Table des Dossiers Usagers & Inscriptions (Multi-tenant avec numero_dossier)
CREATE TABLE IF NOT EXISTS public.dossiers_usagers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    numero_dossier VARCHAR(50) NOT NULL UNIQUE,
    departement_id VARCHAR(50) NOT NULL REFERENCES public.departements(id),
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL,
    telephone VARCHAR(30) NOT NULL,
    niveau_actuel VARCHAR(100) NOT NULL,
    serie_souhaitee VARCHAR(100) NOT NULL,
    statut VARCHAR(50) DEFAULT 'Nouvelle demande',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 4. Table des Statistiques & Trafic des Pages (Analytics pour Décisionnel)
CREATE TABLE IF NOT EXISTS public.page_analytics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    page_id VARCHAR(100) NOT NULL,
    page_title VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL,
    departement_id VARCHAR(50) REFERENCES public.departements(id),
    ip VARCHAR(50),
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 5. Table des Factures & Abonnements SaaS (TVA 18%)
CREATE TABLE IF NOT EXISTS public.invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reference VARCHAR(50) NOT NULL UNIQUE,
    client_name VARCHAR(150) NOT NULL,
    plan_id VARCHAR(50) NOT NULL,
    frequency VARCHAR(20) NOT NULL,
    amount_paid NUMERIC(12, 2) NOT NULL,
    status VARCHAR(50) DEFAULT 'En attente de validation',
    payment_method VARCHAR(50) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 6. Tables Module WhatsApp Pro & Base de Connaissances FAQ (Phases à venir)
CREATE TABLE IF NOT EXISTS public.whatsapp_conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    departement_id VARCHAR(50) NOT NULL REFERENCES public.departements(id),
    usager_nom VARCHAR(100) NOT NULL,
    telephone VARCHAR(30) NOT NULL,
    dernier_message TEXT,
    statut VARCHAR(50) DEFAULT 'Actif',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.whatsapp_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID REFERENCES public.whatsapp_conversations(id) ON DELETE CASCADE,
    expediteur VARCHAR(20) NOT NULL CHECK (expediteur IN ('usager', 'agent', 'bot')),
    contenu TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.knowledge_base_faq (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    question TEXT NOT NULL,
    reponse TEXT NOT NULL,
    categorie VARCHAR(100) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- =====================================================================
-- ACTIVATION DE LA SÉCURITÉ ROW LEVEL SECURITY (RLS)
-- =====================================================================

ALTER TABLE public.departements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dossiers_usagers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.page_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.whatsapp_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.whatsapp_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_base_faq ENABLE ROW LEVEL SECURITY;

-- Politiques RLS : Isolation par département pour les Chefs et Agents
CREATE POLICY "Isolation Départements Dossiers" ON public.dossiers_usagers
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE profiles.id = auth.uid()
            AND (profiles.role IN ('admin', 'direction_generale') OR profiles.departement_id = dossiers_usagers.departement_id)
        )
    );

CREATE POLICY "Isolation Départements Analytics" ON public.page_analytics
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE profiles.id = auth.uid()
            AND (profiles.role IN ('admin', 'direction_generale') OR profiles.departement_id = page_analytics.departement_id)
        )
    );

CREATE POLICY "Isolation Départements WhatsApp" ON public.whatsapp_conversations
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE profiles.id = auth.uid()
            AND (profiles.role IN ('admin', 'direction_generale') OR profiles.departement_id = whatsapp_conversations.departement_id)
        )
    );

CREATE POLICY "Lecture Départements Actifs" ON public.departements
    FOR SELECT
    USING (est_actif = TRUE OR EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

CREATE POLICY "Lecture FAQ Publique" ON public.knowledge_base_faq
    FOR SELECT
    USING (TRUE);
`;
