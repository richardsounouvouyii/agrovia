import { CheckCircle2, Clock, HelpCircle } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import type { ValidationStatus } from '@/types/common';

export interface ValidationBadgeProps {
  status: ValidationStatus;
  note?: string;
}

export function ValidationBadge({ status, note }: ValidationBadgeProps) {
  if (status === 'verifie') {
    return (
      <Badge variant="green" title={note}>
        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
        Vérifié (démo)
      </Badge>
    );
  }
  if (status === 'en_attente') {
    return (
      <Badge variant="ochre" title={note}>
        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
        En attente
      </Badge>
    );
  }
  return (
    <Badge variant="neutral" title={note}>
      <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
      Non vérifié
    </Badge>
  );
}

