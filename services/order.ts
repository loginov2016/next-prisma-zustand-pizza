import { Order } from "@prisma/client";
import { axiosInstance } from "./instance";
import { AxiosResponse } from "axios";


export const getPaidedOrderOnId = async (orderId: string, controller: AbortController): Promise<AxiosResponse<Order>> => {
    const response = await axiosInstance.get<Order>('/order/' + encodeURIComponent(orderId), {signal: controller.signal });
    return response;
}