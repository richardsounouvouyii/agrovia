import { Info, MapPin } from 'lucide-react';
import { BRAND } from '@/app/brand';
import { Container } from '@/components/ui/Container';

export function DemoBanner() {
  return (
    <div className="border-b border-[var(--color-border)] bg-[var(--color-surface-green)]">
      <Container className="flex flex-wrap items-center justify-between gap-2 py-2 text-xs text-[var(--color-text-on-green-surface)] sm:text-[13px]">
        <p className="flex items-center gap-2 font-medium">
          <Info
            className="h-4 w-4 shrink-0 text-[var(--color-primary)]"
            aria-hidden="true"
          />
          <span>{BRAND.demoDisclaimer}</span>
        </p>
        <p className="hidden items-center gap-1.5 font-medium md:flex">
          <MapPin
            className="h-3.5 w-3.5 text-[var(--color-primary)]"
            aria-hidden="true"
          />
          <span>Zone pilote : {BRAND.pilotDepartments.join(', ')} (Bénin)</span>
        </p>
      </Container>
    </div>
  );
}

