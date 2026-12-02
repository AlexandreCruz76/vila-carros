import { prisma } from "@/lib/prisma";
import { FrotaClient } from "@/components/vehicles/frota-client";

export const dynamic = "force-dynamic";

export default async function FrotaPage() {
  const vehicles = await prisma.vehicle.findMany({ include: { preparationCosts: true }, orderBy: { createdAt: "desc" } });
  return <FrotaClient initial={vehicles} />;
}
