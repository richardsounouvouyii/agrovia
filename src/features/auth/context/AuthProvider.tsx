import { useCallback, useMemo, useState, type ReactNode } from 'react';
import {
  AuthContext,
  type AuthContextValue,
  type ProfilePatch,
} from '@/features/auth/context/authContext';
import {
  demoUserSchema,
  type DemoUser,
  type OtpChallengeResponse,
  type UserRole,
} from '@/types/auth';

/**
 * Clé sessionStorage exclusivement réservée à la session fictive de démonstration.
 * Aucun jeton réel ni dossier sanitaire n'est stocké dans localStorage.
 */
const DEMO_SESSION_KEY = 'agrovia_demo_session_v1';

function readStoredDemoUser(): DemoUser | null {
  try {
    const raw = window.sessionStorage.getItem(DEMO_SESSION_KEY);
    if (!raw) return null;
    const parsed = demoUserSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

function writeStoredDemoUser(user: DemoUser | null): void {
  try {
    if (!user) {
      window.sessionStorage.removeItem(DEMO_SESSION_KEY);
      return;
    }
    window.sessionStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(user));
  } catch {
    // Ignore si sessionStorage est indisponible
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<DemoUser | null>(() => readStoredDemoUser());
  const [pendingChallenge, setPendingChallenge] = useState<OtpChallengeResponse | null>(
    null,
  );

  const persistUser = useCallback((nextUser: DemoUser | null) => {
    setUser(nextUser);
    writeStoredDemoUser(nextUser);
  }, []);

  const loginAsDemoUser = useCallback(
    (demoUser: DemoUser) => {
      setPendingChallenge(null);
      persistUser(demoUser);
    },
    [persistUser],
  );

  const logout = useCallback(() => {
    setPendingChallenge(null);
    persistUser(null);
  }, [persistUser]);

  const switchActiveRole = useCallback(
    (role: UserRole) => {
      if (!user || !user.roles.includes(role)) return;
      persistUser({ ...user, activeRole: role });
    },
    [user, persistUser],
  );

  const toggleAgroDualRole = useCallback(
    (role: 'agriculteur' | 'eleveur') => {
      if (!user) return;
      const hasRole = user.roles.includes(role);
      if (hasRole) {
        if (user.roles.length <= 1) return;
        const nextRoles = user.roles.filter((item) => item !== role);
        const nextActive = nextRoles.includes(user.activeRole)
          ? user.activeRole
          : (nextRoles[0] ?? 'agriculteur');
        persistUser({
          ...user,
          roles: nextRoles,
          activeRole: nextActive,
        });
        return;
      }

      persistUser({
        ...user,
        roles: [...user.roles, role],
      });
    },
    [user, persistUser],
  );

  const updateDemoProfile = useCallback(
    (patch: ProfilePatch) => {
      if (!user) return;
      persistUser({
        ...user,
        ...patch,
      });
    },
    [user, persistUser],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: user !== null,
      pendingChallenge,
      setPendingChallenge,
      loginAsDemoUser,
      logout,
      switchActiveRole,
      toggleAgroDualRole,
      updateDemoProfile,
    }),
    [
      user,
      pendingChallenge,
      loginAsDemoUser,
      logout,
      switchActiveRole,
      toggleAgroDualRole,
      updateDemoProfile,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
