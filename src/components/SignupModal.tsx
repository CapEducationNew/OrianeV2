import React, { useState } from 'react';
import { getStoredDepartments, getStoredProfiles, saveStoredProfiles, saveStoredCurrentUser, UserProfileRecord } from '../lib/authStore';
import { getSupabaseClient } from '../lib/supabase';
import { validatePasswordStrength, logSecurityEvent } from '../lib/passwordPolicy';
import { UserPlus, X, AlertCircle, CheckCircle2, Lock, Mail, Phone, User, Building2, Eye, EyeOff } from 'lucide-react';
import { DepartmentId } from '../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSignupSuccess: (user: UserProfileRecord) => void;
  onOpenLogin?: () => void;
}

export default function SignupModal({ isOpen, onClose, onSignupSuccess, onOpenLogin }: Props) {
  const depts = getStoredDepartments();
  const activeDepts = depts.filter(d => d.est_actif);

  const [nom, setNom] = useState('');
  const [prenom, setPrenom] = useState('');
  const [email, setEmail] = useState('');
  const [telephone, setTelephone] = useState('+229 01 ');
  const [titre, setTitre] = useState('Élève');
  const [departementId, setDepartementId] = useState<DepartmentId>(
    activeDepts.length === 1 ? activeDepts[0].id : (activeDepts[0]?.id || 'atlantique')
  );
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const isOnlyOneActive = activeDepts.length === 1;
  const noActiveDept = activeDepts.length === 0;

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (noActiveDept) {
      setError('Aucun département n’est actuellement activé par l’administration. Les inscriptions sont temporairement suspendues.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas.');
      return;
    }

    const policy = validatePasswordStrength(password);
    if (!policy.isValid) {
      setError(policy.errors.join(' '));
      return;
    }

    setLoading(true);

    logSecurityEvent({
      event_type: 'LOGIN_SUCCESS', // or signup creation success
      email: email.trim(),
      details: 'Création de compte usager avec validation de politique de mot de passe rigoureuse.'
    });

    const client = getSupabaseClient();
    const finalDept = isOnlyOneActive ? activeDepts[0].id : departementId;

    if (client) {
      try {
        const { data, error: authError } = await client.auth.signUp({
          email: email.trim(),
          password: password,
          options: {
            data: {
              nom: nom.trim().toUpperCase(),
              prenom: prenom.trim(),
              telephone: telephone.trim(),
              titre: titre,
              role: 'usager',
              departement_id: finalDept
            }
          }
        });

        if (authError) {
          setError(authError.message || 'Erreur lors de l’inscription Supabase.');
          setLoading(false);
          return;
        }

        const userId = data.user?.id || `prof-${Date.now()}`;
        const newProfile: UserProfileRecord = {
          id: userId,
          email: email.trim(),
          role: 'usager',
          departement_id: finalDept,
          nom: nom.trim().toUpperCase(),
          prenom: prenom.trim(),
          telephone: telephone.trim(),
          titre: titre,
          must_change_password: false,
          password: password
        };

        const profiles = getStoredProfiles();
        if (!profiles.some(p => p.email.toLowerCase() === newProfile.email.toLowerCase())) {
          profiles.push(newProfile);
          saveStoredProfiles(profiles);
        }

        saveStoredCurrentUser(newProfile);
        setLoading(false);
        onSignupSuccess(newProfile);
        onClose();
        return;
      } catch (err: any) {
        console.error("Supabase signup error:", err);
        // Fallback to local
      }
    }

    // Local fallback if no Supabase or error
    const profiles = getStoredProfiles();
    const existing = profiles.find(p => p.email.toLowerCase() === email.trim().toLowerCase());
    if (existing) {
      setError('Cet email est déjà associé à un compte existant. Veuillez vous connecter.');
      setLoading(false);
      return;
    }

    const newProfile: UserProfileRecord = {
      id: `prof-${Date.now()}`,
      email: email.trim(),
      role: 'usager',
      departement_id: finalDept,
      nom: nom.trim().toUpperCase(),
      prenom: prenom.trim(),
      telephone: telephone.trim(),
      titre: titre,
      must_change_password: false,
      password: password
    };

    profiles.push(newProfile);
    saveStoredProfiles(profiles);
    saveStoredCurrentUser(newProfile);
    setLoading(false);
    onSignupSuccess(newProfile);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="bg-emerald-950/40 border-b border-emerald-900/40 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-white text-base">Création de Compte Usager ORIANE</h3>
              <p className="text-xs text-slate-400">Portail public MESTFP Bénin</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSignup} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {error && (
            <div className="p-3 bg-red-950/50 border border-red-800/60 rounded-xl text-red-200 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {noActiveDept ? (
            <div className="p-4 bg-amber-950/50 border border-amber-800/60 rounded-xl text-amber-200 text-xs space-y-2">
              <div className="font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4" /> Service d'inscription temporairement suspendu
              </div>
              <p>Aucun département n'est actuellement actif dans le système. Veuillez contacter l'administrateur ISKF.</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Nom <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                    <input
                      type="text"
                      required
                      value={nom}
                      onChange={e => setNom(e.target.value)}
                      placeholder="ex: AGOSSOU"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-10 pr-4 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 uppercase"
                    />
                  </div>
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
                    placeholder="ex: Koffi Marc"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Email <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="ex: koffi@gmail.com"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-10 pr-4 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Téléphone <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                    <input
                      type="text"
                      required
                      value={telephone}
                      onChange={e => setTelephone(e.target.value)}
                      placeholder="+229 97..."
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-10 pr-4 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Titre / Profil <span className="text-red-400">*</span>
                  </label>
                  <select
                    value={titre}
                    onChange={e => setTitre(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="Élève">Élève</option>
                    <option value="Parent d'élève">Parent d'élève</option>
                    <option value="Enseignant / Tuteur">Enseignant / Tuteur</option>
                    <option value="Autre citoyen">Autre citoyen</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Département d'attache <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <Building2 className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                    <select
                      value={isOnlyOneActive ? activeDepts[0].id : departementId}
                      disabled={isOnlyOneActive}
                      onChange={e => setDepartementId(e.target.value as DepartmentId)}
                      className={`w-full bg-slate-950 border border-slate-700 rounded-xl pl-10 pr-4 py-2 text-sm text-white focus:outline-none focus:border-emerald-500 ${isOnlyOneActive ? 'opacity-75 cursor-not-allowed bg-slate-900' : ''}`}
                    >
                      {activeDepts.map(d => (
                        <option key={d.id} value={d.id}>{d.nom}</option>
                      ))}
                    </select>
                  </div>

                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Mot de passe <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="6 caractères min."
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-10 pr-10 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-3 text-slate-500 hover:text-slate-300 transition-colors"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Confirmer le mot de passe <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)}
                      placeholder="Répéter mot de passe"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-4 pr-10 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3.5 top-3 text-slate-500 hover:text-slate-300 transition-colors"
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-4 bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-2.5 px-4 rounded-xl text-sm flex items-center justify-center gap-2 transition-colors shadow-lg shadow-emerald-900/30 disabled:opacity-50"
              >
                {loading ? 'Création en cours...' : 'Créer mon compte usager'}
              </button>

              <div className="pt-3 text-center">
                <p className="text-xs text-slate-400">
                  Déjà un compte ?{' '}
                  <button
                    type="button"
                    onClick={() => { onClose(); if (onOpenLogin) onOpenLogin(); }}
                    className="text-emerald-400 hover:underline font-medium inline-flex items-center gap-1"
                  >
                    Se connecter
                  </button>
                </p>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
}
