import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useRoutes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppProviders } from '@/app/providers';
import { appRoutes } from '@/app/router';
import { DEMO_ACCOUNTS } from '@/mocks/fixtures/authFixtures';
import { getVeterinarians } from '@/mocks/veterinaryStore';
import type { DemoUser } from '@/types/auth';

function TestRoutes() {
  return useRoutes(appRoutes);
}

function renderWithRoute(initialEntries: string[], account?: DemoUser) {
  if (account) {
    window.sessionStorage.setItem('agrovia_demo_session_v1', JSON.stringify(account));
  }
  return render(
    <AppProviders>
      <MemoryRouter initialEntries={initialEntries}>
        <TestRoutes />
      </MemoryRouter>
    </AppProviders>,
  );
}

describe('Annuaire vétérinaire public /veterinaires (Lot 5)', () => {
  it('affiche le bandeau urgence, filtre par commune et profils vérifiés, et demande un consentement explicite pour la géolocalisation', async () => {
    const user = userEvent.setup();
    renderWithRoute(['/veterinaires']);

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /Annuaire des professionnels de santé animale/i,
      }),
    ).toBeInTheDocument();

    // Rappel permanent urgence & absence de diagnostic automatique
    expect(screen.getByText(/Urgence animale & cadre de santé vétérinaire/i)).toBeInTheDocument();
    expect(screen.getByText(/aucun diagnostic ni prescription automatiques/i)).toBeInTheDocument();

    // Tous les 5 profils démo sont affichés par défaut
    expect(await screen.findByText(/Dr\. Nadège H\. \(Profil démo\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Ismaël G\. \(Profil démo\)/i)).toBeInTheDocument();

    // Filtre "Profils vérifiés uniquement" exclut le profil non vérifié
    await user.click(screen.getByLabelText(/Profils vérifiés uniquement/i));
    await waitFor(() => {
      expect(screen.queryByText(/Ismaël G\. \(Profil démo\)/i)).not.toBeInTheDocument();
    });
    expect(screen.getByText(/Dr\. Nadège H\. \(Profil démo\)/i)).toBeInTheDocument();

    // Filtre par commune Bohicon
    await user.selectOptions(screen.getByLabelText(/^Commune$/i), 'Bohicon');
    await waitFor(() => {
      expect(screen.queryByText(/Dr\. Sènan A\. \(Profil démo\)/i)).not.toBeInTheDocument();
    });
    expect(screen.getByText(/Dr\. Nadège H\. \(Profil démo\)/i)).toBeInTheDocument();

    // Géolocalisation uniquement sur consentement explicite
    await user.click(
      screen.getByRole('button', { name: /Utiliser ma position \(consentement requis\)/i }),
    );
    expect(screen.getByText(/Consentement explicite de géolocalisation/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Rester en saisie manuelle/i }));
    expect(screen.queryByText(/Consentement explicite de géolocalisation/i)).not.toBeInTheDocument();
  });
});

describe('Profil vétérinaire et demande de rendez-vous /veterinaires/:id (Lot 5)', () => {
  it('exige le consentement de partage, affiche une alerte en cas urgent et enregistre la demande sans écrire dans localStorage', async () => {
    const user = userEvent.setup();
    renderWithRoute(['/veterinaires/vet-demo-001'], DEMO_ACCOUNTS[0]);

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /Dr\. Nadège H\. \(Profil démo\)/i,
      }),
    ).toBeInTheDocument();

    await user.type(screen.getByLabelText(/Lot ou animal concerné/i), 'Caprins enclos Est');
    await user.selectOptions(screen.getByLabelText(/Niveau d'urgence ressenti/i), 'urgente');

    // Alerte immédiate sur niveau urgent
    expect(screen.getByText(/Cas urgent :/i)).toBeInTheDocument();
    expect(screen.getAllByText(/contactez immédiatement un vétérinaire habilité/i).length).toBeGreaterThanOrEqual(2);

    await user.type(
      screen.getByLabelText(/Observations \/ symptômes/i),
      'Boiterie soudaine et refus de s’alimenter observés ce matin sur deux chèvres.',
    );

    // Soumission bloquée tant que le consentement de partage clinique n'est pas coché
    await user.click(
      screen.getByRole('button', { name: /Envoyer la demande de rendez-vous/i }),
    );
    expect(
      await screen.findByText(/autoriser explicitement le partage du dossier/i),
    ).toBeInTheDocument();

    // Coche le consentement puis soumet
    await user.click(screen.getByLabelText(/J'autorise uniquement/i));
    await user.click(
      screen.getByRole('button', { name: /Envoyer la demande de rendez-vous/i }),
    );

    expect(await screen.findByText(/Demande enregistrée \(SOIN-DEMO-/i)).toBeInTheDocument();
    expect(window.localStorage.length).toBe(0);

    // Navigation vers /app/sante affiche la demande créée
    await user.click(screen.getByRole('link', { name: /Suivre dans Santé animale/i }));
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /Santé animale & demandes de soins/i,
      }),
    ).toBeInTheDocument();
    expect(await screen.findByText(/Caprins enclos Est/i)).toBeInTheDocument();
    expect(window.localStorage.length).toBe(0);
  });
});

describe('Carnet sanitaire privé /app/cheptel (Lot 5)', () => {
  it('affiche le rappel de confidentialité, permet d’ajouter un lot et un rappel sanitaire sans localStorage', async () => {
    const user = userEvent.setup();
    renderWithRoute(['/app/cheptel'], DEMO_ACCOUNTS[0]);

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /Mon cheptel & rappels sanitaires/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Confidentialité clinique/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Ajouter un lot/i }));
    await user.type(screen.getByLabelText(/Nom ou repère du lot/i), 'Caprins parc Nord');
    await user.selectOptions(screen.getByLabelText(/^Espèce$/i), 'caprins');
    await user.click(screen.getByRole('button', { name: /Enregistrer dans mon cheptel/i }));

    expect(await screen.findByText(/Caprins parc Nord/i)).toBeInTheDocument();

    // Ajout d'un rappel sanitaire sur le premier lot
    const addReminderButtons = screen.getAllByRole('button', { name: /Ajouter un rappel/i });
    const firstBtn = addReminderButtons[0];
    if (!firstBtn) throw new Error('Bouton Ajouter un rappel introuvable');
    await user.click(firstBtn);

    await user.type(
      screen.getByLabelText(/Intitulé du rappel sanitaire/i),
      'Vaccination peste des petits ruminants',
    );
    await user.click(screen.getByRole('button', { name: /Enregistrer le rappel/i }));

    expect(
      await screen.findByText(/Vaccination peste des petits ruminants/i),
    ).toBeInTheDocument();
    expect(window.localStorage.length).toBe(0);
  });
});

describe('Espace réservé vétérinaire /app/pro/agenda et /app/pro/consultations (Lot 5)', () => {
  it('bloque l’accès à /app/pro/consultations pour un compte non vétérinaire (redirection 403)', async () => {
    renderWithRoute(['/app/pro/consultations'], DEMO_ACCOUNTS[0]);

    expect(
      await screen.findByRole('heading', { level: 1, name: /Accès non autorisé/i }),
    ).toBeInTheDocument();
  });

  it('permet à Dr. Nadège H. de gérer son agenda et de traiter une demande jusqu’au compte rendu simulé', async () => {
    const user = userEvent.setup();
    const vetAccount = DEMO_ACCOUNTS[3];
    if (!vetAccount) throw new Error('Compte démo vétérinaire introuvable');

    // 1. Agenda vétérinaire
    const { unmount } = renderWithRoute(['/app/pro/agenda'], vetAccount);
    expect(
      await screen.findByRole('heading', { level: 1, name: /Mon agenda & disponibilités/i }),
    ).toBeInTheDocument();

    await user.clear(screen.getByLabelText(/^Jour$/i));
    await user.type(screen.getByLabelText(/^Jour$/i), 'Samedi');
    await user.click(screen.getByRole('button', { name: /Ajouter à mon agenda/i }));

    expect(await screen.findByRole('status')).toHaveTextContent(/Nouveau créneau ajouté/i);
    expect(
      getVeterinarians()
        .find((v) => v.id === 'vet-demo-001')
        ?.slots.some((s) => s.dayLabel === 'Samedi'),
    ).toBe(true);

    unmount();

    // 2. Consultations vétérinaires : acceptation + rédaction compte rendu simulé
    renderWithRoute(['/app/pro/consultations'], vetAccount);
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /Demandes de soins & consultations/i,
      }),
    ).toBeInTheDocument();
    expect(await screen.findByText(/SOIN-DEMO-501/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Accepter le rendez-vous/i }));
    expect(await screen.findByRole('status')).toHaveTextContent(/SOIN-DEMO-501 acceptée/i);

    await user.click(
      await screen.findByRole('button', { name: /Rédiger le compte rendu \(démo\)/i }),
    );
    await user.type(
      screen.getByLabelText(/Observations et synthèse/i),
      'Examen clinique complet réalisé en mode démonstration, état stable.',
    );
    await user.type(
      screen.getByLabelText(/Recommandations d'élevage et suivi/i),
      'Isolement préventif 5 jours et contrôle d’hydratation quotidien.',
    );
    await user.click(
      screen.getByRole('button', { name: /Enregistrer le compte rendu simulé/i }),
    );

    expect(await screen.findByRole('status')).toHaveTextContent(
      /Compte rendu simulé enregistré pour SOIN-DEMO-501/i,
    );
    expect(
      await screen.findByText(/Examen clinique complet réalisé en mode démonstration/i),
    ).toBeInTheDocument();
  });
});
