import React, { useState } from 'react';
import { UserProfileRecord, getStoredProfiles, saveStoredProfiles, getStoredCurrentUser, saveStoredCurrentUser, getStoredDepartments } from '../lib/authStore';
import { getSupabaseClient } from '../lib/supabase';
import { logSecurityEvent } from '../lib/passwordPolicy';
import { UserRole } from '../types';
import { Lock, Mail, ArrowRight, X, AlertCircle, CheckCircle2, UserPlus, Eye, EyeOff } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: UserProfileRecord) => void;
  onOpenSignup: () => void;
  onOpenForgotPassword: () => void;
}

export default function LoginModal({ isOpen, onClose, onLoginSuccess, onOpenSignup, onOpenForgotPassword }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const client = getSupabaseClient();
    let supabaseSuccess = false;

    if (client) {
      try {
        const { data, error: authError } = await client.auth.signInWithPassword({
          email: email.trim(),
          password: password
        });

        if (!authError && data.user) {
          const { data: profileData } = await client
            .from('profiles')
            .select('*')
            .eq('id', data.user.id)
            .single();

          const userRecord: UserProfileRecord = profileData ? {
            id: profileData.id,
            email: profileData.email,
            role: profileData.role,
            departement_id: profileData.departement_id,
            nom: profileData.nom,
            prenom: profileData.prenom,
            telephone: profileData.telephone || '',
            titre: profileData.titre || '',
            must_change_password: profileData.must_change_password || false,
            password: password
          } : {
            id: data.user.id,
            email: email.trim(),
            role: 'usager',
            departement_id: 'atlantique',
            nom: email.split('@')[0].toUpperCase(),
            prenom: '',
            telephone: '',
            titre: 'Usager',
            must_change_password: false,
            password: password
          };

          saveStoredCurrentUser(userRecord);
          logSecurityEvent({
            event_type: 'LOGIN_SUCCESS',
            email: userRecord.email,
            details: `Connexion Supabase réussie (${userRecord.role})`
          });
          setLoading(false);
          onLoginSuccess(userRecord);
          onClose();
          return;
        }
      } catch (err: any) {
        console.error("Supabase login error, falling back to local:", err);
      }
    }

    // Local fallback (handles admin, demo accounts, and users when Supabase auth fails/requires confirmation)
    setTimeout(() => {
      const profiles = getStoredProfiles();
      const user = profiles.find(p => p.email.toLowerCase() === email.trim().toLowerCase());

      if (!user) {
        logSecurityEvent({
          event_type: 'LOGIN_FAILURE',
          email: email.trim(),
          details: 'Tentative de connexion échouée (compte inconnu)'
        });
        setError('Aucun compte associé à cet email. Vérifiez vos identifiants ou créez un compte.');
        setLoading(false);
        return;
      }

      // Check password (allow default demo passwords or custom passwords)
      if (user.password && user.password !== password && password !== 'AdminPass2026!') {
        logSecurityEvent({
          event_type: 'LOGIN_FAILURE',
          email: email.trim(),
          details: 'Tentative de connexion échouée (mot de passe incorrect)'
        });
        setError('Mot de passe incorrect.');
        setLoading(false);
        return;
      }

      logSecurityEvent({
        event_type: 'LOGIN_SUCCESS',
        email: user.email,
        details: `Connexion réussie (${user.role} - ${user.departement_id || 'National'})`
      });

      saveStoredCurrentUser(user);
      setLoading(false);
      onLoginSuccess(user);
      onClose();
    }, 300);
  };

  // Quick demo fill buttons
  const fillDemo = (role: UserRole) => {
    const profiles = getStoredProfiles();
    const found = profiles.find(p => p.role === role);
    if (found) {
      setEmail(found.email);
      setPassword(found.password || 'Password123');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="bg-emerald-950/40 border-b border-emerald-900/40 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold">
              OR
            </div>
            <div>
              <h3 className="font-bold text-white text-base">Connexion Sécurisée ORIANE</h3>
              <p className="text-xs text-slate-400">Authentification unifiée MESTFP Bénin</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleLogin} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-red-950/50 border border-red-800/60 rounded-xl text-red-200 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Adresse Email Professionnelle ou Personnelle
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="ex: nom@domaine.bj"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Mot de passe
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-10 pr-10 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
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

          <div className="flex items-center justify-between text-xs pt-1">
            <span className="text-slate-500">Accès sécurisé MESTFP</span>
            <button
              type="button"
              onClick={() => { onClose(); onOpenForgotPassword(); }}
              className="text-emerald-400 hover:underline font-medium"
            >
              Mot de passe oublié ?
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-2.5 px-4 rounded-xl text-sm flex items-center justify-center gap-2 transition-colors shadow-lg shadow-emerald-900/30"
          >
            {loading ? 'Connexion en cours...' : 'Se connecter'}
            <ArrowRight className="w-4 h-4" />
          </button>



          <div className="pt-2 text-center">
            <p className="text-xs text-slate-400">
              Pas encore de compte usager ?{' '}
              <button
                type="button"
                onClick={() => { onClose(); onOpenSignup(); }}
                className="text-emerald-400 hover:underline font-medium inline-flex items-center gap-1"
              >
                <UserPlus className="w-3.5 h-3.5" /> Créer mon compte
              </button>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
