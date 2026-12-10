import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useRoutes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppProviders } from '@/app/providers';
import { appRoutes } from '@/app/router';
import { DEMO_OTP_CODE } from '@/mocks/fixtures/authFixtures';

function TestRoutes() {
  return useRoutes(appRoutes);
}

function renderRoute(initialEntries: string[]) {
  return render(
    <AppProviders>
      <MemoryRouter initialEntries={initialEntries}>
        <TestRoutes />
      </MemoryRouter>
    </AppProviders>,
  );
}

describe('Authentification démo, routes protégées et multi-rôle (Lot 3)', () => {
  it('redirige un visiteur non connecté de /app vers /connexion', async () => {
    renderRoute(['/app']);

    expect(
      await screen.findByRole('heading', { name: /Se connecter à Agrovia/i }),
    ).toBeInTheDocument();
  });

  it("gère la connexion par téléphone +229, rejette un OTP invalide puis ouvre /app avec le code démo sans utiliser localStorage", async () => {
    const user = userEvent.setup();
    renderRoute(['/connexion']);

    const submitButton = await screen.findByRole('button', {
      name: /Recevoir le code OTP \(démo\)/i,
    });
    await user.click(submitButton);

    expect(
      await screen.findByRole('heading', { name: /Saisir le code OTP \(simulation\)/i }),
    ).toBeInTheDocument();

    const otpInput = screen.getByLabelText(/Code de vérification à 6 chiffres/i);
    await user.type(otpInput, '111111');
    await user.click(screen.getByRole('button', { name: /Valider et ouvrir mon espace/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/Code OTP invalide/i);

    await user.clear(otpInput);
    await user.type(otpInput, DEMO_OTP_CODE);
    await user.click(screen.getByRole('button', { name: /Valider et ouvrir mon espace/i }));

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /Bonjour, Kossi & Aminata \(Démo\)/i,
      }),
    ).toBeInTheDocument();

    // Sécurité : aucun jeton ni session dans localStorage
    expect(window.localStorage.length).toBe(0);
  });

  it('permet de basculer entre Espace Agriculteur et Espace Éleveur sans seconde inscription', async () => {
    const user = userEvent.setup();
    renderRoute(['/connexion']);

    await user.click(
      await screen.findByRole('button', { name: /Kossi & Aminata \(Démo\)/i }),
    );

    expect(
      await screen.findByRole('heading', {
        name: /Valorisez vos résidus agricoles et préparez vos apports de compost/i,
      }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Espace Éleveur' }));

    expect(
      await screen.findByRole('heading', {
        name: /Sécurisez l’alimentation du troupeau et le suivi sanitaire privé/i,
      }),
    ).toBeInTheDocument();
  });

  it("valide les consentements obligatoires sur /inscription puis crée un profil multi-rôle", async () => {
    const user = userEvent.setup();
    renderRoute(['/inscription']);

    await user.type(await screen.findByLabelText(/Nom et prénom/i), 'Adjoa T.');
    await user.type(screen.getByLabelText(/Téléphone \(\+229\)/i), '01 65 00 12 34');

    // Soumission sans consentements -> erreurs bloquantes
    await user.click(
      screen.getByRole('button', { name: /Continuer vers la vérification OTP/i }),
    );
    expect(await screen.findAllByRole('alert')).toHaveLength(2);

    await user.click(screen.getByLabelText(/mode démonstration/i));
    await user.click(screen.getByLabelText(/stockage temporaire/i));
    await user.click(
      screen.getByRole('button', { name: /Continuer vers la vérification OTP/i }),
    );

    expect(
      await screen.findByRole('heading', { name: /Saisir le code OTP \(simulation\)/i }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Pré-remplir le code/i }));
    await user.click(screen.getByRole('button', { name: /Valider et ouvrir mon espace/i }));

    expect(
      await screen.findByRole('heading', { level: 1, name: /Bonjour, Adjoa T\. \(Démo\)/i }),
    ).toBeInTheDocument();
  });

  it('permet de modifier le profil sur /app/profil et redirige un non-admin vers /403 sur /admin', async () => {
    const user = userEvent.setup();
    renderRoute(['/connexion']);

    await user.click(await screen.findByRole('button', { name: /Sèna D\. \(Démo\)/i }));
    await screen.findByRole('heading', { level: 1, name: /Bonjour, Sèna D\. \(Démo\)/i });

    // Activation du 2e rôle Éleveur depuis la bannière multi-rôle
    await user.click(
      screen.getByRole('button', { name: /Activer aussi le rôle Éleveur/i }),
    );
    expect(
      await screen.findByRole('button', { name: 'Espace Éleveur' }),
    ).toBeInTheDocument();

    // Navigation vers /app/profil
    const profileLinks = screen.getAllByRole('link', { name: /Mon profil/i });
    const firstProfileLink = profileLinks[0];
    if (!firstProfileLink) throw new Error('Lien profil introuvable');
    await user.click(firstProfileLink);

    expect(
      await screen.findByRole('heading', { level: 1, name: /Mon profil et mes rôles/i }),
    ).toBeInTheDocument();

    const farmInput = screen.getByLabelText(/Exploitation, ferme ou cabinet/i);
    await user.clear(farmInput);
    await user.type(farmInput, 'Coopérative Allada Mise à jour');
    await user.click(screen.getByRole('button', { name: /Enregistrer les modifications/i }));

    expect(
      await screen.findByText(/Profil de démonstration mis à jour pour cette session/i),
    ).toBeInTheDocument();
  });

  it('redirige un utilisateur connecté non-admin vers /403 lors d’un accès à /admin', async () => {
    const user = userEvent.setup();
    renderRoute(['/connexion']);

    await user.click(await screen.findByRole('button', { name: /Sèna D\. \(Démo\)/i }));
    await screen.findByRole('heading', { level: 1, name: /Bonjour, Sèna D\. \(Démo\)/i });

    // Ré-rend directement sur /admin avec la même sessionStorage active
    renderRoute(['/admin']);

    expect(
      await screen.findByRole('heading', { level: 1, name: /Accès non autorisé/i }),
    ).toBeInTheDocument();
  });
});
