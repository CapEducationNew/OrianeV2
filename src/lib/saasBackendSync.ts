import { getSupabaseClient } from './supabase';
import { SaasPricingConfig, ProformaInvoice, PaymentInvoice, FinancialAuditLog } from './saasBilling';

/**
 * Service de Synchronisation Backend Supabase pour la Phase 2
 * Gère la synchronisation bidirectionnelle et l'enregistrement dans :
 * - saas_pricing_config (Configuration active)
 * - saas_pricing_history (Audit & Historique des modifications)
 * - invoices (Devis pro forma & Factures avec immutabilité financière)
 */

export async function syncPricingConfigToSupabase(config: SaasPricingConfig, userId?: string, reason?: string): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (!supabase) return false;

  try {
    // 1. Récupérer l'ancienne configuration pour l'historique
    const { data: oldData } = await supabase
      .from('saas_pricing_config')
      .select('*')
      .eq('id', 'current_config')
      .single();

    // 2. Upsert de la configuration active
    const { error: upsertError } = await supabase
      .from('saas_pricing_config')
      .upsert({
        id: 'current_config',
        essentiel_monthly_price: config.essentielMonthly,
        essentiel_discount_percent: config.essentielDiscountPercent,
        pro_monthly_price: config.proMonthly,
        pro_discount_percent: config.proDiscountPercent,
        vat_rate: config.vatRate,
        updated_at: new Date().toISOString(),
        updated_by: userId || null
      });

    if (upsertError) {
      console.error("Erreur sync configuration Supabase:", upsertError);
      return false;
    }

    // 3. Enregistrer l'historique dans saas_pricing_history (Audit Log)
    if (oldData) {
      await supabase.from('saas_pricing_history').insert({
        admin_id: userId || null,
        previous_values: oldData,
        new_values: {
          essentiel_monthly_price: config.essentielMonthly,
          essentiel_discount_percent: config.essentielDiscountPercent,
          pro_monthly_price: config.proMonthly,
          pro_discount_percent: config.proDiscountPercent,
          vat_rate: config.vatRate
        },
        reason: reason || 'Mise à jour des tarifs & paramètres SaaS'
      });
    }

    return true;
  } catch (err) {
    console.error("Exception syncPricingConfigToSupabase:", err);
    return false;
  }
}

export async function fetchPricingConfigFromSupabase(): Promise<SaasPricingConfig | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;

  try {
    const { data, error } = await supabase
      .from('saas_pricing_config')
      .select('*')
      .eq('id', 'current_config')
      .single();

    if (error || !data) return null;

    return {
      essentielMonthly: Number(data.essentiel_monthly_price),
      essentielDiscountPercent: Number(data.essentiel_discount_percent),
      proMonthly: Number(data.pro_monthly_price),
      proDiscountPercent: Number(data.pro_discount_percent),
      vatRate: Number(data.vat_rate)
    };
  } catch (e) {
    console.error("Erreur fetchPricingConfigFromSupabase:", e);
    return null;
  }
}

export async function syncInvoiceToSupabase(invoice: ProformaInvoice | PaymentInvoice): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (!supabase) return false;

  try {
    const isProforma = 'validityDate' in invoice;
    const payload = {
      reference: invoice.reference,
      client_name: invoice.clientName,
      plan_id: invoice.planId,
      frequency: invoice.frequency,
      brut_amount: 'brutAmount' in invoice && invoice.brutAmount ? invoice.brutAmount : invoice.amount,
      discount_amount: invoice.discountAmount || 0,
      ht_amount: 'htAmount' in invoice && invoice.htAmount ? invoice.htAmount : Math.round(invoice.amount / 1.18),
      vat_amount: 'vatAmount' in invoice && invoice.vatAmount ? invoice.vatAmount : Math.round(invoice.amount - (invoice.amount / 1.18)),
      vat_rate_used: 'vatRateUsed' in invoice && invoice.vatRateUsed !== undefined ? invoice.vatRateUsed : 18.0,
      amount_paid: 'amountPaid' in invoice ? invoice.amountPaid : invoice.amount,
      has_trial_bonus: 'hasTrialBonus' in invoice ? invoice.hasTrialBonus : false,
      status: invoice.status,
      created_at: invoice.createdAt || new Date().toISOString()
    };

    const { error } = await supabase
      .from('invoices')
      .upsert(payload, { onConflict: 'reference' });

    if (error) {
      console.error("Erreur sync invoice/proforma Supabase:", error);
      return false;
    }
    return true;
  } catch (err) {
    console.error("Exception syncInvoiceToSupabase:", err);
    return false;
  }
}

export async function fetchInvoicesFromSupabase(): Promise<any[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];

  try {
    const { data, error } = await supabase
      .from('invoices')
      .select('*')
      .order('created_at', { ascending: false });

    if (error || !data) return [];
    return data;
  } catch (e) {
    console.error("Erreur fetchInvoicesFromSupabase:", e);
    return [];
  }
}
