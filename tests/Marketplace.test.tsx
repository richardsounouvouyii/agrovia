import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useRoutes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppProviders } from '@/app/providers';
import { appRoutes } from '@/app/router';
import { calculateOrderBreakdown } from '@/features/marketplace/utils/pricing';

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

describe('Calcul tarifaire Marketplace (XOF entiers)', () => {
  it('calcule le sous-total, les frais de 5 % et le total estimé en entiers XOF', () => {
    const result = calculateOrderBreakdown(3500, 10, 5);
    expect(result.subtotalXof).toBe(35000);
    expect(result.serviceFeeXof).toBe(1750);
    expect(result.totalEstimatedXof).toBe(36750);
  });

  it('neutralise les quantités négatives ou nulles', () => {
    expect(calculateOrderBreakdown(1200, -5).totalEstimatedXof).toBe(0);
    expect(calculateOrderBreakdown(1200, 0).totalEstimatedXof).toBe(0);
  });
});

describe('Catalogue /marketplace (Lot 2)', () => {
  it('affiche les lots paginés et permet de passer à la page 2', async () => {
    const user = userEvent.setup();
    renderRoute(['/marketplace']);

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /Marché des fourrages, résidus et fumiers/i,
      }),
    ).toBeInTheDocument();

    expect(await screen.findByText(/12/i)).toBeInTheDocument();
    expect(
      await screen.findByText(/Fanes d'arachide séchées au soleil/i),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '2' }));

    expect(
      await screen.findByText(/Son de maïs sec issu de moulin villageois/i),
    ).toBeInTheDocument();
  });

  it('distingue strictement fumier composté et fumier brut et gère la réinitialisation', async () => {
    const user = userEvent.setup();
    renderRoute(['/marketplace']);

    await screen.findByText(/Fanes d'arachide séchées au soleil/i);

    await user.click(screen.getByRole('button', { name: 'Fumier brut' }));

    expect(
      await screen.findByText(/Fumier brut de petits ruminants en sacs/i),
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(
        screen.queryByText(/Fumier bovin composté et tamisé/i),
      ).not.toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /Tout effacer/i }));

    expect(
      await screen.findByText(/Fanes d'arachide séchées au soleil/i),
    ).toBeInTheDocument();
  });

  it('affiche un état vide exploitable si aucun lot ne correspond et gère les erreurs réseau simulées', async () => {
    renderRoute(['/marketplace?q=introuvablexyz']);

    expect(
      await screen.findByRole('heading', {
        name: /Aucune annonce ne correspond à vos critères/i,
      }),
    ).toBeInTheDocument();
  });

  it("affiche l'état d'erreur réseau sur ?simulateError=1 et permet de réessayer", async () => {
    const user = userEvent.setup();
    renderRoute(['/marketplace?simulateError=1']);

    expect(
      await screen.findByRole('heading', {
        name: /Impossible de charger le catalogue/i,
      }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Réessayer/i }));

    expect(
      await screen.findByText(/Fanes d'arachide séchées au soleil/i),
    ).toBeInTheDocument();
  });
});

describe('Fiche produit /marketplace/:id (Lot 2)', () => {
  it('bloque les quantités supérieures au stock et confirme une simulation sans débit réel', async () => {
    const user = userEvent.setup();
    renderRoute(['/marketplace/lot-comp-002']);

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /Fumier bovin composté et tamisé \(sacs 50 kg\)/i,
      }),
    ).toBeInTheDocument();

    const qtyInput = screen.getByLabelText(/Quantité souhaitée/i);
    await user.clear(qtyInput);
    await user.type(qtyInput, '999');

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /Quantité supérieure au stock disponible/i,
    );
    expect(
      screen.getByRole('button', { name: /Préparer cette commande \(démo\)/i }),
    ).toBeDisabled();

    await user.clear(qtyInput);
    await user.type(qtyInput, '5');

    const prepareButton = screen.getByRole('button', {
      name: /Préparer cette commande \(démo\)/i,
    });
    expect(prepareButton).toBeEnabled();
    await user.click(prepareButton);

    expect(
      screen.getByText(/Confirmer la préparation en mode démonstration/i),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Confirmer la simulation/i }));

    expect(
      await screen.findByText(/Simulation de commande enregistrée localement/i),
    ).toBeInTheDocument();
  });

  it('désactive la commande sur un lot épuisé (stock 0)', async () => {
    renderRoute(['/marketplace/lot-epuise-012']);

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /Fanes de soja séchées — lot actuellement épuisé/i,
      }),
    ).toBeInTheDocument();

    expect(screen.getByRole('button', { name: /Lot épuisé/i })).toBeDisabled();
  });

  it("affiche un état introuvable propre pour un identifiant d'annonce inconnu", async () => {
    renderRoute(['/marketplace/lot-inconnu-999']);

    expect(
      await screen.findByRole('heading', { name: /Annonce introuvable/i }),
    ).toBeInTheDocument();
  });

  it('valide et soumet la modale de signalement en mode démonstration', async () => {
    const user = userEvent.setup();
    renderRoute(['/marketplace/lot-brut-004']);

    await screen.findByRole('heading', {
      level: 1,
      name: /Fumier brut de petits ruminants en sacs/i,
    });

    await user.click(screen.getByRole('button', { name: /Signaler/i }));

    expect(
      screen.getByRole('heading', { name: /Signaler cette annonce/i }),
    ).toBeInTheDocument();

    await user.type(
      screen.getByLabelText(/Précisions/i),
      'Le conditionnement indiqué sur le lot mérite vérification.',
    );
    await user.click(screen.getByRole('button', { name: /Confirmer le signalement/i }));

    expect(
      await screen.findByText(/Signalement enregistré en mode démonstration/i),
    ).toBeInTheDocument();
  });
});

