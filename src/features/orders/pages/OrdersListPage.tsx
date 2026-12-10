import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Info, Store } from 'lucide-react';
import { EmptyState, ErrorState } from '@/components/shared/StateBlocks';
import { Badge } from '@/components/ui/Badge';
import { buttonVariants } from '@/components/ui/buttonVariants';
import { Skeleton } from '@/components/ui/Skeleton';
import { OrderCard } from '@/features/orders/components/OrderCard';
import { useOrdersList } from '@/features/orders/hooks/useOrders';
import { cn } from '@/lib/cn';

type OrderFilterBucket = 'toutes' | 'en_cours' | 'terminees' | 'annulees_litiges';

const FILTER_BUCKETS: readonly { value: OrderFilterBucket; label: string }[] = [
  { value: 'toutes', label: 'Toutes' },
  { value: 'en_cours', label: 'En cours' },
  { value: 'terminees', label: 'Reçues / Clôturées' },
  { value: 'annulees_litiges', label: 'Annulées / Réclamations' },
];

export interface OrdersListPageProps {
  perspective: 'achat' | 'vente';
}

export function OrdersListPage({ perspective }: OrdersListPageProps) {
  const [bucket, setBucket] = useState<OrderFilterBucket>('toutes');
  const { data, isLoading, isError, refetch } = useOrdersList(perspective);

  const isPurchases = perspective === 'achat';

  const filteredItems = useMemo(() => {
    const items = data?.items ?? [];
    if (bucket === 'toutes') return items;
    if (bucket === 'en_cours') {
      return items.filter(
        (o) =>
          o.orderStatus === 'creee' ||
          o.orderStatus === 'confirmee_vendeur' ||
          o.orderStatus === 'en_preparation' ||
          o.orderStatus === 'prete_ou_en_livraison',
      );
    }
    if (bucket === 'terminees') {
      return items.filter((o) => o.orderStatus === 'recue' || o.orderStatus === 'cloturee');
    }
    return items.filter((o) => o.orderStatus === 'annulee' || o.orderStatus === 'litige');
  }, [data, bucket]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="ochre">Simulation — aucun débit réel</Badge>
          </div>
          <h1 className="mt-2 font-heading text-2xl font-extrabold tracking-tight text-[var(--color-text)] sm:text-3xl">
            {isPurchases ? 'Mes achats' : 'Mes ventes'}
          </h1>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            {isPurchases
              ? 'Suivez vos commandes de fourrages et compost, validez les paiements simulés et confirmez la réception.'
              : 'Confirmez les commandes reçues, préparez les lots et suivez vos reversements simulés.'}
          </p>
        </div>

        <Link
          to={isPurchases ? '/marketplace' : '/app/annonces'}
          className={buttonVariants({ variant: 'primary', size: 'md' })}
        >
          <Store className="h-4 w-4" aria-hidden="true" />
          {isPurchases ? 'Explorer le marché' : 'Gérer mes annonces'}
        </Link>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-green)] px-4 py-3 text-xs leading-relaxed text-[var(--color-text-on-green-surface)] sm:text-sm">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
        <p>
          Les statuts <strong>Commande</strong>, <strong>Paiement simulé</strong> et{' '}
          <strong>Livraison / Remise</strong> évoluent de façon distincte. Aucun débit réel ni
          séquestre bancaire n&apos;est actif dans cette démonstration.
        </p>
      </div>

      <div
        role="group"
        aria-label="Filtrer les commandes par statut"
        className="flex flex-wrap gap-2"
      >
        {FILTER_BUCKETS.map((tab) => {
          const isSelected = bucket === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setBucket(tab.value)}
              className={cn(
                'inline-flex min-h-[40px] cursor-pointer items-center rounded-lg px-3.5 text-sm font-medium transition-colors',
                isSelected
                  ? 'bg-[var(--color-primary)] text-white'
                  : 'border border-[var(--color-border)] bg-white text-[var(--color-text)] hover:border-[var(--color-primary)] hover:bg-[var(--color-surface-green)]',
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {isLoading ? (
        <div aria-busy="true" className="space-y-4">
          {Array.from({ length: 2 }).map((_, idx) => (
            <Skeleton key={idx} className="h-36 rounded-2xl" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState
          title="Impossible de charger vos commandes"
          description="Une erreur est survenue lors de la récupération des commandes de démonstration."
          onRetry={() => {
            void refetch();
          }}
        />
      ) : filteredItems.length === 0 ? (
        <EmptyState
          title="Aucune commande dans cet onglet"
          description={
            isPurchases
              ? 'Parcourez le marché pour initier une commande de démonstration sur un lot disponible.'
              : 'Aucune vente ne correspond à ce filtre pour le moment.'
          }
          action={
            isPurchases ? (
              <Link
                to="/marketplace"
                className={buttonVariants({ variant: 'primary', size: 'sm' })}
              >
                Ouvrir le catalogue
              </Link>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-4">
          {filteredItems.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      )}
    </div>
  );
}
