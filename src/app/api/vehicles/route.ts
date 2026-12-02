import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const vehicles = await prisma.vehicle.findMany({ include: { preparationCosts: true, documents: true, _count: { select: { sales: true } } }, orderBy: { createdAt: "desc" } });
  return NextResponse.json(vehicles);
}

export async function POST(req: Request) {
  const body = await req.json();
  const { preparationCosts, ...data } = body;
  const vehicle = await prisma.vehicle.create({
    data: {
      ...data,
      yearFab: Number(data.yearFab),
      yearModel: Number(data.yearModel),
      km: Number(data.km),
      purchasePrice: Number(data.purchasePrice),
      salePrice: Number(data.salePrice),
      fipePrice: data.fipePrice ? Number(data.fipePrice) : null,
      entryDate: data.entryDate ? new Date(data.entryDate) : new Date(),
      preparationCosts: preparationCosts?.length ? { create: preparationCosts.map((c: any) => ({ description: c.description, category: c.category, amount: Number(c.amount) })) } : undefined,
    },
    include: { preparationCosts: true },
  });
  return NextResponse.json(vehicle, { status: 201 });
}
