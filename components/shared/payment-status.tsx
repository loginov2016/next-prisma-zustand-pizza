'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Order } from '@prisma/client';
import { Api } from '@/services/api-client';
import { WhiteBlock } from './white-block';
import { InfoBlock } from './info-block';
import { cn } from '@/lib/utils';
import { MAX_ATTEMPTS, MESSAGES, NOT_FOUND_ORDER_LIMIT, POLL_INTERVAL_MS } from '@/constants/payment-statuses';


export function PaymentStatusPage() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId');

  const [order, setOrder] = useState<Order | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [noMoreAttempts, setNoMoreAttempts] = useState(false);
  
  useEffect( () => {
    if (!orderId) {
      setNotFound(true);
      return;
    }

    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    let cancelled = false;
    let attempts = 0;
    let notFoundOrder = 0;
    let sumErrorsForOrderRequest = 0;

    const scheduleNext = () => {
      if (attempts >= MAX_ATTEMPTS) {
        setNoMoreAttempts(true);
        return;
      }
      timer = setTimeout(poll, POLL_INTERVAL_MS);
    };

    const poll = async () => {
      if (cancelled) return;
      attempts++;
      //
      try {
        const res = await Api.order.getPaidedOrderOnId(orderId, controller)

        if (res.status === 404) {
          // заказ мог ещё не появиться в БД — даём ему шанс
          // но несколько 404 подряд считаем «заказ не существует»
          notFoundOrder++;
          if (notFoundOrder >= NOT_FOUND_ORDER_LIMIT) {
            setNotFound(true);
            return;
          }
        } else if (res.status === 200) {
          setOrder(res.data);
          notFoundOrder = 0;
          sumErrorsForOrderRequest = 0;

          // опрос продолжается, только пока статус промежуточный
          if (res.data.status === 'PENDING') {
            scheduleNext();
          }
          return;
        } else {
          sumErrorsForOrderRequest++;
        }
      } catch (e) {
        if ((e as Error).name === 'AbortError') return;
        sumErrorsForOrderRequest++;
      }

      // слишком много ошибок подряд — прекращаем
      if (sumErrorsForOrderRequest >= 5) {
        setNotFound(true);
        return;
      }

      scheduleNext();
    };

    poll();

    return () => {
      cancelled = true;
      controller.abort();
      clearTimeout(timer);
    };

  }, [orderId]);  

  const showError = notFound || noMoreAttempts;
  const  title = noMoreAttempts ? MESSAGES.NO_MORE_ATTEMPTS.title : MESSAGES.NO_FOUND_ORDER.title;
   const text  = noMoreAttempts ? MESSAGES.NO_MORE_ATTEMPTS.text : MESSAGES.NO_FOUND_ORDER.text; 
   const className = showError ? 'text-slate-500' : 'text-orange-500';
   const imgUrl    = showError ? '/assets/images/not-found.png' : undefined;

  return (
    <WhiteBlock>
      <div className={cn('flex flex-col items-center justify-center my-40')}>
        {showError && (
          <InfoBlock
            title={title}
            text={text}
            className={className}
            imageUrl={imgUrl}
          />
        )}

        {order && order.status !== 'PENDING' && !showError && (
          <InfoBlock
            title={`${MESSAGES[order.status].title} Заказ #${orderId} на сумму: ${order.totalAmount}`}
            text={MESSAGES[order.status].text}
            className="text-orange-500"
          />
        )}

        {!showError && (!order || order.status === 'PENDING') && (
          <InfoBlock
            title={MESSAGES.PENDING.title}
            text={MESSAGES.PENDING.text}
            className="text-orange-500"
          />
        )}
      </div>
    </WhiteBlock>
  );
}