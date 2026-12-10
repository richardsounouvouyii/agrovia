import { createContext, useContext } from 'react';
import type { DemoUser, OtpChallengeResponse, UserRole } from '@/types/auth';

export interface ProfilePatch {
  displayName?: string;
  farmOrOrgName?: string;
  commune?: string;
  department?: 'Atlantique' | 'Zou' | 'Collines';
  privacySharePhoneOnOrder?: boolean;
  privacyMarketingOptIn?: boolean;
}

export interface AuthContextValue {
  user: DemoUser | null;
  isAuthenticated: boolean;
  pendingChallenge: OtpChallengeResponse | null;
  setPendingChallenge: (challenge: OtpChallengeResponse | null) => void;
  loginAsDemoUser: (demoUser: DemoUser) => void;
  logout: () => void;
  switchActiveRole: (role: UserRole) => void;
  toggleAgroDualRole: (role: 'agriculteur' | 'eleveur') => void;
  updateDemoProfile: (patch: ProfilePatch) => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth doit être utilisé à l’intérieur de AuthProvider.');
  }
  return ctx;
}
