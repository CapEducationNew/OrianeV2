import React, { useState } from 'react';
import { MessageCircle, X, Send, ExternalLink, User, FileText } from 'lucide-react';
import { UserProfileRecord } from '../lib/authStore';

interface Props {
  currentUser: UserProfileRecord | null;
  currentDeptName: string;
}

export default function WhatsappFloatingButton({ currentUser, currentDeptName }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [customMsg, setCustomMsg] = useState('');
  const [targetPhone, setTargetPhone] = useState('+229 01 21 38 00 00');
  const [dossierRef, setDossierRef] = useState('');

  const handleOpenWhatsapp = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = targetPhone.replace(/\s+/g, '');
    let text = customMsg || `Bonjour ORIANE (${currentDeptName}), je souhaite échanger concernant mon orientation ou mon dossier.`;
    if (currentUser) {
      text = `Bonjour ORIANE (${currentDeptName}), je suis ${currentUser.nom} (Rôle: ${currentUser.role}${dossierRef ? `, Dossier: ${dossierRef}` : ''}). ${customMsg || 'Je souhaite obtenir de l’assistance.'}`;
    }
    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
    setIsOpen(false);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {!isOpen ? (
        <button
          onClick={() => setIsOpen(true)}
          className="w-14 h-14 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center shadow-2xl transition-transform hover:scale-110 active:scale-95 animate-pulse border-2 border-emerald-400"
          title="Échange WhatsApp Direct - Système ORIANE"
        >
          <MessageCircle className="w-7 h-7 fill-current" />
        </button>
      ) : (
        <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-80 p-5 space-y-4 animate-in fade-in slide-in-from-bottom-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                <MessageCircle className="w-4 h-4 fill-emerald-600" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-xs">Pont WhatsApp ORIANE</h4>
                <p className="text-[10px] text-emerald-700 font-medium">Canal Officiel d'Assistance</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-slate-400 hover:text-slate-600 p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-[11px] text-slate-600 leading-relaxed">
            {currentUser?.role === 'agent' || currentUser?.role === 'chef' 
              ? "Mode Agent : Contactez un usager ou un partenaire via WhatsApp pour le suivi des dossiers."
              : "Discutez directement avec le service d'orientation de votre département. Votre message inclura votre profil pour une prise en charge rapide."}
          </p>

          <form onSubmit={handleOpenWhatsapp} className="space-y-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">Numéro WhatsApp / Destinataire</label>
              <input
                type="text"
                value={targetPhone}
                onChange={(e) => setTargetPhone(e.target.value)}
                className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg font-mono focus:outline-none focus:ring-2 focus:ring-emerald-600"
                placeholder="+229 01 XX XX XX XX"
                required
              />
            </div>

            {currentUser && currentUser.role === 'usager' && (
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Référence Dossier (Optionnel)</label>
                <input
                  type="text"
                  value={dossierRef}
                  onChange={(e) => setDossierRef(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg font-mono focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  placeholder="Ex: DOS-2026-001"
                />
              </div>
            )}

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">Message Pré-rempli</label>
              <textarea
                rows={3}
                value={customMsg}
                onChange={(e) => setCustomMsg(e.target.value)}
                placeholder="Ex: Bonjour, je souhaite des précisions sur ma fiche d'orientation..."
                className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center justify-center gap-2 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" /> Ouvrir WhatsApp
            </button>
          </form>

          <div className="text-[10px] text-slate-400 text-center">
            Traçabilité : Veuillez enregistrer l'interaction dans le back-office suite à l'échange.
          </div>
        </div>
      )}
    </div>
  );
}
