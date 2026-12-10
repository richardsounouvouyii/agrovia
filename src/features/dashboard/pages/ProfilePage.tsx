import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Globe,
  LogOut,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { BRAND } from '@/app/brand';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/features/auth/context/authContext';
import {
  profileEditSchema,
  type ProfileEditFormValues,
} from '@/features/auth/schemas/authSchemas';
import { ROLE_LABELS } from '@/types/auth';

export function ProfilePage() {
  const { user, toggleAgroDualRole, switchActiveRole, updateDemoProfile, logout } =
    useAuth();
  const navigate = useNavigate();
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<ProfileEditFormValues>({
    resolver: zodResolver(profileEditSchema),
    values: user
      ? {
          displayName: user.displayName,
          farmOrOrgName: user.farmOrOrgName,
          commune: user.commune,
          privacySharePhoneOnOrder: user.privacySharePhoneOnOrder,
          privacyMarketingOptIn: user.privacyMarketingOptIn,
        }
      : undefined,
  });

  if (!user) return null;

  const hasAgriculteur = user.roles.includes('agriculteur');
  const hasEleveur = user.roles.includes('eleveur');
  const isAgroAccount = hasAgriculteur || hasEleveur;

  const onSubmit = (values: ProfileEditFormValues) => {
    const matchedCommune =
      BRAND.pilotCommunes.find((c) => c.name === values.commune) ?? BRAND.pilotCommunes[0];
    updateDemoProfile({
      displayName: values.displayName,
      farmOrOrgName: values.farmOrOrgName,
      commune: matchedCommune.name,
      department: matchedCommune.department,
      privacySharePhoneOnOrder: values.privacySharePhoneOnOrder,
      privacyMarketingOptIn: values.privacyMarketingOptIn,
    });
    setSavedNotice(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-extrabold tracking-tight text-[var(--color-text)] sm:text-3xl">
            Mon profil et mes rôles
          </h1>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            Gérez vos informations de démonstration, le cumul Agriculteur / Éleveur et vos
            préférences de confidentialité.
          </p>
        </div>
        <Badge variant="ochre">Profil fictif de démonstration</Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Formulaire principal informations + confidentialité */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="space-y-6 rounded-2xl border border-[var(--color-border)] bg-white p-6 shadow-subtle lg:col-span-7"
        >
          <div className="border-b border-[var(--color-border)] pb-3">
            <h2 className="font-heading text-lg font-bold text-[var(--color-text)]">
              Informations générales
            </h2>
            <p className="mt-0.5 text-xs text-[var(--color-text-secondary)]">
              Téléphone de session : <strong className="tabular-nums">{user.phone}</strong>
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="profile-displayName"
                className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
              >
                Nom affiché
              </label>
              <input
                id="profile-displayName"
                type="text"
                aria-invalid={errors.displayName ? 'true' : 'false'}
                className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 text-sm text-[var(--color-text)] focus:border-[var(--color-primary)]"
                {...register('displayName')}
              />
              {errors.displayName ? (
                <p role="alert" className="mt-1 text-xs font-medium text-[var(--color-error)]">
                  {errors.displayName.message}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="profile-commune"
                className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
              >
                Commune pilote
              </label>
              <select
                id="profile-commune"
                className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 text-sm text-[var(--color-text)] focus:border-[var(--color-primary)]"
                {...register('commune')}
              >
                {BRAND.pilotCommunes.map((commune) => (
                  <option key={commune.id} value={commune.name}>
                    {commune.name} ({commune.department})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="profile-farmOrOrgName"
              className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
            >
              Exploitation, ferme ou cabinet
            </label>
            <input
              id="profile-farmOrOrgName"
              type="text"
              aria-invalid={errors.farmOrOrgName ? 'true' : 'false'}
              className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 text-sm text-[var(--color-text)] focus:border-[var(--color-primary)]"
              {...register('farmOrOrgName')}
            />
            {errors.farmOrOrgName ? (
              <p role="alert" className="mt-1 text-xs font-medium text-[var(--color-error)]">
                {errors.farmOrOrgName.message}
              </p>
            ) : null}
          </div>

          {/* Préférences de confidentialité */}
          <div className="border-t border-[var(--color-border)] pt-5">
            <fieldset className="space-y-3">
              <legend className="mb-1 font-heading text-base font-bold text-[var(--color-text)]">
                Confidentialité
              </legend>

              <label className="flex cursor-pointer items-start gap-2.5 text-sm text-[var(--color-text)]">
                <input
                  type="checkbox"
                  className="mt-1 h-4 w-4 accent-[var(--color-primary)]"
                  {...register('privacySharePhoneOnOrder')}
                />
                <span>
                  Afficher mon numéro uniquement aux contreparties d&apos;une commande confirmée
                  (jamais en public).
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-2.5 text-sm text-[var(--color-text)]">
                <input
                  type="checkbox"
                  className="mt-1 h-4 w-4 accent-[var(--color-primary)]"
                  {...register('privacyMarketingOptIn')}
                />
                <span>
                  Recevoir des informations sur les nouvelles communes pilotes{' '}
                  <span className="text-xs text-[var(--color-text-secondary)]">
                    (facultatif)
                  </span>
                </span>
              </label>
            </fieldset>
          </div>

          {savedNotice ? (
            <div
              role="status"
              className="flex items-center gap-2 rounded-xl border border-[var(--color-primary)] bg-[var(--color-surface-green)] px-4 py-3 text-sm font-medium text-[var(--color-primary-hover)]"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Profil de démonstration mis à jour pour cette session.</span>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] pt-4">
            <span className="text-xs text-[var(--color-text-secondary)]">
              Modifications locales temporaires (session de démonstration).
            </span>
            <Button type="submit" variant="primary" size="md" disabled={!isDirty}>
              Enregistrer les modifications
            </Button>
          </div>
        </form>

        {/* Colonne droite : rôles multi-profil, langue et sécurité */}
        <div className="space-y-6 lg:col-span-5">
          {/* Gestion des rôles */}
          <section
            aria-labelledby="roles-profil-titre"
            className="rounded-2xl border border-[var(--color-border)] bg-white p-6 shadow-subtle"
          >
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-[var(--color-primary)]" aria-hidden="true" />
              <h2
                id="roles-profil-titre"
                className="font-heading text-lg font-bold text-[var(--color-text)]"
              >
                Rôles associés au compte
              </h2>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-[var(--color-text-secondary)]">
              Un même compte peut cumuler <strong>Agriculteur</strong> et{' '}
              <strong>Éleveur</strong> sans seconde inscription. Les rôles professionnels
              (Vétérinaire, Transporteur) nécessitent une validation dédiée.
            </p>

            {isAgroAccount ? (
              <div className="mt-4 space-y-2.5">
                {(['agriculteur', 'eleveur'] as const).map((role) => {
                  const enabled = user.roles.includes(role);
                  const isActive = user.activeRole === role;
                  const isOnlyRole = enabled && user.roles.length === 1;

                  return (
                    <div
                      key={role}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-3"
                    >
                      <div>
                        <p className="text-sm font-bold text-[var(--color-text)]">
                          {ROLE_LABELS[role]}
                        </p>
                        <p className="text-xs text-[var(--color-text-secondary)]">
                          {isActive
                            ? 'Espace actuellement actif'
                            : enabled
                              ? 'Activé sur ce compte'
                              : 'Non activé'}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {enabled && !isActive ? (
                          <Button
                            variant="subtle"
                            size="sm"
                            onClick={() => switchActiveRole(role)}
                          >
                            Ouvrir
                          </Button>
                        ) : null}

                        <Button
                          variant={enabled ? 'secondary' : 'primary'}
                          size="sm"
                          disabled={isOnlyRole}
                          onClick={() => toggleAgroDualRole(role)}
                        >
                          {enabled ? 'Retirer' : 'Activer'}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="mt-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4 text-sm">
                <p className="font-bold text-[var(--color-text)]">
                  Rôle actif : {ROLE_LABELS[user.activeRole]}
                </p>
                <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                  Statut de vérification :{' '}
                  {user.proVerificationStatus === 'verifie_demo'
                    ? 'Vérifié (démo)'
                    : 'En attente de validation documentaire'}
                </p>
              </div>
            )}
          </section>

          {/* Langue & accessibilité */}
          <section className="rounded-2xl border border-[var(--color-border)] bg-white p-6 shadow-subtle">
            <div className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-[var(--color-primary)]" aria-hidden="true" />
              <h2 className="font-heading text-base font-bold text-[var(--color-text)]">
                Langue de l&apos;interface
              </h2>
            </div>
            <p className="mt-2 text-sm font-medium text-[var(--color-text)]">
              Français (Bénin) — actif
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--color-text-secondary)]">
              Les langues locales (fon, yoruba, bariba), l&apos;accès USSD et le serveur vocal
              font partie des évolutions futures et ne sont pas simulés comme opérationnels.
            </p>
          </section>

          {/* Sécurité & déconnexion avec confirmation */}
          <section className="rounded-2xl border border-[var(--color-border)] bg-white p-6 shadow-subtle">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[var(--color-primary)]" aria-hidden="true" />
              <h2 className="font-heading text-base font-bold text-[var(--color-text)]">
                Sécurité &amp; session
              </h2>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[var(--color-text-secondary)]">
              Session fictive stockée uniquement dans <code className="font-mono">sessionStorage</code>.
              Aucun jeton d&apos;authentification réel ni dossier sanitaire n&apos;est persisté dans{' '}
              <code className="font-mono">localStorage</code>.
            </p>

            <div className="mt-4">
              {confirmLogout ? (
                <div className="rounded-xl border border-[#FECDCA] bg-[#FEF3F2] p-3.5">
                  <p className="text-xs font-semibold text-[var(--color-error)]">
                    Confirmer la fermeture de votre session de démonstration ?
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => {
                        logout();
                        navigate('/', { replace: true });
                      }}
                    >
                      Confirmer la déconnexion
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setConfirmLogout(false)}
                    >
                      Annuler
                    </Button>
                  </div>
                </div>
              ) : (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setConfirmLogout(true)}
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Fermer la session démo
                </Button>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
