import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const clients = await prisma.client.findMany({ include: { sales: { include: { vehicle: true } }, documents: true, reminders: true }, orderBy: { createdAt: "desc" } });
  return NextResponse.json(clients);
}

export async function POST(req: Request) {
  const body = await req.json();
  const client = await prisma.client.create({ data: { ...body, income: body.income ? Number(body.income) : null } });
  return NextResponse.json(client, { status: 201 });
}
