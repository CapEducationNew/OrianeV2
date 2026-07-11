export type SubscriptionPlanId = 'essentiel' | 'pro' | 'supervision';
export type BillingFrequency = 'mensuel' | 'annuel';

export interface SubscriptionPlan {
  id: SubscriptionPlanId;
  name: string;
  tagline: string;
  monthlyPrice: number; // en F CFA
  annualPrice: number; // en F CFA
  monthlyInteractionLimit: number | 'illimite';
  features: string[];
  recommended?: boolean;
}

export interface SaasPricingConfig {
  essentielMonthly: number;
  essentielDiscountPercent: number; // e.g. 10
  proMonthly: number;
  proDiscountPercent: number; // e.g. 15
  vatRate: number; // e.g. 18 for 18%
}

const STORAGE_KEY_PRICING_CONFIG = 'oriane_saas_pricing_config_v2';

export function getStoredPricingConfig(): SaasPricingConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PRICING_CONFIG);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error(e);
  }
  return {
    essentielMonthly: 30000,
    essentielDiscountPercent: 10,
    proMonthly: 50000,
    proDiscountPercent: 15,
    vatRate: 18
  };
}

export function saveStoredPricingConfig(config: SaasPricingConfig) {
  localStorage.setItem(STORAGE_KEY_PRICING_CONFIG, JSON.stringify(config));
}

export function getDynamicSubscriptionPlans(): SubscriptionPlan[] {
  const cfg = getStoredPricingConfig();
  const essentielAnnual = Math.round(cfg.essentielMonthly * 12 * (1 - (cfg.essentielDiscountPercent ?? 10) / 100));
  const proAnnual = Math.round(cfg.proMonthly * 12 * (1 - (cfg.proDiscountPercent ?? 15) / 100));

  return [
    {
      id: 'essentiel',
      name: 'Essentiel',
      tagline: 'Idéal pour le déploiement d’une DDESTFP pilote',
      monthlyPrice: cfg.essentielMonthly,
      annualPrice: essentielAnnual,
      monthlyInteractionLimit: 500,
      features: [
        'Portail public (annuaire, guide, actualités, publications)',
        'Back-office agent (dossiers, appels, RDV, interactions WhatsApp)',
        'Tableau de bord Chef de Service & KPIs',
        'Espace usager (suivi dossier, RDV, notifications)',
        'Génération automatique de rapports (PDF/Excel)',
        'Jusqu’à 500 interactions mensuelles'
      ]
    },
    {
      id: 'pro',
      name: 'Pro',
      tagline: 'Pour une gestion intensive et automatisée multi-canaux',
      monthlyPrice: cfg.proMonthly,
      annualPrice: proAnnual,
      monthlyInteractionLimit: 'illimite',
      recommended: true,
      features: [
        'Tout le contenu de l’offre Essentiel',
        'Interactions mensuelles illimitées',
        'Envoi d’e-mails / mailing institutionnel (Resend SMTP)',
        'Assistant IA intelligent (Orane)',
        'Intégration WhatsApp (journalisation automatique)',
        'Notifications SMS & Rappels automatiques',
        'Support technique prioritaire'
      ]
    },
    {
      id: 'supervision',
      name: 'Supervision Nationale (DG)',
      tagline: 'For the MESTFP',
      monthlyPrice: 0, // sur devis
      annualPrice: 0,
      monthlyInteractionLimit: 'illimite',
      features: [
        'Tableau de bord national consolidé',
        'Comparaison inter-départements en temps réel',
        'Rapports nationaux agrégés (PDF/Excel)',
        'Accès en lecture seule à toutes les DDESTFP',
        'Tarification sur devis institutionnel'
      ]
    }
  ];
}

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = getDynamicSubscriptionPlans();

export interface ProformaInvoice {
  id: string;
  reference: string;
  date: string;
  validityDate: string;
  clientName: string; // ex: DDESTFP Atlantique
  clientAddress: string;
  planId: SubscriptionPlanId;
  frequency: BillingFrequency;
  amount: number;
  htAmount?: number;
  vatAmount?: number;
  brutAmount?: number;
  discountAmount: number;
  vatRateUsed?: number;
  hasTrialBonus: boolean; // 30 jours offerts sur prépaiement annuel
  status: 'Brouillon' | 'Validé' | 'Converti en Facture' | 'Expiré';
  createdAt: string;
}

export interface PaymentInvoice {
  id: string;
  reference: string;
  proformaRef?: string;
  date: string;
  clientName: string;
  planId: SubscriptionPlanId;
  frequency: BillingFrequency;
  amountPaid: number;
  paymentMethod: 'Virement Bancaire (Trésor Public / ISKF)' | 'Chèque Certifié' | 'Mobile Money Institutionnel';
  status: 'Payé' | 'En attente de validation' | 'Échu';
  periodStart: string;
  periodEnd: string;
  createdAt: string;
}

export interface FinancialAuditLog {
  id: string;
  timestamp: string;
  action_type: 'PROFORMA_GENERATED' | 'PAYMENT_RECORDED' | 'ADMIN_VALIDATE_INVOICE' | 'PRICING_UPDATED' | 'ACCOUNT_SUSPENDED';
  author: string;
  ip: string;
  details: string;
  reference?: string;
  amount?: number;
}

const STORAGE_KEY_PROFORMAS = 'oriane_saas_proformas_v1';
const STORAGE_KEY_INVOICES = 'oriane_saas_invoices_v1';
const STORAGE_KEY_FINANCIAL_AUDIT = 'oriane_financial_audit_logs_v1';

export function getStoredProformas(): ProformaInvoice[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY_PROFORMAS);
    if (data) return JSON.parse(data);
  } catch (e) {
    console.error(e);
  }
  return [
    {
      id: 'prof-1',
      reference: 'ISKF/ECODIGIT/PROF-2026-001',
      date: '2026-07-01',
      validityDate: '2026-08-01',
      clientName: 'DDESTFP Atlantique',
      clientAddress: 'Cotonou, Bénin',
      planId: 'pro',
      frequency: 'annuel',
      amount: 510000,
      discountAmount: 90000,
      hasTrialBonus: true,
      status: 'Validé',
      createdAt: '2026-07-01T10:00:00Z'
    }
  ];
}

export function saveStoredProformas(list: ProformaInvoice[]) {
  localStorage.setItem(STORAGE_KEY_PROFORMAS, JSON.stringify(list));
}

export function getStoredInvoices(): PaymentInvoice[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY_INVOICES);
    if (data) return JSON.parse(data);
  } catch (e) {
    console.error(e);
  }
  return [
    {
      id: 'inv-1',
      reference: 'ISKF/ECODIGIT/FACT-2026-001',
      proformaRef: 'ISKF/ECODIGIT/PROF-2026-001',
      date: '2026-07-02',
      clientName: 'DDESTFP Atlantique',
      planId: 'pro',
      frequency: 'annuel',
      amountPaid: 510000,
      paymentMethod: 'Virement Bancaire (Trésor Public / ISKF)',
      status: 'Payé',
      periodStart: '2026-07-02',
      periodEnd: '2027-08-02',
      createdAt: '2026-07-02T11:00:00Z'
    }
  ];
}

export function saveStoredInvoices(list: PaymentInvoice[]) {
  localStorage.setItem(STORAGE_KEY_INVOICES, JSON.stringify(list));
}

export function getStoredFinancialAuditLogs(): FinancialAuditLog[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY_FINANCIAL_AUDIT);
    if (data) return JSON.parse(data);
  } catch (e) {
    console.error(e);
  }
  return [
    {
      id: 'fa-1',
      timestamp: '2026-07-01T10:00:00Z',
      action_type: 'PROFORMA_GENERATED',
      author: 'admin.iskf@oriane.bj',
      ip: '192.168.1.15',
      details: 'Génération de devis pro forma pour DDESTFP Atlantique (Offre Pro Annuel)',
      reference: 'ISKF/ECODIGIT/PROF-2026-001',
      amount: 510000
    },
    {
      id: 'fa-2',
      timestamp: '2026-07-02T11:00:00Z',
      action_type: 'ADMIN_VALIDATE_INVOICE',
      author: 'admin.iskf@oriane.bj',
      ip: '192.168.1.15',
      details: 'Validation et acquittement de la facture définitive suite au virement Trésor Public',
      reference: 'ISKF/ECODIGIT/FACT-2026-001',
      amount: 510000
    }
  ];
}

export function logFinancialAudit(log: Omit<FinancialAuditLog, 'id' | 'timestamp'>) {
  try {
    const logs = getStoredFinancialAuditLogs();
    const newLog: FinancialAuditLog = {
      id: `fa-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      timestamp: new Date().toISOString(),
      ...log
    };
    logs.unshift(newLog);
    if (logs.length > 100) logs.pop();
    localStorage.setItem(STORAGE_KEY_FINANCIAL_AUDIT, JSON.stringify(logs));
  } catch (e) {
    console.error(e);
  }
}

export interface DepartmentQuotaStatus {
  planId: SubscriptionPlanId;
  planName: string;
  interactionCount: number;
  interactionLimit: number | 'illimite';
  hasAiAssistant: boolean;
  hasResendSmtp: boolean;
  hasWhatsappSmsLog: boolean;
}

export function getDepartmentQuotaStatus(departmentId: string): DepartmentQuotaStatus {
  const invoices = getStoredInvoices();
  const deptInvoice = invoices.find(i => i.status === 'Payé' && i.clientName.toLowerCase().includes(departmentId));
  const planId = deptInvoice ? deptInvoice.planId : (departmentId === 'atlantique' ? 'pro' : 'essentiel');
  
  const plan = SUBSCRIPTION_PLANS.find(p => p.id === planId) || SUBSCRIPTION_PLANS[0];
  
  const counts: Record<string, number> = {
    atlantique: 384,
    oueme: 195,
    littoral: 420,
    borgou: 110,
    zou: 85
  };
  const count = counts[departmentId] || 150;

  return {
    planId,
    planName: plan.name,
    interactionCount: count,
    interactionLimit: plan.monthlyInteractionLimit,
    hasAiAssistant: planId === 'pro' || planId === 'supervision',
    hasResendSmtp: planId === 'pro' || planId === 'supervision',
    hasWhatsappSmsLog: planId === 'pro' || planId === 'supervision'
  };
}
