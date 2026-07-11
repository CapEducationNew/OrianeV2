import React, { useState } from 'react';
import { UserProfileRecord, getStoredProfiles, saveStoredProfiles, saveStoredCurrentUser } from '../lib/authStore';
import { validatePasswordStrength, logSecurityEvent } from '../lib/passwordPolicy';
import { Lock, ShieldCheck, X, AlertCircle } from 'lucide-react';

interface Props {
  user: UserProfileRecord;
  onSuccess: (updatedUser: UserProfileRecord) => void;
}

export default function PasswordChangeModal({ user, onSuccess }: Props) {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const policy = validatePasswordStrength(newPassword);
    if (!policy.isValid) {
      setError(policy.errors.join(' '));
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas.');
      return;
    }

    const profiles = getStoredProfiles();
    const index = profiles.findIndex(p => p.id === user.id);
    if (index !== -1) {
      profiles[index].password = newPassword;
      profiles[index].must_change_password = false;
      saveStoredProfiles(profiles);

      logSecurityEvent({
        event_type: 'PASSWORD_CHANGE',
        email: user.email,
        details: 'Modification réussie du mot de passe (respect des règles de complexité MESTFP)'
      });

      const updated = profiles[index];
      saveStoredCurrentUser(updated);
      onSuccess(updated);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-amber-600/40 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in duration-200">
        <div className="bg-amber-950/40 border-b border-amber-900/40 px-6 py-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400 font-bold">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-white text-base">Sécurité : Modification Obligatoire</h3>
            <p className="text-xs text-amber-300/80">Première connexion – Nouveau mot de passe requis</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-red-950/50 border border-red-800/60 rounded-xl text-red-200 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="p-3 bg-slate-800/80 rounded-xl text-xs text-slate-300">
            Bonjour <span className="font-semibold text-white">{user.prenom} {user.nom}</span> ({user.titre}). Votre compte vient d'être généré par l'administration. Veuillez définir votre mot de passe personnel.
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
              Nouveau mot de passe
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
              <input
                type="password"
                required
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                placeholder="6 caractères min."
                className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
              Confirmer le nouveau mot de passe
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                placeholder="Répéter mot de passe"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full mt-2 bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold py-2.5 px-4 rounded-xl text-sm flex items-center justify-center gap-2 transition-colors shadow-lg shadow-amber-900/30"
          >
            Enregistrer et accéder à mon espace
          </button>
        </form>
      </div>
    </div>
  );
}
