import React, { useState } from 'react';
import { DepartmentId, Etablissement, FormationFiliere, DossierUsager, Publication, SatisfactionFeedback } from '../types';
import { ETABLISSEMENTS_INITIAL, FORMATIONS_INITIALES, DOSSIERS_INITIAUX } from '../data/mockData';
import { UserProfileRecord, getStoredPublications, getStoredSatisfaction, saveStoredSatisfaction } from '../lib/authStore';
import { 
  Building, 
  BookOpen, 
  Sparkles, 
  Calendar, 
  Search, 
  Phone, 
  Mail, 
  MapPin, 
  CheckCircle, 
  Send, 
  Bot, 
  User, 
  Clock, 
  ArrowRight,
  ShieldAlert,
  ChevronRight,
  ExternalLink,
  Lock,
  LogIn,
  UserPlus,
  Star,
  Upload,
  FileText,
  MessageSquare
} from 'lucide-react';


interface Props {
  currentDept: DepartmentId;
  activeTab: string;
  currentUser?: UserProfileRecord | null;
  onRequireLogin?: () => void;
}

export default function PublicPortal({ currentDept, activeTab, currentUser, onRequireLogin }: Props) {
  const [selectedSubTab, setSelectedSubTab] = useState(activeTab);

  React.useEffect(() => {
    setSelectedSubTab(activeTab);
  }, [activeTab]);

  // Annuaire state
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCommune, setSelectedCommune] = useState('Tous');

  // AI Chat state
  const [chatMessages, setChatMessages] = useState<Array<{ role: 'user' | 'model'; content: string }>>([
    { role: 'model', content: 'Bonjour ! Je suis l’assistant IA ORIANE. Je suis là pour vous guider dans votre orientation scolaire et professionnelle vers les lycées techniques du Bénin (notamment dans l’Atlantique). Quelle est votre question ?' }
  ]);
  const [userInput, setUserInput] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);

  // Phase 4 state: Televersement & Usager Messaging
  const [uploadDocForm, setUploadDocForm] = useState({
    numeroDossier: 'ATL-2026-001',
    typeDoc: 'Acte de Naissance',
    nomFichier: '',
  });
  const [uploadedFilesList, setUploadedFilesList] = useState<Array<{ id: string; numeroDossier: string; typeDoc: string; nomFichier: string; date: string; statut: string }>>([
    { id: 'doc-1', numeroDossier: 'ATL-2026-001', typeDoc: 'Acte de Naissance', nomFichier: 'Extrait_Acte_Naissance_Legallise.pdf', date: '2026-07-08 14:20', statut: 'Validé' },
    { id: 'doc-2', numeroDossier: 'ATL-2026-001', typeDoc: 'Bulletins de Notes 3ème', nomFichier: 'Bulletins_Classe_3eme_Trimestre.pdf', date: '2026-07-09 09:15', statut: 'Vérifié par DDESTFP' },
    { id: 'doc-3', numeroDossier: 'ATL-2026-001', typeDoc: 'Quittance de Versement (2 000 FCFA)', nomFichier: 'Quittance_Tresor_Concours_2026.pdf', date: '2026-07-09 11:30', statut: 'Validé' }
  ]);
  const [uploadSuccess, setUploadSuccess] = useState(false);

  // Usager Chat state
  const [usagerChatMessages, setUsagerChatMessages] = useState<Array<{ sender: 'usager' | 'agent'; text: string; time: string }>>([
    { sender: 'usager', text: 'Bonjour, j’ai téléversé mes pièces pour le concours du Lycée Technique d’Abomey-Calavi. Mon dossier est-il complet ?', time: '09:10' },
    { sender: 'agent', text: 'Bonjour M. Yves-Tall. Nous avons bien réceptionné votre acte de naissance et votre quittance. Votre dossier est complet et validé pour la session 2026.', time: '09:15' }
  ]);
  const [usagerInput, setUsagerInput] = useState('');

  // Rendez-vous state
  const [rdvForm, setRdvForm] = useState({ nom: '', prenom: '', telephone: '+229 01 ', email: '', date: '', motif: 'Orientation technique' });
  const [rdvSuccess, setRdvSuccess] = useState<string | null>(null);

  // Suivi dossier state (Cloisonné & Sécurisé)
  const [searchDossierNum, setSearchDossierNum] = useState('');
  const [searchDossierPhone, setSearchDossierPhone] = useState('');
  const [searchedDossier, setSearchedDossier] = useState<DossierUsager | null>(null);
  const [dossierError, setDossierError] = useState(false);
  const [selectedPublication, setSelectedPublication] = useState<Publication | null>(null);
  const [satisfactionForm, setSatisfactionForm] = useState({ note: 5, commentaire: '' });
  const [satisfactionSubmitted, setSatisfactionSubmitted] = useState(false);

  const handleSatisfactionSubmit = (e: React.FormEvent, dossier: DossierUsager) => {
    e.preventDefault();
    const newFeedback: SatisfactionFeedback = {
      id: `sat-${Date.now()}`,
      departementId: currentDept,
      dossierId: dossier.id,
      usagerNom: `${dossier.nom} ${dossier.prenom}`,
      agentNom: dossier.dernierAgent || 'Agent SOSP Atlantique',
      note: satisfactionForm.note,
      commentaire: satisfactionForm.commentaire || undefined,
      date: new Date().toISOString().replace('T', ' ').substring(0, 16)
    };
    const currentList = getStoredSatisfaction();
    saveStoredSatisfaction([newFeedback, ...currentList]);
    setSatisfactionSubmitted(true);
    setTimeout(() => setSatisfactionSubmitted(false), 4000);
    setSatisfactionForm({ note: 5, commentaire: '' });
  };

  // Publications state (Phase 7)
  const allPublications = getStoredPublications();
  const deptPublications = allPublications.filter(p => p.departementId === currentDept);
  const activePublications = deptPublications.filter(p => p.statut === 'Publié');
  const archivedPublications = deptPublications.filter(p => p.statut === 'Archivé');

  const [pubSearch, setPubSearch] = useState('');
  const [pubCategory, setPubCategory] = useState<string>('Tous');
  const [pubMode, setPubMode] = useState<'actifs' | 'archives'>('actifs');

  // Check if secure tab requires login
  const secureTabs = ['rendez_vous', 'espace_perso', 'suivi_dossier', 'messagerie', 'notifications', 'documents'];
  const isSecureTab = secureTabs.includes(selectedSubTab);

  if (isSecureTab && !currentUser) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm max-w-2xl mx-auto my-12 text-center space-y-6">
        <div className="w-16 h-16 bg-amber-100 text-amber-700 rounded-2xl mx-auto flex items-center justify-center">
          <Lock className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Accès Sécurisé Requis</h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            La section <strong>{selectedSubTab.replace('_', ' ').toUpperCase()}</strong> nécessite une authentification préalable conformément à la stratégie d'accès ORIANE. Aucune donnée personnelle n'est échangée sans connexion.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            onClick={onRequireLogin}
            className="px-6 py-3 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors shadow-md shadow-emerald-900/20"
          >
            <LogIn className="w-4 h-4" /> Se connecter maintenant
          </button>
        </div>
      </div>
    );
  }


  // Filter establishments
  const filteredEtablissements = ETABLISSEMENTS_INITIAL.filter(e => {
    const matchDept = e.departementId === currentDept;
    const matchSearch = e.nom.toLowerCase().includes(searchTerm.toLowerCase()) || e.commune.toLowerCase().includes(searchTerm.toLowerCase());
    const matchCommune = selectedCommune === 'Tous' || e.commune.includes(selectedCommune);
    return matchDept && matchSearch && matchCommune;
  });

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim() || isAiLoading) return;

    const userMsg = userInput.trim();
    setUserInput('');
    setChatMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsAiLoading(true);

    try {
      const res = await fetch('/api/ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg, history: chatMessages })
      });
      const data = await res.json();
      if (data.response) {
        setChatMessages(prev => [...prev, { role: 'model', content: data.response }]);
      } else {
        setChatMessages(prev => [...prev, { role: 'model', content: data.error || 'Désolé, une erreur est survenue.' }]);
      }
    } catch (err) {
      setChatMessages(prev => [...prev, { role: 'model', content: 'Erreur de connexion au serveur d’intelligence artificielle.' }]);
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleRdvSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const code = `RDV-${Math.floor(100000 + Math.random() * 900000)}`;
    setRdvSuccess(code);
  };

  const handleSearchDossier = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanNum = searchDossierNum.trim().toLowerCase();
    const cleanPhone = searchDossierPhone.replace(/\s+/g, '');
    const found = DOSSIERS_INITIAUX.find(d => {
      const matchNum = d.numeroDossier.toLowerCase() === cleanNum;
      const dossierPhoneClean = d.telephone.replace(/\s+/g, '');
      const matchPhone = dossierPhoneClean.includes(cleanPhone.replace('+229', '')) || cleanPhone.includes(dossierPhoneClean.replace('+229', ''));
      return matchNum && matchPhone;
    });
    if (found) {
      setSearchedDossier(found);
      setDossierError(false);
    } else {
      setSearchedDossier(null);
      setDossierError(true);
    }
  };

  return (
    <div className="space-y-6">
      {/* ESPACE PERSONNEL USAGER */}
      {selectedSubTab === 'espace_perso' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-emerald-900 via-slate-900 to-emerald-950 text-white rounded-2xl p-6 sm:p-8 shadow-xl border border-emerald-800/40 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-emerald-600/30 border border-emerald-500/40 flex items-center justify-center text-emerald-300 font-bold text-xl">
                  {currentUser?.prenom?.[0] || 'U'}{currentUser?.nom?.[0] || 'O'}
                </div>
                <div>
                  <div className="text-xs uppercase tracking-wider text-emerald-400 font-semibold">Espace Personnel Sécurisé • Usager</div>
                  <h2 className="text-xl sm:text-2xl font-bold text-white">
                    {currentUser ? `${currentUser.prenom} ${currentUser.nom}` : 'Mon Compte Usager'}
                  </h2>
                  <p className="text-xs text-slate-300 font-mono mt-0.5">{currentUser?.email} • {currentUser?.telephone || 'Téléphone non renseigné'}</p>
                </div>
              </div>
              <span className="px-3 py-1.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-semibold rounded-xl self-start sm:self-center">
                Statut : Compte Actif
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div 
              onClick={() => setSelectedSubTab('suivi_dossier')}
              className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-3 cursor-pointer hover:border-emerald-500 transition-colors group"
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold group-hover:scale-105 transition-transform">
                📊
              </div>
              <h3 className="font-bold text-slate-900 text-sm">Suivi de mes Dossiers</h3>
              <p className="text-xs text-slate-600">Consultez l'état de validation de vos pièces et dossiers d'orientation auprès de la DDESTFP.</p>
              <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1 pt-1">
                Accéder au suivi <ChevronRight className="w-3.5 h-3.5" />
              </span>
            </div>

            <div 
              onClick={() => setSelectedSubTab('televersement')}
              className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-3 cursor-pointer hover:border-emerald-500 transition-colors group"
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold group-hover:scale-105 transition-transform">
                📤
              </div>
              <h3 className="font-bold text-slate-900 text-sm">Téléversement de Pièces</h3>
              <p className="text-xs text-slate-600">Transmettez vos actes de naissance, bulletins de notes et quittances en toute sécurité.</p>
              <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1 pt-1">
                Téléverser un document <ChevronRight className="w-3.5 h-3.5" />
              </span>
            </div>

            <div 
              onClick={() => setSelectedSubTab('messagerie_usager')}
              className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-3 cursor-pointer hover:border-emerald-500 transition-colors group"
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold group-hover:scale-105 transition-transform">
                💬
              </div>
              <h3 className="font-bold text-slate-900 text-sm">Canal WhatsApp / Support</h3>
              <p className="text-xs text-slate-600">Échangez directement avec les conseillers de la DDESTFP pour vos questions d'orientation.</p>
              <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1 pt-1">
                Ouvrir la messagerie <ChevronRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              <span>Raccourcis & Orientation Recommandée</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div 
                onClick={() => setSelectedSubTab('annuaire')}
                className="p-4 border border-slate-200 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer space-y-1"
              >
                <div className="font-bold text-slate-900 text-xs">Annuaire des Lycées Techniques</div>
                <p className="text-xs text-slate-600">Trouvez les établissements de l'Atlantique et leurs séries.</p>
              </div>
              <div 
                onClick={() => setSelectedSubTab('ai_assistant')}
                className="p-4 border border-slate-200 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer space-y-1"
              >
                <div className="font-bold text-slate-900 text-xs">Assistant IA ORIANE</div>
                <p className="text-xs text-slate-600">Posez vos questions 24/7 sur les concours et filières.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ACCUEIL */}
      {selectedSubTab === 'accueil' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white rounded-2xl p-8 shadow-xl border border-emerald-900/40 relative overflow-hidden">
            <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-emerald-600/20 via-transparent to-transparent pointer-events-none" />
            <div className="max-w-2xl relative z-10 space-y-4">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white flex flex-col gap-1">
                <span>Plateforme Numérique ORIANE</span>
                <span className="text-xs sm:text-sm font-medium text-emerald-400">
                  ORIentation Autonome et Numérique pour l'Education
                </span>
              </h2>
              <p className="text-slate-300 text-sm leading-relaxed">
                Ministère des Enseignements Secondaire, Technique et de la Formation Professionnelle (MESTFP). Simplifiez vos démarches d’orientation scolaire, consultez l’annuaire des lycées techniques, échangez avec notre assistant IA et prenez rendez-vous avec nos conseillers spécialisés.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  onClick={() => setSelectedSubTab('annuaire')}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl shadow-md transition-all flex items-center gap-2"
                >
                  <Building className="w-4 h-4" /> Explorer l'Annuaire
                </button>
                <button
                  onClick={() => setSelectedSubTab('ai_assistant')}
                  className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-emerald-700/60 font-semibold text-xs rounded-xl transition-all flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4" /> Poser une question à l'IA
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
                01
              </div>
              <h3 className="font-semibold text-slate-900 text-sm">Annuaire des Établissements</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Trouvez les lycées techniques et professionnels de l’Atlantique (Abomey-Calavi, Allada, etc.) avec leurs filières et capacités.
              </p>
              <button 
                onClick={() => setSelectedSubTab('annuaire')}
                className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 pt-1"
              >
                Consulter <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
                02
              </div>
              <h3 className="font-semibold text-slate-900 text-sm">Guide des Formations & Séries</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Découvrez les débouchés des séries industrielles (F3, F4), tertiaires (G2) et agricoles pour bâtir votre avenir.
              </p>
              <button 
                onClick={() => setSelectedSubTab('formations')}
                className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 pt-1"
              >
                Voir les filières <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
                03
              </div>
              <h3 className="font-semibold text-slate-900 text-sm">Assistance & Rendez-vous</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Besoin d’aide personnalisée ? Prenez rendez-vous en ligne avec un conseiller de la DDESTFP ou suivez votre dossier en temps réel.
              </p>
              <button 
                onClick={() => setSelectedSubTab('rendez_vous')}
                className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 pt-1"
              >
                Prendre RDV <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Dernières Actualités & Communiqués (Phase 7) */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Dernières Actualités & Communiqués Officiels</h3>
                <p className="text-xs text-slate-500">Informations vérifiées de la DDESTFP Atlantique</p>
              </div>
              <button
                onClick={() => setSelectedSubTab('actualites')}
                className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
              >
                Voir toutes les actualités & archives <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activePublications.slice(0, 2).map(pub => (
                <div 
                  key={pub.id} 
                  onClick={() => setSelectedPublication(pub)}
                  className="p-4 border border-slate-200 rounded-xl space-y-2 bg-slate-50/60 hover:bg-slate-100 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded">
                      {pub.categorie}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">{pub.dateDebut}</span>
                  </div>
                  <h4 className="font-bold text-slate-900 text-xs line-clamp-1 group-hover:text-emerald-700 transition-colors">{pub.titre}</h4>
                  <p className="text-xs text-slate-600 line-clamp-2">{pub.contenu}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ACTUALITES & ARCHIVES (PHASE 7) */}
      {selectedSubTab === 'actualites' && (
        <div className="space-y-6 bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <h3 className="font-bold text-slate-900 text-base">Actualités, Communiqués & Archives Officielles</h3>
              <p className="text-xs text-slate-500 mt-0.5">Espace d'information officiel de la DDESTFP</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPubMode('actifs')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${pubMode === 'actifs' ? 'bg-emerald-700 text-white' : 'bg-slate-100 text-slate-700'}`}
              >
                Actus & Communiqués ({activePublications.length})
              </button>
              <button
                onClick={() => setPubMode('archives')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${pubMode === 'archives' ? 'bg-emerald-700 text-white' : 'bg-slate-100 text-slate-700'}`}
              >
                Archives ({archivedPublications.length})
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Rechercher par mot-clé, titre ou contenu..."
                value={pubSearch}
                onChange={(e) => setPubSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600 bg-white"
              />
            </div>
            <select
              value={pubCategory}
              onChange={(e) => setPubCategory(e.target.value)}
              className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white font-medium w-full sm:w-auto"
            >
              <option value="Tous">Toutes les catégories</option>
              <option value="Orientation">Orientation</option>
              <option value="Inscriptions">Inscriptions</option>
              <option value="Calendrier">Calendrier</option>
              <option value="Communiqués">Communiqués</option>
            </select>
          </div>

          <div className="space-y-4">
            {(pubMode === 'actifs' ? activePublications : archivedPublications)
              .filter(p => {
                const matchCat = pubCategory === 'Tous' || p.categorie === pubCategory;
                const matchSearch = p.titre.toLowerCase().includes(pubSearch.toLowerCase()) || p.contenu.toLowerCase().includes(pubSearch.toLowerCase());
                return matchCat && matchSearch;
              })
              .map(pub => (
                <div 
                  key={pub.id} 
                  onClick={() => setSelectedPublication(pub)}
                  className="p-5 border border-slate-200 rounded-xl space-y-3 bg-slate-50/50 hover:bg-slate-100 transition-colors cursor-pointer group"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded-md">
                        {pub.categorie}
                      </span>
                      <span className="text-xs text-slate-500 font-mono">Affichage : {pub.dateDebut} au {pub.dateFin}</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${pub.statut === 'Publié' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'}`}>
                      {pub.statut}
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm group-hover:text-emerald-700 transition-colors">{pub.titre}</h4>
                  <p className="text-xs text-slate-700 leading-relaxed">{pub.contenu}</p>
                  <div className="flex flex-wrap items-center justify-between pt-2 border-t border-slate-200 text-[11px] text-slate-500 gap-2">
                    <span>Auteur : <strong className="text-slate-700">{pub.auteur}</strong></span>
                    {pub.pieceJointe && (
                      <span className="text-emerald-700 font-semibold flex items-center gap-1 hover:underline">
                        📎 Pièce jointe : {pub.pieceJointe}
                      </span>
                    )}
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}


      {/* ANNUAIRE */}
      {selectedSubTab === 'annuaire' && (
        <div className="space-y-5 bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-bold text-slate-900 text-base">Annuaire des Établissements d'Enseignement Technique</h3>
              <p className="text-xs text-slate-500">Liste officielle des lycées techniques et professionnels de l’Atlantique</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Rechercher par nom..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 pr-4 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600 w-56"
                />
              </div>
              <select
                value={selectedCommune}
                onChange={(e) => setSelectedCommune(e.target.value)}
                className="px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600 bg-white"
              >
                <option value="Tous">Toutes les communes</option>
                <option value="Abomey-Calavi">Abomey-Calavi</option>
                <option value="Allada">Allada</option>
                <option value="Cotonou">Cotonou</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {filteredEtablissements.map(eta => (
              <div key={eta.id} className="border border-slate-200 rounded-xl p-5 hover:border-emerald-500 transition-colors bg-slate-50/50 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-semibold text-slate-900 text-sm">{eta.nom}</h4>
                    <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-semibold rounded shrink-0">
                      {eta.type}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">{eta.description}</p>
                  <div className="flex items-center gap-4 text-xs text-slate-500">
                    <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-emerald-600" /> {eta.commune}</span>
                    <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5 text-emerald-600" /> {eta.contact}</span>
                  </div>
                  <div className="pt-2 border-t border-slate-200">
                    <div className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold mb-1.5">Filières proposées :</div>
                    <div className="flex flex-wrap gap-1.5">
                      {eta.filiereList.map((fil, idx) => (
                        <span key={idx} className="px-2 py-0.5 bg-white border border-slate-200 text-slate-700 text-[11px] rounded-md font-medium">
                          {fil}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
                  <span>Capacité d'accueil : <strong>{eta.capaciteAccueil} places</strong></span>
                  <button 
                    onClick={() => setSelectedSubTab('rendez_vous')}
                    className="text-emerald-700 font-semibold hover:underline"
                  >
                    Demander conseil
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FORMATIONS */}
      {selectedSubTab === 'formations' && (
        <div className="space-y-5 bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
          <div>
            <h3 className="font-bold text-slate-900 text-base">Guide des Formations & Séries Techniques</h3>
            <p className="text-xs text-slate-500">Présentation des filières industrielles, tertiaires et agricoles au Bénin</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {FORMATIONS_INITIALES.map(form => (
              <div key={form.id} className="border border-slate-200 rounded-xl p-5 space-y-3 bg-white shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 bg-emerald-50 text-emerald-800 text-xs font-bold rounded-lg font-mono">
                    Série {form.code}
                  </span>
                  <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg">
                    {form.secteur}
                  </span>
                </div>
                <h4 className="font-bold text-slate-900 text-sm">{form.nom}</h4>
                <p className="text-xs text-slate-600 leading-relaxed">{form.description}</p>
                <div className="space-y-1.5 pt-2 border-t border-slate-100">
                  <div className="text-[11px] font-semibold text-slate-700">Conditions d'accès :</div>
                  <p className="text-xs text-slate-600">{form.conditionsAcces}</p>
                </div>
                <div className="space-y-1.5 pt-2 border-t border-slate-100">
                  <div className="text-[11px] font-semibold text-slate-700">Principaux débouchés :</div>
                  <ul className="list-disc list-inside text-xs text-slate-600 space-y-0.5">
                    {form.debouches.map((deb, idx) => (
                      <li key={idx}>{deb}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* AI ASSISTANT */}
      {selectedSubTab === 'ai_assistant' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs flex flex-col h-[650px] overflow-hidden">
          <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-600/30 rounded-lg text-emerald-400">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold text-sm">Assistant Virtuel ORIANE (Propulsé par Google Gemini)</h3>
                <p className="text-xs text-slate-400">Posez vos questions sur l'orientation, les lycées techniques et les conditions d'accès</p>
              </div>
            </div>
            <span className="px-2.5 py-1 bg-emerald-900 text-emerald-300 text-[10px] font-semibold rounded">
              IA Active
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/50">
            {chatMessages.map((msg, index) => (
              <div key={index} className={`flex gap-3 max-w-2xl ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'user' ? 'bg-emerald-700 text-white' : 'bg-slate-900 text-emerald-400'}`}>
                  {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>
                <div className={`p-4 rounded-xl text-xs leading-relaxed ${msg.role === 'user' ? 'bg-emerald-700 text-white rounded-tr-none' : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none shadow-xs'}`}>
                  {msg.content}
                </div>
              </div>
            ))}
            {isAiLoading && (
              <div className="flex gap-3 max-w-xl">
                <div className="w-8 h-8 rounded-full bg-slate-900 text-emerald-400 flex items-center justify-center">
                  <Bot className="w-4 h-4 animate-pulse" />
                </div>
                <div className="p-4 rounded-xl bg-white border border-slate-200 text-xs text-slate-500 shadow-xs flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-600 animate-ping" />
                  <span>ORIANE réfléchit à votre requête...</span>
                </div>
              </div>
            )}
          </div>

          <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-slate-200 flex gap-3">
            <input
              type="text"
              placeholder="Ex: Quelles sont les conditions d'accès au Lycée Technique d'Abomey-Calavi en série F3 ?"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              disabled={isAiLoading}
              className="flex-1 px-4 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
            <button
              type="submit"
              disabled={isAiLoading || !userInput.trim()}
              className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-semibold flex items-center gap-2 disabled:opacity-50 transition-colors shadow-xs"
            >
              <span>Envoyer</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}

      {/* RENDEZ-VOUS */}
      {selectedSubTab === 'rendez_vous' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 max-w-2xl mx-auto space-y-6">
          <div>
            <h3 className="font-bold text-slate-900 text-base">Demande de Rendez-vous en Ligne</h3>
            <p className="text-xs text-slate-500">Prenez rendez-vous avec un conseiller en orientation de la DDESTFP Atlantique</p>
          </div>

          {rdvSuccess ? (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-6 text-center space-y-4">
              <div className="w-12 h-12 bg-emerald-600 text-white rounded-full flex items-center justify-center mx-auto shadow-md">
                <CheckCircle className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-emerald-900 text-sm">Demande de Rendez-vous Enregistrée !</h4>
              <p className="text-xs text-emerald-800">
                Votre code de confirmation est : <strong className="font-mono text-sm underline">{rdvSuccess}</strong>. Un conseiller vous contactera sous 24h pour confirmer l'horaire exact.
              </p>
              <button
                onClick={() => setRdvSuccess(null)}
                className="px-4 py-2 bg-emerald-700 text-white rounded-lg text-xs font-semibold hover:bg-emerald-800 transition-colors"
              >
                Faire une autre demande
              </button>
            </div>
          ) : (
            <form onSubmit={handleRdvSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Nom</label>
                  <input
                    type="text"
                    required
                    value={rdvForm.nom}
                    onChange={(e) => setRdvForm({...rdvForm, nom: e.target.value})}
                    placeholder="Ex: AGOSSOU"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Prénom</label>
                  <input
                    type="text"
                    required
                    value={rdvForm.prenom}
                    onChange={(e) => setRdvForm({...rdvForm, prenom: e.target.value})}
                    placeholder="Ex: Koffi Marc"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Numéro de téléphone (WhatsApp)</label>
                  <input
                    type="tel"
                    required
                    value={rdvForm.telephone}
                    onChange={(e) => setRdvForm({...rdvForm, telephone: e.target.value})}
                    placeholder="+229 01 97 00 00 00"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Date souhaitée</label>
                  <input
                    type="date"
                    required
                    value={rdvForm.date}
                    onChange={(e) => setRdvForm({...rdvForm, date: e.target.value})}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Motif de la consultation</label>
                <select
                  value={rdvForm.motif}
                  onChange={(e) => setRdvForm({...rdvForm, motif: e.target.value})}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600 bg-white"
                >
                  <option value="Orientation technique">Conseil en orientation technique et professionnelle</option>
                  <option value="Réorientation">Réorientation de filière</option>
                  <option value="Difficulté d'inscription">Assistance aux formalités d'inscription</option>
                  <option value="Autre">Autre demande</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-semibold transition-colors shadow-sm flex items-center justify-center gap-2"
              >
                <Calendar className="w-4 h-4" /> Soumettre la demande de rendez-vous
              </button>
            </form>
          )}
        </div>
      )}

      {/* TELEVERSEMENT PIÈCES */}
      {selectedSubTab === 'televersement' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 max-w-3xl mx-auto space-y-6">
          <div>
            <h3 className="font-bold text-slate-900 text-base">Téléversement Sécurisé de Pièces Justificatives</h3>
            <p className="text-xs text-slate-500">Transmettez vos pièces justificatives (Acte de naissance, bulletins de 3ème, quittance de concours 2000 FCFA) pour validation par la DDESTFP Atlantique.</p>
          </div>

          {uploadSuccess && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>Pièce justificative téléversée et transmise avec succès au dossier de la DDESTFP !</span>
            </div>
          )}

          <form onSubmit={(e) => {
            e.preventDefault();
            if (!uploadDocForm.nomFichier) return;
            const newDoc = {
              id: `doc-${Date.now()}`,
              numeroDossier: uploadDocForm.numeroDossier,
              typeDoc: uploadDocForm.typeDoc,
              nomFichier: uploadDocForm.nomFichier,
              date: new Date().toISOString().replace('T', ' ').substring(0, 16),
              statut: 'En attente de vérification DDESTFP'
            };
            setUploadedFilesList([newDoc, ...uploadedFilesList]);
            setUploadSuccess(true);
            setTimeout(() => setUploadSuccess(false), 4000);
            setUploadDocForm({...uploadDocForm, nomFichier: ''});
          }} className="space-y-4 bg-slate-50/50 p-5 rounded-xl border border-slate-200">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Numéro de Dossier / Inscription</label>
                <input
                  type="text"
                  required
                  value={uploadDocForm.numeroDossier}
                  onChange={(e) => setUploadDocForm({...uploadDocForm, numeroDossier: e.target.value})}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg font-mono uppercase bg-white"
                  placeholder="Ex: ATL-2026-001"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Type de Document</label>
                <select
                  value={uploadDocForm.typeDoc}
                  onChange={(e) => setUploadDocForm({...uploadDocForm, typeDoc: e.target.value})}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                >
                  <option value="Acte de Naissance">Extrait d'Acte de Naissance légalisé</option>
                  <option value="Bulletins de Notes 3ème">Bulletins scolaires / Relevé de notes 3ème</option>
                  <option value="Quittance de Versement (2 000 FCFA)">Quittance de versement (Concours MESTFP)</option>
                  <option value="Fiche d'Inscription Lycée ASBA">Fiche d'inscription / Partenaire ASBA</option>
                  <option value="Autre justificatif">Autre pièce justificative</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Sélectionner le fichier (PDF, JPG, PNG)</label>
              <div className="border-2 border-dashed border-slate-300 hover:border-emerald-500 rounded-xl p-6 text-center bg-white transition-colors cursor-pointer relative">
                <input
                  type="file"
                  required
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      setUploadDocForm({...uploadDocForm, nomFichier: e.target.files[0].name});
                    }
                  }}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
                <div className="space-y-2 pointer-events-none">
                  <div className="w-10 h-10 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto">
                    <Upload className="w-5 h-5" />
                  </div>
                  <div className="text-xs font-semibold text-slate-800">
                    {uploadDocForm.nomFichier ? <span className="text-emerald-700">{uploadDocForm.nomFichier}</span> : 'Glissez-déposez votre fichier ici ou cliquez pour parcourir'}
                  </div>
                  <p className="text-[10px] text-slate-500">Format accepté : PDF ou Image claire (Max 10 Mo)</p>
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-2 shadow-xs transition-colors"
            >
              <Upload className="w-4 h-4" /> Transmettre la pièce au dossier sécurisé
            </button>
          </form>

          <div className="space-y-3 pt-4 border-t border-slate-200">
            <h4 className="font-bold text-slate-900 text-xs">Historique des Pièces Téléversées ({uploadedFilesList.length})</h4>
            <div className="space-y-2">
              {uploadedFilesList.map(doc => (
                <div key={doc.id} className="p-3 bg-white border border-slate-200 rounded-xl flex items-center justify-between text-xs gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-semibold text-slate-900">{doc.typeDoc}</div>
                      <div className="text-[11px] text-slate-500 font-mono">{doc.nomFichier} • Dossier : {doc.numeroDossier}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] text-slate-400 font-mono hidden sm:inline">{doc.date}</span>
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-semibold ${doc.statut === 'Validé' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                      {doc.statut}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* CANAL WHATSAPP USAGER */}
      {selectedSubTab === 'messagerie_usager' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs max-w-3xl mx-auto flex flex-col h-[650px] overflow-hidden">
          <div className="bg-emerald-800 text-white px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-white">
                <MessageSquare className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-sm">Canal WhatsApp Pro - Support ORIANE</h3>
                <p className="text-xs text-emerald-200">Échange direct avec la DDESTFP Atlantique (Dossier ATL-2026-001)</p>
              </div>
            </div>
            <span className="px-2.5 py-1 bg-emerald-950/60 text-emerald-200 text-[10px] font-semibold rounded">
              En Ligne
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50">
            {usagerChatMessages.map((msg, index) => (
              <div key={index} className={`flex gap-3 max-w-xl ${msg.sender === 'usager' ? 'ml-auto flex-row-reverse' : ''}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.sender === 'usager' ? 'bg-emerald-700 text-white' : 'bg-slate-800 text-emerald-400'}`}>
                  {msg.sender === 'usager' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>
                <div className={`p-4 rounded-xl text-xs leading-relaxed space-y-1 ${msg.sender === 'usager' ? 'bg-emerald-700 text-white rounded-tr-none' : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none shadow-xs'}`}>
                  <p>{msg.text}</p>
                  <span className={`text-[10px] block text-right font-mono ${msg.sender === 'usager' ? 'text-emerald-200' : 'text-slate-400'}`}>{msg.time}</span>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={(e) => {
            e.preventDefault();
            if (!usagerInput.trim()) return;
            const text = usagerInput.trim();
            const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            setUsagerChatMessages(prev => [...prev, { sender: 'usager', text, time: now }]);
            setUsagerInput('');
            setTimeout(() => {
              setUsagerChatMessages(prev => [...prev, { 
                sender: 'agent', 
                text: 'Message bien reçu. Un conseiller de la DDESTFP prend en charge votre préoccupation et mettra à jour votre dossier.', 
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
              }]);
            }, 1200);
          }} className="p-4 bg-white border-t border-slate-200 flex gap-3">
            <input
              type="text"
              placeholder="Écrivez votre message WhatsApp au service d'orientation..."
              value={usagerInput}
              onChange={(e) => setUsagerInput(e.target.value)}
              className="flex-1 px-4 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
            <button
              type="submit"
              disabled={!usagerInput.trim()}
              className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-semibold flex items-center gap-2 disabled:opacity-50 transition-colors shadow-xs"
            >
              <span>Envoyer</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}

      {/* SUIVI DOSSIER (Cloisonné & Sécurisé) */}
      {selectedSubTab === 'suivi_dossier' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 max-w-2xl mx-auto space-y-6">
          <div>
            <h3 className="font-bold text-slate-900 text-base">Suivi Sécurisé de votre Dossier d'Orientation</h3>
            <p className="text-xs text-slate-500">Pour garantir la confidentialité stricte (cloisonnement des données), veuillez saisir votre numéro de dossier et votre numéro de téléphone associé.</p>
          </div>

          <form onSubmit={handleSearchDossier} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Numéro de dossier :</label>
              <input
                type="text"
                required
                placeholder="Ex: ATL-2026-001"
                value={searchDossierNum}
                onChange={(e) => setSearchDossierNum(e.target.value)}
                className="w-full px-4 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600 font-mono uppercase bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Numéro de téléphone associé :</label>
              <input
                type="text"
                required
                placeholder="Ex: +229 01 97 12 34"
                value={searchDossierPhone}
                onChange={(e) => setSearchDossierPhone(e.target.value)}
                className="w-full px-4 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600 font-mono bg-white"
              />
              <span className="text-[10px] text-slate-500 mt-1 block">Requis pour authentifier l'accès exclusif à votre dossier personnel.</span>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-colors shadow-xs"
            >
              <Search className="w-4 h-4" /> Consulter mon dossier en toute sécurité
            </button>
          </form>

          {dossierError && (
            <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
              <span>Accès refusé ou introuvable. Le numéro de dossier et le numéro de téléphone doivent correspondre exactement. (Astuce démo : ATL-2026-001 avec +229 01 97 12 34)</span>
            </div>
          )}

          {searchedDossier && (
            <div className="border border-emerald-200 bg-emerald-50/30 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-emerald-100 pb-3">
                <div>
                  <div className="text-[10px] uppercase font-semibold text-emerald-700">Dossier Officiel Sécurisé</div>
                  <h4 className="font-bold text-slate-900 text-sm font-mono">{searchedDossier.numeroDossier}</h4>
                </div>
                <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 font-semibold text-xs rounded-lg">
                  {searchedDossier.statut}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-slate-500 block">Usager :</span>
                  <strong className="text-slate-900">{searchedDossier.nom} {searchedDossier.prenom}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Téléphone :</span>
                  <strong className="text-slate-900 font-mono">{searchedDossier.telephone}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Niveau actuel :</span>
                  <strong className="text-slate-900">{searchedDossier.niveauActuel}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Série souhaitée :</span>
                  <strong className="text-slate-900">{searchedDossier.serieSouhaitee}</strong>
                </div>
              </div>
              {searchedDossier.notes && (
                <div className="p-3 bg-white rounded-lg border border-slate-200 text-xs text-slate-700">
                  <span className="font-semibold block mb-0.5 text-slate-900">Dernier commentaire / suivi :</span>
                  {searchedDossier.notes}
                </div>
              )}

              <div className="pt-4 border-t border-emerald-200 mt-4 space-y-3">
                <h5 className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                  <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
                  Donnez votre avis sur la qualité de service reçue (Phase 8)
                </h5>
                {satisfactionSubmitted ? (
                  <div className="p-3 bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs rounded-lg flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-700" />
                    <span>Merci ! Votre évaluation a été enregistrée avec succès.</span>
                  </div>
                ) : (
                  <form onSubmit={(e) => handleSatisfactionSubmit(e, searchedDossier)} className="space-y-3 bg-white p-4 rounded-xl border border-slate-200">
                    <div className="flex items-center gap-2">
                      <label className="text-xs font-semibold text-slate-700">Note de satisfaction :</label>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            type="button"
                            key={star}
                            onClick={() => setSatisfactionForm({...satisfactionForm, note: star})}
                            className="p-1 focus:outline-none"
                          >
                            <Star className={`w-4 h-4 ${star <= satisfactionForm.note ? 'text-amber-500 fill-amber-400' : 'text-slate-300'}`} />
                          </button>
                        ))}
                      </div>
                      <span className="text-xs font-bold text-slate-800 ml-1">{satisfactionForm.note}/5</span>
                    </div>
                    <div>
                      <input
                        type="text"
                        placeholder="Commentaire ou suggestion (optionnel)..."
                        value={satisfactionForm.commentaire}
                        onChange={(e) => setSatisfactionForm({...satisfactionForm, commentaire: e.target.value})}
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-semibold transition-colors"
                    >
                      Envoyer mon évaluation
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Publication Reader Modal */}
      {selectedPublication && (
        <div className="fixed inset-0 bg-slate-950/70 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-xl w-full p-6 space-y-5 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded-md">
                  {selectedPublication.categorie}
                </span>
                <h3 className="font-bold text-slate-900 text-lg mt-2">{selectedPublication.titre}</h3>
                <span className="text-xs text-slate-500 font-mono mt-1 block">Période d'affichage : {selectedPublication.dateDebut} au {selectedPublication.dateFin}</span>
              </div>
              <button
                onClick={() => setSelectedPublication(null)}
                className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg bg-slate-100"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-700 leading-relaxed">
              <p className="whitespace-pre-line">{selectedPublication.contenu}</p>
            </div>

            {selectedPublication.pieceJointe && (
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-emerald-700 font-semibold text-xs">📄 Document officiel / PDF attaché :</span>
                  <span className="text-xs text-slate-600 font-mono">{selectedPublication.pieceJointe}</span>
                </div>
                <button
                  onClick={() => alert(`Téléchargement de la pièce jointe : ${selectedPublication.pieceJointe}`)}
                  className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-semibold transition-colors"
                >
                  Télécharger / Ouvrir
                </button>
              </div>
            )}

            <div className="flex items-center justify-between pt-4 border-t border-slate-200 text-xs text-slate-500">
              <span>Auteur / Source : <strong className="text-slate-800">{selectedPublication.auteur}</strong></span>
              <button
                onClick={() => setSelectedPublication(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-semibold transition-colors"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
