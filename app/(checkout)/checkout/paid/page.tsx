import { PaymentStatusPage } from '@/components/shared/payment-status';
import { Suspense} from 'react';

export default function PaidPage() {
  return (
    <Suspense fallback={<div>Загрузка...</div>}>
      <PaymentStatusPage />
    </Suspense>
  );
}