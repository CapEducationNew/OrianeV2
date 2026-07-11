export interface PasswordPolicyResult {
  isValid: boolean;
  errors: string[];
}

export function validatePasswordStrength(password: string): PasswordPolicyResult {
  const errors: string[] = [];

  if (!password || password.length < 8) {
    errors.push("Le mot de passe doit comporter au moins 8 caractères.");
  }
  if (!/[A-Z]/.test(password)) {
    errors.push("Le mot de passe doit contenir au moins une lettre majuscule (A-Z).");
  }
  if (!/[a-z]/.test(password)) {
    errors.push("Le mot de passe doit contenir au moins une lettre minuscule (a-z).");
  }
  if (!/[0-9]/.test(password)) {
    errors.push("Le mot de passe doit contenir au moins un chiffre (0-9)./n".replace('/n', ''));
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    errors.push("Le mot de passe doit contenir au moins un caractère spécial (!@#$%^&*...).");
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

export interface SecurityAuditLog {
  id: string;
  timestamp: string;
  event_type: 'LOGIN_SUCCESS' | 'LOGIN_FAILURE' | 'PASSWORD_RESET_REQUEST' | 'PASSWORD_CHANGE' | 'SECURITY_ALERT';
  email: string;
  ip?: string;
  details: string;
}

const STORAGE_KEY_AUDIT_LOGS = 'oriane_security_audit_logs_v1';

export function getStoredAuditLogs(): SecurityAuditLog[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY_AUDIT_LOGS);
    if (data) {
      return JSON.parse(data);
    }
  } catch (e) {
    console.error(e);
  }
  // Default mock audit logs
  return [
    {
      id: 'log-1',
      timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
      event_type: 'LOGIN_SUCCESS',
      email: 'synnfourup@gmail.com',
      ip: '192.168.1.15',
      details: 'Connexion administrateur réussie avec authentification forte.'
    },
    {
      id: 'log-2',
      timestamp: new Date(Date.now() - 3600000 * 5).toISOString(),
      event_type: 'PASSWORD_RESET_REQUEST',
      email: 'usager@gmail.com',
      ip: '192.168.1.42',
      details: 'Demande de réinitialisation sécurisée par e-mail (Resend SMTP).'
    }
  ];
}

export function logSecurityEvent(event: Omit<SecurityAuditLog, 'id' | 'timestamp'>) {
  try {
    const logs = getStoredAuditLogs();
    const newLog: SecurityAuditLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      timestamp: new Date().toISOString(),
      ...event
    };
    logs.unshift(newLog);
    // Keep max 100 logs
    if (logs.length > 100) logs.pop();
    localStorage.setItem(STORAGE_KEY_AUDIT_LOGS, JSON.stringify(logs));
  } catch (e) {
    console.error(e);
  }
}
