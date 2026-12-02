import { prisma } from "@/lib/prisma";
import { NovaVendaClient } from "@/components/sales/nova-venda-client";

export const dynamic = "force-dynamic";

export default async function NovaVendaPage() {
  const [vehicles, clients] = await Promise.all([
    prisma.vehicle.findMany({ where: { status: { in: ["DISPONIVEL","RESERVADO","EM_PREPARACAO"] } }, orderBy: { brand: "asc" } }),
    prisma.client.findMany({ orderBy: { name: "asc" } }),
  ]);
  return <NovaVendaClient vehicles={vehicles} clients={clients} />;
}
