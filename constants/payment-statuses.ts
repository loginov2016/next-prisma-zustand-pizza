import { OrderStatus } from "@prisma/client";

export type TNewOrderStatus = 'NO_MORE_ATTEMPTS' | 'NO_FOUND_ORDER';
export type TStatus = OrderStatus | TNewOrderStatus;

export const POLL_INTERVAL_MS = 3000;   // раз в 3 секунды
export const MAX_ATTEMPTS = 40;         // ~2 минуты, дальше считаем платёж зависшим
export const NOT_FOUND_ORDER_LIMIT = 3; // столько 404 подряд считаем «заказа нет»

export const MESSAGES: Record<TStatus, { title: string; text: string }> = {
  SUCCEEDED: {
    title: 'Оплата вашего заказа успешно произведена!',
    text: 'Вернитесь на Главную страницу',
  },
  CANCELLED: {
    title: 'Оплата вашего заказа была отменена!',
    text: 'Вернитесь на Главную страницу',
  },
  PENDING: {
    title: 'Обработка вашего заказа в процессе...',
    text: 'Подождите!',
  },
  NO_FOUND_ORDER: {
    title: 'Ваш заказ  не найден',
    text:  'Вернитесь на Главную страницу',
  },
  NO_MORE_ATTEMPTS: {
    title: 'Оплата ещё не подтверждена',
    text: 'Если вы оплатили заказ, статус обновится в течение нескольких минут. Подождите!',
  },
};