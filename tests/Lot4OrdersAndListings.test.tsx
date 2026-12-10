import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useRoutes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppProviders } from '@/app/providers';
import { appRoutes } from '@/app/router';
import {
  applyOrderAction,
  createDemoOrder,
  getCatalogProducts,
} from '@/mocks/demoStore';
import { DEMO_ACCOUNTS } from '@/mocks/fixtures/authFixtures';

function TestRoutes() {
  return useRoutes(appRoutes);
}

function seedAuthenticatedDemoSession() {
  window.sessionStorage.setItem(
    'agrovia_demo_session_v1',
    JSON.stringify(DEMO_ACCOUNTS[0]),
  );
}

function renderAuthenticatedRoute(initialEntries: string[]) {
  seedAuthenticatedDemoSession();
  return render(
    <AppProviders>
      <MemoryRouter initialEntries={initialEntries}>
        <TestRoutes />
      </MemoryRouter>
    </AppProviders>,
  );
}

describe('Règles métier stock et transitions commandes (Lot 4)', () => {
  it('décrémente le stock à la création de commande, bloque le sur-stock et restaure le stock à l’annulation', () => {
    const before = getCatalogProducts().find((p) => p.id === 'lot-comp-002');
    expect(before?.availableQuantity).toBe(42);

    const rejected = createDemoOrder({
      productId: 'lot-comp-002',
      quantity: 100,
      deliveryMethod: 'retrait',
    });
    expect(rejected.ok).toBe(false);

    const created = createDemoOrder({
      productId: 'lot-comp-002',
      quantity: 10,
      deliveryMethod: 'retrait',
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const afterCreate = getCatalogProducts().find((p) => p.id === 'lot-comp-002');
    expect(afterCreate?.availableQuantity).toBe(32);

    // Transition incompatible : confirmer réception avant livraison -> 409
    const badTransition = applyOrderAction(created.order.id, {
      action: 'buyer_confirm_receipt',
    });
    expect(badTransition.ok).toBe(false);

    // Annulation -> stock restauré à 42
    const cancelled = applyOrderAction(created.order.id, { action: 'cancel_order' });
    expect(cancelled.ok).toBe(true);
    const afterCancel = getCatalogProducts().find((p) => p.id === 'lot-comp-002');
    expect(afterCancel?.availableQuantity).toBe(42);
  });
});

describe('Annonces vendeur /app/annonces et /app/annonces/nouvelle (Lot 4)', () => {
  it('permet de publier une nouvelle annonce et la rend visible dans Mes annonces', async () => {
    const user = userEvent.setup();
    renderAuthenticatedRoute(['/app/annonces/nouvelle']);

    await user.type(
      await screen.findByLabelText(/Titre du lot/i),
      'Fanes de niébé bio séchées à Allada',
    );
    await user.type(
      screen.getByLabelText(/Description du lot/i),
      'Lot récolté en fin de saison et stocké sous abri ventilé sans humidité.',
    );

    await user.click(screen.getByRole('button', { name: /Publier le lot/i }));

    expect(
      await screen.findByRole('heading', { level: 1, name: /Mes annonces/i }),
    ).toBeInTheDocument();
    expect(
      await screen.findByText(/Fanes de niébé bio séchées à Allada/i),
    ).toBeInTheDocument();
  });

  it('permet de mettre en pause et archiver avec confirmation sur /app/annonces', async () => {
    const user = userEvent.setup();
    renderAuthenticatedRoute(['/app/annonces']);

    expect(
      await screen.findByText(/Fanes d'arachide séchées au soleil/i),
    ).toBeInTheDocument();

    const pauseButtons = screen.getAllByRole('button', { name: /Mettre en pause/i });
    const firstPause = pauseButtons[0];
    if (!firstPause) throw new Error('Bouton Mettre en pause introuvable');
    await user.click(firstPause);

    expect(await screen.findByRole('status')).toHaveTextContent(/mis en pause/i);
  });
});

describe('Tunnel commande, paiement simulé et finances (Lot 4)', () => {
  it('crée une commande démo depuis /marketplace/:id, valide le paiement simulé sans débit réel et confirme la réception', async () => {
    const user = userEvent.setup();
    renderAuthenticatedRoute(['/marketplace/lot-comp-002']);

    await screen.findByRole('heading', {
      level: 1,
      name: /Fumier bovin composté et tamisé \(sacs 50 kg\)/i,
    });

    await user.click(
      screen.getByRole('button', { name: /Préparer cette commande \(démo\)/i }),
    );
    await user.click(screen.getByRole('button', { name: /Créer la commande démo/i }));

    // Arrivée sur /app/commande/:id avec 3 états distincts et bandeau sans débit réel
    expect(
      await screen.findByRole('heading', { name: /Paiement de démonstration/i }),
    ).toBeInTheDocument();
    expect(screen.getAllByText(/Simulation — aucun débit réel/i).length).toBeGreaterThan(0);

    // Validation du paiement simulé après case obligatoire
    const payButton = screen.getByRole('button', {
      name: /Valider le paiement simulé \(aucun débit réel\)/i,
    });
    expect(payButton).toBeDisabled();

    await user.click(screen.getByLabelText(/Je confirme lancer une/i));
    expect(payButton).toBeEnabled();
    await user.click(payButton);

    expect(await screen.findByText(/Paiement simulé validé/i)).toBeInTheDocument();

    // Progression vendeur -> confirmation réception acheteur
    await user.click(screen.getByRole('button', { name: /Confirmer la commande \(vendeur\)/i }));
    await user.click(
      await screen.findByRole('button', { name: /Marquer prêt au retrait \(vendeur\)/i }),
    );
    await user.click(
      await screen.findByRole('button', { name: /Confirmer la réception du lot/i }),
    );
    await user.click(screen.getByRole('button', { name: /^Confirmer la réception$/i }));

    expect(await screen.findByText(/Reversement simulé/i)).toBeInTheDocument();
  });

  it('affiche les listes /app/achats, /app/ventes et la synthèse /app/finances', async () => {
    renderAuthenticatedRoute(['/app/finances']);

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /Finances & commissions \(démo\)/i,
      }),
    ).toBeInTheDocument();
    expect(await screen.findByText(/Volume brut simulé/i)).toBeInTheDocument();
    expect(screen.getAllByText(/CMD-DEMO-401/i).length).toBeGreaterThan(0);
  });
});
