import { AlertCircle } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface EmergencyHealthNoticeProps {
  compact?: boolean;
  className?: string;
}

export function EmergencyHealthNotice({
  compact = false,
  className,
}: EmergencyHealthNoticeProps) {
  return (
    <div
      role="note"
      className={cn(
        'rounded-xl border border-[var(--color-ochre)]/45 bg-[#FAF4EA] text-[#4C3410]',
        compact ? 'px-4 py-3 text-xs' : 'p-4 text-xs sm:text-sm',
        className,
      )}
    >
      <p className="flex items-center gap-2 font-bold text-[#3C280B]">
        <AlertCircle
          className="h-4 w-4 shrink-0 text-[var(--color-ochre)]"
          aria-hidden="true"
        />
        <span>Urgence animale &amp; cadre de santé vétérinaire</span>
      </p>
      <p className="mt-1 leading-relaxed">
        En cas d&apos;urgence vitale sur un animal, contactez immédiatement un vétérinaire
        habilité. Agrovia ne garantit aucune disponibilité immédiate, ne réalise aucun
        diagnostic ni prescription automatiques, et réserve les actes aux professionnels
        habilités.
      </p>
    </div>
  );
}
