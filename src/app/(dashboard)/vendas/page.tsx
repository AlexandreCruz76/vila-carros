import { prisma } from "@/lib/prisma";
import { VendasClient } from "@/components/sales/vendas-client";

export const dynamic = "force-dynamic";

export default async function VendasPage() {
  const sales = await prisma.sale.findMany({ include: { vehicle: true, client: true, tradeIn: true }, orderBy: { createdAt: "desc" } });
  return <VendasClient initial={sales} />;
}
