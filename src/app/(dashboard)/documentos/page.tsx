import { prisma } from "@/lib/prisma";
import { DocumentosClient } from "@/components/documents/documentos-client";

export const dynamic = "force-dynamic";

export default async function DocumentosPage() {
  const [documents, sales, vehicles, clients] = await Promise.all([
    prisma.document.findMany({ include: { vehicle: true, sale: { include: { vehicle: true, client: true } }, client: true }, orderBy: { createdAt: "desc" } }),
    prisma.sale.findMany({ include: { vehicle: true, client: true, documents: true }, orderBy: { createdAt: "desc" } }),
    prisma.vehicle.findMany({ orderBy: { brand: "asc" } }),
    prisma.client.findMany({ orderBy: { name: "asc" } }),
  ]);
  return <DocumentosClient documents={documents} sales={sales} vehicles={vehicles} clients={clients} />;
}
