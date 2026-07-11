import React, { useState } from 'react';
import { Shield, Sparkles, Building2, Phone, Mail, MapPin, X, BookOpen, Lock, HelpCircle, FileText, CheckCircle2 } from 'lucide-react';
import { DepartmentId } from '../types';
import { DEPARTEMENTS } from '../data/mockData';
import { getStoredDepartments, UserProfileRecord } from '../lib/authStore';

interface Props {
  currentDept: DepartmentId;
  theme: 'light' | 'dark';
  currentUser?: UserProfileRecord | null;
  onOpenSaas?: () => void;
}

type ModalType = 'legal' | 'privacy' | 'support' | null;

export default function Footer({ currentDept, theme, currentUser, onOpenSaas }: Props) {
  const storedDepts = getStoredDepartments();
  const currentDeptObj = storedDepts.find(d => d.id === currentDept) || DEPARTEMENTS.find(d => d.id === currentDept) || DEPARTEMENTS[0];
  const rawDeptName = 'nom' in currentDeptObj ? currentDeptObj.nom : currentDeptObj.name;
  const cleanDeptName = rawDeptName
    .replace(/ORIANE\s+/i, '')
    .replace(/\s*\(.*?\)/g, '')
    .trim()
    .toUpperCase();
  const deptTitle = `DDESTFP/${cleanDeptName}`;
  const deptCode = 'code' in currentDeptObj ? currentDeptObj.code : 'ATL';
  const isDeptActive = 'est_actif' in currentDeptObj ? currentDeptObj.est_actif : true;
  const [activeModal, setActiveModal] = useState<ModalType>(null);

  return (
    <>
      <footer className="mt-auto border-t bg-slate-900 border-slate-800 text-slate-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className={`grid grid-cols-1 ${currentUser ? 'md:grid-cols-4' : 'md:grid-cols-3'} gap-8 mb-8`}>
            
            {/* Col 1: National Institutional Identity */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center font-bold text-white shadow-md tracking-tight text-lg border border-emerald-500">
                  OR
                </div>
                <div>
                  <h3 className="font-bold text-white text-base tracking-tight">ORIANE</h3>
                  <span className="text-[10px] text-emerald-400 font-medium block">
                    ORIentation Autonome et Numérique pour l'Education
                  </span>
                </div>
              </div>
              
              <div className="text-xs text-slate-400 space-y-1.5 leading-relaxed">
                <p>
                  Plateforme officielle du Ministère des Enseignements Secondaire, Technique et de la Formation Professionnelle (MESTFP) de la République du Bénin.
                </p>
                <p className="text-emerald-300 font-medium">
                  Garant de l'orientation scolaire et professionnelle équitable et transparente sur l'ensemble du territoire national.
                </p>
              </div>
            </div>

            {/* Col 2: Dynamic Departmental Context (Autonomous Regional Unit) - ONLY when user is connected */}
            {currentUser && (
              <div className="space-y-3 bg-slate-800/40 p-4 rounded-xl border border-slate-800">
                <div className="flex items-center justify-between border-b border-slate-700/60 pb-2">
                  <h4 className="text-xs font-semibold text-white uppercase tracking-wider flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{deptTitle}</span>
                  </h4>
                  <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-semibold ${isDeptActive ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' : 'bg-amber-950 text-amber-300 border border-amber-800'}`}>
                    {isDeptActive ? 'Actif' : 'En attente'}
                  </span>
                </div>
                <ul className="text-xs space-y-2 text-slate-300">
                  <li className="flex items-start gap-2">
                    <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Direction Départementale ({cleanDeptName}), Bureau SOSP & Scolarité</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>Permanence : +229 01 21 30 {deptCode === 'ATL' ? '45' : '50'} 00</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>contact.{currentDept}@oriane.bj</span>
                  </li>
                </ul>
              </div>
            )}

            {/* National Contacts & SOSP */}
            <div className="space-y-3">
              <h4 className="text-xs font-semibold text-white uppercase tracking-wider border-b border-slate-800 pb-2 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-emerald-400" />
                <span>Support National MESTFP</span>
              </h4>
              <ul className="text-xs space-y-2.5 text-slate-400">
                <li className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Ministère des Enseignements Secondaire, Technique et de la Formation Professionnelle, Cotonou, Bénin</span>
                </li>
                <li className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>+229 01 21 30 45 00 (SOSP National)</span>
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>info@mestfp.bj / support@oriane.bj</span>
                </li>
              </ul>
            </div>

            {/* Transparence & Accréditation */}
            <div className="space-y-3">
              <h4 className="text-xs font-semibold text-white uppercase tracking-wider border-b border-slate-800 pb-2 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                <span>Service Public Numérique</span>
              </h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Outil d'accompagnement sécurisé et cloisonné garantissant l'équité pour chaque élève béninois.
              </p>
              <div className="pt-1 flex items-center gap-2">
                <span className="inline-flex items-center px-2.5 py-1 rounded bg-emerald-950 text-emerald-300 text-[10px] font-semibold border border-emerald-800">
                  République du Bénin • 2026
                </span>
              </div>
            </div>

          </div>

          {/* Bottom Bar */}
          <div className="pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4">
            <p>© 2026 MESTFP - République du Bénin. Tous droits réservés.</p>
            <div className="flex items-center gap-6 flex-wrap">
              <button 
                onClick={() => setActiveModal('legal')} 
                className="hover:text-emerald-400 transition-colors underline-offset-4 hover:underline"
              >
                Mentions Légales
              </button>
              <button 
                onClick={() => setActiveModal('privacy')} 
                className="hover:text-emerald-400 transition-colors underline-offset-4 hover:underline"
              >
                Politique de Confidentialité
              </button>
              <button 
                onClick={() => setActiveModal('support')} 
                className="hover:text-emerald-400 transition-colors underline-offset-4 hover:underline"
              >
                Aide & Support
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* MODALS */}
      {activeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl max-h-[85vh] overflow-y-auto text-slate-200 shadow-2xl">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-slate-800 sticky top-0 bg-slate-900/95 backdrop-blur z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-600/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                  {activeModal === 'legal' && <FileText className="w-5 h-5" />}
                  {activeModal === 'privacy' && <Shield className="w-5 h-5" />}
                  {activeModal === 'support' && <HelpCircle className="w-5 h-5" />}
                </div>
                <div>
                  <h3 className="font-bold text-white text-lg">
                    {activeModal === 'legal' && "Mentions Légales - ORIANE"}
                    {activeModal === 'privacy' && "Politique de Confidentialité & Protection des Données"}
                    {activeModal === 'support' && "Centre d'Aide & Support MESTFP"}
                  </h3>
                  <span className="text-xs text-emerald-400">Ministère des Enseignements Secondaire, Technique et de la Formation Professionnelle</span>
                </div>
              </div>
              <button 
                onClick={() => setActiveModal(null)}
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6 text-sm text-slate-300 leading-relaxed">
              
              {activeModal === 'legal' && (
                <>
                  <div className="space-y-3">
                    <h4 className="font-semibold text-white text-base border-l-2 border-emerald-500 pl-3">1. Éditation et Propriété de la Plateforme</h4>
                    <p>
                      La plateforme numérique <strong>ORIANE</strong> (ORIentation Autonome et Numérique pour l'Education) est éditée sous la tutelle du <strong>Ministère des Enseignements Secondaire, Technique et de la Formation Professionnelle (MESTFP)</strong> de la République du Bénin.
                    </p>
                  </div>

                  <div className="space-y-3">
                    <h4 className="font-semibold text-white text-base border-l-2 border-emerald-500 pl-3">2. Objet du Service</h4>
                    <p>
                      ORIANE constitue le portail officiel de service public dédié à l'orientation scolaire et professionnelle des élèves de l'enseignement secondaire et technique. Elle centralise l'annuaire des lycées et collèges, gère les dossiers d'orientation, facilite les prises de rendez-vous avec les conseillers d'orientation (SOSP) et offre un accompagnement personnalisé en ligne.
                    </p>
                  </div>

                  <div className="space-y-3">
                    <h4 className="font-semibold text-white text-base border-l-2 border-emerald-500 pl-3">3. Propriété Intellectuelle</h4>
                    <p>
                      L'ensemble des contenus, logos, chartes graphiques, bases de données et interfaces disponibles sur ORIANE sont protégés par la législation en vigueur en République du Bénin. Toute reproduction, représentation ou diffusion non autorisée est passible de sanctions conformément aux lois sur la protection de la propriété intellectuelle.
                    </p>
                  </div>

                  <div className="space-y-3">
                    <h4 className="font-semibold text-white text-base border-l-2 border-emerald-500 pl-3">4. Hébergement et Sécurité</h4>
                    <p>
                      L'infrastructure hébergeant la plateforme respecte les normes de sécurité en vigueur au sein de l'administration publique béninoise, garantissant l'intégrité, la disponibilité et la confidentialité des dossiers scolaires.
                    </p>
                  </div>
                </>
              )}

              {activeModal === 'privacy' && (
                <>
                  <div className="space-y-3">
                    <h4 className="font-semibold text-white text-base border-l-2 border-emerald-500 pl-3">1. Engagement du MESTFP</h4>
                    <p>
                      Le Ministère des Enseignements Secondaire, Technique et de la Formation Professionnelle (MESTFP) s'engage à garantir la protection rigoureuse des données à caractère personnel collectées via la plateforme ORIANE, conformément aux lois sur la protection des données personnelles en République du Bénin.
                    </p>
                  </div>

                  <div className="space-y-3">
                    <h4 className="font-semibold text-white text-base border-l-2 border-emerald-500 pl-3">2. Nature des Données Collectées</h4>
                    <p>
                      Les informations recueillies (identifiants d'élèves, notes, choix d'orientation, contacts téléphoniques et emails) sont strictement limitées aux besoins du traitement des dossiers d'orientation par les services compétents (DDESTFP, SOSP, établissements d'accueil).
                    </p>
                  </div>

                  <div className="space-y-3">
                    <h4 className="font-semibold text-white text-base border-l-2 border-emerald-500 pl-3">3. Cloisonnement et Confidentialité</h4>
                    <p>
                      Les données sont cloisonnées par département (DDESTFP) afin que chaque direction départementale n'accède qu'aux dossiers relevant de sa juridiction. Aucune donnée personnelle n'est cédée à des tiers à des fins commerciales.
                    </p>
                  </div>

                  <div className="space-y-3">
                    <h4 className="font-semibold text-white text-base border-l-2 border-emerald-500 pl-3">4. Droits des Usagers</h4>
                    <p>
                      Conformément à la réglementation, tout usager (élève, parent ou représentant légal) dispose d'un droit d'accès, de rectification et de mise à jour de ses informations personnelles en contactant l'administration via les canaux officiels.
                    </p>
                  </div>
                </>
              )}

              {activeModal === 'support' && (
                <>
                  <div className="space-y-3">
                    <h4 className="font-semibold text-white text-base border-l-2 border-emerald-500 pl-3">1. Assistance Usagers & Parents</h4>
                    <p>
                      Vous rencontrez des difficultiés pour soumettre vos vœux d'orientation, consulter vos résultats ou prendre rendez-vous avec un conseiller d'orientation (SOSP) ? Nos équipes régionales et nationales sont à votre écoute.
                    </p>
                  </div>

                  <div className="bg-slate-800/60 p-4 rounded-xl border border-slate-700/60 space-y-3">
                    <h5 className="font-medium text-emerald-400 text-sm">Contacts Utiles</h5>
                    <div className="space-y-2 text-xs text-slate-300">
                      <p className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-emerald-400" />
                        <span><strong>Standard National MESTFP / SOSP :</strong> +229 01 21 30 45 00</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-emerald-400" />
                        <span><strong>Support Numérique :</strong> support@oriane.bj / contact@oriane.bj</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-emerald-400" />
                        <span><strong>Adresse :</strong> Ministère des Enseignements Secondaire, Technique et de la Formation Professionnelle, Cotonou, Bénin</span>
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h4 className="font-semibold text-white text-base border-l-2 border-emerald-500 pl-3">2. Horaires d'Ouverture des Services</h4>
                    <p>
                      Du lundi au vendredi : <strong>08h00 - 12h30</strong> et <strong>15h00 - 18h30</strong>. Les directions départementales (DDESTFP) accueillent également les usagers aux mêmes horaires pour les réclamations physiques.
                    </p>
                  </div>
                </>
              )}

            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-900 border-t border-slate-800 flex justify-end">
              <button
                onClick={() => setActiveModal(null)}
                className="px-5 py-2 rounded-xl bg-emerald-600 text-white font-medium text-sm hover:bg-emerald-500 transition-colors shadow-lg shadow-emerald-900/30"
              >
                Fermer
              </button>
            </div>

          </div>
        </div>
      )}
    </>
  );
}
