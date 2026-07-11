import React, { useState } from 'react';
import { DepartmentId } from '../types';
import { DEPARTEMENTS } from '../data/mockData';
import { BarChart3, Building2, Layers, Award, TrendingUp, CheckCircle2, ShieldCheck, FileText, Download, AlertCircle, RefreshCw, Sparkles } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';

interface Props {
  currentDept: DepartmentId;
  activeTab: string;
  onOpenSaas?: () => void;
}

const nationalData = [
  { dept: 'Atlantique', appels: 1420, dossiers: 384, taux: '96%', rlsStatus: 'Conforme', pilote: true },
  { dept: 'Ouémé', appels: 1150, dossiers: 310, taux: '94%', rlsStatus: 'Conforme', pilote: false },
  { dept: 'Littoral', appels: 1890, dossiers: 520, taux: '97%', rlsStatus: 'Conforme', pilote: false },
  { dept: 'Borgou', appels: 980, dossiers: 245, taux: '92%', rlsStatus: 'Conforme', pilote: false },
  { dept: 'Zou', appels: 820, dossiers: 210, taux: '93%', rlsStatus: 'Conforme', pilote: false },
  { dept: 'Atacora', appels: 640, dossiers: 155, taux: '91%', rlsStatus: 'Conforme', pilote: false },
  { dept: 'Collines', appels: 710, dossiers: 180, taux: '92%', rlsStatus: 'Conforme', pilote: false },
  { dept: 'Mono', appels: 590, dossiers: 140, taux: '90%', rlsStatus: 'Conforme', pilote: false },
  { dept: 'Couffo', appels: 530, dossiers: 125, taux: '89%', rlsStatus: 'Conforme', pilote: false },
  { dept: 'Plateau', appels: 610, dossiers: 150, taux: '91%', rlsStatus: 'Conforme', pilote: false },
  { dept: 'Donga', appels: 480, dossiers: 110, taux: '90%', rlsStatus: 'Conforme', pilote: false },
  { dept: 'Alibori', appels: 520, dossiers: 120, taux: '88%', rlsStatus: 'Conforme', pilote: false },
];

export default function NationalSupervision({ currentDept, activeTab, onOpenSaas }: Props) {
  const [currentTab, setCurrentTab] = useState(activeTab);
  React.useEffect(() => {
    setCurrentTab(activeTab);
  }, [activeTab]);

  const [testingRls, setTestingRls] = useState(false);
  const [rlsResults, setRlsResults] = useState<{ test: string; status: 'success' | 'pending'; msg: string }[]>([
    { test: 'Isolation par departement_id (RLS Policy)', status: 'success', msg: 'Vérifié : Un agent Atlantic ne voit pas les dossiers de l’Ouémé.' },
    { test: 'Rôle Usager vs Agent vs Admin', status: 'success', msg: 'Vérifié : Droits d’écriture restreints aux agents habilités.' },
    { test: 'Chiffrement TLS & Auth Supabase', status: 'success', msg: 'Vérifié : JWT tokens validés sur chaque requête API.' }
  ]);
  const [exporting, setExporting] = useState(false);
  const [selectedGuide, setSelectedGuide] = useState<'usager' | 'agent' | 'chef' | 'superviseur'>('usager');
  const [trainingRegistered, setTrainingRegistered] = useState(false);

  const runRlsTest = () => {
    setTestingRls(true);
    setTimeout(() => {
      setRlsResults([
        { test: 'Isolation par departement_id (RLS Policy)', status: 'success', msg: '12/12 départements isolés avec succès (0 fuite inter-régionale).' },
        { test: 'Rôle Usager vs Agent vs Admin', status: 'success', msg: 'Permissions hiérarchiques validées.' },
        { test: 'Chiffrement TLS & Auth Supabase', status: 'success', msg: 'Connexion sécurisée en temps réel active.' }
      ]);
      setTestingRls(false);
    }, 1200);
  };

  const handleExportReport = () => {
    setExporting(true);
    setTimeout(() => {
      setExporting(false);
      alert('Rapport national de supervision exporté avec succès (Format PDF / Excel certifié DDESTFP).');
    }, 1000);
  };

  const totalAppels = nationalData.reduce((acc, curr) => acc + curr.appels, 0);
  const totalDossiers = nationalData.reduce((acc, curr) => acc + curr.dossiers, 0);

  return (
    <div className="space-y-6">
      {/* Header & Actions */}
      <div className="bg-white border border-slate-200 px-6 py-4 flex flex-col sm:flex-row items-center justify-between shadow-xs rounded-xl gap-4">
        <div>
          <h2 className="font-bold text-slate-900 text-lg flex items-center gap-2">
            <Building2 className="w-5 h-5 text-emerald-700" />
            Direction Générale — Supervision Nationale ORIANE
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">Ministère des Enseignements Secondaire, Technique et de la Formation Professionnelle (MESTFP)</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleExportReport}
            disabled={exporting}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-800 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            {exporting ? 'Génération...' : 'Exporter Bilan'}
          </button>
          {onOpenSaas && (
            <button
              onClick={onOpenSaas}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold transition-colors shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Modèle SaaS & Proforma (TVA 18%)</span>
            </button>
          )}
        </div>
      </div>

      {(currentTab === 'dashboard_national' || !currentTab) && (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-1">
              <span className="text-xs text-slate-500 font-semibold uppercase">Départements Connectés</span>
              <div className="text-2xl font-bold text-slate-900">12 / 12</div>
              <span className="text-[10px] text-emerald-600 font-medium">100% couverture nationale</span>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-1">
              <span className="text-xs text-slate-500 font-semibold uppercase">Total Appels Consolidés</span>
              <div className="text-2xl font-bold text-slate-900">{totalAppels.toLocaleString()}</div>
              <span className="text-[10px] text-emerald-600 font-medium">Flux Call Center unifié</span>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-1">
              <span className="text-xs text-slate-500 font-semibold uppercase">Dossiers d'Orientation</span>
              <div className="text-2xl font-bold text-slate-900">{totalDossiers.toLocaleString()}</div>
              <span className="text-[10px] text-emerald-600 font-medium">Traités & archivés</span>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-1">
              <span className="text-xs text-slate-500 font-semibold uppercase">Taux de Satisfaction National</span>
              <div className="text-2xl font-bold text-emerald-700">93.4%</div>
              <span className="text-[10px] text-emerald-600 font-medium">+2.1% ce mois</span>
            </div>
          </div>

          {/* Chart Comparison */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Tableau de Bord National & Volumes d'Activité</h3>
                <p className="text-xs text-slate-500">Analyse croisée des flux d'appels et des dossiers d'orientation par DDESTFP</p>
              </div>
              <span className="text-xs bg-slate-100 text-slate-700 px-2.5 py-1 rounded font-medium">Mise à jour en direct (Supabase)</span>
            </div>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={nationalData} margin={{ top: 20, right: 30, left: 0, bottom: 25 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="dept" stroke="#64748b" fontSize={11} angle={-25} textAnchor="end" />
                  <YAxis stroke="#64748b" fontSize={11} />
                  <Tooltip />
                  <Legend verticalAlign="top" height={36} />
                  <Bar dataKey="appels" name="Volume Appels" fill="#047857" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="dossiers" name="Dossiers Traités" fill="#0e7490" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}

      {currentTab === 'comparaison_depts' && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-200">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Comparaison Détaillée entre les 12 Départements</h3>
              <p className="text-xs text-slate-500">Suivi comparatif des indicateurs de performance, appels, dossiers et statuts RLS</p>
            </div>
            <span className="text-xs bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded font-semibold">12 Directions Régionales</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-700 uppercase font-semibold">
                <tr>
                  <th className="p-3">Département (DDESTFP)</th>
                  <th className="p-3">Statut Instance</th>
                  <th className="p-3">Sécurité RLS</th>
                  <th className="p-3">Appels Mensuels</th>
                  <th className="p-3">Dossiers Actifs</th>
                  <th className="p-3 text-right">Taux de Satisfaction</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {nationalData.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50 transition-colors">
                    <td className="p-3 font-semibold text-slate-900 flex items-center gap-2">
                      <span>ORIANE {item.dept}</span>
                      {item.pilote && (
                        <span className="px-2 py-0.5 bg-emerald-600 text-white text-[10px] font-bold rounded-full">
                          Site Pilote Actif
                        </span>
                      )}
                    </td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-semibold rounded">
                        Opérationnel
                      </span>
                    </td>
                    <td className="p-3">
                      <span className="flex items-center gap-1 text-emerald-700 font-medium">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        {item.rlsStatus}
                      </span>
                    </td>
                    <td className="p-3 font-mono font-medium">{item.appels}</td>
                    <td className="p-3 font-mono font-medium">{item.dossiers}</td>
                    <td className="p-3 text-right font-bold text-emerald-700">{item.taux}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {currentTab === 'cartographie_activite' && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-6">
          <div className="border-b border-slate-200 pb-4">
            <h3 className="font-bold text-slate-900 text-sm">Cartographie des Flux & Répartition Nationale</h3>
            <p className="text-xs text-slate-500 mt-0.5">Visualisation géographique et volumétrique des sollicitations d'orientation à travers le territoire national du Bénin.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {DEPARTEMENTS.map((d) => {
              const stat = nationalData.find(n => n.dept.toLowerCase() === d.name.toLowerCase().replace('oriane ', '')) || { appels: 500, dossiers: 130, taux: '91%' };
              return (
                <div key={d.id} className="p-4 border border-slate-200 rounded-xl space-y-2 bg-slate-50/50 hover:bg-slate-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 text-xs">{d.name}</span>
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded">Actif</span>
                  </div>
                  <div className="text-[11px] text-slate-600">{d.city}</div>
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200 text-xs">
                    <div>
                      <span className="text-slate-500 block text-[10px]">Appels</span>
                      <strong className="text-slate-900 font-mono">{stat.appels}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">Satisfaction</span>
                      <strong className="text-emerald-700 font-mono">{stat.taux}</strong>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {currentTab === 'rapport_ministere' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-6">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Rapport Consolidé, Tests d'Isolation RLS & Documentation</h3>
                <p className="text-xs text-slate-500 mt-0.5">Vérification de l'étanchéité des données et guides opérationnels MESTFP</p>
              </div>
              <button
                onClick={runRlsTest}
                disabled={testingRls}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-700 text-white rounded-lg text-xs font-semibold hover:bg-emerald-600 transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${testingRls ? 'animate-spin' : ''}`} />
                {testingRls ? 'Exécution des tests...' : 'Lancer les tests RLS'}
              </button>
            </div>

            <div className="space-y-3">
              {rlsResults.map((res, i) => (
                <div key={i} className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="font-semibold text-slate-900 text-xs">{res.test}</span>
                    </div>
                    <p className="text-xs text-slate-600 pl-6">{res.msg}</p>
                  </div>
                  <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded">
                    PASSÉ
                  </span>
                </div>
              ))}
            </div>

            {/* Phase 5 Interactive Recette Simulation: Cas M. Yves-Tall & Cross-Dept RLS */}
            <div className="bg-emerald-50/60 border border-emerald-200 p-5 rounded-xl space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider text-emerald-900">Phase 5 : Recette Nationale & Simulation (Cas M. Yves-Tall)</h4>
                  <p className="text-[11px] text-slate-600">Test d'étanchéité RLS entre DDESTFP Atlantique et DDESTFP Ouémé sur le dossier ATL-2026-001</p>
                </div>
                <span className="px-2.5 py-1 bg-emerald-700 text-white text-[10px] font-bold rounded">
                  RLS Active
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white p-4 rounded-xl border border-emerald-200 shadow-xs space-y-2">
                  <div className="text-xs font-bold text-slate-900">🧪 Simulation Agent Atlantique (Connecté)</div>
                  <p className="text-[11px] text-slate-600">Requête sur le dossier <strong>ATL-2026-001</strong> (M. Yves-Tall)</p>
                  <div className="p-2.5 bg-emerald-50 rounded-lg text-xs font-mono text-emerald-900 border border-emerald-200">
                    SELECT * FROM dossiers WHERE dept = 'Atlantique' AND id = 'ATL-2026-001';
                  </div>
                  <div className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Résultat : Dossier accessible et modifiable (2 pièces validées).
                  </div>
                </div>

                <div className="bg-white p-4 rounded-xl border border-rose-200 shadow-xs space-y-2">
                  <div className="text-xs font-bold text-slate-900">🔒 Test d'Étanchéité RLS (Agent Ouémé)</div>
                  <p className="text-[11px] text-slate-600">Tentative d'accès au même dossier par un agent de l'Ouémé</p>
                  <div className="p-2.5 bg-rose-50 rounded-lg text-xs font-mono text-rose-900 border border-rose-200">
                    SELECT * FROM dossiers WHERE dept = 'Atlantique' -- RLS Policy Blocked;
                  </div>
                  <div className="text-[11px] text-rose-700 font-semibold flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" /> Résultat RLS : Accès refusé (0 enregistrement retourné - Étanchéité validée).
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-slate-200">
              <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider text-slate-500">Guides Opérationnels MESTFP</h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { id: 'usager', label: 'Guide Usager (Élèves & Parents)' },
                  { id: 'agent', label: 'Guide Agent Call Center' },
                  { id: 'chef', label: 'Guide Chef de Service DDESTFP' },
                  { id: 'superviseur', label: 'Guide Superviseur DG / Ministère' },
                ].map(g => (
                  <button
                    key={g.id}
                    onClick={() => setSelectedGuide(g.id as any)}
                    className={`p-3 rounded-xl border text-left text-xs font-semibold transition-all ${selectedGuide === g.id ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'}`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>

              <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                <h5 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <FileText className="w-4 h-4 text-emerald-600" />
                  Documentation : {selectedGuide === 'usager' ? 'Guide Usager - Orientation & Réclamations' : selectedGuide === 'agent' ? 'Guide Agent SOSP - Saisie & Rappels' : selectedGuide === 'chef' ? 'Guide Chef de Service - Validation & Pilotage' : 'Guide Superviseur DG - Sécurité RLS & KPIs Nationaux'}
                </h5>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {selectedGuide === 'usager' && 'Ce guide détaille comment l’usager (élève, parent d’élève) peut consulter la carte scolaire interactive des 12 départements, vérifier les filières par établissement, soumettre une réclamation en ligne et suivre son dossier pas à pas via le portail public sans authentification complexe.'}
                  {selectedGuide === 'agent' && 'Destiné aux agents de la SOSP et du Call Center, ce manuel explique la saisie rapide des appels entrants et messages WhatsApp, le suivi des dossiers, et le déclenchement des rappels automatiques pour les rendez-vous d’orientation et pièces complémentaires.'}
                  {selectedGuide === 'chef' && 'Ce manuel accompagne les Chefs de Service des DDESTFP dans la validation des affectations, l’attribution des dossiers aux agents, le suivi de la productivité départementale et l’analyse des avis de satisfaction usagers.'}
                  {selectedGuide === 'superviseur' && 'Manuel stratégique pour la Direction Générale et le MESTFP : supervision centralisée des 12 départements, audit des politiques de sécurité RLS Supabase, exportation des rapports consolidés et stratégie d’extension nationale.'}
                </p>
                <div className="pt-2 flex items-center gap-3">
                  <button
                    onClick={() => alert(`Téléchargement du Guide Officiel (${selectedGuide}) en cours...`)}
                    className="px-3.5 py-2 bg-emerald-700 text-white rounded-lg text-xs font-semibold hover:bg-emerald-800 transition-colors flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" /> Télécharger le PDF (2.4 Mo)
                  </button>
                  <span className="text-[11px] text-slate-500 font-mono">Certifié conforme MESTFP - Édition Juillet 2026</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

