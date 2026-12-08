import { getUserOrder } from "@/app/actions";
//import { prisma } from "@/prisma/prisma-client";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  const order = await getUserOrder(id);

  if (!order) {
    return NextResponse.json({ error: 'Order not found' }, { status: 404 });
  }
  //{ status: order.status, totalAmount: order.totalAmount }
  return NextResponse.json(order);
}

