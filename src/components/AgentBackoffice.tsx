import React, { useState } from 'react';
import { DepartmentId, Interaction, DossierUsager, RendezVous, Publication, SatisfactionFeedback, RappelAutomatique } from '../types';
import { INTERACTIONS_INITIALES, DOSSIERS_INITIAUX, RDV_INITIAUX } from '../data/mockData';
import { getStoredPublications, saveStoredPublications, getStoredSatisfaction, getStoredRappels, saveStoredRappels } from '../lib/authStore';
import { PhoneCall, MessageSquare, FileText, Calendar, Plus, CheckCircle, Clock, Search, User, ArrowRight, ShieldCheck, Filter, Star, BarChart2, Award, Send, Bell, Sparkles } from 'lucide-react';

interface Props {
  currentDept: DepartmentId;
  activeTab: string;
}

export default function AgentBackoffice({ currentDept, activeTab }: Props) {
  const [subTab, setSubTab] = useState(activeTab);

  React.useEffect(() => {
    setSubTab(activeTab);
  }, [activeTab]);

  const [interactions, setInteractions] = useState<Interaction[]>(INTERACTIONS_INITIALES);
  const [dossiers, setDossiers] = useState<DossierUsager[]>(DOSSIERS_INITIAUX);
  const [rdvList, setRdvList] = useState<RendezVous[]>(RDV_INITIAUX);
  const [publications, setPublications] = useState<Publication[]>(getStoredPublications());
  const [satisfactionList, setSatisfactionList] = useState<SatisfactionFeedback[]>(getStoredSatisfaction());
  const [rappelsList, setRappelsList] = useState<RappelAutomatique[]>(getStoredRappels());

  const [whatsappChats, setWhatsappChats] = useState([
    {
      id: 'chat-yves',
      usagerNom: 'YVES-TALL',
      telephone: '+229 97 55 44 33',
      dossierId: 'DOS-2026-TALL',
      unread: 1,
      lastMessage: 'Bonjour, je souhaite me renseigner sur la date du concours des lycées publics et du Lycée ASBA...',
      time: '08:30',
      messages: [
        { id: 'my1', sender: 'usager', text: 'Bonjour, je souhaite me renseigner sur la date du concours d’entrée dans les lycées publics, les pièces à fournir, les matières de composition, les filières ouvertes cette année. Et si le concours ne réussissait pas, quelles sont les pièces à fournir pour intégrer le lycée ASBA d’Akassato dans l’Atlantique, la scolarité, etc.', time: '08:30' }
      ]
    },
    {
      id: 'chat-1',
      usagerNom: 'TOSSOU Marc',
      telephone: '+229 97 12 34 56',
      dossierId: 'DOS-2026-089',
      unread: 1,
      lastMessage: 'Bonjour, est-ce que mon dossier d’orientation en 2nde STI est validé ?',
      time: '09:42',
      messages: [
        { id: 'm1', sender: 'usager', text: 'Bonjour, est-ce que mon dossier d’orientation en 2nde STI est validé ?', time: '09:40' },
        { id: 'm2', sender: 'agent', text: 'Bonjour M. TOSSOU. Votre dossier est en cours de vérification des pièces de relevé de notes. Nous vous tiendrons informé sous 24h.', time: '09:41' },
        { id: 'm3', sender: 'usager', text: 'Merci beaucoup pour votre rapidité !', time: '09:42' }
      ]
    },
    {
      id: 'chat-2',
      usagerNom: 'HOUNGBO Chantal',
      telephone: '+229 66 45 78 89',
      dossierId: 'DOS-2026-112',
      unread: 0,
      lastMessage: 'Parfait, j’ai bien noté mon rendez-vous de mardi prochain.',
      time: 'Hier',
      messages: [
        { id: 'm20', sender: 'agent', text: 'Bonjour Chantal, rappel ORIANE : Votre entretien d’orientation est programmé mardi à 10h au guichet DDESTFP Atlantique.', time: '14:00' },
        { id: 'm21', sender: 'usager', text: 'Parfait, j’ai bien noté mon rendez-vous de mardi prochain.', time: '14:05' }
      ]
    },
    {
      id: 'chat-3',
      usagerNom: 'KIKI Jean-Paul',
      telephone: '+229 95 88 12 33',
      dossierId: 'DOS-2026-204',
      unread: 2,
      lastMessage: 'Quels sont les bulletins requis pour la filière Sciences et Technologies ?',
      time: '08:15',
      messages: [
        { id: 'm30', sender: 'usager', text: 'Quels sont les bulletins requis pour la filière Sciences et Technologies ?', time: '08:15' }
      ]
    }
  ]);
  const [activeChatId, setActiveChatId] = useState('chat-yves');
  const [replyMessage, setReplyMessage] = useState('');
  const [generatingRag, setGeneratingRag] = useState(false);

  const activeChat = whatsappChats.find(c => c.id === activeChatId) || whatsappChats[0];

  const handleGenerateRagAnswer = async () => {
    try {
      setGeneratingRag(true);
      const lastUsagerMsg = [...activeChat.messages].reverse().find(m => m.sender === 'usager')?.text || activeChat.lastMessage;
      
      const res = await fetch('/api/rag-answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: lastUsagerMsg })
      });
      const data = await res.json();
      if (data.response) {
        setReplyMessage(data.response);
      } else if (data.error) {
        alert(data.error);
      }
    } catch (e: any) {
      alert("Erreur de connexion avec l'assistant RAG : " + e.message);
    } finally {
      setGeneratingRag(false);
    }
  };

  const handleSendWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyMessage.trim()) return;
    const newMsg = {
      id: `m-${Date.now()}`,
      sender: 'agent',
      text: replyMessage,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    const updatedChats = whatsappChats.map(c => {
      if (c.id === activeChatId) {
        return {
          ...c,
          lastMessage: replyMessage,
          time: 'À l\'instant',
          messages: [...c.messages, newMsg]
        };
      }
      return c;
    });
    setWhatsappChats(updatedChats);
    setReplyMessage('');
  };

  const [rappelForm, setRappelForm] = useState({
    type: 'Rendez-vous' as RappelAutomatique['type'],
    usagerNom: '',
    telephone: '+229 01 ',
    canal: 'WhatsApp' as RappelAutomatique['canal'],
    message: ''
  });
  const [rappelSuccess, setRappelSuccess] = useState(false);

  const handleRappelSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newRappel: RappelAutomatique = {
      id: `rap-${Date.now()}`,
      departementId: currentDept,
      type: rappelForm.type,
      usagerNom: rappelForm.usagerNom,
      telephone: rappelForm.telephone,
      canal: rappelForm.canal,
      message: rappelForm.message || (rappelForm.type === 'Rendez-vous' ? 'Rappel SOSP : Votre entretien d’orientation est programmé selon le planning validé.' : 'Rappel ORIANE : Veuillez fournir les pièces complémentaires requises pour finaliser votre dossier d’orientation.'),
      dateProgrammee: new Date().toISOString().replace('T', ' ').substring(0, 16),
      statut: 'Envoyé avec succès'
    };
    const updated = [newRappel, ...rappelsList];
    setRappelsList(updated);
    saveStoredRappels(updated);
    setRappelSuccess(true);
    setTimeout(() => setRappelSuccess(false), 3000);
    setRappelForm({ type: 'Rendez-vous', usagerNom: '', telephone: '+229 ', canal: 'WhatsApp', message: '' });
  };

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
      auteur: 'Agent SOSP Atlantique',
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

  // Interaction form state (Phase 6: Semi-automatic WhatsApp & Phone)
  const [callForm, setCallForm] = useState({
    usagerNom: '',
    usagerTelephone: '+229 01 ',
    canal: 'Appel Téléphonique' as Interaction['canal'],
    motif: 'Information' as Interaction['motif'],
    dossierId: '',
    resume: '',
    statut: 'En cours' as Interaction['statut'],
    dateRappel: ''
  });
  const [callSuccess, setCallSuccess] = useState(false);
  const [filterCanal, setFilterCanal] = useState<string>('Tous');

  const handleCallSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newInt: Interaction = {
      id: `int-${Date.now()}`,
      departementId: currentDept,
      dossierId: callForm.dossierId || undefined,
      usagerNom: callForm.usagerNom,
      usagerTelephone: callForm.usagerTelephone,
      canal: callForm.canal,
      motif: callForm.motif,
      resume: callForm.resume,
      statut: callForm.statut,
      agentNom: 'Agent SOSP Atlantique',
      dateCreation: new Date().toISOString().replace('T', ' ').substring(0, 16),
      dateRappel: callForm.dateRappel || undefined
    };
    setInteractions([newInt, ...interactions]);
    setCallSuccess(true);
    setTimeout(() => setCallSuccess(false), 3000);
    setCallForm({ usagerNom: '', usagerTelephone: '+229 ', canal: 'Appel Téléphonique', motif: 'Information', dossierId: '', resume: '', statut: 'En cours', dateRappel: '' });
  };

  const handleSelectDossier = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const dId = e.target.value;
    if (!dId) {
      setCallForm({...callForm, dossierId: ''});
      return;
    }
    const found = dossiers.find(d => d.id === dId);
    if (found) {
      setCallForm({
        ...callForm,
        dossierId: found.id,
        usagerNom: `${found.nom} ${found.prenom}`,
        usagerTelephone: found.telephone || '+229 01 '
      });
    }
  };

  const filteredInteractions = interactions.filter(i => {
    if (filterCanal === 'Tous') return true;
    return i.canal === filterCanal;
  });

  return (
    <div className="space-y-6">
      {/* DASHBOARD AGENT */}
      {subTab === 'dashboard_agent' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-1">
              <span className="text-xs text-slate-500 font-semibold uppercase">Interactions du jour</span>
              <div className="text-2xl font-bold text-slate-900">{interactions.length}</div>
              <span className="text-[10px] text-emerald-600 font-medium">Appels & WhatsApp synchronisés</span>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-1">
              <span className="text-xs text-slate-500 font-semibold uppercase">Dossiers suivis</span>
              <div className="text-2xl font-bold text-slate-900">{dossiers.length}</div>
              <span className="text-[10px] text-amber-600 font-medium">Indexés en temps réel</span>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-1">
              <span className="text-xs text-slate-500 font-semibold uppercase">RDV confirmés</span>
              <div className="text-2xl font-bold text-slate-900">{rdvList.length}</div>
              <span className="text-[10px] text-emerald-600 font-medium">Cette semaine</span>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-1">
              <span className="text-xs text-slate-500 font-semibold uppercase">Temps moyen traitement</span>
              <div className="text-2xl font-bold text-slate-900">3m 45s</div>
              <span className="text-[10px] text-emerald-600 font-medium">Conforme standard SOSP</span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Dernières Interactions Consignées (Call Center & WhatsApp)</h3>
                <p className="text-xs text-slate-500">Traçabilité semi-automatique optimisée (Phase 6)</p>
              </div>
              <button 
                onClick={() => setSubTab('saisie_appel')}
                className="px-3.5 py-1.5 bg-emerald-700 text-white rounded-lg text-xs font-semibold hover:bg-emerald-800 transition-colors flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" /> Nouvelle Saisie
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-700 uppercase font-semibold">
                  <tr>
                    <th className="p-3">Horodatage</th>
                    <th className="p-3">Usager / Téléphone (+229)</th>
                    <th className="p-3">Canal</th>
                    <th className="p-3">Motif</th>
                    <th className="p-3">Statut</th>
                    <th className="p-3">Agent</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {interactions.slice(0, 5).map(item => (
                    <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-3 font-mono text-slate-600">{item.dateCreation}</td>
                      <td className="p-3 font-semibold text-slate-900">
                        {item.usagerNom} 
                        <div className="text-[10px] text-slate-500 font-mono">{item.usagerTelephone}</div>
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${item.canal === 'WhatsApp' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'}`}>
                          {item.canal}
                        </span>
                      </td>
                      <td className="p-3 font-medium text-slate-800">{item.motif}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${item.statut === 'En cours' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>
                          {item.statut}
                        </span>
                      </td>
                      <td className="p-3 text-slate-600">{item.agentNom}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SAISIE RAPIDE INTERACTION (PHASE 6) */}
      {subTab === 'saisie_appel' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 max-w-2xl mx-auto space-y-6">
          <div className="border-b border-slate-200 pb-4">
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <PhoneCall className="w-5 h-5 text-emerald-700" />
              Formulaire d'Interaction Rapide - Saisie Semi-Automatique (Phase 6)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Consignation instantanée des appels téléphoniques et messages WhatsApp avec horodatage automatique</p>
          </div>

          {callSuccess && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-lg flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-600" />
              <span>Interaction enregistrée et rattachée avec succès (Horodatage automatique & Indexation dossier) !</span>
            </div>
          )}

          <form onSubmit={handleCallSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Indexation Dossier Usager (Optionnel - Rattachement instantané)</label>
              <select
                onChange={handleSelectDossier}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600 bg-white"
              >
                <option value="">-- Sélectionner un dossier élève existant (ou saisir manuellement) --</option>
                {dossiers.map(d => (
                  <option key={d.id} value={d.id}>
                    {d.numeroDossier} : {d.nom} {d.prenom} ({d.serieSouhaitee})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Canal de Communication <span className="text-red-500">*</span></label>
                <select
                  value={callForm.canal}
                  onChange={(e) => setCallForm({...callForm, canal: e.target.value as any})}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600 bg-white font-medium"
                >
                  <option value="Appel Téléphonique">📞 Appel Téléphonique</option>
                  <option value="WhatsApp">💬 WhatsApp Professionnel</option>
                  <option value="Visite Physique">🏛️ Visite Physique (Guichet)</option>
                  <option value="Portail Web">🌐 Portail Web ORIANE</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Motif Prédéfini <span className="text-red-500">*</span></label>
                <select
                  value={callForm.motif}
                  onChange={(e) => setCallForm({...callForm, motif: e.target.value as any})}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600 bg-white"
                >
                  <option value="Information">Information générale</option>
                  <option value="Prise de RDV">Prise de rendez-vous</option>
                  <option value="Réclamation">Réclamation</option>
                  <option value="Orientation">Orientation / Filière</option>
                  <option value="Inscription">Inscription</option>
                  <option value="Autre">Autre</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nom et Prénom de l'usager <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  required
                  value={callForm.usagerNom}
                  onChange={(e) => setCallForm({...callForm, usagerNom: e.target.value})}
                  placeholder="Ex: TOSSOU Marc"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600 uppercase"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Numéro de Téléphone (10 chiffres) <span className="text-red-500">*</span></label>
                <input
                  type="tel"
                  required
                  value={callForm.usagerTelephone}
                  onChange={(e) => setCallForm({...callForm, usagerTelephone: e.target.value})}
                  placeholder="+229 97 00 00 00"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600 font-mono"
                />
                <span className="text-[10px] text-slate-500 mt-0.5 block">Format béninois par défaut (+229 préfixé).</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Statut du traitement</label>
                <select
                  value={callForm.statut}
                  onChange={(e) => setCallForm({...callForm, statut: e.target.value as any})}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600 bg-white"
                >
                  <option value="Nouveau">Nouveau</option>
                  <option value="En cours">En cours</option>
                  <option value="RDV pris">RDV pris</option>
                  <option value="Orienté">Orienté</option>
                  <option value="Clôturé">Clôturé</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Date de rappel éventuel</label>
                <input
                  type="date"
                  value={callForm.dateRappel}
                  onChange={(e) => setCallForm({...callForm, dateRappel: e.target.value})}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Résumé de l'échange & Notes agent <span className="text-red-500">*</span></label>
              <textarea
                rows={3}
                required
                value={callForm.resume}
                onChange={(e) => setCallForm({...callForm, resume: e.target.value})}
                placeholder="Détails de la demande usager et suite donnée..."
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between text-xs text-slate-600">
              <span className="flex items-center gap-1.5 font-medium">
                <Clock className="w-4 h-4 text-emerald-600" />
                Horodatage automatique à la validation
              </span>
              <span className="font-mono text-[10px] text-slate-500">{new Date().toLocaleDateString()}</span>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-semibold transition-colors shadow-xs flex items-center justify-center gap-2"
            >
              <PhoneCall className="w-4 h-4" /> Enregistrer et Horodater l'interaction
            </button>
          </form>
        </div>
      )}

      {/* ECHANGES WHATSAPP (SAISIE RAPIDE WHATSAPP) */}
      {subTab === 'whatsapp_logs' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden grid grid-cols-1 md:grid-cols-3 min-h-[550px]">
          {/* Chats sidebar */}
          <div className="border-r border-slate-200 bg-slate-50 flex flex-col">
            <div className="p-4 border-b border-slate-200 bg-white">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-emerald-600" />
                WhatsApp Professional - SOSP
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">Canal direct usagers (Parents & Élèves)</p>
            </div>
            <div className="divide-y divide-slate-200 overflow-y-auto flex-1">
              {whatsappChats.map(chat => (
                <div
                  key={chat.id}
                  onClick={() => setActiveChatId(chat.id)}
                  className={`p-3.5 cursor-pointer transition-colors flex items-start gap-3 ${activeChatId === chat.id ? 'bg-emerald-50/70 border-l-4 border-emerald-600' : 'hover:bg-slate-100/70'}`}
                >
                  <div className="w-9 h-9 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center text-xs shrink-0 shadow-xs">
                    {chat.usagerNom.substring(0, 2).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <strong className="text-xs text-slate-900 truncate">{chat.usagerNom}</strong>
                      <span className="text-[10px] text-slate-400">{chat.time}</span>
                    </div>
                    <div className="text-[10px] text-emerald-700 font-mono">{chat.dossierId}</div>
                    <p className="text-xs text-slate-600 truncate mt-0.5">{chat.lastMessage}</p>
                  </div>
                  {chat.unread > 0 && (
                    <span className="bg-emerald-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full shrink-0">
                      {chat.unread}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Active Chat Window */}
          <div className="md:col-span-2 flex flex-col bg-white">
            <div className="px-6 py-3.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-emerald-700 text-white font-bold flex items-center justify-center text-xs">
                  {activeChat.usagerNom.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-xs">{activeChat.usagerNom}</h4>
                  <span className="text-[10px] text-slate-500 font-mono">{activeChat.telephone} • {activeChat.dossierId}</span>
                </div>
              </div>
              <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded-full">
                Connecté (WhatsApp Pro)
              </span>
            </div>

            {/* Messages container */}
            <div className="flex-1 p-6 space-y-4 overflow-y-auto bg-slate-50/30">
              {activeChat.messages.map(msg => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.sender === 'agent' ? 'items-end' : 'items-start'}`}
                >
                  <div className={`max-w-md px-4 py-2.5 rounded-2xl text-xs leading-relaxed shadow-xs ${msg.sender === 'agent' ? 'bg-emerald-700 text-white rounded-br-xs' : 'bg-white text-slate-800 border border-slate-200 rounded-bl-xs'}`}>
                    {msg.text}
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1 px-1 font-mono">{msg.time}</span>
                </div>
              ))}
            </div>

            {/* Quick Actions & Input Form */}
            <div className="p-4 border-t border-slate-200 bg-white space-y-3">
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={handleGenerateRagAnswer}
                  disabled={generatingRag}
                  className="px-3 py-1 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-[11px] font-bold whitespace-nowrap transition-colors flex items-center gap-1 shadow-xs disabled:opacity-50"
                >
                  <Sparkles className={`w-3.5 h-3.5 ${generatingRag ? 'animate-spin' : ''}`} />
                  {generatingRag ? 'Réflexion IA en cours...' : '🤖 Assistant ORIANE'}
                </button>
                <button
                  type="button"
                  onClick={() => setReplyMessage("Bonjour, nous avons bien reçu votre demande d'orientation. Votre dossier est en cours de traitement par le Call Center.")}
                  className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[11px] font-medium whitespace-nowrap transition-colors"
                >
                  💬 Modèle : Accusé réception dossier
                </button>
                <button
                  type="button"
                  onClick={() => setReplyMessage("Rappel ORIANE : Veuillez fournir les pièces complémentaires requises (relevé de notes) pour valider votre orientation.")}
                  className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[11px] font-medium whitespace-nowrap transition-colors"
                >
                  📎 Modèle : Pièces manquantes
                </button>
                <button
                  type="button"
                  onClick={() => setReplyMessage("Votre entretien d'orientation est confirmé selon le planning validé au guichet DDESTFP.")}
                  className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[11px] font-medium whitespace-nowrap transition-colors"
                >
                  📅 Modèle : RDV Entretien
                </button>
              </div>

              <form onSubmit={handleSendWhatsApp} className="flex items-center gap-2">
                <input
                  type="text"
                  value={replyMessage}
                  onChange={(e) => setReplyMessage(e.target.value)}
                  placeholder="Écrire un message WhatsApp professionnel..."
                  className="flex-1 px-3.5 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600 bg-white"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-semibold transition-colors shadow-xs flex items-center gap-1.5 shrink-0"
                >
                  <Send className="w-3.5 h-3.5" /> Envoyer
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* TRACABILITE GLOBALE & WHATSAPP (PHASE 6) */}
      {subTab === 'tracabilite_phase6' && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <h3 className="font-bold text-slate-900 text-base">Journal Consolidé de Traçabilité (Appels & WhatsApp)</h3>
              <p className="text-xs text-slate-500 mt-0.5">Phase 6 : Traçabilité totale des flux entrants et sortants de la DDESTFP Atlantique</p>
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-slate-400" />
              <select
                value={filterCanal}
                onChange={(e) => setFilterCanal(e.target.value)}
                className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white font-medium"
              >
                <option value="Tous">Tous les canaux</option>
                <option value="Appel Téléphonique">Appel Téléphonique</option>
                <option value="WhatsApp">WhatsApp</option>
                <option value="Visite Physique">Visite Physique</option>
                <option value="Portail Web">Portail Web</option>
              </select>
            </div>
          </div>

          <div className="space-y-3">
            {filteredInteractions.map(item => (
              <div key={item.id} className="p-4 border border-slate-200 rounded-xl space-y-2 bg-slate-50/60 hover:bg-slate-50 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${item.canal === 'WhatsApp' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-800'}`}>
                      {item.canal}
                    </span>
                    <span className="font-semibold text-slate-900 text-xs">{item.usagerNom}</span>
                    <span className="font-mono text-slate-500 text-xs">({item.usagerTelephone})</span>
                  </div>
                  <span className="text-xs text-slate-500 font-mono">{item.dateCreation}</span>
                </div>
                <p className="text-xs text-slate-700 pl-2 border-l-2 border-emerald-600">{item.resume}</p>
                <div className="flex flex-wrap items-center justify-between pt-1 text-[11px] text-slate-500 gap-2">
                  <div className="flex items-center gap-3">
                    <span>Motif : <strong className="text-slate-800">{item.motif}</strong></span>
                    <span>Statut : <strong className="text-emerald-700">{item.statut}</strong></span>
                  </div>
                  <span className="text-slate-600">Agent : {item.agentNom}</span>
                </div>
              </div>
            ))}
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


      {/* DOSSIERS USAGERS */}
      {subTab === 'dossiers_usagers' && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm">Gestion des Dossiers d'Orientation</h3>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Rechercher par dossier..."
                className="pl-9 pr-4 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600 w-56"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-700 uppercase font-semibold">
                <tr>
                  <th className="p-3">N° Dossier</th>
                  <th className="p-3">Usager / Téléphone</th>
                  <th className="p-3">Niveau / Série Souhaitée</th>
                  <th className="p-3">Statut</th>
                  <th className="p-3">Dernier Suivi</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {dossiers.map(dos => (
                  <tr key={dos.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-3 font-mono font-semibold text-emerald-700">{dos.numeroDossier}</td>
                    <td className="p-3">
                      <div className="font-semibold text-slate-900">{dos.nom} {dos.prenom}</div>
                      <div className="text-[10px] text-slate-500 font-mono">{dos.telephone}</div>
                    </td>
                    <td className="p-3">
                      <div className="font-medium text-slate-800">{dos.serieSouhaitee}</div>
                      <div className="text-[10px] text-slate-500">{dos.niveauActuel}</div>
                    </td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 bg-amber-100 text-amber-800 rounded text-[10px] font-semibold">
                        {dos.statut}
                      </span>
                    </td>
                    <td className="p-3 text-slate-600">{dos.dernierAgent || 'N/A'}</td>
                    <td className="p-3 text-right">
                      <button className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded font-semibold text-xs">
                        Gérer
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* AGENDA */}
      {subTab === 'agenda_agent' && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-900 text-sm">Agenda des Rendez-vous et Rappels</h3>
          <div className="space-y-3">
            {rdvList.map(rdv => (
              <div key={rdv.id} className="p-4 border border-slate-200 rounded-xl flex items-center justify-between bg-slate-50/50">
                <div className="space-y-1">
                  <div className="font-semibold text-slate-900 text-xs flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-emerald-600" />
                    <span>{rdv.dateHeure}</span>
                    <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] rounded font-semibold">{rdv.statut}</span>
                  </div>
                  <div className="text-xs text-slate-700">Usager : <strong>{rdv.usagerNom}</strong> ({rdv.telephone})</div>
                  <div className="text-xs text-slate-500">Motif : {rdv.motif}</div>
                </div>
                <button className="px-3.5 py-1.5 bg-emerald-700 text-white rounded-lg text-xs font-semibold hover:bg-emerald-800 transition-colors">
                  Valider l'entretien
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* KPIS & SATISFACTION (PHASE 8) */}
      {subTab === 'kpis_satisfaction' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-2">
              <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
                <span>Dossiers Traités</span>
                <FileText className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl font-bold text-slate-900">{dossiers.length + 14}</div>
              <p className="text-[11px] text-emerald-600 font-medium">↑ +12% cette semaine</p>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-2">
              <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
                <span>Temps Moyen de Traitement</span>
                <Clock className="w-4 h-4 text-amber-600" />
              </div>
              <div className="text-2xl font-bold text-slate-900">14 min</div>
              <p className="text-[11px] text-slate-500">Objectif institutionnel &lt; 20 min</p>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-2">
              <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
                <span>Taux de Résolution</span>
                <CheckCircle className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl font-bold text-slate-900">96.8%</div>
              <p className="text-[11px] text-emerald-600 font-medium">Excellente performance</p>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-2">
              <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
                <span>Indice Satisfaction Global</span>
                <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
              </div>
              <div className="text-2xl font-bold text-slate-900">4.8 / 5</div>
              <p className="text-[11px] text-slate-500">Basé sur {satisfactionList.length} retours usagers</p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
                  Retours & Avis de Satisfaction Post-Interaction (Phase 8)
                </h3>
                <p className="text-xs text-slate-500">Évaluation de la qualité de service perçue par les usagers suite aux orientations et clôtures</p>
              </div>
            </div>

            <div className="space-y-3">
              {satisfactionList.map(sat => (
                <div key={sat.id} className="p-4 border border-slate-200 rounded-xl space-y-2 bg-slate-50/50 hover:bg-slate-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <strong className="text-xs text-slate-900">{sat.usagerNom}</strong>
                      <span className="text-[10px] text-slate-500 font-mono">({sat.date})</span>
                    </div>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map(star => (
                        <Star
                          key={star}
                          className={`w-3.5 h-3.5 ${star <= sat.note ? 'text-amber-500 fill-amber-400' : 'text-slate-300'}`}
                        />
                      ))}
                      <span className="text-xs font-bold text-slate-800 ml-1">{sat.note}/5</span>
                    </div>
                  </div>
                  {sat.commentaire && (
                    <p className="text-xs text-slate-700 italic bg-white p-3 rounded-lg border border-slate-100">
                      "{sat.commentaire}"
                    </p>
                  )}
                  <div className="text-[11px] text-slate-500 flex items-center justify-between pt-1">
                    <span>Agent en charge : <strong className="text-slate-700">{sat.agentNom}</strong></span>
                    {sat.dossierId && <span className="font-mono text-emerald-700">Dossier lié : {sat.dossierId}</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* RAPPELS AUTOMATIQUES (RDV & PIÈCES) */}
      {subTab === 'rappels_auto' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 max-w-2xl mx-auto space-y-6">
            <div className="border-b border-slate-200 pb-4">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <Bell className="w-5 h-5 text-emerald-700" />
                Déclenchement / Planification de Rappels Automatiques
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">Envoyez des rappels SMS ou WhatsApp automatisés pour les rendez-vous ou pièces complémentaires à fournir</p>
            </div>

            {rappelSuccess && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-lg flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                <span>Rappel automatique programmé et transmis avec succès à l'usager !</span>
              </div>
            )}

            <form onSubmit={handleRappelSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Type de Rappel <span className="text-red-500">*</span></label>
                  <select
                    value={rappelForm.type}
                    onChange={(e) => setRappelForm({...rappelForm, type: e.target.value as any})}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600 bg-white"
                  >
                    <option value="Rendez-vous">Rendez-vous (Entretien / Orientation)</option>
                    <option value="Pièces complémentaires">Pièces complémentaires (Dossier incomplet)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Canal de Diffusion <span className="text-red-500">*</span></label>
                  <select
                    value={rappelForm.canal}
                    onChange={(e) => setRappelForm({...rappelForm, canal: e.target.value as any})}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600 bg-white"
                  >
                    <option value="WhatsApp">WhatsApp</option>
                    <option value="SMS">SMS</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Nom et Prénom de l'Usager <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    value={rappelForm.usagerNom}
                    onChange={(e) => setRappelForm({...rappelForm, usagerNom: e.target.value})}
                    placeholder="Ex: KIKI Jean-Paul"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Téléphone (+229) <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    value={rappelForm.telephone}
                    onChange={(e) => setRappelForm({...rappelForm, telephone: e.target.value})}
                    placeholder="+229 01 97 00 00 00"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Message Personnalisé (Optionnel)</label>
                <textarea
                  rows={3}
                  value={rappelForm.message}
                  onChange={(e) => setRappelForm({...rappelForm, message: e.target.value})}
                  placeholder="Laissez vide pour utiliser le modèle institutionnel par défaut..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-semibold transition-colors shadow-xs flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" /> Envoyer le Rappel Automatique
              </button>
            </form>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-sm">Historique des Rappels Automatiques Diffusés</h3>
            <div className="space-y-3">
              {rappelsList.filter(r => r.departementId === currentDept).map(rap => (
                <div key={rap.id} className="p-4 border border-slate-200 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-50/50">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 text-[10px] font-bold rounded ${rap.type === 'Rendez-vous' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>
                        {rap.type}
                      </span>
                      <span className="px-2 py-0.5 bg-slate-200 text-slate-700 text-[10px] font-semibold rounded">
                        {rap.canal}
                      </span>
                      <span className="text-xs text-slate-500 font-mono">{rap.dateProgrammee}</span>
                    </div>
                    <div className="font-bold text-slate-900 text-xs">
                      {rap.usagerNom} <span className="font-mono text-slate-500 font-normal">({rap.telephone})</span>
                    </div>
                    <p className="text-xs text-slate-700 bg-white p-2.5 rounded-lg border border-slate-100">{rap.message}</p>
                  </div>
                  <div className="shrink-0">
                    <span className="px-3 py-1 bg-emerald-100 text-emerald-800 rounded-lg text-xs font-semibold flex items-center gap-1">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-700" /> {rap.statut}
                    </span>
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
