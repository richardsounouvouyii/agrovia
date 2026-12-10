import { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Flag,
  Lock,
  MessageSquare,
  Paperclip,
  Send,
} from 'lucide-react';
import { EmptyState, ErrorState } from '@/components/shared/StateBlocks';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAuth } from '@/features/auth/context/authContext';
import {
  useConversations,
  useReportConversation,
  useSendMessage,
} from '@/features/messaging/hooks/useMessaging';
import { cn } from '@/lib/cn';
import type { AttachmentKind, ConversationContextType } from '@/types/operations';

const CONTEXT_BADGE_LABELS: Record<ConversationContextType, string> = {
  commande: 'Commande',
  transport: 'Transport',
  soin: 'Santé animale (privé)',
};

export function MessagesPage() {
  const { user } = useAuth();
  const { data, isLoading, isError, refetch } = useConversations();
  const sendMessage = useSendMessage();
  const reportConversation = useReportConversation();

  const conversations = data?.items ?? [];
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mobileShowThread, setMobileShowThread] = useState(false);

  const [draft, setDraft] = useState('');
  const [attachmentKind, setAttachmentKind] = useState<AttachmentKind | ''>('');
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const activeConversation =
    conversations.find((c) => c.id === selectedId) ?? conversations[0] ?? null;

  const handleSelectConversation = (id: string) => {
    setSelectedId(id);
    setMobileShowThread(true);
    setReportOpen(false);
    setFormError(null);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConversation) return;
    if (draft.trim().length < 2) {
      setFormError('Écrivez un message avant d’envoyer.');
      return;
    }
    setFormError(null);
    sendMessage.mutate(
      {
        conversationId: activeConversation.id,
        body: draft,
        attachmentKind: attachmentKind || null,
        senderName: user?.displayName,
      },
      {
        onSuccess: () => {
          setDraft('');
          setAttachmentKind('');
        },
      },
    );
  };

  const handleReportSubmit = () => {
    if (!activeConversation) return;
    if (reportReason.trim().length < 8) {
      setFormError('Précisez le motif du signalement (min. 8 caractères).');
      return;
    }
    setFormError(null);
    reportConversation.mutate(
      { conversationId: activeConversation.id, reason: reportReason },
      {
        onSuccess: () => {
          setReportOpen(false);
          setReportReason('');
          setFeedback(
            `Signalement enregistré sur ${activeConversation.referenceCode} (mode démonstration).`,
          );
        },
      },
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <Badge variant="green">
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          Messagerie contextualisée · Mode démo
        </Badge>
        <h1 className="mt-2 font-heading text-2xl font-extrabold tracking-tight text-[var(--color-text)] sm:text-3xl">
          Messages &amp; échanges autorisés
        </h1>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          Chaque fil est lié à une commande, une mission de transport ou un suivi vétérinaire
          autorisé. Les pièces jointes restent simulées en démonstration.
        </p>
      </div>

      {feedback ? (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-[var(--color-primary)] bg-[var(--color-surface-green)] px-4 py-3 text-sm font-medium text-[var(--color-primary-hover)]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{feedback}</span>
        </div>
      ) : null}

      {isLoading ? (
        <Skeleton className="h-96 rounded-2xl" />
      ) : isError ? (
        <ErrorState
          title="Impossible de charger vos conversations"
          description="Une erreur réseau est survenue."
          onRetry={() => {
            void refetch();
          }}
        />
      ) : conversations.length === 0 ? (
        <EmptyState
          title="Aucune conversation active"
          description="Vos échanges autorisés avec vendeurs, transporteurs ou vétérinaires apparaîtront ici."
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Liste des conversations */}
          <aside
            aria-label="Liste des conversations"
            className={cn(
              'rounded-2xl border border-[var(--color-border)] bg-white p-3 shadow-subtle lg:col-span-4',
              mobileShowThread ? 'hidden lg:block' : 'block',
            )}
          >
            <ul className="space-y-2">
              {conversations.map((conv) => {
                const isSelected = activeConversation?.id === conv.id;
                const lastMsg = conv.messages[conv.messages.length - 1];
                return (
                  <li key={conv.id}>
                    <button
                      type="button"
                      onClick={() => handleSelectConversation(conv.id)}
                      className={cn(
                        'w-full cursor-pointer rounded-xl border p-3.5 text-left transition-colors',
                        isSelected
                          ? 'border-[var(--color-primary)] bg-[var(--color-surface-green)]'
                          : 'border-transparent bg-[var(--color-bg)] hover:border-[var(--color-border-strong)]',
                      )}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <Badge variant={conv.contextType === 'soin' ? 'green' : 'outline'}>
                          {CONTEXT_BADGE_LABELS[conv.contextType]}
                        </Badge>
                        <span className="text-[11px] text-[var(--color-text-secondary)]">
                          {conv.updatedAtLabel}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm font-bold text-[var(--color-text)]">
                        {conv.partnerName}
                      </p>
                      <p className="text-xs font-medium text-[var(--color-primary)]">
                        {conv.referenceCode} · {conv.partnerCommune}
                      </p>
                      {lastMsg ? (
                        <p className="mt-1 line-clamp-2 text-xs text-[var(--color-text-secondary)]">
                          {lastMsg.body}
                        </p>
                      ) : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          </aside>

          {/* Fil de discussion actif */}
          {activeConversation ? (
            <section
              aria-label="Fil de discussion"
              className={cn(
                'flex flex-col rounded-2xl border border-[var(--color-border)] bg-white shadow-subtle lg:col-span-8',
                mobileShowThread ? 'flex' : 'hidden lg:flex',
              )}
            >
              {/* En-tête du fil */}
              <div className="border-b border-[var(--color-border)] p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => setMobileShowThread(false)}
                      className="mb-2 inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[var(--color-primary)] lg:hidden"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      Toutes les conversations
                    </button>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="green">
                        {CONTEXT_BADGE_LABELS[activeConversation.contextType]}
                      </Badge>
                      <span className="font-mono text-xs font-bold text-[var(--color-primary)]">
                        {activeConversation.referenceCode}
                      </span>
                      {activeConversation.reported ? (
                        <Badge variant="error">Signalée (démo)</Badge>
                      ) : null}
                    </div>
                    <h2 className="mt-1.5 font-heading text-lg font-bold text-[var(--color-text)]">
                      {activeConversation.subject}
                    </h2>
                    <p className="text-xs text-[var(--color-text-secondary)]">
                      {activeConversation.partnerName} ({activeConversation.partnerRoleLabel}) ·{' '}
                      {activeConversation.partnerCommune}
                    </p>
                  </div>

                  {!activeConversation.reported ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setReportOpen((prev) => !prev);
                        setFormError(null);
                      }}
                    >
                      <Flag className="h-4 w-4 text-[var(--color-error)]" aria-hidden="true" />
                      Signaler
                    </Button>
                  ) : null}
                </div>

                <p className="mt-3 flex items-center gap-1.5 rounded-lg bg-[var(--color-bg)] px-3 py-2 text-xs text-[var(--color-text-secondary)]">
                  <Lock className="h-3.5 w-3.5 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
                  <span>{activeConversation.authorizationNote}</span>
                </p>

                {reportOpen ? (
                  <div className="mt-3 space-y-2.5 rounded-xl border border-[#FECDCA] bg-[#FEF3F2] p-3.5">
                    <label
                      htmlFor="msg-report-reason"
                      className="block text-xs font-bold text-[var(--color-error)]"
                    >
                      Motif du signalement (modération pilote)
                    </label>
                    <textarea
                      id="msg-report-reason"
                      rows={2}
                      value={reportReason}
                      onChange={(e) => setReportReason(e.target.value)}
                      placeholder="Décrivez le problème constaté (contenu abusif, demande hors cadre, fraude suspectée...)"
                      className="w-full rounded-lg border border-[var(--color-border-strong)] bg-white p-2.5 text-sm"
                    />
                    <div className="flex flex-wrap gap-2">
                      <Button
                        variant="danger"
                        size="sm"
                        disabled={reportConversation.isPending}
                        onClick={handleReportSubmit}
                      >
                        Confirmer le signalement
                      </Button>
                      <Button variant="secondary" size="sm" onClick={() => setReportOpen(false)}>
                        Annuler
                      </Button>
                    </div>
                  </div>
                ) : null}
              </div>

              {/* Messages */}
              <div className="flex-1 space-y-3 p-4 sm:p-5">
                {activeConversation.messages.map((msg) => {
                  const isMine = msg.senderRole === 'moi';
                  return (
                    <div
                      key={msg.id}
                      className={cn('flex flex-col', isMine ? 'items-end' : 'items-start')}
                    >
                      <div
                        className={cn(
                          'max-w-[88%] rounded-2xl px-4 py-3 text-sm sm:max-w-[78%]',
                          isMine
                            ? 'bg-[var(--color-primary)] text-white'
                            : 'border border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-text)]',
                        )}
                      >
                        <p className="text-[11px] font-semibold opacity-80">
                          {msg.senderName} · {msg.sentAtLabel}
                        </p>
                        <p className="mt-1 leading-relaxed">{msg.body}</p>
                        {msg.attachmentDemo ? (
                          <p
                            className={cn(
                              'mt-2 inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium',
                              isMine
                                ? 'bg-white/15 text-white'
                                : 'bg-[var(--color-surface-green)] text-[var(--color-primary-hover)]',
                            )}
                          >
                            <Paperclip className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>{msg.attachmentDemo.label}</span>
                          </p>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Formulaire d'envoi */}
              <form
                onSubmit={handleSend}
                className="space-y-3 border-t border-[var(--color-border)] p-4 sm:p-5"
              >
                <div>
                  <label htmlFor="chat-draft" className="sr-only">
                    Votre message
                  </label>
                  <textarea
                    id="chat-draft"
                    rows={2}
                    value={draft}
                    onChange={(e) => {
                      setDraft(e.target.value);
                      setFormError(null);
                    }}
                    placeholder="Écrivez votre message dans ce fil autorisé..."
                    className="w-full rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-bg)] p-3 text-sm focus:border-[var(--color-primary)] focus:bg-white"
                  />
                </div>

                {formError ? (
                  <p role="alert" className="text-xs font-medium text-[var(--color-error)]">
                    {formError}
                  </p>
                ) : null}

                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-2">
                    <Paperclip
                      className="h-4 w-4 shrink-0 text-[var(--color-text-secondary)]"
                      aria-hidden="true"
                    />
                    <select
                      aria-label="Pièce jointe simulée"
                      value={attachmentKind}
                      onChange={(e) => setAttachmentKind(e.target.value as AttachmentKind | '')}
                      className="min-h-[40px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-2.5 text-xs text-[var(--color-text)] sm:w-auto"
                    >
                      <option value="">Sans pièce jointe</option>
                      <option value="photo">Photo terrain (simulée démo)</option>
                      <option value="bon_livraison">Bon de remise (simulé démo)</option>
                      <option value="note_vocale">Note vocale courte (simulée démo)</option>
                    </select>
                  </div>

                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    disabled={sendMessage.isPending}
                    className="w-full sm:w-auto"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    Envoyer
                  </Button>
                </div>
              </form>
            </section>
          ) : (
            <div className="flex items-center justify-center rounded-2xl border border-[var(--color-border)] bg-white p-10 text-sm text-[var(--color-text-secondary)] lg:col-span-8">
              <MessageSquare className="mr-2 h-4 w-4" aria-hidden="true" />
              Sélectionnez une conversation.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
