import React, { useState } from 'react';
import { UserProfileRecord, getStoredProfiles, saveStoredProfiles, saveStoredCurrentUser } from '../lib/authStore';
import { User, Mail, Phone, Lock, X, CheckCircle2, AlertCircle, Shield } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserProfileRecord;
  onUpdateSuccess: (updated: UserProfileRecord) => void;
}

export default function ProfileModal({ isOpen, onClose, currentUser, onUpdateSuccess }: Props) {
  const [nom, setNom] = useState(currentUser.nom);
  const [prenom, setPrenom] = useState(currentUser.prenom);
  const [email, setEmail] = useState(currentUser.email);
  const [telephone, setTelephone] = useState(currentUser.telephone);
  const [titre, setTitre] = useState(currentUser.titre);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  if (!isOpen) return null;

  const isAdmin = currentUser.role === 'admin';

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // If changing password, validate
    if (newPassword) {
      if (newPassword.length < 6) {
        setError('Le nouveau mot de passe doit comporter au moins 6 caractères.');
        return;
      }
      if (newPassword !== confirmPassword) {
        setError('Les nouveaux mots de passe ne correspondent pas.');
        return;
      }
    }

    const profiles = getStoredProfiles();
    const index = profiles.findIndex(p => p.id === currentUser.id);
    if (index === -1) {
      setError('Utilisateur introuvable.');
      return;
    }

    // Check email uniqueness if admin changed email
    if (isAdmin && email.trim().toLowerCase() !== currentUser.email.toLowerCase()) {
      const existing = profiles.find(p => p.email.toLowerCase() === email.trim().toLowerCase() && p.id !== currentUser.id);
      if (existing) {
        setError('Cet email est déjà utilisé par un autre compte.');
        return;
      }
    }

    // Update profile
    profiles[index] = {
      ...profiles[index],
      nom: nom.trim().toUpperCase(),
      prenom: prenom.trim(),
      telephone: telephone.trim(),
      titre: titre.trim(),
      email: isAdmin ? email.trim() : currentUser.email,
      password: newPassword ? newPassword : profiles[index].password
    };

    saveStoredProfiles(profiles);
    const updatedUser = profiles[index];
    saveStoredCurrentUser(updatedUser);
    onUpdateSuccess(updatedUser);

    setSuccess('Profil mis à jour avec succès !');
    setTimeout(() => {
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="bg-emerald-950/40 border-b border-emerald-900/40 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-white text-base">Gestion de mon Profil</h3>
              <p className="text-xs text-slate-400">{currentUser.titre} ({currentUser.role.toUpperCase()})</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleUpdate} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {error && (
            <div className="p-3 bg-red-950/50 border border-red-800/60 rounded-xl text-red-200 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="p-3 bg-emerald-950/50 border border-emerald-800/60 rounded-xl text-emerald-200 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                Nom <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                required
                value={nom}
                onChange={e => setNom(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white uppercase focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                Prénom <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                required
                value={prenom}
                onChange={e => setPrenom(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                Adresse Email {isAdmin ? '(Modifiable - Admin)' : '(Non modifiable)'}
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-500" />
                <input
                  type="email"
                  required
                  disabled={!isAdmin}
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className={`w-full bg-slate-950 border border-slate-700 rounded-xl pl-10 pr-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 ${!isAdmin ? 'opacity-70 cursor-not-allowed bg-slate-900 text-slate-400' : ''}`}
                />
              </div>
              {!isAdmin && (
                <span className="text-[10px] text-amber-400/80 mt-1 block">
                  Seul l'administrateur ISKF peut modifier l'adresse email.
                </span>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                Téléphone <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  required
                  value={telephone}
                  onChange={e => setTelephone(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-10 pr-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
              Titre / Fonction
            </label>
            <input
              type="text"
              value={titre}
              onChange={e => setTitre(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="pt-3 border-t border-slate-800 space-y-3">
            <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Changement de mot de passe (Optionnel)</h4>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Nouveau mot de passe
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-500" />
                  <input
                    type="password"
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    placeholder="Laisser vide si inchangé"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-10 pr-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Confirmer le mot de passe
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  placeholder="Répéter le mot de passe"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full mt-4 bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 transition-colors shadow-lg shadow-emerald-900/30"
          >
            Enregistrer les modifications
          </button>
        </form>
      </div>
    </div>
  );
}
