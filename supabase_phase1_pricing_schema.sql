-- =====================================================================
-- ORIANE ATLANTIQUE / DDESTFP - PHASE 1 : MODÈLE DE DONNÉES & SCHÉMA SUPABASE
-- Script SQL officiel pour l'Éditeur SQL Supabase
-- =====================================================================

-- 1. Table de configuration active des tarifs et paramètres SaaS (saas_pricing_config)
CREATE TABLE IF NOT EXISTS public.saas_pricing_config (
    id VARCHAR(50) PRIMARY KEY DEFAULT 'current_config',
    essentiel_monthly_price NUMERIC(12, 2) NOT NULL DEFAULT 50000,
    pro_monthly_price NUMERIC(12, 2) NOT NULL DEFAULT 120000,
    essentiel_discount_percent NUMERIC(5, 2) NOT NULL DEFAULT 10.00,
    pro_discount_percent NUMERIC(5, 2) NOT NULL DEFAULT 15.00,
    vat_rate NUMERIC(5, 2) NOT NULL DEFAULT 18.00,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_by UUID REFERENCES auth.users(id)
);

-- Insertion de la configuration par défaut si vide
INSERT INTO public.saas_pricing_config (id, essentiel_monthly_price, pro_monthly_price, essentiel_discount_percent, pro_discount_percent, vat_rate)
VALUES ('current_config', 50000, 120000, 10.00, 15.00, 18.00)
ON CONFLICT (id) DO NOTHING;

-- 2. Table d'historisation et d'audit des modifications tarifaires (saas_pricing_history / audit_logs)
CREATE TABLE IF NOT EXISTS public.saas_pricing_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    admin_id UUID REFERENCES auth.users(id),
    previous_values JSONB NOT NULL,
    new_values JSONB NOT NULL,
    reason TEXT
);

-- 3. Table des Devis Pro Forma et Factures avec Immutabilité Financière Garantie
-- Assure que les montants, remises et TVA sont figés (snapshot) au moment de l'émission
CREATE TABLE IF NOT EXISTS public.invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reference VARCHAR(50) NOT NULL UNIQUE,
    client_name VARCHAR(150) NOT NULL,
    plan_id VARCHAR(50) NOT NULL,
    frequency VARCHAR(20) NOT NULL,
    -- Champs de snapshot financier figés à l'émission (Immutabilité)
    brut_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
    discount_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
    ht_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
    vat_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
    vat_rate_used NUMERIC(5, 2) NOT NULL DEFAULT 18.00,
    amount_paid NUMERIC(12, 2) NOT NULL, -- Total TTC figé
    has_trial_bonus BOOLEAN DEFAULT FALSE,
    status VARCHAR(50) DEFAULT 'Validé',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- =====================================================================
-- ACTIVATION DE LA SÉCURITÉ ROW LEVEL SECURITY (RLS)
-- =====================================================================

ALTER TABLE public.saas_pricing_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saas_pricing_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;

-- Politiques de sécurité (RLS)
-- Lecture de la configuration autorisée à tous les utilisateurs authentifiés
CREATE POLICY "Lecture configuration tarifs publique" ON public.saas_pricing_config
    FOR SELECT
    USING (auth.role() = 'authenticated');

-- Modification de la configuration réservée aux administrateurs
CREATE POLICY "Modification configuration admin uniquement" ON public.saas_pricing_config
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE profiles.id = auth.uid()
            AND profiles.role = 'admin'
        )
    );

-- Historique accessible en lecture par les administrateurs
CREATE POLICY "Lecture historique tarifs admin" ON public.saas_pricing_history
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE profiles.id = auth.uid()
            AND profiles.role = 'admin'
        )
    );

-- Insertion dans l'historique lors des modifications admin
CREATE POLICY "Insertion historique tarifs admin" ON public.saas_pricing_history
    FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE profiles.id = auth.uid()
            AND profiles.role = 'admin'
        )
    );

-- Gestion des factures / pro formas (isolation ou accès authentifié)
CREATE POLICY "Gestion des factures par les utilisateurs authentifiés" ON public.invoices
    FOR ALL
    USING (auth.role() = 'authenticated');
