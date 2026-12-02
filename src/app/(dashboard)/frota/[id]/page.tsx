import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate, formatKm } from "@/lib/utils";
import { vehicleStatusLabels, vehicleStatusColors, originLabels, inspectionLabels } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function VehicleDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const v = await prisma.vehicle.findUnique({ where: { id }, include: { preparationCosts: true, documents: true, sales: { include: { client: true } } } });
  if (!v) notFound();
  const totalCosts = v.preparationCosts.reduce((s,c)=>s+c.amount,0);
  const margin = v.salePrice - v.purchasePrice - totalCosts;
  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div><h1 className="text-2xl font-semibold">{v.brand} {v.model} <span className="text-muted-foreground">{v.version}</span></h1><p className="text-sm text-muted-foreground">Placa {v.plate} · {v.yearFab}/{v.yearModel}</p></div>
        <Badge className={vehicleStatusColors[v.status]}>{vehicleStatusLabels[v.status]}</Badge>
      </div>
      <div className="grid gap-4 md:grid-cols-4">
        <Card><CardContent className="p-5"><p className="text-sm text-muted-foreground">Preço loja</p><p className="text-xl font-semibold">{formatCurrency(v.salePrice)}</p></CardContent></Card>
        <Card><CardContent className="p-5"><p className="text-sm text-muted-foreground">Compra</p><p className="text-xl font-semibold">{formatCurrency(v.purchasePrice)}</p></CardContent></Card>
        <Card><CardContent className="p-5"><p className="text-sm text-muted-foreground">Custos preparação</p><p className="text-xl font-semibold">{formatCurrency(totalCosts)}</p></CardContent></Card>
        <Card><CardContent className="p-5"><p className="text-sm text-muted-foreground">Margem estimada</p><p className={`text-xl font-semibold ${margin>=0?"text-emerald-600":"text-red-600"}`}>{formatCurrency(margin)}</p></CardContent></Card>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card><CardHeader><CardTitle>Dados cadastrais</CardTitle></CardHeader><CardContent className="grid grid-cols-2 gap-3 text-sm">
          <Info label="Renavam" value={v.renavam} /><Info label="Chassi" value={v.chassis} /><Info label="Cor" value={v.color} /><Info label="KM" value={formatKm(v.km)} />
          <Info label="FIPE" value={v.fipePrice ? formatCurrency(v.fipePrice) : "-"} /><Info label="Origem" value={originLabels[v.origin]} />
          <Info label="Laudo cautelar" value={inspectionLabels[v.inspectionStatus]} /><Info label="Anti-maresia/corrosão" value={v.antiCorrosionOk ? "OK" : "Pendente"} />
          <Info label="Entrada" value={formatDate(v.entryDate)} /><Info label="Venda" value={formatDate(v.soldDate)} />
        </CardContent></Card>
        <Card><CardHeader><CardTitle>Custos de preparação</CardTitle></CardHeader><CardContent className="space-y-2">
          {v.preparationCosts.map(c=>(<div key={c.id} className="flex items-center justify-between rounded-lg border p-3 text-sm"><div><p className="font-medium">{c.description}</p><p className="text-muted-foreground">{c.category}</p></div><span>{formatCurrency(c.amount)}</span></div>))}
          {!v.preparationCosts.length && <p className="text-sm text-muted-foreground">Sem custos registrados.</p>}
        </CardContent></Card>
      </div>
      <Card><CardHeader><CardTitle>Histórico de vendas</CardTitle></CardHeader><CardContent className="space-y-2">
        {v.sales.map(s=>(<div key={s.id} className="flex items-center justify-between rounded-lg border p-3 text-sm"><div><p className="font-medium">{s.client.name}</p><p className="text-muted-foreground">{formatDate(s.createdAt)} · {s.status}</p></div><span>{formatCurrency(s.salePrice)}</span></div>))}
        {!v.sales.length && <p className="text-sm text-muted-foreground">Nenhuma venda vinculada.</p>}
      </CardContent></Card>
    </div>
  );
}
function Info({ label, value }: { label: string; value?: string | null }) { return <div><p className="text-muted-foreground">{label}</p><p className="font-medium">{value || "-"}</p></div>; }