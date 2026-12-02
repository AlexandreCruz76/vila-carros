import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sale = await prisma.sale.findUnique({ where: { id }, include: { vehicle: true, client: true, tradeIn: true, documents: true, reminders: true } });
  if (!sale) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(sale);
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const existing = await prisma.sale.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const nextPaymentStatus = body.paymentStatus ?? existing.paymentStatus;
  const nextDeliveryStatus = body.deliveryStatus ?? existing.deliveryStatus;
  const nextStatus = body.status ?? existing.status;
  const wantsDelivery = nextDeliveryStatus === "ENTREGUE" || nextStatus === "ENTREGUE";
  if (wantsDelivery && nextPaymentStatus !== "COMPENSADO") {
    return NextResponse.json({ error: "Pagamento integral não compensado. A entrega permanece bloqueada até confirmação." }, { status: 400 });
  }

  const { tradeIn, ...data } = body;
  const sale = await prisma.sale.update({
    where: { id },
    data: {
      ...data,
      salePrice: data.salePrice !== undefined ? Number(data.salePrice) : undefined,
      downPayment: data.downPayment !== undefined ? Number(data.downPayment) : undefined,
      tradeInValue: data.tradeInValue !== undefined ? Number(data.tradeInValue) : undefined,
      financedAmount: data.financedAmount !== undefined ? (data.financedAmount ? Number(data.financedAmount) : null) : undefined,
      installments: data.installments !== undefined ? (data.installments ? Number(data.installments) : null) : undefined,
      installmentValue: data.installmentValue !== undefined ? (data.installmentValue ? Number(data.installmentValue) : null) : undefined,
      cardTaxPercent: data.cardTaxPercent !== undefined ? (data.cardTaxPercent ? Number(data.cardTaxPercent) : null) : undefined,
      deliveredAt: wantsDelivery ? (existing.deliveredAt ?? new Date()) : undefined,
    },
    include: { vehicle: true, client: true, tradeIn: true },
  });

  if (sale.status === "ENTREGUE" || sale.deliveryStatus === "ENTREGUE") {
    await prisma.vehicle.update({ where: { id: sale.vehicleId }, data: { status: "VENDIDO", soldDate: sale.deliveredAt ?? new Date() } });
    const base = sale.deliveredAt ?? new Date();
    for (const dayOffset of [7, 30]) {
      const dueDate = new Date(base); dueDate.setDate(dueDate.getDate() + dayOffset);
      const exists = await prisma.postSaleReminder.findFirst({ where: { saleId: sale.id, dayOffset } });
      if (!exists) await prisma.postSaleReminder.create({ data: { saleId: sale.id, clientId: sale.clientId, dayOffset, dueDate } });
    }
  } else if (sale.status === "FECHADA") {
    await prisma.vehicle.update({ where: { id: sale.vehicleId }, data: { status: "RESERVADO" } });
  }
  return NextResponse.json(sale);
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await prisma.sale.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}