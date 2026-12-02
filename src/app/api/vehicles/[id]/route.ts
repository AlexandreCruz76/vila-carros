import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const vehicle = await prisma.vehicle.findUnique({ where: { id }, include: { preparationCosts: true, documents: true, sales: { include: { client: true } } } });
  if (!vehicle) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(vehicle);
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const { preparationCosts, ...data } = body;
  if (preparationCosts) await prisma.preparationCost.deleteMany({ where: { vehicleId: id } });
  const vehicle = await prisma.vehicle.update({
    where: { id },
    data: {
      ...data,
      yearFab: data.yearFab !== undefined ? Number(data.yearFab) : undefined,
      yearModel: data.yearModel !== undefined ? Number(data.yearModel) : undefined,
      km: data.km !== undefined ? Number(data.km) : undefined,
      purchasePrice: data.purchasePrice !== undefined ? Number(data.purchasePrice) : undefined,
      salePrice: data.salePrice !== undefined ? Number(data.salePrice) : undefined,
      fipePrice: data.fipePrice !== undefined ? (data.fipePrice ? Number(data.fipePrice) : null) : undefined,
      soldDate: data.soldDate ? new Date(data.soldDate) : data.soldDate === null ? null : undefined,
      preparationCosts: preparationCosts ? { create: preparationCosts.map((c: any) => ({ description: c.description, category: c.category, amount: Number(c.amount) })) } : undefined,
    },
    include: { preparationCosts: true },
  });
  return NextResponse.json(vehicle);
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await prisma.vehicle.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}