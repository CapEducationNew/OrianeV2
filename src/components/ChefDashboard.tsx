import React, { useState } from 'react';
import { DepartmentId, Publication, SatisfactionFeedback } from '../types';
import { getStoredProfiles, saveStoredProfiles, UserProfileRecord, getStoredPublications, saveStoredPublications, getStoredSatisfaction } from '../lib/authStore';
import { getDepartmentQuotaStatus } from '../lib/saasBilling';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { BarChart3, Users, Layers, FileText, Download, AlertTriangle, CheckCircle, Shield, Award, UserPlus, AlertCircle, Plus, Star, Clock, Sparkles, Lock, Cpu, Mail, MessageSquare } from 'lucide-react';

interface Props {
  currentDept: DepartmentId;
  activeTab: string;
  onOpenSaas?: () => void;
}

const dataMotifs = [
  { name: 'Orientation', count: 45 },
  { name: 'Prise de RDV', count: 32 },
  { name: 'Information', count: 28 },
  { name: 'Réclamation', count: 12 },
  { name: 'Inscription', count: 18 },
];

const dataVolume = [
  { jour: 'Lun', appels: 24, dossiers: 8 },
  { jour: 'Mar', appels: 35, dossiers: 14 },
  { jour: 'Mer', appels: 42, dossiers: 19 },
  { jour: 'Jeu', appels: 38, dossiers: 12 },
  { jour: 'Ven', appels: 29, dossiers: 10 },
];

const COLORS = ['#047857', '#0e7490', '#3b82f6', '#f59e0b', '#8b5cf6'];

export default function ChefDashboard({ currentDept, activeTab, onOpenSaas }: Props) {
  const [subTab, setSubTab] = useState(activeTab);

  React.useEffect(() => {
    setSubTab(activeTab);
  }, [activeTab]);

  const [exportSuccess, setExportSuccess] = useState(false);
  const [profiles, setProfiles] = useState<UserProfileRecord[]>(getStoredProfiles());
  const [publications, setPublications] = useState<Publication[]>(getStoredPublications());
  const [satisfactionList, setSatisfactionList] = useState<SatisfactionFeedback[]>(getStoredSatisfaction());

  // Publication form state (Phase 7)
  const [pubForm, setPubForm] = useState({
    titre: '',
    categorie: 'Communiqués' as Publication['categorie'],
    contenu: '',
    dateDebut: new Date().toISOString().substring(0, 10),
    dateFin: new Date(Date.now() + 30*24*60*60*1000).toISOString().substring(0, 10),
    pieceJointe: ''
  });
  const [pubSuccess, setPubSuccess] = useState(false);

  const handlePubSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newPub: Publication = {
      id: `pub-${Date.now()}`,
      departementId: currentDept,
      titre: pubForm.titre,
      categorie: pubForm.categorie,
      contenu: pubForm.contenu,
      dateDebut: pubForm.dateDebut,
      dateFin: pubForm.dateFin,
      statut: 'Publié',
      auteur: 'Chef de Service DDESTFP',
      pieceJointe: pubForm.pieceJointe || undefined
    };
    const updated = [newPub, ...publications];
    setPublications(updated);
    saveStoredPublications(updated);
    setPubSuccess(true);
    setTimeout(() => setPubSuccess(false), 3000);
    setPubForm({
      titre: '',
      categorie: 'Communiqués',
      contenu: '',
      dateDebut: new Date().toISOString().substring(0, 10),
      dateFin: new Date(Date.now() + 30*24*60*60*1000).toISOString().substring(0, 10),
      pieceJointe: ''
    });
  };

  const handleTogglePubStatut = (id: string) => {
    const updated = publications.map(p => {
      if (p.id === id) {
        return { ...p, statut: (p.statut === 'Publié' ? 'Archivé' : 'Publié') as Publication['statut'] };
      }
      return p;
    });
    setPublications(updated);
    saveStoredPublications(updated);
  };

  // New Agent form state
  const [nom, setNom] = useState('');
  const [prenom, setPrenom] = useState('');
  const [email, setEmail] = useState('');
  const [telephone, setTelephone] = useState('+229 01 ');
  const [titre, setTitre] = useState('Conseiller / Agent SOSP');
  const [manualPwd, setManualPwd] = useState('');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleExport = (format: 'PDF' | 'Excel') => {
    setExportSuccess(true);
    setTimeout(() => setExportSuccess(false), 3000);
  };

  const handleCreateAgent = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg(null);

    const tempPassword = manualPwd || `${prenom.replace(/\s+/g, '')}${nom.toUpperCase()}`;

    const newAgent: UserProfileRecord = {
      id: `prof-${Date.now()}`,
      email: email.trim(),
      role: 'agent',
      departement_id: currentDept,
      nom: nom.trim().toUpperCase(),
      prenom: prenom.trim(),
      telephone: telephone.trim(),
      titre: titre,
      created_by: 'chef.atlantique@oriane.bj',
      must_change_password: true,
      password: tempPassword
    };

    const updated = [...profiles, newAgent];
    setProfiles(updated);
    saveStoredProfiles(updated);

    setSuccessMsg(`Agent ${prenom} ${nom} créé avec succès ! Département rattaché : ${currentDept.toUpperCase()} (Verrouillé). Mot de passe temporaire : ${tempPassword} (must_change_password = TRUE).`);
    setNom('');
    setPrenom('');
    setEmail('');
    setTelephone('');
    setManualPwd('');
  };

  const departmentAgents = profiles.filter(p => p.role === 'agent' && p.departement_id === currentDept);

  return (
    <div className="space-y-6">
      {/* Sub-nav */}
      <div className="bg-white border-b border-slate-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-xs rounded-xl">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          {[
            { id: 'dashboard_chef', label: 'Pilotage & KPIs' },
            { id: 'suivi_agents', label: 'Performance Équipe' },
            { id: 'dossiers_souffrance', label: 'Dossiers en Souffrance' },
            { id: 'rapports', label: 'Génération Rapports' },
            { id: 'configuration_dept', label: 'Gestion des Agents' },
            { id: 'gestion_publications', label: 'Gestion Publications (Phase 7)' },
            { id: 'kpis_satisfaction_chef', label: 'Satisfaction & KPIs Équipe (Phase 8)' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setSubTab(tab.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${subTab === tab.id ? 'bg-emerald-700 text-white shadow-xs' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          {onOpenSaas && (
            <button
              onClick={onOpenSaas}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Abonnement SaaS & Devis Proforma (TVA 18%)</span>
            </button>
          )}
          <span className="text-xs bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded font-semibold">
            C/SOSP ({currentDept.toUpperCase()})
          </span>
        </div>
      </div>

      {subTab === 'dashboard_chef' && (
        <div className="space-y-6">
          {/* Phase 4 Quota & Restrictions Status Banner */}
          {(() => {
            const quota = getDepartmentQuotaStatus(currentDept);
            const isEssentiel = quota.planId === 'essentiel';
            const limitVal = typeof quota.interactionLimit === 'number' ? quota.interactionLimit : 500;
            const pct = isEssentiel ? Math.min(100, Math.round((quota.interactionCount / limitVal) * 100)) : 100;
            return (
              <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-emerald-950 p-5 rounded-2xl border border-emerald-500/30 text-white space-y-4 shadow-lg">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
                      <Shield className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-sm text-white">Abonnement actif : Offre {quota.planName}</h4>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${isEssentiel ? 'bg-amber-500/20 text-amber-300' : 'bg-emerald-500/20 text-emerald-300'}`}>
                          {isEssentiel ? 'Quotas Actifs (500 max)' : 'Illimité (Offre Pro)'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300">Contrôle strict des quotas et activation conditionnelle des modules avancés (Orane AI, Resend SMTP, WhatsApp).</p>
                    </div>
                  </div>
                  {onOpenSaas && (
                    <button
                      onClick={onOpenSaas}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5 shadow-md whitespace-nowrap"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>{isEssentiel ? 'Passer à l’Offre Pro' : 'Gérer l’Abonnement'}</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-slate-800">
                  {/* Quota Progress */}
                  <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800 space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">Interactions Mensuelles</span>
                      <span className="font-mono font-bold text-emerald-400">{quota.interactionCount} / {quota.interactionLimit}</span>
                    </div>
                    <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                      <div className={`h-full transition-all ${pct > 85 ? 'bg-amber-500' : 'bg-emerald-500'}`} style={{ width: `${pct}%` }}></div>
                    </div>
                    <p className="text-[10px] text-slate-400">
                      {isEssentiel ? 'Mise à niveau requise si seuil de 500 atteint.' : 'Quotas illimités sur l’offre Pro.'}
                    </p>
                  </div>

                  {/* Advanced Modules Status */}
                  <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800 space-y-1.5 md:col-span-2">
                    <span className="text-xs font-semibold text-slate-300 block mb-1">Activation des Modules Avancés par Offre :</span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                      <div className={`p-2 rounded-lg border flex items-center justify-between ${quota.hasAiAssistant ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-300' : 'bg-slate-900 border-slate-800 text-slate-400'}`}>
                        <span className="flex items-center gap-1.5"><Cpu className="w-3.5 h-3.5" /> Assistant IA Orane</span>
                        {quota.hasAiAssistant ? <CheckCircle className="w-3.5 h-3.5 text-emerald-400" /> : <Lock className="w-3.5 h-3.5 text-amber-400" />}
                      </div>
                      <div className={`p-2 rounded-lg border flex items-center justify-between ${quota.hasResendSmtp ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-300' : 'bg-slate-900 border-slate-800 text-slate-400'}`}>
                        <span className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" /> Mailing Resend SMTP</span>
                        {quota.hasResendSmtp ? <CheckCircle className="w-3.5 h-3.5 text-emerald-400" /> : <Lock className="w-3.5 h-3.5 text-amber-400" />}
                      </div>
                      <div className={`p-2 rounded-lg border flex items-center justify-between ${quota.hasWhatsappSmsLog ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-300' : 'bg-slate-900 border-slate-800 text-slate-400'}`}>
                        <span className="flex items-center gap-1.5"><MessageSquare className="w-3.5 h-3.5" /> WhatsApp / SMS Logs</span>
                        {quota.hasWhatsappSmsLog ? <CheckCircle className="w-3.5 h-3.5 text-emerald-400" /> : <Lock className="w-3.5 h-3.5 text-amber-400" />}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-1">
              <span className="text-xs text-slate-500 font-semibold uppercase">Total Appels (Mois)</span>
              <div className="text-2xl font-bold text-slate-900">1,420</div>
              <span className="text-[10px] text-emerald-600 font-medium">+12% vs mois dernier</span>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-1">
              <span className="text-xs text-slate-500 font-semibold uppercase">Dossiers Actifs</span>
              <div className="text-2xl font-bold text-slate-900">384</div>
              <span className="text-[10px] text-emerald-600 font-medium">94% traités</span>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-1">
              <span className="text-xs text-slate-500 font-semibold uppercase">Délai Moyen Traitement</span>
              <div className="text-2xl font-bold text-slate-900">1.8 jours</div>
              <span className="text-[10px] text-emerald-600 font-medium">Objectif &lt; 3j</span>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-1">
              <span className="text-xs text-slate-500 font-semibold uppercase">Taux de Satisfaction</span>
              <div className="text-2xl font-bold text-slate-900">96.4%</div>
              <span className="text-[10px] text-emerald-600 font-medium">Enquête usagers</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
              <h3 className="font-bold text-slate-900 text-sm">Volume des Appels & Dossiers (Cette Semaine)</h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dataVolume}>
                    <XAxis dataKey="jour" stroke="#64748b" fontSize={12} />
                    <YAxis stroke="#64748b" fontSize={12} />
                    <Tooltip />
                    <Bar dataKey="appels" fill="#047857" name="Appels SOSP" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="dossiers" fill="#0e7490" name="Dossiers" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
              <h3 className="font-bold text-slate-900 text-sm">Répartition par Motif de Contact</h3>
              <div className="h-72 flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={dataMotifs}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="count"
                      label
                    >
                      {dataMotifs.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {subTab === 'suivi_agents' && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-900 text-sm">Performance et Activité des Agents SOSP ({currentDept.toUpperCase()})</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-700 uppercase font-semibold">
                <tr>
                  <th className="p-3">Agent</th>
                  <th className="p-3">Rôle / Titre</th>
                  <th className="p-3">Appels Traités</th>
                  <th className="p-3">Dossiers Suivis</th>
                  <th className="p-3">Performance</th>
                  <th className="p-3 text-right">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {departmentAgents.map((ag, idx) => (
                  <tr key={idx} className="hover:bg-slate-50 transition-colors">
                    <td className="p-3 font-semibold text-slate-900">{ag.nom} {ag.prenom}</td>
                    <td className="p-3 text-slate-600">{ag.titre}</td>
                    <td className="p-3 font-mono font-medium">320</td>
                    <td className="p-3 font-mono font-medium">45</td>
                    <td className="p-3 font-semibold text-emerald-700">95%</td>
                    <td className="p-3 text-right">
                      <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded font-semibold text-[10px]">
                        Actif
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subTab === 'dossiers_souffrance' && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-3 bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-lg text-xs text-amber-900">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
            <div>
              <span className="font-semibold block mb-0.5">Alerte Dossiers Bloqués</span>
              Ces dossiers n'ont pas connu de mise à jour depuis plus de 7 jours et nécessitent l'attention du C/SOSP.
            </div>
          </div>

          <div className="space-y-3">
            {[
              { ref: 'ATL-2026-014', usager: 'HOUNNOU Paul', filière: 'F1 Construction Mécanique', jours: 9, agent: 'M. KIKI Arnaud' },
              { ref: 'ATL-2026-022', usager: 'GNACADJA Estelle', filière: 'G2 Gestion', jours: 8, agent: 'Mme HOUNGBO Clarisse' },
            ].map((dos, idx) => (
              <div key={idx} className="p-4 border border-slate-200 rounded-xl flex items-center justify-between bg-slate-50/50">
                <div className="space-y-1">
                  <div className="font-semibold text-slate-900 text-xs font-mono">{dos.ref} - {dos.usager}</div>
                  <div className="text-xs text-slate-600">Filière : {dos.filière} | Assigné à : {dos.agent}</div>
                  <div className="text-[11px] text-amber-600 font-semibold">Bloqué depuis {dos.jours} jours</div>
                </div>
                <button className="px-3.5 py-1.5 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-800 transition-colors">
                  Réassigner / Relancer
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === 'configuration_dept' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-5">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Création de Compte Agent (Par le Chef de Service)</h3>
              <p className="text-xs text-slate-500">Ajout d'un conseiller ou agent au service d'orientation du département actif ({currentDept.toUpperCase()}).</p>
            </div>

            {successMsg && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            <form onSubmit={handleCreateAgent} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Nom <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  required
                  value={nom}
                  onChange={e => setNom(e.target.value)}
                  placeholder="ex: HOUNGBO"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 uppercase focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Prénom <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  required
                  value={prenom}
                  onChange={e => setPrenom(e.target.value)}
                  placeholder="ex: Clarisse"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Email <span className="text-red-500">*</span></label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="ex: clarisse.houngbo@oriane.bj"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Téléphone <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  required
                  value={telephone}
                  onChange={e => setTelephone(e.target.value)}
                  placeholder="+229 97..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Titre / Fonction</label>
                <select
                  value={titre}
                  onChange={e => setTitre(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                >
                  <option value="Conseillère / Agent SOSP">Conseillère / Agent SOSP</option>
                  <option value="Agent Call Center & WhatsApp">Agent Call Center & WhatsApp</option>
                  <option value="Technicien d'Orientation">Technicien d'Orientation</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Département d'attache</label>
                <input
                  type="text"
                  disabled
                  value={currentDept.toUpperCase()}
                  className="w-full bg-slate-200 border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-700 cursor-not-allowed"
                />
                <span className="text-[10px] text-slate-500 mt-1 block">Département automatiquement rattaché et verrouillé.</span>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Mot de passe temporaire (Génération manuelle)</label>
                <input
                  type="text"
                  value={manualPwd}
                  onChange={e => setManualPwd(e.target.value)}
                  placeholder="Laisser vide pour auto (PrenomNom)"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div className="md:col-span-2 pt-2">
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors shadow-xs"
                >
                  <UserPlus className="w-4 h-4" /> Créer le compte agent
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {subTab === 'rapports' && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs max-w-2xl mx-auto space-y-6">
          <div>
            <h3 className="font-bold text-slate-900 text-base">Génération de Rapports et Statistiques ({currentDept.toUpperCase()})</h3>
            <p className="text-xs text-slate-500">Exportation des indicateurs pour la hiérarchie départementale et ministérielle</p>
          </div>

          {exportSuccess && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-lg flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-600" />
              <span>Rapport officiel généré et téléchargé avec succès !</span>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Période du rapport</label>
              <select className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white">
                <option>Mois en cours (Juillet 2026)</option>
                <option>Mois précédent (Juin 2026)</option>
                <option>Trimestre 2 2026</option>
                <option>Bilan Annuel 2025-2026</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Format d'exportation</label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => handleExport('PDF')}
                  className="p-4 border border-slate-200 rounded-xl hover:border-emerald-600 flex flex-col items-center gap-2 transition-colors bg-slate-50/50"
                >
                  <FileText className="w-6 h-6 text-emerald-700" />
                  <span className="font-semibold text-xs text-slate-900">Rapport PDF Exécutif</span>
                </button>
                <button
                  onClick={() => handleExport('Excel')}
                  className="p-4 border border-slate-200 rounded-xl hover:border-emerald-600 flex flex-col items-center gap-2 transition-colors bg-slate-50/50"
                >
                  <Download className="w-6 h-6 text-emerald-700" />
                  <span className="font-semibold text-xs text-slate-900">Tableau Excel Données Brutes</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* GESTION PUBLICATIONS (PHASE 7) */}
      {subTab === 'gestion_publications' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 max-w-2xl mx-auto space-y-6">
            <div className="border-b border-slate-200 pb-4">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <FileText className="w-5 h-5 text-emerald-700" />
                Création / Publication d'une Information Officielle (Phase 7)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">Diffusez des communiqués, calendriers et notes d'orientation pour réduire la charge du Call Center</p>
            </div>

            {pubSuccess && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-lg flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                <span>Publication créée et diffusée instantanément sur le portail public !</span>
              </div>
            )}

            <form onSubmit={handlePubSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Titre de la Publication <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  required
                  value={pubForm.titre}
                  onChange={(e) => setPubForm({...pubForm, titre: e.target.value})}
                  placeholder="Ex: Calendrier des inscriptions et pièces requises..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Catégorie <span className="text-red-500">*</span></label>
                  <select
                    value={pubForm.categorie}
                    onChange={(e) => setPubForm({...pubForm, categorie: e.target.value as any})}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600 bg-white"
                  >
                    <option value="Communiqués">Communiqués</option>
                    <option value="Orientation">Orientation</option>
                    <option value="Inscriptions">Inscriptions</option>
                    <option value="Calendrier">Calendrier</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Pièce Jointe PDF (Optionnel)</label>
                  <input
                    type="file"
                    accept=".pdf,application/pdf"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setPubForm({...pubForm, pieceJointe: file.name});
                      }
                    }}
                    className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"
                  />
                  {pubForm.pieceJointe && (
                    <span className="text-[10px] text-emerald-700 font-mono mt-1 block">Fichier sélectionné : {pubForm.pieceJointe}</span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Date de début d'affichage <span className="text-red-500">*</span></label>
                  <input
                    type="date"
                    required
                    value={pubForm.dateDebut}
                    onChange={(e) => setPubForm({...pubForm, dateDebut: e.target.value})}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Date de fin (Péremption / Archivage auto) <span className="text-red-500">*</span></label>
                  <input
                    type="date"
                    required
                    value={pubForm.dateFin}
                    onChange={(e) => setPubForm({...pubForm, dateFin: e.target.value})}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Contenu de la Publication <span className="text-red-500">*</span></label>
                <textarea
                  rows={4}
                  required
                  value={pubForm.contenu}
                  onChange={(e) => setPubForm({...pubForm, contenu: e.target.value})}
                  placeholder="Texte complet de l'actualité ou du communiqué officiel..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-semibold transition-colors shadow-xs flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" /> Publier et Diffuser sur le Portail Public
              </button>
            </form>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-sm">Gestion et Archivage des Publications (DDESTFP Atlantique)</h3>
            <div className="space-y-3">
              {publications.filter(p => p.departementId === currentDept).map(pub => (
                <div key={pub.id} className="p-4 border border-slate-200 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-50/50">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded">
                        {pub.categorie}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${pub.statut === 'Publié' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'}`}>
                        {pub.statut}
                      </span>
                      <span className="text-xs text-slate-500 font-mono">Du {pub.dateDebut} au {pub.dateFin}</span>
                    </div>
                    <h4 className="font-bold text-slate-900 text-xs">{pub.titre}</h4>
                    <p className="text-xs text-slate-600 line-clamp-1">{pub.contenu}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleTogglePubStatut(pub.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${pub.statut === 'Publié' ? 'bg-amber-100 text-amber-800 hover:bg-amber-200' : 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'}`}
                    >
                      {pub.statut === 'Publié' ? 'Archiver' : 'Remettre en ligne'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SATISFACTION & KPIS EQUIPE (PHASE 8) */}
      {subTab === 'kpis_satisfaction_chef' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-2">
              <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
                <span>Dossiers Équipe Traités</span>
                <FileText className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl font-bold text-slate-900">128</div>
              <p className="text-[11px] text-emerald-600 font-medium">9 agents actifs</p>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-2">
              <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
                <span>Temps Moyen Équipe</span>
                <Clock className="w-4 h-4 text-amber-600" />
              </div>
              <div className="text-2xl font-bold text-slate-900">15.5 min</div>
              <p className="text-[11px] text-slate-500">Conforme aux standards</p>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-2">
              <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
                <span>Taux de Résolution Global</span>
                <CheckCircle className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl font-bold text-slate-900">97.2%</div>
              <p className="text-[11px] text-emerald-600 font-medium">Performance départementale</p>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-2">
              <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
                <span>Indice Satisfaction Usager</span>
                <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
              </div>
              <div className="text-2xl font-bold text-slate-900">4.8 / 5</div>
              <p className="text-[11px] text-slate-500">Basé sur {satisfactionList.length} avis recueillis</p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Award className="w-4 h-4 text-emerald-700" />
              Suivi Individuel des Agents & Évaluations de Satisfaction
            </h3>
            <div className="space-y-3">
              {satisfactionList.map(sat => (
                <div key={sat.id} className="p-4 border border-slate-200 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-50/50">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-900 text-xs">{sat.usagerNom}</span>
                      <span className="text-[10px] text-slate-500 font-mono">({sat.date})</span>
                    </div>
                    {sat.commentaire && (
                      <p className="text-xs text-slate-700 italic">"{sat.commentaire}"</p>
                    )}
                    <div className="text-[11px] text-slate-500">Agent en charge : <strong className="text-slate-800">{sat.agentNom}</strong></div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="flex items-center gap-1 bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-200">
                      {[1, 2, 3, 4, 5].map(star => (
                        <Star key={star} className={`w-3.5 h-3.5 ${star <= sat.note ? 'text-amber-500 fill-amber-400' : 'text-slate-300'}`} />
                      ))}
                      <span className="text-xs font-bold text-amber-900 ml-1">{sat.note}/5</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
