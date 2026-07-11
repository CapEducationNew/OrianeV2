import React, { useState, useEffect } from 'react';
import { getDynamicSubscriptionPlans, getStoredPricingConfig, saveStoredPricingConfig, SaasPricingConfig, SubscriptionPlanId, BillingFrequency, getStoredProformas, saveStoredProformas, getStoredInvoices, saveStoredInvoices, ProformaInvoice, PaymentInvoice, logFinancialAudit } from '../lib/saasBilling';
import { syncPricingConfigToSupabase, fetchPricingConfigFromSupabase, syncInvoiceToSupabase, fetchInvoicesFromSupabase } from '../lib/saasBackendSync';
import { logSecurityEvent } from '../lib/passwordPolicy';
import { UserProfileRecord } from '../lib/authStore';
import { DEPARTEMENTS } from '../data/mockData';
import { Check, ShieldCheck, FileText, Download, Sparkles, Building2, Calculator, ArrowRight, X, Printer, CheckCircle2, Award, Percent, Receipt, CreditCard, Clock, CheckCircle, Settings } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  currentUser?: UserProfileRecord | null;
}

export default function SaasPricingPortal({ isOpen, onClose, currentUser }: Props) {
  const [activePortalTab, setActivePortalTab] = useState<'tarifs' | 'documents'>('tarifs');
  const [frequency, setFrequency] = useState<BillingFrequency>('annuel');
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlanId>('pro');
  
  // Default client name based on currentUser department or default to DDESTFP Atlantique
  const [clientName, setClientName] = useState('DDESTFP Atlantique');
  const [clientAddress, setClientAddress] = useState('Cotonou, République du Bénin');
  
  // VAT (TVA) toggle - defaulted to true (18% as per Benin digital services regulation)
  const [includeVat, setIncludeVat] = useState(true);

  const [proformas, setProformas] = useState<ProformaInvoice[]>([]);
  const [invoices, setInvoices] = useState<PaymentInvoice[]>([]);
  const [pricingCfg, setPricingCfg] = useState<SaasPricingConfig>(getStoredPricingConfig());

  // Admin config editing state
  const [showAdminConfigModal, setShowAdminConfigModal] = useState(false);
  const [adminEssentielMonthly, setAdminEssentielMonthly] = useState(pricingCfg.essentielMonthly);
  const [adminProMonthly, setAdminProMonthly] = useState(pricingCfg.proMonthly);
  const [adminEssentielDiscount, setAdminEssentielDiscount] = useState(pricingCfg.essentielDiscountPercent);
  const [adminProDiscount, setAdminProDiscount] = useState(pricingCfg.proDiscountPercent);
  const [adminVatRate, setAdminVatRate] = useState(pricingCfg.vatRate);
  const [adminReason, setAdminReason] = useState('');

  const [showProformaModal, setShowProformaModal] = useState(false);
  const [generatedProforma, setGeneratedProforma] = useState<ProformaInvoice | null>(null);

  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<'Virement Bancaire (Trésor Public / ISKF)' | 'Chèque Certifié' | 'Mobile Money Institutionnel'>('Virement Bancaire (Trésor Public / ISKF)');
  const [generatedInvoice, setGeneratedInvoice] = useState<PaymentInvoice | null>(null);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [printNotice, setPrintNotice] = useState<string | null>(null);

  const handlePrintSimulation = (docTitle: string) => {
    setPrintNotice(`📄 ${docTitle} exporté avec succès (Prêt pour impression / Archivage PDF).`);
    setTimeout(() => setPrintNotice(null), 4000);
  };

  const handleAdminValidateInvoice = (invoiceId: string) => {
    const updated = invoices.map(inv => inv.id === invoiceId ? { ...inv, status: 'Payé' as const } : inv);
    setInvoices(updated);
    saveStoredInvoices(updated);
    const validatedInv = updated.find(i => i.id === invoiceId);
    if (validatedInv) {
      syncInvoiceToSupabase(validatedInv);
    }
    setPrintNotice(`✅ Facture acquittée et validée par l'administration ISKF avec succès.`);
    setTimeout(() => setPrintNotice(null), 4000);
  };

  const handleSaveAdminConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    const newConfig: SaasPricingConfig = {
      essentielMonthly: Number(adminEssentielMonthly),
      essentielDiscountPercent: Number(adminEssentielDiscount),
      proMonthly: Number(adminProMonthly),
      proDiscountPercent: Number(adminProDiscount),
      vatRate: Number(adminVatRate)
    };
    saveStoredPricingConfig(newConfig);
    setPricingCfg(newConfig);

    // Sync to Supabase & saas_pricing_history (audit)
    await syncPricingConfigToSupabase(newConfig, currentUser?.id, adminReason || 'Mise à jour des tarifs & paramètres SaaS par Admin');
    
    setPrintNotice(`⚙️ Configuration des tarifs mise à jour et synchronisée avec Supabase (Audit enregistré).`);
    setShowAdminConfigModal(false);
    setTimeout(() => setPrintNotice(null), 4000);
  };

  useEffect(() => {
    async function loadRemoteData() {
      const remoteConfig = await fetchPricingConfigFromSupabase();
      if (remoteConfig) {
        setPricingCfg(remoteConfig);
        saveStoredPricingConfig(remoteConfig);
        setAdminEssentielMonthly(remoteConfig.essentielMonthly);
        setAdminProMonthly(remoteConfig.proMonthly);
        setAdminEssentielDiscount(remoteConfig.essentielDiscountPercent);
        setAdminProDiscount(remoteConfig.proDiscountPercent);
        setAdminVatRate(remoteConfig.vatRate);
      } else {
        const local = getStoredPricingConfig();
        setPricingCfg(local);
      }

      setProformas(getStoredProformas());
      setInvoices(getStoredInvoices());
    }
    if (isOpen) {
      loadRemoteData();
    }
  }, [isOpen]);

  useEffect(() => {
    if (currentUser && currentUser.departement_id) {
      const deptObj = DEPARTEMENTS.find(d => d.id === currentUser.departement_id);
      if (deptObj) {
        setClientName(`DDESTFP ${deptObj.name}`);
        setClientAddress(`${deptObj.city || 'Cotonou'}, République du Bénin`);
      }
    }
  }, [currentUser]);

  if (!isOpen) return null;

  const plans = getDynamicSubscriptionPlans();
  const plan = plans.find(p => p.id === selectedPlan) || plans[1];

  const calculateAmounts = () => {
    if (selectedPlan === 'supervision') return { standardAnnualBase: 0, ht: 0, discount: 0, vat: 0, total: 0 };
    const standardAnnualBase = frequency === 'annuel' ? plan.monthlyPrice * 12 : plan.monthlyPrice;
    const discountPercent = selectedPlan === 'essentiel' ? pricingCfg.essentielDiscountPercent : pricingCfg.proDiscountPercent;
    const discount = frequency === 'annuel' ? Math.round(standardAnnualBase * discountPercent / 100) : 0;
    const ht = standardAnnualBase - discount;
    
    const vatRate = includeVat ? (pricingCfg.vatRate / 100) : 0;
    const vatAmount = Math.round(ht * vatRate);
    const total = ht + vatAmount;

    return { standardAnnualBase, ht, discount, vat: vatAmount, total };
  };

  const { standardAnnualBase, ht, discount, vat, total } = calculateAmounts();

  const handleGenerateProforma = (e: React.FormEvent) => {
    e.preventDefault();
    const newRef = `ISKF/ECODIGIT/PROF-2026-${Math.floor(100 + Math.random() * 900)}`;
    const proforma: ProformaInvoice = {
      id: `prof-${Date.now()}`,
      reference: newRef,
      date: new Date().toISOString().split('T')[0],
      validityDate: new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString().split('T')[0],
      clientName,
      clientAddress,
      planId: selectedPlan,
      frequency,
      amount: total,
      htAmount: ht,
      vatAmount: vat,
      brutAmount: standardAnnualBase,
      discountAmount: discount,
      vatRateUsed: includeVat ? pricingCfg.vatRate : 0,
      hasTrialBonus: frequency === 'annuel',
      status: 'Validé',
      createdAt: new Date().toISOString()
    };

    const updated = [proforma, ...proformas];
    setProformas(updated);
    saveStoredProformas(updated);
    syncInvoiceToSupabase(proforma);

    logFinancialAudit({
      action_type: 'PROFORMA_GENERATED',
      author: currentUser?.email || 'admin.iskf@oriane.bj',
      ip: '192.168.1.15',
      details: `Génération de Devis Pro Forma ${newRef} (${includeVat ? 'TVA 18%' : 'Exonéré'}) pour ${clientName} (${plan.name} - ${frequency})`,
      reference: newRef,
      amount: total
    });

    logSecurityEvent({
      event_type: 'PASSWORD_RESET_REQUEST',
      email: currentUser?.email || 'admin.oriane@iskf.bj',
      details: `Génération de Facture Proforma ${newRef} (${includeVat ? 'TVA 18%' : 'Exonéré'}) pour ${clientName} (${plan.name} - ${frequency})`
    });

    setGeneratedProforma(proforma);
    setShowProformaModal(true);
  };

  const handleRecordPayment = () => {
    if (!generatedProforma) return;
    const invRef = generatedProforma.reference.replace('PROF', 'FACT');
    const today = new Date().toISOString().split('T')[0];
    const periodEnd = generatedProforma.frequency === 'annuel' 
      ? new Date(Date.now() + (365 + 30) * 24 * 3600 * 1000).toISOString().split('T')[0]
      : new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString().split('T')[0];

    // Mobile Money is instant ('Payé'). Wire & Check require admin validation ('En attente de validation').
    const isInstant = selectedPaymentMethod === 'Mobile Money Institutionnel';
    const invoiceStatus = isInstant ? 'Payé' : 'En attente de validation';

    const newInvoice: PaymentInvoice = {
      id: `inv-${Date.now()}`,
      reference: invRef,
      proformaRef: generatedProforma.reference,
      date: today,
      clientName: generatedProforma.clientName,
      planId: generatedProforma.planId,
      frequency: generatedProforma.frequency,
      amountPaid: generatedProforma.amount,
      paymentMethod: selectedPaymentMethod,
      status: invoiceStatus,
      periodStart: today,
      periodEnd: periodEnd,
      createdAt: new Date().toISOString()
    };

    const updatedInvoices = [newInvoice, ...invoices];
    setInvoices(updatedInvoices);
    saveStoredInvoices(updatedInvoices);
    syncInvoiceToSupabase(newInvoice);

    logFinancialAudit({
      action_type: 'PAYMENT_RECORDED',
      author: currentUser?.email || 'admin.iskf@oriane.bj',
      ip: '192.168.1.15',
      details: `Règlement enregistré via ${selectedPaymentMethod} pour ${generatedProforma.clientName} (Statut: ${invoiceStatus})`,
      reference: invRef,
      amount: generatedProforma.amount
    });

    // Update proforma status
    const updatedProformas = proformas.map(p => p.id === generatedProforma.id ? { ...p, status: 'Converti en Facture' as const } : p);
    setProformas(updatedProformas);
    saveStoredProformas(updatedProformas);

    setShowPaymentModal(false);
    setShowProformaModal(false);
    setGeneratedInvoice(newInvoice);
    setShowInvoiceModal(true);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-5xl shadow-2xl flex flex-col my-auto max-h-[92vh] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header - Fixed */}
        <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-emerald-950 px-6 sm:px-8 py-5 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
              <Sparkles className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] sm:text-[11px] font-bold text-emerald-400 uppercase tracking-widest font-mono">Modèle SaaS Institutionnel</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 text-[10px] font-semibold">TVA {pricingCfg.vatRate}% Applicable</span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-white">Offres & Facturation Proforma DDESTFP</h2>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-2 rounded-xl hover:bg-slate-800 transition-colors shrink-0">
            <X className="w-6 h-6" />
          </button>
        </div>

        {printNotice && (
          <div className="bg-emerald-600 text-white px-6 py-2.5 text-xs font-semibold flex items-center justify-between shadow-md shrink-0 animate-in fade-in">
            <span>{printNotice}</span>
            <button onClick={() => setPrintNotice(null)} className="text-white hover:text-slate-200">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Sub-tabs */}
        <div className="flex items-center justify-between border-b border-slate-800 px-6 sm:px-8 bg-slate-950/40 shrink-0">
          <div className="flex">
            <button
              type="button"
              onClick={() => setActivePortalTab('tarifs')}
              className={`py-3 px-5 text-xs font-semibold border-b-2 transition-all flex items-center gap-2 ${
                activePortalTab === 'tarifs' ? 'border-emerald-500 text-emerald-400 bg-emerald-500/5' : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              <Calculator className="w-4 h-4" />
              <span>Tarifs & Générateur Proforma</span>
            </button>
            <button
              type="button"
              onClick={() => setActivePortalTab('documents')}
              className={`py-3 px-5 text-xs font-semibold border-b-2 transition-all flex items-center gap-2 ${
                activePortalTab === 'documents' ? 'border-emerald-500 text-emerald-400 bg-emerald-500/5' : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Historique Devis & Factures ({proformas.length + invoices.length})</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowAdminConfigModal(true)}
            className="py-1.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-400 text-xs font-semibold flex items-center gap-1.5 transition-colors border border-slate-700"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Config Tarifs (Admin)</span>
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-6 sm:p-8 space-y-6 overflow-y-auto flex-1">
          
          {activePortalTab === 'tarifs' ? (
            <>
              {/* ISKF Process Workflow Guide Banner */}
              <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-emerald-950 p-5 rounded-2xl border border-emerald-500/30 space-y-3">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs">i</div>
                  <h4 className="text-white font-bold text-xs uppercase tracking-wider">Processus de Facturation & Règlement ISKF Entreprises</h4>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-300">
                  <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 space-y-1">
                    <span className="font-bold text-emerald-400 font-mono">1. Devis Pro Forma</span>
                    <p className="text-[11px] text-slate-400">Établissement du devis officiel (TVA 18%, prépaiement) destiné au service financier DDESTFP.</p>
                  </div>
                  <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 space-y-1">
                    <span className="font-bold text-emerald-400 font-mono">2. Mode de Règlement</span>
                    <p className="text-[11px] text-slate-400">Mobile Money (instantané) ou Virement/Chèque (nécessite validation admin ISKF).</p>
                  </div>
                  <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 space-y-1">
                    <span className="font-bold text-emerald-400 font-mono">3. Facture Définitive</span>
                    <p className="text-[11px] text-slate-400">Génération de la facture acquittée rattachée à la référence proforma d'origine.</p>
                  </div>
                </div>
              </div>

              {/* Intro, Frequency & TVA Toggle */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-950/70 p-5 rounded-2xl border border-slate-800 items-center">
                <div className="md:col-span-2 space-y-1">
                  <h3 className="text-white font-bold text-sm sm:text-base">Gestion des abonnements & conformité fiscale</h3>
                  <p className="text-slate-400 text-xs leading-relaxed">
                    Profitez de <span className="text-emerald-400 font-semibold">30 jours d’essai offerts</span> et de <span className="text-emerald-400 font-semibold">10% à 15% de réduction</span> sur le prépaiement annuel. TVA standard de 18% activée par défaut pour les services numériques au Bénin.
                  </p>
                </div>

                <div className="flex flex-col gap-3 items-end">
                  {/* Frequency Toggle */}
                  <div className="bg-slate-900 p-1 rounded-xl border border-slate-800 flex items-center gap-1 w-full justify-center">
                    <button
                      type="button"
                      onClick={() => setFrequency('mensuel')}
                      className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all ${
                        frequency === 'mensuel' ? 'bg-slate-800 text-white shadow-md' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Mensuel
                    </button>
                    <button
                      type="button"
                      onClick={() => setFrequency('annuel')}
                      className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1 ${
                        frequency === 'annuel' ? 'bg-emerald-600 text-white shadow-md shadow-emerald-900/30' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <span>Annuel</span>
                      <span className="px-1 py-0.5 rounded bg-emerald-500/30 text-[9px] font-bold text-emerald-200">30j+15%</span>
                    </button>
                  </div>

                  {/* TVA Toggle */}
                  <label className="flex items-center gap-2 cursor-pointer select-none text-xs text-slate-300 bg-slate-900/90 px-3 py-1.5 rounded-xl border border-slate-800 w-full justify-between">
                    <span className="flex items-center gap-1.5">
                      <Percent className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Appliquer TVA ({pricingCfg.vatRate}%)</span>
                    </span>
                    <input
                      type="checkbox"
                      checked={includeVat}
                      onChange={(e) => setIncludeVat(e.target.checked)}
                      className="rounded text-emerald-600 focus:ring-emerald-500 bg-slate-800 border-slate-700 w-4 h-4 cursor-pointer"
                    />
                  </label>
                </div>
              </div>

              {/* Pricing Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {plans.map((p) => {
                  const isSelected = selectedPlan === p.id;
                  const basePrice = frequency === 'annuel' ? p.annualPrice : p.monthlyPrice;
                  
                  return (
                    <div
                      key={p.id}
                      onClick={() => setSelectedPlan(p.id)}
                      className={`relative rounded-2xl p-6 transition-all cursor-pointer flex flex-col justify-between border ${
                        isSelected
                          ? 'bg-slate-850 border-emerald-500 shadow-xl shadow-emerald-950/50 ring-2 ring-emerald-500/20'
                          : 'bg-slate-950/40 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      {p.recommended && (
                        <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-[10px] font-bold uppercase tracking-wider rounded-full shadow-md">
                          Recommandé DDESTFP
                        </div>
                      )}

                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <h4 className="font-bold text-white text-lg">{p.name}</h4>
                          <div className={`w-6 h-6 rounded-full border flex items-center justify-center ${isSelected ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-700'}`}>
                            {isSelected && <Check className="w-3.5 h-3.5" />}
                          </div>
                        </div>
                        
                        <p className="text-xs text-slate-400 min-h-[32px]">{p.tagline}</p>

                        <div className="py-2 border-y border-slate-800/80">
                          {p.id === 'supervision' ? (
                            <div className="text-2xl font-black text-white font-mono">Sur Devis</div>
                          ) : (
                            <div>
                              <div className="flex items-baseline gap-1">
                                <span className="text-2xl font-black text-white font-mono">
                                  {frequency === 'annuel' ? p.annualPrice.toLocaleString() : p.monthlyPrice.toLocaleString()} F HT
                                </span>
                                <span className="text-xs text-slate-400">
                                  / {frequency === 'annuel' ? 'an' : 'mois'}
                                </span>
                              </div>
                              <div className="text-xs text-slate-400 font-mono mt-0.5">
                                TTC : <span className="text-slate-200 font-semibold">{(frequency === 'annuel' ? p.annualPrice + Math.round(p.annualPrice * (includeVat ? pricingCfg.vatRate / 100 : 0)) : p.monthlyPrice + Math.round(p.monthlyPrice * (includeVat ? pricingCfg.vatRate / 100 : 0))).toLocaleString()} F</span>
                              </div>
                              {frequency === 'annuel' && (
                                <div className="text-[11px] text-emerald-400 font-medium mt-1">
                                  ({p.monthlyPrice.toLocaleString()} F x 12 mois - {p.id === 'essentiel' ? pricingCfg.essentielDiscountPercent : pricingCfg.proDiscountPercent}% de remise) + 30j offerts
                                </div>
                              )}
                            </div>
                          )}
                        </div>

                        <ul className="space-y-2.5 pt-2">
                          {p.features.map((feat, idx) => (
                            <li key={idx} className="text-xs text-slate-300 flex items-start gap-2">
                              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="pt-6">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedPlan(p.id);
                          }}
                          className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold transition-colors ${
                            isSelected 
                              ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/30 hover:bg-emerald-500' 
                              : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
                          }`}
                        >
                          {isSelected ? 'Offre sélectionnée' : 'Sélectionner cette offre'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Proforma generation form */}
              <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 space-y-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-400 shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-base">Générer une Facture Proforma officielle (DDESTFP / Ministère)</h4>
                    <p className="text-xs text-slate-400">Établissez un devis pro forma instantané tenant compte de la TVA (18%) et des avantages de prépaiement.</p>
                  </div>
                </div>

                <form onSubmit={handleGenerateProforma} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                      Entité Bénéficiaire
                    </label>
                    <input
                      type="text"
                      required
                      value={clientName}
                      onChange={e => setClientName(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
                      placeholder="ex: DDESTFP Atlantique"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                      Adresse Institutionnelle
                    </label>
                    <input
                      type="text"
                      required
                      value={clientAddress}
                      onChange={e => setClientAddress(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
                      placeholder="ex: Cotonou, Bénin"
                    />
                  </div>

                  <button
                    type="submit"
                    className="bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-2.5 px-6 rounded-xl text-sm transition-colors shadow-lg shadow-emerald-900/30 flex items-center justify-center gap-2 h-[42px]"
                  >
                    <Calculator className="w-4 h-4" />
                    <span>Générer le Devis Pro Forma</span>
                  </button>
                </form>
              </div>
            </>
          ) : (
            /* Documents & Invoices Tab */
            <div className="space-y-6">
              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 flex items-center justify-between">
                <div>
                  <h4 className="text-white font-bold text-sm">Registre des Devis Proforma & Factures de Paiement</h4>
                  <p className="text-slate-400 text-xs mt-0.5">Suivi des procédures de décaissement et reçus acquittés des DDESTFP.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setActivePortalTab('tarifs')}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl transition-colors"
                >
                  + Nouveau Devis
                </button>
              </div>

              {/* Payment Invoices List */}
              <div className="space-y-3">
                <h5 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Factures / Reçus de Paiement Définitifs ({invoices.length})</h5>
                {invoices.length === 0 ? (
                  <div className="text-center py-8 text-slate-500 text-xs bg-slate-950/40 rounded-xl border border-slate-800">
                    Aucune facture de paiement enregistrée pour le moment.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {invoices.map((inv) => (
                      <div key={inv.id} className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-mono text-xs font-bold text-emerald-400">{inv.reference}</span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                              inv.status === 'Payé' ? 'bg-emerald-500/10 text-emerald-300' : 'bg-amber-500/10 text-amber-300'
                            }`}>
                              {inv.status === 'Payé' ? 'Payé / Acquitté' : 'En attente de validation admin (Virement/Chèque)'}
                            </span>
                            <span className="text-[11px] text-slate-400">• Réf Proforma : {inv.proformaRef}</span>
                          </div>
                          <div className="text-sm font-bold text-white">{inv.clientName}</div>
                          <div className="text-xs text-slate-400">
                            Mode : <span className="text-slate-200">{inv.paymentMethod}</span> • Couverture : {inv.periodStart} au {inv.periodEnd}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 w-full sm:w-auto justify-end flex-wrap">
                          {inv.status === 'En attente de validation' && (
                            <button
                              type="button"
                              onClick={() => handleAdminValidateInvoice(inv.id)}
                              className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1 shadow-md"
                            >
                              <CheckCircle className="w-3.5 h-3.5" />
                              <span>Valider & Acquitter (Admin ISKF)</span>
                            </button>
                          )}
                          <div className="text-right">
                            <div className="font-mono font-bold text-emerald-400 text-sm">{inv.amountPaid.toLocaleString()} F CFA</div>
                            <div className="text-[10px] text-slate-500">{inv.status === 'Payé' ? `Payé le ${inv.date}` : 'En attente décaissement'}</div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setGeneratedInvoice(inv);
                              setShowInvoiceModal(true);
                            }}
                            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-medium rounded-lg transition-colors flex items-center gap-1.5"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>Voir</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Proforma Invoices List */}
              <div className="space-y-3 pt-4">
                <h5 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Devis Pro Forma Établis ({proformas.length})</h5>
                {proformas.length === 0 ? (
                  <div className="text-center py-8 text-slate-500 text-xs bg-slate-950/40 rounded-xl border border-slate-800">
                    Aucun devis pro forma enregistré.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {proformas.map((prof) => (
                      <div key={prof.id} className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-purple-400">{prof.reference}</span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                              prof.status === 'Converti en Facture' ? 'bg-emerald-500/10 text-emerald-300' : 'bg-purple-500/10 text-purple-300'
                            }`}>{prof.status}</span>
                          </div>
                          <div className="text-sm font-bold text-white">{prof.clientName}</div>
                          <div className="text-xs text-slate-400">
                            Émis le {prof.date} • Valide jusqu'au {prof.validityDate}
                          </div>
                        </div>

                        <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                          <div className="text-right">
                            <div className="font-mono font-bold text-white text-sm">{prof.amount.toLocaleString()} F CFA</div>
                            <div className="text-[10px] text-slate-500">TTC</div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setGeneratedProforma(prof);
                              setShowProformaModal(true);
                            }}
                            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-medium rounded-lg transition-colors flex items-center gap-1.5"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>Ouvrir</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          )}

        </div>

        {/* Footer - Fixed */}
        <div className="bg-slate-950 px-6 sm:px-8 py-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400 shrink-0">
          <div>Opérateur technique : <span className="text-white font-medium">ISKF Entreprises</span></div>
          <button onClick={onClose} className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-medium transition-colors">
            Fermer la vue
          </button>
        </div>

      </div>

      {/* Proforma Modal Preview */}
      {showProformaModal && generatedProforma && (
        <div className="fixed inset-0 z-60 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white text-slate-900 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden p-6 sm:p-8 space-y-6 my-auto max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200">
            
            <div className="flex items-start justify-between border-b pb-6">
              <div>
                <div className="text-xs font-bold text-emerald-700 uppercase tracking-widest font-mono">ISKF Entreprises</div>
                <h3 className="text-2xl font-black text-slate-900 mt-1">FACTURE PRO FORMA</h3>
                <p className="text-xs text-slate-500 font-mono mt-0.5">Réf : {generatedProforma.reference}</p>
              </div>
              <div className="text-right">
                <div className="text-xs text-slate-500">Date d'émission :</div>
                <div className="text-xs font-bold text-slate-900">{generatedProforma.date}</div>
                <div className="text-xs text-slate-500 mt-1">Valide jusqu'au :</div>
                <div className="text-xs font-bold text-red-600">{generatedProforma.validityDate}</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs">
              <div>
                <span className="font-bold text-slate-500 uppercase">Émetteur :</span>
                <div className="font-bold text-slate-900 mt-1">ISKF Entreprises/ORIANE (Opérateur technique)</div>
                <div>Cotonou, République du Bénin</div>
                <div>contact@iskf.bj • +229 01 00 00 00</div>
              </div>
              <div>
                <span className="font-bold text-slate-500 uppercase">Client / Bénéficiaire :</span>
                <div className="font-bold text-slate-900 mt-1">{generatedProforma.clientName}</div>
                <div>{generatedProforma.clientAddress}</div>
                <div className="text-emerald-700 font-semibold mt-1">Cadre MESTFP - Partenariat DDESTFP</div>
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 font-semibold text-slate-700 border-b">
                  <tr>
                    <th className="p-3">Désignation</th>
                    <th className="p-3 text-right">Montant Mensuel</th>
                    <th className="p-3 text-center">Nbre</th>
                    <th className="p-3 text-right">Montant Brut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="p-3">
                      <div className="font-bold text-slate-900">
                        Abonnement Plateforme ORIANE - Offre {plan.name}
                      </div>
                      <div className="text-slate-500 text-[11px] mt-0.5">
                        Inclus : Hébergement sécurisé, Back-office, Mises à jour, Support & 
                        {generatedProforma.hasTrialBonus ? ' 30 jours offerts (prépaiement annuel)' : ' Accès standard'}
                      </div>
                    </td>
                    <td className="p-3 text-right font-mono text-slate-900">{plan.monthlyPrice.toLocaleString()} F</td>
                    <td className="p-3 text-center font-mono font-medium">{generatedProforma.frequency === 'annuel' ? '12' : '1'}</td>
                    <td className="p-3 text-right font-mono font-bold text-slate-900">{(generatedProforma.brutAmount ?? (generatedProforma.frequency === 'annuel' ? plan.monthlyPrice * 12 : plan.monthlyPrice)).toLocaleString()} F</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="flex justify-end">
              <div className="w-80 space-y-2 text-xs">
                {generatedProforma.discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Remise Prépaiement :</span>
                    <span className="font-mono font-bold">-{generatedProforma.discountAmount.toLocaleString()} F</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-900 font-bold pt-1 border-t border-slate-200">
                  <span>Montant Hors Taxe (HT) :</span>
                  <span className="font-mono text-slate-900">{(generatedProforma.htAmount ?? (generatedProforma.amount - (generatedProforma.vatAmount ?? 0))).toLocaleString()} F</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>TVA ({generatedProforma.vatRateUsed ?? pricingCfg.vatRate}%) :</span>
                  <span className="font-mono font-semibold">{(generatedProforma.vatAmount ?? 0).toLocaleString()} F</span>
                </div>
                <div className="flex justify-between font-bold text-sm pt-2 border-t border-slate-300">
                  <span>Total Net à Payer (TTC) :</span>
                  <span className="font-mono text-emerald-700 text-base">{generatedProforma.amount.toLocaleString()} F CFA</span>
                </div>
              </div>
            </div>

            <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl text-[11px] text-emerald-900 space-y-1">
              <div className="font-bold flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-700" />
                <span>Réglementation Fiscale & Conditions de Règlement :</span>
              </div>
              <p>
                Prestation de service numérique soumise à la TVA au taux de {generatedProforma.vatRateUsed ?? pricingCfg.vatRate}% en vigueur au Bénin. Règlement par virement au compte officiel ou chèque certifié.
                {generatedProforma.hasTrialBonus && ' La période probatoire de 30 jours est inclue gracieusement suite au choix du prépaiement annuel.'}
              </p>
            </div>

            <div className="flex items-center justify-between pt-4 border-t">
              <button
                type="button"
                onClick={() => setShowProformaModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-medium text-xs transition-colors"
              >
                Fermer
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handlePrintSimulation('Facture Pro Forma')}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-medium text-xs transition-colors flex items-center gap-1.5"
                >
                  <Printer className="w-4 h-4" />
                  <span>Imprimer le Devis</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowPaymentModal(true)}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-colors flex items-center gap-2 shadow-lg shadow-emerald-900/20"
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Enregistrer le Paiement & Émettre la Facture</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Payment Method & Validation Modal */}
      {showPaymentModal && generatedProforma && (
        <div className="fixed inset-0 z-70 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 text-white rounded-2xl w-full max-w-md shadow-2xl p-6 space-y-6 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h3 className="font-bold text-base">Enregistrement du Règlement</h3>
              <button onClick={() => setShowPaymentModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
                <div className="text-slate-400">Proforma associée : <span className="text-white font-mono font-bold">{generatedProforma.reference}</span></div>
                <div className="text-slate-400">Bénéficiaire : <span className="text-white font-bold">{generatedProforma.clientName}</span></div>
                <div className="text-slate-400">Montant total TTC : <span className="text-emerald-400 font-mono font-bold text-sm">{generatedProforma.amount.toLocaleString()} F CFA</span></div>
              </div>

              <div className="space-y-2">
                <label className="block font-semibold text-slate-300 uppercase tracking-wider">Mode de Règlement Institutionnel</label>
                <select
                  value={selectedPaymentMethod}
                  onChange={(e) => setSelectedPaymentMethod(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                >
                  <option value="Virement Bancaire (Trésor Public / ISKF)">Virement Bancaire (Trésor Public / ISKF)</option>
                  <option value="Chèque Certifié">Chèque Certifié</option>
                  <option value="Mobile Money Institutionnel">Mobile Money Institutionnel</option>
                </select>
              </div>

              <p className="text-[11px] text-slate-400 leading-relaxed">
                En validant ce règlement, la facture proforma sera automatiquement convertie en <span className="text-emerald-400 font-semibold">Facture de Paiement Définitive</span> avec numéro séquentiel et activation immédiate de la période de souscription.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setShowPaymentModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium text-xs transition-colors"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleRecordPayment}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors shadow-lg shadow-emerald-900/30 flex items-center gap-2"
              >
                <Check className="w-4 h-4" />
                <span>Confirmer & Émettre la Facture</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Final Payment Invoice Modal */}
      {showInvoiceModal && generatedInvoice && (
        <div className="fixed inset-0 z-70 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white text-slate-900 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden p-6 sm:p-8 space-y-6 my-auto max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200">
            
            <div className="flex items-start justify-between border-b pb-6">
              <div>
                <div className="text-xs font-bold text-emerald-700 uppercase tracking-widest font-mono">ISKF Entreprises</div>
                <h3 className="text-2xl font-black text-slate-900 mt-1">FACTURE DE PAIEMENT DÉFINITIVE</h3>
                <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                  <span className="text-xs text-slate-500 font-mono">Réf Facture : {generatedInvoice.reference}</span>
                  <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[11px] font-bold font-mono">
                    Réf. Proforma liée : {generatedInvoice.proformaRef}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <span className="px-3 py-1 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-full">PAYÉ / ACQUITTÉ</span>
                <div className="text-xs text-slate-500 mt-2">Date d'acquittement :</div>
                <div className="text-xs font-bold text-slate-900">{generatedInvoice.date}</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs">
              <div>
                <span className="font-bold text-slate-500 uppercase">Prestataire :</span>
                <div className="font-bold text-slate-900 mt-1">ISKF Entreprises/ORIANE</div>
                <div>Cotonou, République du Bénin</div>
                <div>contact@iskf.bj • +229 01 00 00 00</div>
              </div>
              <div>
                <span className="font-bold text-slate-500 uppercase">Client / DDESTFP :</span>
                <div className="font-bold text-slate-900 mt-1">{generatedInvoice.clientName}</div>
                <div className="text-emerald-700 font-semibold mt-1">Mode de règlement : {generatedInvoice.paymentMethod}</div>
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 font-semibold text-slate-700 border-b">
                  <tr>
                    <th className="p-3">Désignation de la Prestation</th>
                    <th className="p-3 text-center">Période de Couverture</th>
                    <th className="p-3 text-right">Montant Acquitté</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="p-3">
                      <div className="font-bold text-slate-900">Abonnement Plateforme ORIANE ({generatedInvoice.frequency === 'annuel' ? 'Annuel + 30j offerts' : 'Mensuel'})</div>
                      <div className="text-slate-500 text-[11px]">Réf Proforma d'origine : {generatedInvoice.proformaRef}</div>
                    </td>
                    <td className="p-3 text-center font-mono text-[11px] text-slate-600">
                      {generatedInvoice.periodStart} au {generatedInvoice.periodEnd}
                    </td>
                    <td className="p-3 text-right font-mono font-bold text-emerald-700 text-sm">
                      {generatedInvoice.amountPaid.toLocaleString()} F CFA
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl text-xs text-emerald-900 space-y-1">
              <div className="font-bold flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-emerald-700" />
                <span>Attestation de Paiement & Activation des Droits :</span>
              </div>
              <p>
                Cette facture acquittée certifie le règlement intégral de l'abonnement institutionnel ORIANE. Les accès back-office et les services numériques sont pleinement opérationnels pour la période couverte.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t">
              <button
                type="button"
                onClick={() => {
                  setShowInvoiceModal(false);
                  onClose();
                }}
                className="px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-medium text-xs transition-colors"
              >
                Fermer
              </button>
              <button
                type="button"
                onClick={() => handlePrintSimulation('Facture de Paiement Définitive')}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-colors flex items-center gap-2 shadow-lg shadow-emerald-900/20"
              >
                <Printer className="w-4 h-4" />
                <span>Imprimer la Facture Définitive</span>
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Admin Config Modal */}
      {showAdminConfigModal && (
        <div className="fixed inset-0 z-70 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 text-white rounded-2xl w-full max-w-lg shadow-2xl p-6 sm:p-8 space-y-6 my-auto max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-emerald-400" />
                <h3 className="font-bold text-base">Configuration des Tarifs & Paramètres SaaS</h3>
              </div>
              <button onClick={() => setShowAdminConfigModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAdminConfig} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Essentiel (Mensuel F CFA)
                  </label>
                  <input
                    type="number"
                    required
                    value={adminEssentielMonthly}
                    onChange={e => setAdminEssentielMonthly(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Remise Essentiel Annuel (%)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={adminEssentielDiscount}
                    onChange={e => setAdminEssentielDiscount(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Pro (Mensuel F CFA)
                  </label>
                  <input
                    type="number"
                    required
                    value={adminProMonthly}
                    onChange={e => setAdminProMonthly(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Remise Pro Annuel (%)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={adminProDiscount}
                    onChange={e => setAdminProDiscount(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Taux de TVA en vigueur (%)
                </label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={adminVatRate}
                  onChange={e => setAdminVatRate(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white font-mono focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Motif de la modification (Audit / saas_pricing_history)
                </label>
                <input
                  type="text"
                  value={adminReason}
                  onChange={e => setAdminReason(e.target.value)}
                  placeholder="ex: Révision tarifaire annuelle MESTFP 2026"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="bg-emerald-950/40 border border-emerald-500/30 p-3 rounded-xl text-[11px] text-emerald-300">
                ℹ️ Cette modification sera immédiatement sauvegardée dans la configuration active et enregistrée dans la table d'historisation `saas_pricing_history` (Audit Log Supabase).
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAdminConfigModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium text-xs transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors shadow-lg shadow-emerald-900/30 flex items-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  <span>Enregistrer & Synchroniser (Supabase)</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
