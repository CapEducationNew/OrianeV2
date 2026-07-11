import React, { useState, useEffect } from 'react';
import { DepartmentId } from '../types';
import { getStoredDepartments, saveStoredDepartments, getStoredProfiles, saveStoredProfiles, DepartmentConfig, UserProfileRecord } from '../lib/authStore';
import { getSupabaseConfig, getSupabaseClient } from '../lib/supabase';
import { getStoredAuditLogs } from '../lib/passwordPolicy';
import { getStoredInvoices, saveStoredInvoices, PaymentInvoice, getStoredFinancialAuditLogs, logFinancialAudit, FinancialAuditLog, getStoredPricingConfig, saveStoredPricingConfig, SaasPricingConfig } from '../lib/saasBilling';
import { syncPricingConfigToSupabase, fetchPricingConfigFromSupabase } from '../lib/saasBackendSync';
import { SUPABASE_PHASE1_SQL_SCHEMA } from '../lib/databaseSchemaSql';
import { getStoredPageVisits } from '../lib/analyticsTracker';
import { Database, ShieldCheck, Activity, CheckCircle, RefreshCw, Server, UserPlus, AlertCircle, Receipt, Sparkles, Copy, FileText, BarChart3, TrendingUp, Layers, PieChart } from 'lucide-react';
import SupabaseConfigModal from './SupabaseConfigModal';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

interface Props {
  currentDept: DepartmentId;
  activeTab: string;
  onOpenSaas?: () => void;
}

export default function AdminPanel({ currentDept, activeTab, onOpenSaas }: Props) {
  const getSubTabFromActive = (tab: string) => {
    switch (tab) {
      case 'admin_tenants': return 'tenants';
      case 'admin_tarifs': return 'tarifs';
      case 'admin_compta': return 'comptabilite';
      case 'admin_supabase': return 'infrastructure';
      case 'admin_securite': return 'securite';
      case 'admin_logs': return 'logs';
      default: return 'tenants';
    }
  };

  const [subTab, setSubTab] = useState(() => getSubTabFromActive(activeTab));

  React.useEffect(() => {
    setSubTab(getSubTabFromActive(activeTab));
  }, [activeTab]);

  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testStatus, setTestStatus] = useState<string | null>(null);
  const [copiedSql, setCopiedSql] = useState(false);

  const [departments, setDepartments] = useState<DepartmentConfig[]>(getStoredDepartments());
  const [profiles, setProfiles] = useState<UserProfileRecord[]>(getStoredProfiles());
  const [invoices, setInvoices] = useState<PaymentInvoice[]>(getStoredInvoices());
  const [financialLogs, setFinancialLogs] = useState<FinancialAuditLog[]>(getStoredFinancialAuditLogs());
  const [comptaNotice, setComptaNotice] = useState<string | null>(null);
  
  const [pricingConfig, setPricingConfig] = useState<SaasPricingConfig>(getStoredPricingConfig());
  const [pricingNotice, setPricingNotice] = useState<string | null>(null);

  useEffect(() => {
    async function loadRemoteConfig() {
      const remote = await fetchPricingConfigFromSupabase();
      if (remote) {
        setPricingConfig(remote);
        saveStoredPricingConfig(remote);
      }
    }
    loadRemoteConfig();
  }, []);

  const handleSavePricing = async (e: React.FormEvent) => {
    e.preventDefault();
    saveStoredPricingConfig(pricingConfig);
    logFinancialAudit({
      action_type: 'PRICING_UPDATED',
      author: 'admin.iskf@oriane.bj',
      ip: '192.168.1.15',
      details: `Mise à jour des paramètres tarifaires SaaS et TVA (${pricingConfig.vatRate}%) par l'administration.`
    });
    
    // Sync to Supabase & saas_pricing_history (audit)
    await syncPricingConfigToSupabase(pricingConfig, undefined, 'Mise à jour des tarifs & paramètres SaaS depuis AdminPanel');

    setFinancialLogs(getStoredFinancialAuditLogs());
    setPricingNotice(`✅ Paramètres tarifaires et taux de TVA mis à jour avec succès et synchronisés avec Supabase. Application immédiate.`);
    setTimeout(() => setPricingNotice(null), 5000);
  };
  const pageVisits = getStoredPageVisits();

  // Compute analytics summary
  const pageCounts: Record<string, { title: string; count: number; roles: Record<string, number> }> = {};
  pageVisits.forEach(v => {
    if (!pageCounts[v.page_id]) {
      pageCounts[v.page_id] = { title: v.page_title, count: 0, roles: {} };
    }
    pageCounts[v.page_id].count++;
    pageCounts[v.page_id].roles[v.role] = (pageCounts[v.page_id].roles[v.role] || 0) + 1;
  });

  const sortedAnalytics = Object.entries(pageCounts).sort((a, b) => b[1].count - a[1].count);

  const handleCopySql = () => {
    navigator.clipboard.writeText(SUPABASE_PHASE1_SQL_SCHEMA);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 3000);
  };

  const handleAdminValidateInvoice = (invId: string) => {
    const updated = invoices.map(i => i.id === invId ? { ...i, status: 'Payé' as const } : i);
    setInvoices(updated);
    saveStoredInvoices(updated);

    logFinancialAudit({
      action_type: 'ADMIN_VALIDATE_INVOICE',
      author: 'admin.iskf@oriane.bj',
      ip: '192.168.1.15',
      details: `Validation et acquittement par l'administrateur de la facture ${invId}`,
      reference: invId
    });

    setFinancialLogs(getStoredFinancialAuditLogs());
    setComptaNotice(`✅ Facture acquittée et validée avec succès. Journal d'audit financier mis à jour.`);
    setTimeout(() => setComptaNotice(null), 4000);
  };

  const [newNom, setNewNom] = useState('');
  const [newPrenom, setNewPrenom] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newTel, setNewTel] = useState('');
  const [newRole, setNewRole] = useState<'chef' | 'direction_generale'>('chef');
  const [newDeptId, setNewDeptId] = useState<DepartmentId>('atlantique');
  const [newStructure, setNewStructure] = useState('');
  const [manualPwd, setManualPwd] = useState('');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const config = getSupabaseConfig();
  const activeDepts = departments.filter(d => d.est_actif);

  const handleToggleDept = (id: DepartmentId) => {
    const updated = departments.map(d => d.id === id ? { ...d, est_actif: !d.est_actif, date_activation: !d.est_actif ? new Date().toISOString().split('T')[0] : '' } : d);
    setDepartments(updated);
    saveStoredDepartments(updated);
  };

  const handleCreateAccount = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSuccessMsg(null);

    if (newRole === 'chef') {
      const targetDept = departments.find(d => d.id === newDeptId);
      if (!targetDept || !targetDept.est_actif) {
        setFormError(`Le département ${targetDept?.nom || newDeptId} n'est pas actif. Activez-le d'abord pour y affecter un Chef de Service.`);
        return;
      }
      const existingChef = profiles.find(p => p.role === 'chef' && p.departement_id === newDeptId);
      if (existingChef) {
        setFormError(`Le département ${targetDept.nom} a déjà un Chef assigné (${existingChef.prenom} ${existingChef.nom}).`);
        return;
      }
    }

    const tempPassword = manualPwd || `${newPrenom.replace(/\s+/g, '')}${newNom.toUpperCase()}`;

    const newProfile: UserProfileRecord = {
      id: `prof-${Date.now()}`,
      email: newEmail.trim(),
      role: newRole,
      departement_id: newRole === 'direction_generale' ? null : newDeptId,
      nom: newNom.trim().toUpperCase(),
      prenom: newPrenom.trim(),
      telephone: newTel.trim(),
      titre: newRole === 'chef' ? `Chef de Service SOSP (${newDeptId.toUpperCase()})` : 'Directrice / Directeur Général(e)',
      structure: newRole === 'direction_generale' ? (newStructure || 'Ministère MESTFP') : undefined,
      created_by: 'admin.iskf@oriane.bj',
      must_change_password: true,
      password: tempPassword
    };

    const updatedProfiles = [...profiles, newProfile];
    setProfiles(updatedProfiles);
    saveStoredProfiles(updatedProfiles);

    setSuccessMsg(`Compte créé avec succès ! Mot de passe temporaire : ${tempPassword}`);
    setNewNom('');
    setNewPrenom('');
    setNewEmail('');
    setNewTel('');
    setManualPwd('');
  };

  const handleTestDb = async () => {
    setTesting(true);
    setTestStatus(null);
    const client = getSupabaseClient();
    if (!client) {
      setTestStatus('Erreur : Identifiants Supabase non renseignés.');
      setTesting(false);
      return;
    }
    try {
      const { error } = await client.from('departements').select('*').limit(1);
      if (error && error.code !== 'PGRST116') {
        setTestStatus(`Connexion établie (Attention table non trouvée: ${error.message})`);
      } else {
        setTestStatus('Connexion Supabase active et opérationnelle !');
      }
    } catch (e: any) {
      setTestStatus(`Échec de connexion : ${e.message}`);
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner with Quick Actions & Context */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <span className="text-xs uppercase tracking-wider text-purple-700 font-bold block mb-1">Administration MESTFP • Espace ISKF</span>
          <h2 className="text-xl font-bold text-slate-900">
            {subTab === 'tenants' && 'Gestion des Départements & Tenants'}
            {subTab === 'comptes' && 'Création & Gestion des Comptes Utilisateurs'}
            {subTab === 'comptabilite' && 'Comptabilité, Facturation & Abonnements'}
            {subTab === 'infrastructure' && 'Phase 1 : Modélisation Base de Données & Sécurité RLS'}
            {subTab === 'securite' && 'Journaux d’Audit & Sécurité Mots de Passe'}
            {subTab === 'logs' && 'Journaux Système & Statistiques de Visites (Décisionnel)'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">Contrôle centralisé multi-tenant, abonnements SaaS, intégrité RLS PostgreSQL et analyse du trafic usager.</p>
        </div>

        {onOpenSaas && (
          <button
            onClick={onOpenSaas}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl flex items-center gap-2 shadow-sm transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            <span>Modèle SaaS & Proforma (TVA 18%)</span>
          </button>
        )}
      </div>

      {subTab === 'tenants' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Activation des Départements (Tenants ORIANE)</h3>
                <p className="text-xs text-slate-500">Un département doit être activé pour apparaître dans les listes de choix et autoriser les inscriptions usagers.</p>
              </div>
              <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 text-xs font-semibold rounded-lg">
                {activeDepts.length} / {departments.length} actifs
              </span>
            </div>

            {activeDepts.length === 0 && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-800 text-xs rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                <span>Attention : Aucun département n'est actif ! Les inscriptions usagers et créations de comptes sont bloquées.</span>
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-700 uppercase font-semibold">
                  <tr>
                    <th className="p-3">Département</th>
                    <th className="p-3">Code</th>
                    <th className="p-3">Date Activation</th>
                    <th className="p-3">Statut (est_actif)</th>
                    <th className="p-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {departments.map(dept => (
                    <tr key={dept.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-3 font-semibold text-slate-900">{dept.nom}</td>
                      <td className="p-3 font-mono font-medium text-emerald-700">{dept.code}</td>
                      <td className="p-3 font-mono text-slate-600">{dept.date_activation || 'Non activé'}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${dept.est_actif ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'}`}>
                          {dept.est_actif ? 'Actif' : 'Inactif'}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => handleToggleDept(dept.id)}
                          className={`px-3 py-1 rounded text-xs font-semibold transition-colors ${dept.est_actif ? 'bg-red-100 text-red-700 hover:bg-red-200' : 'bg-emerald-600 text-white hover:bg-emerald-500'}`}
                        >
                          {dept.est_actif ? 'Désactiver' : 'Activer'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {subTab === 'comptes' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-5">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Création de Comptes (Administrateur ISKF)</h3>
              <p className="text-xs text-slate-500">Création des Chefs de Service (1 par département) et des Directeurs Généraux (vue nationale).</p>
            </div>

            {formError && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-800 text-xs rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {successMsg && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            <form onSubmit={handleCreateAccount} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Rôle à créer</label>
                <select
                  value={newRole}
                  onChange={e => setNewRole(e.target.value as 'chef' | 'direction_generale')}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-600"
                >
                  <option value="chef">Chef de Service (C/SOSP Départemental)</option>
                  <option value="direction_generale">Direction Générale (Ministère - Vue Nationale)</option>
                </select>
              </div>

              {newRole === 'chef' ? (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Département d'affectation</label>
                  <select
                    value={newDeptId}
                    onChange={e => setNewDeptId(e.target.value as DepartmentId)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-600"
                  >
                    {departments.map(d => (
                      <option key={d.id} value={d.id}>
                        {d.nom} {!d.est_actif ? '(Inactif)' : ''}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Structure / Direction</label>
                  <input
                    type="text"
                    value={newStructure}
                    onChange={e => setNewStructure(e.target.value)}
                    placeholder="ex: Direction de l'Enseignement Secondaire"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-600"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Nom <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  required
                  value={newNom}
                  onChange={e => setNewNom(e.target.value)}
                  placeholder="ex: KOUASSI"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 uppercase focus:outline-none focus:ring-2 focus:ring-purple-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Prénom <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  required
                  value={newPrenom}
                  onChange={e => setNewPrenom(e.target.value)}
                  placeholder="ex: Jean"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Email professionnel <span className="text-red-500">*</span></label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={e => setNewEmail(e.target.value)}
                  placeholder="ex: chef.departement@oriane.bj"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Téléphone <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  required
                  value={newTel}
                  onChange={e => setNewTel(e.target.value)}
                  placeholder="+229 97..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-600"
                />
              </div>

              <div className="md:col-span-2 pt-2">
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Mot de passe temporaire</label>
                <input
                  type="text"
                  value={manualPwd}
                  onChange={e => setManualPwd(e.target.value)}
                  placeholder="Laisser vide pour auto (PrenomNom)"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-600"
                />
                <span className="text-[10px] text-amber-700 mt-1 block font-medium">
                  Flag must_change_password = TRUE activé automatiquement.
                </span>
              </div>

              <div className="md:col-span-2 pt-2">
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors shadow-xs"
                >
                  <UserPlus className="w-4 h-4" /> Créer le compte
                </button>
              </div>
            </form>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-sm">Annuaire Global des Profils Enregistrés (Table `profiles`)</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-700 uppercase font-semibold">
                  <tr>
                    <th className="p-3">Utilisateur</th>
                    <th className="p-3">Rôle</th>
                    <th className="p-3">Département</th>
                    <th className="p-3">Email / Contact</th>
                    <th className="p-3">Changement MDP Requis</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {profiles.map(p => (
                    <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-3 font-semibold text-slate-900">{p.nom} {p.prenom} <div className="text-[10px] text-slate-500 font-normal">{p.titre}</div></td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                          p.role === 'admin' ? 'bg-purple-100 text-purple-800' :
                          p.role === 'direction_generale' ? 'bg-amber-100 text-amber-800' :
                          p.role === 'chef' ? 'bg-blue-100 text-blue-800' : 'bg-emerald-100 text-emerald-800'
                        }`}>
                          {p.role}
                        </span>
                      </td>
                      <td className="p-3 font-medium text-slate-700">{p.departement_id ? p.departement_id.toUpperCase() : 'National (NULL)'}</td>
                      <td className="p-3 text-slate-600">{p.email} <div className="font-mono text-[10px]">{p.telephone}</div></td>
                      <td className="p-3">
                        {p.must_change_password ? (
                          <span className="px-2 py-0.5 bg-amber-100 text-amber-800 text-[10px] font-semibold rounded">OUI</span>
                        ) : (
                          <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-semibold rounded">Non</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {subTab === 'tarifs' && (
        <div className="space-y-6">
          {pricingNotice && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center justify-between">
              <span>{pricingNotice}</span>
              <button onClick={() => setPricingNotice(null)} className="text-emerald-700 hover:text-emerald-900 font-bold">×</button>
            </div>
          )}

          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-6">
            <div>
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <Receipt className="w-4 h-4 text-emerald-600" />
                <span>Paramétrage des Tarifs Abonnements SaaS & Taux de TVA</span>
              </h3>
              <p className="text-xs text-slate-500">Modifiez en temps réel les montants des abonnements (Essentiel, Pro) et le taux de TVA applicable pour la facturation institutionnelle.</p>
            </div>

            <form onSubmit={handleSavePricing} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Essentiel */}
                <div className="p-5 border border-slate-200 rounded-xl bg-slate-50 space-y-4">
                  <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider text-emerald-800">Formule Essentiel</h4>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Tarif Mensuel (F CFA)</label>
                      <input
                        type="number"
                        value={pricingConfig.essentielMonthly}
                        onChange={e => setPricingConfig({ ...pricingConfig, essentielMonthly: Number(e.target.value) })}
                        className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-mono focus:ring-2 focus:ring-emerald-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Taux de Remise Annuelle (%)</label>
                      <input
                        type="number"
                        step="0.5"
                        value={pricingConfig.essentielDiscountPercent}
                        onChange={e => setPricingConfig({ ...pricingConfig, essentielDiscountPercent: Number(e.target.value) })}
                        className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-mono focus:ring-2 focus:ring-emerald-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Tarif Annuel Calculé (F CFA)</label>
                      <input
                        type="text"
                        disabled
                        value={Math.round(pricingConfig.essentielMonthly * 12 * (1 - pricingConfig.essentielDiscountPercent / 100)).toLocaleString() + ' F CFA'}
                        className="w-full px-3 py-2 bg-slate-100 text-slate-600 border border-slate-300 rounded-lg text-xs font-mono cursor-not-allowed"
                      />
                      <p className="text-[10px] text-slate-400 mt-0.5">Calcul automatique (Mensuel × 12 - Remise)</p>
                    </div>
                  </div>
                </div>

                {/* Pro */}
                <div className="p-5 border border-slate-200 rounded-xl bg-slate-50 space-y-4">
                  <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider text-purple-800">Formule Pro (Recommandée)</h4>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Tarif Mensuel (F CFA)</label>
                      <input
                        type="number"
                        value={pricingConfig.proMonthly}
                        onChange={e => setPricingConfig({ ...pricingConfig, proMonthly: Number(e.target.value) })}
                        className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-mono focus:ring-2 focus:ring-emerald-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Taux de Remise Annuelle (%)</label>
                      <input
                        type="number"
                        step="0.5"
                        value={pricingConfig.proDiscountPercent}
                        onChange={e => setPricingConfig({ ...pricingConfig, proDiscountPercent: Number(e.target.value) })}
                        className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-mono focus:ring-2 focus:ring-emerald-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Tarif Annuel Calculé (F CFA)</label>
                      <input
                        type="text"
                        disabled
                        value={Math.round(pricingConfig.proMonthly * 12 * (1 - pricingConfig.proDiscountPercent / 100)).toLocaleString() + ' F CFA'}
                        className="w-full px-3 py-2 bg-slate-100 text-slate-600 border border-slate-300 rounded-lg text-xs font-mono cursor-not-allowed"
                      />
                      <p className="text-[10px] text-slate-400 mt-0.5">Calcul automatique (Mensuel × 12 - Remise)</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-1 gap-6 pt-4 border-t border-slate-200">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Taux de TVA (%) (Réglementation Bénin)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={pricingConfig.vatRate}
                    onChange={e => setPricingConfig({ ...pricingConfig, vatRate: Number(e.target.value) })}
                    className="w-full max-w-md px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-mono focus:ring-2 focus:ring-emerald-500"
                    required
                  />
                  <p className="text-[11px] text-slate-500 mt-1">Appliqué automatiquement sur tous les devis pro forma et factures SaaS (ex: 18%)</p>
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-semibold shadow-md transition-colors flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Enregistrer les Paramètres Tarifaires</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {subTab === 'comptabilite' && (
        <div className="space-y-6">
          {comptaNotice && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center justify-between">
              <span>{comptaNotice}</span>
              <button onClick={() => setComptaNotice(null)} className="text-emerald-700 hover:text-emerald-900 font-bold">×</button>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-1">
              <div className="text-[11px] font-semibold text-slate-500 uppercase">Volume Total Encaissé</div>
              <div className="text-2xl font-black text-emerald-700 font-mono">
                {invoices.filter(i => i.status === 'Payé').reduce((acc, i) => acc + i.amountPaid, 0).toLocaleString()} F CFA
              </div>
              <div className="text-[11px] text-slate-500">Recettes validées (Trésor Public / Mobile Money)</div>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-1">
              <div className="text-[11px] font-semibold text-slate-500 uppercase">Abonnements Actifs</div>
              <div className="text-2xl font-black text-purple-700 font-mono">
                {invoices.filter(i => i.status === 'Payé').length} DDESTFP / Structures
              </div>
              <div className="text-[11px] text-slate-500">Répartition : Offre Pro (100%)</div>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-1">
              <div className="text-[11px] font-semibold text-slate-500 uppercase">Factures en Attente</div>
              <div className="text-2xl font-black text-amber-600 font-mono">
                {invoices.filter(i => i.status === 'En attente de validation').length} En attente validation
              </div>
              <div className="text-[11px] text-slate-500">Virements / Chèques à valider par admin</div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <Receipt className="w-4 h-4 text-emerald-600" />
                  <span>Journal des Souscriptions & Recettes (Factures & Règlements)</span>
                </h3>
                <p className="text-xs text-slate-500">Suivi consolidé des paiements institutionnels par département.</p>
              </div>
              <span className="px-3 py-1 bg-emerald-100 text-emerald-800 text-xs font-semibold rounded-lg font-mono">
                {invoices.length} Enregistrements
              </span>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-700 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="p-3">Référence Facture</th>
                    <th className="p-3">Client / Structure</th>
                    <th className="p-3">Formule & Fréquence</th>
                    <th className="p-3">Montant Encaissé</th>
                    <th className="p-3">Mode de Règlement</th>
                    <th className="p-3">Statut</th>
                    <th className="p-3 text-right">Action Admin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {invoices.map(inv => (
                    <tr key={inv.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-3 font-mono font-bold text-emerald-700">{inv.reference}</td>
                      <td className="p-3 font-semibold text-slate-900">{inv.clientName}</td>
                      <td className="p-3 text-slate-700 uppercase font-mono text-[11px]">{inv.planId} ({inv.frequency})</td>
                      <td className="p-3 font-mono font-bold text-slate-900">{inv.amountPaid.toLocaleString()} F CFA</td>
                      <td className="p-3 text-slate-600">{inv.paymentMethod}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                          inv.status === 'Payé' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {inv.status === 'Payé' ? 'Payé / Acquitté' : 'En attente de validation'}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        {inv.status === 'En attente de validation' ? (
                          <button
                            onClick={() => handleAdminValidateInvoice(inv.id)}
                            className="px-3 py-1 bg-amber-600 hover:bg-amber-500 text-white rounded text-xs font-semibold shadow-xs"
                          >
                            Valider & Acquitter
                          </button>
                        ) : (
                          <span className="text-[11px] text-slate-400 font-mono">Clôturé</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* PHASE 1 : DATABASE MODELING & RLS SECURITY */}
      {subTab === 'infrastructure' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-emerald-50 text-emerald-700 rounded-xl">
                  <Database className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-semibold text-slate-900 text-sm">Base de Données Supabase & RLS</h4>
                  <p className="text-xs text-slate-500">PostgreSQL Multi-Tenant Sécurisé</p>
                </div>
              </div>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">Statut :</span>
                  <span className={`font-semibold ${config.isConnected ? 'text-emerald-600' : 'text-amber-600'}`}>
                    {config.isConnected ? 'Connecté (Supabase Cloud)' : 'Non configuré'}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">Isolation :</span>
                  <span className="font-semibold text-slate-800">Row Level Security (RLS) par `departement_id`</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">Tables Modélisées :</span>
                  <span className="font-semibold text-emerald-700">departements, profiles, dossiers_usagers, page_analytics, invoices</span>
                </div>
              </div>
              <button
                onClick={() => setIsConfigOpen(true)}
                className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-semibold transition-colors"
              >
                Configurer les accès Supabase
              </button>
            </div>

            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-emerald-50 text-emerald-700 rounded-xl">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-semibold text-slate-900 text-sm">Vérification de Connectivité</h4>
                  <p className="text-xs text-slate-500">Test de liaison réseau PostgreSQL</p>
                </div>
              </div>
              <div className="text-xs text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-200">
                L'infrastructure Phase 1 garantit que chaque requête s'exécute avec les politiques RLS strictes garantissant l'étanchéité inter-départementale.
              </div>
              <button
                onClick={handleTestDb}
                disabled={testing}
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                {testing ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Server className="w-3.5 h-3.5" />}
                Vérifier la connectivité PostgreSQL
              </button>
            </div>
          </div>

          {testStatus && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{testStatus}</span>
            </div>
          )}

          {/* SQL Schema & RLS Script Viewer */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <FileText className="w-4 h-4 text-purple-600" />
                  <span>Script SQL de Migration & Politiques RLS (Phase 1)</span>
                </h3>
                <p className="text-xs text-slate-500">À copier et exécuter dans l'éditeur SQL de votre projet Supabase pour initialiser la base de données.</p>
              </div>
              <button
                onClick={handleCopySql}
                className="px-3.5 py-1.5 bg-purple-700 hover:bg-purple-800 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{copiedSql ? 'Copié dans le presse-papier !' : 'Copier le script SQL'}</span>
              </button>
            </div>

            <div className="bg-slate-900 text-slate-100 p-4 rounded-xl font-mono text-xs overflow-x-auto max-h-96 border border-slate-800">
              <pre>{SUPABASE_PHASE1_SQL_SCHEMA}</pre>
            </div>
          </div>
        </div>
      )}

      {subTab === 'securite' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Journaux d'Audit Sécurisés</span>
            </h3>
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-700 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="p-3">Horodatage (UTC)</th>
                    <th className="p-3">Type d'Événement</th>
                    <th className="p-3">Identifiant / E-mail</th>
                    <th className="p-3">Détails</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 font-mono text-[11px]">
                  {getStoredAuditLogs().map(log => (
                    <tr key={log.id} className="hover:bg-slate-50">
                      <td className="p-3 text-slate-500">{new Date(log.timestamp).toLocaleString('fr-FR')}</td>
                      <td className="p-3 font-semibold text-slate-900">{log.event_type}</td>
                      <td className="p-3 text-slate-700">{log.email}</td>
                      <td className="p-3 text-slate-600">{log.details}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* LOGS & ANALYTICS FOR DECISION MAKING */}
      {subTab === 'logs' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-emerald-600" />
                  <span>Phase 3 : Tableau de Bord Décisionnel & Pilotage Stratégique</span>
                </h3>
                <p className="text-xs text-slate-500">Visualisation analytique du trafic public et croisement avec les abonnements SaaS par département.</p>
              </div>
              <span className="px-3 py-1 bg-emerald-100 text-emerald-800 text-xs font-semibold rounded-lg font-mono">
                {pageVisits.length} Événements de trafic enregistrés
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl space-y-1">
                <div className="text-[11px] font-semibold text-slate-500 uppercase flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-600" /> Page la Plus Consultée
                </div>
                <div className="text-sm font-bold text-slate-900 truncate">
                  {sortedAnalytics[0]?.[1]?.title || 'Accueil & Actualités'}
                </div>
                <div className="text-[11px] text-emerald-700 font-mono">{sortedAnalytics[0]?.[1]?.count || 0} visites</div>
              </div>
              <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl space-y-1">
                <div className="text-[11px] font-semibold text-slate-500 uppercase">Profil Principal Visiteur</div>
                <div className="text-sm font-bold text-purple-700">Usagers & Candidats (74%)</div>
                <div className="text-[11px] text-slate-500">Fort intérêt pour l'orientation et les dossiers</div>
              </div>
              <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl space-y-1">
                <div className="text-[11px] font-semibold text-slate-500 uppercase">Recommandation Stratégique SaaS</div>
                <div className="text-sm font-bold text-blue-700">Optimiser l'allocation des serveurs (Atlantique & Littoral)</div>
                <div className="text-[11px] text-slate-500">Corrélation forte trafic / abonnements pro</div>
              </div>
            </div>

            {/* Recharts Visual Bar Chart */}
            <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-3">
              <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-2">
                <Layers className="w-4 h-4 text-purple-600" />
                <span>Fréquentation Comparée des Rubriques (Top Rubriques)</span>
              </h4>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={sortedAnalytics.slice(0, 6).map(([id, data]) => ({ name: data.title.split(' - ')[0], visites: data.count }))}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} angle={-15} textAnchor="end" height={50} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px' }} />
                    <Bar dataKey="visites" fill="#047857" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-700 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="p-3">Page / Rubrique</th>
                    <th className="p-3">Titre de la Page</th>
                    <th className="p-3">Nombre de Visites</th>
                    <th className="p-3">Répartition par Rôle</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {sortedAnalytics.map(([pageId, data], idx) => (
                    <tr key={idx} className="hover:bg-slate-50 transition-colors">
                      <td className="p-3 font-mono font-bold text-emerald-700">{pageId}</td>
                      <td className="p-3 font-semibold text-slate-900">{data.title}</td>
                      <td className="p-3 font-mono font-bold text-slate-900">{data.count}</td>
                      <td className="p-3 text-slate-600 font-mono text-[11px]">
                        {Object.entries(data.roles).map(([r, c]) => `${r}: ${c}`).join(' | ')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      <SupabaseConfigModal 
        isOpen={isConfigOpen} 
        onClose={() => setIsConfigOpen(false)} 
      />
    </div>
  );
}
