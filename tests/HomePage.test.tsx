import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useRoutes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppProviders } from '@/app/providers';
import { appRoutes } from '@/app/router';
import { ImageWithFallback } from '@/components/shared/ImageWithFallback';

function TestRoutes() {
  return useRoutes(appRoutes);
}

function renderRoute(initialEntries: string[] = ['/']) {
  return render(
    <AppProviders>
      <MemoryRouter initialEntries={initialEntries}>
        <TestRoutes />
      </MemoryRouter>
    </AppProviders>,
  );
}

describe("Page d'accueil publique et routage (Lot 1)", () => {
  it("affiche le hero, les trois piliers, les catégories, les annonces démo et l'annuaire vétérinaire", async () => {
    renderRoute(['/']);

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /Valorisez vos résidus agricoles\. Protégez votre cheptel\./i,
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('heading', { name: /Bourse aux fourrages et résidus de récolte/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /Marché du fumier brut et composté/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: /Mise en relation avec des vétérinaires vérifiés/i,
      }),
    ).toBeInTheDocument();

    // Vérifie le chargement asynchrone des mocks via TanStack Query
    expect(
      await screen.findByText(/Fanes d'arachide séchées au soleil/i),
    ).toBeInTheDocument();
    expect(
      await screen.findByText(/Dr\. Nadège H\. \(Profil démo\)/i),
    ).toBeInTheDocument();
  });

  it('filtre les annonces récentes par filière (Fourrages vs Fumier)', async () => {
    const user = userEvent.setup();
    renderRoute(['/']);

    await screen.findByText(/Fanes d'arachide séchées au soleil/i);

    await user.click(screen.getByRole('button', { name: /Fumier & compost/i }));

    await waitFor(() => {
      expect(
        screen.queryByText(/Fanes d'arachide séchées au soleil/i),
      ).not.toBeInTheDocument();
    });

    expect(
      await screen.findByText(/Fumier bovin composté et tamisé/i),
    ).toBeInTheDocument();
  });

  it('permet de basculer le parcours Comment fonctionne Agrovia selon le rôle', async () => {
    const user = userEvent.setup();
    renderRoute(['/']);

    const vetTab = screen.getByRole('tab', { name: 'Vétérinaire' });
    await user.click(vetTab);

    expect(vetTab).toHaveAttribute('aria-selected', 'true');
    expect(
      screen.getByRole('heading', { name: /Présenter vos justificatifs/i }),
    ).toBeInTheDocument();
  });

  it('soumet la recherche du hero vers le catalogue avec les critères transmis', async () => {
    const user = userEvent.setup();
    renderRoute(['/']);

    await user.type(screen.getByLabelText(/Produit ou besoin/i), 'compost');
    await user.selectOptions(screen.getByLabelText(/^Commune$/i), 'Allada');
    await user.click(screen.getByRole('button', { name: /Rechercher/i }));

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /Marché des fourrages, résidus et fumiers/i,
      }),
    ).toBeInTheDocument();
    expect(
      await screen.findByText(/Fumier bovin composté et tamisé \(sacs 50 kg\)/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/Commune : Allada/i)).toBeInTheDocument();
  });

  it('affiche les pages 404 et 403 proprement', async () => {
    renderRoute(['/route-inexistante']);
    expect(
      await screen.findByRole('heading', { level: 1, name: /Page introuvable/i }),
    ).toBeInTheDocument();
  });

  it('affiche la page 403 sur /403', async () => {
    renderRoute(['/403']);
    expect(
      await screen.findByRole('heading', { level: 1, name: /Accès non autorisé/i }),
    ).toBeInTheDocument();
  });

  it("affiche le lien Accueil actif dans la barre de navigation sur / puis bascule l'état actif sur /marketplace", async () => {
    const user = userEvent.setup();
    renderRoute(['/']);

    const nav = screen.getByRole('navigation', { name: /Navigation principale/i });
    const homeLink = nav.querySelector('a[href="/"]');
    const marketLink = nav.querySelector('a[href="/marketplace"]');

    expect(homeLink).toHaveTextContent('Accueil');
    expect(homeLink).toHaveAttribute('aria-current', 'page');
    expect(marketLink).not.toHaveAttribute('aria-current', 'page');

    if (!marketLink) throw new Error('Lien Marché introuvable');
    await user.click(marketLink);

    expect(homeLink).not.toHaveAttribute('aria-current', 'page');
    expect(marketLink).toHaveAttribute('aria-current', 'page');
  });

  it("affiche un fallback propre si une image échoue au chargement", async () => {
    render(
      <ImageWithFallback
        src=""
        alt="Visuel agricole test"
        fallbackLabel="Image agricole indisponible"
      />,
    );

    expect(screen.getByRole('img', { name: 'Visuel agricole test' })).toBeInTheDocument();
    expect(screen.getByText('Image agricole indisponible')).toBeInTheDocument();
  });
});