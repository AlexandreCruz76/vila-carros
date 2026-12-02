import { prisma } from "@/lib/prisma";
import { ClientesClient } from "@/components/clients/clientes-client";

export const dynamic = "force-dynamic";

export default async function ClientesPage() {
  const clients = await prisma.client.findMany({ include: { sales: { include: { vehicle: true } }, documents: true, reminders: { orderBy: { dueDate: "asc" } } }, orderBy: { createdAt: "desc" } });
  return <ClientesClient initial={clients} />;
}
