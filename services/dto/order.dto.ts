import { OrderStatus } from "@prisma/client";

export interface IOrder {
    status: OrderStatus;
    totalAmount: number;
}