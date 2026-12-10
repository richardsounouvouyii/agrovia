import { Badge } from '@/components/ui/Badge';
import { CARE_STATUS_LABELS, type CareRequestStatus } from '@/types/veterinary';

export function CareStatusBadge({ status }: { status: CareRequestStatus }) {
  if (status === 'cloturee') {
    return <Badge variant="solidGreen">{CARE_STATUS_LABELS[status]}</Badge>;
  }
  if (status === 'acceptee') {
    return <Badge variant="green">{CARE_STATUS_LABELS[status]}</Badge>;
  }
  if (status === 'refusee') {
    return <Badge variant="error">{CARE_STATUS_LABELS[status]}</Badge>;
  }
  if (status === 'orientee') {
    return <Badge variant="neutral">{CARE_STATUS_LABELS[status]}</Badge>;
  }
  return <Badge variant="ochre">{CARE_STATUS_LABELS[status]}</Badge>;
}
