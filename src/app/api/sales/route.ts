import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const sales = await prisma.sale.findMany({ include: { vehicle: true, client: true, tradeIn: true, documents: true }, orderBy: { createdAt: "desc" } });
  return NextResponse.json(sales);
}

export async function POST(req: Request) {
  const body = await req.json();
  const { tradeIn, ...data } = body;
  const sale = await prisma.sale.create({
    data: {
      vehicleId: data.vehicleId,
      clientId: data.clientId,
      status: data.status || "NEGOCIACAO",
      paymentMethod: data.paymentMethod,
      paymentStatus: data.paymentStatus || "PENDENTE",
      deliveryStatus: data.deliveryStatus || "PENDENTE",
      salePrice: Number(data.salePrice),
      downPayment: Number(data.downPayment || 0),
      tradeInValue: Number(data.tradeInValue || 0),
      financedAmount: data.financedAmount ? Number(data.financedAmount) : null,
      installments: data.installments ? Number(data.installments) : null,
      installmentValue: data.installmentValue ? Number(data.installmentValue) : null,
      bankName: data.bankName || null,
      cardTaxPercent: data.cardTaxPercent ? Number(data.cardTaxPercent) : null,
      notes: data.notes || null,
      contractSigned: !!data.contractSigned,
      bankConfirmed: !!data.bankConfirmed,
      paidToStore: !!data.paidToStore,
      tradeIn: tradeIn ? { create: {
        brand: tradeIn.brand, model: tradeIn.model, version: tradeIn.version || null,
        yearFab: tradeIn.yearFab ? Number(tradeIn.yearFab) : null, yearModel: tradeIn.yearModel ? Number(tradeIn.yearModel) : null,
        plate: tradeIn.plate || null, color: tradeIn.color || null, km: tradeIn.km ? Number(tradeIn.km) : null,
        evaluatedValue: Number(tradeIn.evaluatedValue || 0), debtAmount: Number(tradeIn.debtAmount || 0),
        debtNotes: tradeIn.debtNotes || null, inspectionNotes: tradeIn.inspectionNotes || null, approved: !!tradeIn.approved,
      }} : undefined,
    },
    include: { tradeIn: true, vehicle: true, client: true },
  });
  if (data.status === "FECHADA" || data.status === "ENTREGUE") {
    await prisma.vehicle.update({ where: { id: data.vehicleId }, data: { status: data.status === "ENTREGUE" ? "VENDIDO" : "RESERVADO", soldDate: data.status === "ENTREGUE" ? new Date() : undefined } });
  }
  return NextResponse.json(sale, { status: 201 });
}
