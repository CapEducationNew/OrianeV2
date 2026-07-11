import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { SupabaseConfig } from '../types';

const DEFAULT_URL = 'https://cnffocmmkgkcswoiocjb.supabase.co';
const DEFAULT_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNuZmZvY21ta2drY3N3b2lvY2piIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM1NDcyNzUsImV4cCI6MjA5OTEyMzI3NX0.aQ9CA6uXrnpmWeo6LcDCOweDpYAGtx_n5Wdv_FsY4Ns';

let cachedClient: SupabaseClient | null = null;
let currentConfig: SupabaseConfig = {
  url: localStorage.getItem('oriane_supabase_url') || DEFAULT_URL,
  anonKey: localStorage.getItem('oriane_supabase_key') || DEFAULT_KEY,
  isConnected: true
};

// Ensure defaults are saved if empty
if (!localStorage.getItem('oriane_supabase_url')) {
  localStorage.setItem('oriane_supabase_url', DEFAULT_URL);
  localStorage.setItem('oriane_supabase_key', DEFAULT_KEY);
}

export function getSupabaseConfig(): SupabaseConfig {
  return currentConfig;
}

export function saveSupabaseConfig(url: string, anonKey: string): boolean {
  try {
    localStorage.setItem('oriane_supabase_url', url.trim());
    localStorage.setItem('oriane_supabase_key', anonKey.trim());
    currentConfig = {
      url: url.trim(),
      anonKey: anonKey.trim(),
      isConnected: Boolean(url.trim() && anonKey.trim())
    };
    cachedClient = null; // reset client
    return true;
  } catch (e) {
    console.error("Erreur sauvegarde config Supabase", e);
    return false;
  }
}

export function getSupabaseClient(): SupabaseClient | null {
  if (cachedClient) return cachedClient;

  const url = currentConfig.url || localStorage.getItem('oriane_supabase_url') || '';
  const key = currentConfig.anonKey || localStorage.getItem('oriane_supabase_key') || '';

  if (!url || !key) {
    return null;
  }

  try {
    cachedClient = createClient(url, key);
    currentConfig.isConnected = true;
    return cachedClient;
  } catch (err) {
    console.error("Impossible d'initialiser le client Supabase:", err);
    currentConfig.isConnected = false;
    return null;
  }
}


