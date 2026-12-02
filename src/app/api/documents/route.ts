import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const vehicleId = searchParams.get("vehicleId") || undefined;
  const saleId = searchParams.get("saleId") || undefined;
  const clientId = searchParams.get("clientId") || undefined;
  const docs = await prisma.document.findMany({ where: { vehicleId, saleId, clientId }, include: { vehicle: true, sale: true, client: true }, orderBy: { createdAt: "desc" } });
  return NextResponse.json(docs);
}

export async function POST(req: Request) {
  const body = await req.json();
  const doc = await prisma.document.create({ data: body });
  return NextResponse.json(doc, { status: 201 });
}
