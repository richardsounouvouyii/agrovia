import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useRoutes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppProviders } from '@/app/providers';
import { appRoutes } from '@/app/router';
import { DEMO_ACCOUNTS } from '@/mocks/fixtures/authFixtures';
import { applyTransportAction, getTransportMissions } from '@/mocks/operationsStore';
import type { DemoUser } from '@/types/auth';

function TestRoutes() {
  return useRoutes(appRoutes);
}

function renderAuthenticated(initialEntries: string[], account: DemoUser) {
  window.sessionStorage.setItem('agrovia_demo_session_v1', JSON.stringify(account));
  return render(
    <AppProviders>
      <MemoryRouter initialEntries={initialEntries}>
        <TestRoutes />
      </MemoryRouter>
    </AppProviders>,
  );
}

describe('Règles métier Transport (Lot 6)', () => {
  it('applique la machine à états stricte demande -> devis -> acceptation -> enlèvement -> livraison -> confirmation et rejette les transitions invalides', () => {
    // TR-DEMO-603 est en état 'demande' : impossible d'enlever avant devis & acceptation
    const invalidPickup = applyTransportAction('TR-DEMO-603', { action: 'mark_picked_up' });
    expect(invalidPickup.ok).toBe(false);

    const quoted = applyTransportAction('TR-DEMO-603', {
      action: 'submit_quote',
      amountXof: 8500,
      note: 'Tricycle bâché',
    });
    expect(quoted.ok).toBe(true);

    const accepted = applyTransportAction('TR-DEMO-603', { action: 'accept_quote' });
    expect(accepted.ok).toBe(true);

    const picked = applyTransportAction('TR-DEMO-603', { action: 'mark_picked_up' });
    expect(picked.ok).toBe(true);

    // Impossible d'annuler après enlèvement
    const invalidCancel = applyTransportAction('TR-DEMO-603', { action: 'cancel' });
    expect(invalidCancel.ok).toBe(false);

    const delivered = applyTransportAction('TR-DEMO-603', {
      action: 'mark_delivered',
      proofNote: 'Remis au destinataire à Saclo',
    });
    expect(delivered.ok).toBe(true);

    const confirmed = applyTransportAction('TR-DEMO-603', { action: 'confirm_delivery' });
    expect(confirmed.ok).toBe(true);
    expect(getTransportMissions().find((m) => m.id === 'TR-DEMO-603')?.status).toBe('confirmee');
  });
});

describe('Interface Transport /app/transport (Lot 6)', () => {
  it('crée une demande par commune et adresse textuelle sans GPS obligatoire et gère les véhicules', async () => {
    const user = userEvent.setup();
    const transporter = DEMO_ACCOUNTS[4];
    if (!transporter) throw new Error('Compte démo transporteur introuvable');
    renderAuthenticated(['/app/transport'], transporter);

    expect(
      await screen.findByRole('heading', { level: 1, name: /Transport, devis & livraisons/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/aucun faux suivi GPS temps réel/i)).toBeInTheDocument();

    // Création d'une demande textuelle
    await user.click(screen.getByRole('button', { name: /Demander un transport/i }));
    await user.type(
      screen.getByLabelText(/Nature et volume du chargement/i),
      '30 bottes de fanes de niébé sèches',
    );
    await user.type(
      screen.getByLabelText(/Village, piste ou repère textuel/i),
      'Village Houédo, hangar coopératif Est',
    );
    await user.type(
      screen.getByLabelText(/Quartier, parc ou repère textuel/i),
      'Quartier Saclo, près du château d’eau',
    );
    await user.click(screen.getByRole('button', { name: /Publier la demande de transport/i }));

    expect(await screen.findByText(/30 bottes de fanes de niébé sèches/i)).toBeInTheDocument();

    // Onglet véhicules
    await user.click(screen.getByRole('tab', { name: /Véhicules & zones/i }));
    expect(await screen.findByText(/Tricycle bâché utilitaire/i)).toBeInTheDocument();
  });
});

describe('Messagerie autorisée /app/messages et Notifications /app/notifications (Lot 6)', () => {
  it('envoie un message avec pièce jointe simulée et permet de signaler une conversation', async () => {
    const user = userEvent.setup();
    renderAuthenticated(['/app/messages'], DEMO_ACCOUNTS[0]!);

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /Messages & échanges autorisés/i,
      }),
    ).toBeInTheDocument();

    await user.type(
      await screen.findByLabelText(/Votre message/i),
      'Bonjour, le camion passe demain à 07h30 précises.',
    );
    await user.selectOptions(screen.getByLabelText(/Pièce jointe simulée/i), 'bon_livraison');
    await user.click(screen.getByRole('button', { name: /^Envoyer$/i }));

    const matches = await screen.findAllByText(/le camion passe demain à 07h30 précises/i);
    expect(matches.length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/Bon de remise \/ pesée \(simulé démo\)/i)).toBeInTheDocument();

    // Signalement d'une conversation
    await user.click(screen.getByRole('button', { name: /^Signaler$/i }));
    await user.type(
      screen.getByLabelText(/Motif du signalement/i),
      'Demande de paiement hors plateforme suspecte.',
    );
    await user.click(screen.getByRole('button', { name: /Confirmer le signalement/i }));

    expect(await screen.findByRole('status')).toHaveTextContent(/Signalement enregistré/i);
  });

  it('marque toutes les notifications comme lues et met à jour les préférences', async () => {
    const user = userEvent.setup();
    renderAuthenticated(['/app/notifications'], DEMO_ACCOUNTS[0]!);

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /Notifications & préférences/i,
      }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Tout marquer comme lu/i }));
    expect(await screen.findByText(/Non lues \(0\)/i)).toBeInTheDocument();

    await user.click(screen.getByLabelText(/Devis et étapes de transport/i));
    expect(await screen.findByRole('status')).toHaveTextContent(/Préférences de notifications mises à jour/i);
  });
});

describe('Assistance /app/assistance et Espace Relais /app/relais (Lot 6)', () => {
  it('permet de créer un ticket de litige sur /app/assistance', async () => {
    const user = userEvent.setup();
    renderAuthenticated(['/app/assistance'], DEMO_ACCOUNTS[0]!);

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /Assistance, réclamations & litiges/i,
      }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Ouvrir une demande \/ litige/i }));
    await user.type(screen.getByLabelText(/Objet de votre demande/i), 'Retard sur livraison TR-DEMO-601');
    await user.type(
      screen.getByLabelText(/Description détaillée/i),
      'La livraison prévue le matin a pris 3 heures de retard sans notification préalable.',
    );
    await user.click(screen.getByRole('button', { name: /Enregistrer la demande/i }));

    expect(await screen.findByText(/Retard sur livraison TR-DEMO-601/i)).toBeInTheDocument();
  });

  it('bloque /app/relais pour un compte non relais (403) et permet à Adjowa M. de créer un mandat explicite et consigner une action tracée', async () => {
    const user = userEvent.setup();

    // 1. Non-relais redirigé vers 403
    const { unmount } = renderAuthenticated(['/app/relais'], DEMO_ACCOUNTS[0]!);
    expect(
      await screen.findByRole('heading', { level: 1, name: /Accès non autorisé/i }),
    ).toBeInTheDocument();
    unmount();

    // 2. Compte agent relais autorisé
    const relayAccount = DEMO_ACCOUNTS[5];
    if (!relayAccount) throw new Error('Compte démo agent relais introuvable');
    renderAuthenticated(['/app/relais'], relayAccount);

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /Accompagnement relais & mandats/i,
      }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Enregistrer un mandat/i }));
    await user.type(
      screen.getByLabelText(/Nom du producteur \/ groupement/i),
      'Groupement maraîcher Allada Nord',
    );
    await user.click(screen.getByLabelText(/Je confirme avoir recueilli le consentement explicite/i));
    await user.click(screen.getByRole('button', { name: /^Enregistrer le mandat$/i }));

    expect(await screen.findByRole('status')).toHaveTextContent(/Mandat explicite MND-DEMO-/i);
    expect(screen.getAllByText(/Groupement maraîcher Allada Nord/i).length).toBeGreaterThan(0);
    expect(window.localStorage.length).toBe(0);
  });
});
