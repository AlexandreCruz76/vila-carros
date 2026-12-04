import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SalesByPaymentChart, SalesFlowChart } from "@/components/dashboard/charts";
import { formatCurrency, daysBetween } from "@/lib/utils";
import { paymentMethodLabels } from "@/lib/constants";
import { Car, DollarSign, TrendingUp, Clock, AlertTriangle, FileWarning, Banknote } from "lucide-react";

export const dynamic = "force-dynamic";

function monthKey(d: Date) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`; }
const monthLabel = (key: string) => { const [y, m] = key.split("-").map(Number); return new Date(y, m - 1, 1).toLocaleDateString("pt-BR", { month: "short" }).replace(".", ""); };

export default async function DashboardPage() {
  try {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

    const [vehicles, sales, pendingDocs, pendingRenave, awaitingBank] = await Promise.all([
      prisma.vehicle.findMany({ include: { preparationCosts: true, documents: true } }),
      prisma.sale.findMany({ include: { vehicle: true, client: true }, orderBy: { createdAt: "desc" } }),
      prisma.document.count({ where: { status: "PENDENTE" } }),
      prisma.document.count({ where: { type: "ATPV_E_RENAVE", status: { not: "OK" } } }),
      prisma.sale.count({ where: { paymentMethod: "FINANCIAMENTO", paymentStatus: "PAGO_AGUARDANDO_BANCO" } }),
    ]);

    const inStock = vehicles.filter((v) => ["EM_PREPARACAO", "DISPONIVEL", "RESERVADO"].includes(v.status));
    const stockValue = inStock.reduce((s, v) => s + v.salePrice, 0);
    const monthSales = sales.filter((s) => s.createdAt >= monthStart && s.status !== "CANCELADA");
    const monthRevenue = monthSales.reduce((s, v) => s + v.salePrice, 0);
    const sold = vehicles.filter((v) => v.status === "VENDIDO" && v.soldDate);
    const avgTurn = sold.length ? Math.round(sold.reduce((s, v) => s + daysBetween(v.entryDate, v.soldDate!), 0) / sold.length) : 0;

    const byPaymentMap = new Map<string, number>();
    for (const s of sales.filter((s) => s.status !== "CANCELADA")) byPaymentMap.set(s.paymentMethod, (byPaymentMap.get(s.paymentMethod) || 0) + 1);
    const byPayment = Array.from(byPaymentMap.entries()).map(([k, v]) => ({ name: paymentMethodLabels[k] || k, value: v }));

    const flowMap = new Map<string, { month: string; vendas: number; faturamento: number }>();
    for (let i = 5; i >= 0; i--) { const d = new Date(now.getFullYear(), now.getMonth() - i, 1); const k = monthKey(d); flowMap.set(k, { month: monthLabel(k), vendas: 0, faturamento: 0 }); }
    for (const s of sales.filter((s) => s.createdAt >= sixMonthsAgo && s.status !== "CANCELADA")) {
      const k = monthKey(s.createdAt); const item = flowMap.get(k); if (item) { item.vendas += 1; item.faturamento += s.salePrice; }
    }
    const flow = Array.from(flowMap.values());

    const oldStock = inStock.filter((v) => daysBetween(v.entryDate, now) > 45);
    const pendingLaudos = vehicles.filter((v) => v.inspectionStatus === "PENDENTE" || v.documents.some((d) => d.type === "LAUDO_CAUTELAR" && d.status === "PENDENTE"));

    const kpis = [
      { title: "Veículos em estoque", value: String(inStock.length), sub: `${vehicles.length} total na frota`, icon: Car },
      { title: "Valor do estoque", value: formatCurrency(stockValue), sub: "Preço de venda dos veículos em estoque", icon: DollarSign },
      { title: "Vendas no mês", value: `${monthSales.length} venda(s)`, sub: formatCurrency(monthRevenue), icon: TrendingUp },
      { title: "Giro médio", value: `${avgTurn} dias`, sub: "Entrada até venda", icon: Clock },
      { title: "Pendências documentais", value: String(pendingDocs), sub: "Documentos com status pendente", icon: FileWarning },
    ];

    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground">Visão geral da revenda, estoque, vendas e pendências.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {kpis.map((k) => { const Icon = k.icon; return (
            <Card key={k.title}><CardContent className="p-5"><div className="flex items-center justify-between"><p className="text-sm text-muted-foreground">{k.title}</p><Icon className="h-4 w-4 text-muted-foreground" /></div><p className="mt-2 text-2xl font-semibold">{k.value}</p><p className="mt-1 text-xs text-muted-foreground">{k.sub}</p></CardContent></Card>
          ); })}
        </div>
        <div className="grid gap-4 xl:grid-cols-2">
          <Card><CardHeader><CardTitle>Vendas por modalidade</CardTitle><CardDescription>Distribuição das vendas por forma de pagamento.</CardDescription></CardHeader><CardContent>{byPayment.length ? <SalesByPaymentChart data={byPayment} /> : <p className="text-sm text-muted-foreground">Sem dados de vendas.</p>}</CardContent></Card>
          <Card><CardHeader><CardTitle>Fluxo de vendas</CardTitle><CardDescription>Quantidade e faturamento nos últimos 6 meses.</CardDescription></CardHeader><CardContent><SalesFlowChart data={flow} /></CardContent></Card>
        </div>
        <div className="grid gap-4 xl:grid-cols-2">
          <Card><CardHeader><CardTitle className="flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-amber-500" /> Alertas rápidos</CardTitle><CardDescription>Itens que exigem atenção operacional.</CardDescription></CardHeader><CardContent className="space-y-3">
            <AlertRow label="Carros há mais de 45 dias no pátio" count={oldStock.length} tone={oldStock.length ? "warning" : "ok"} detail={oldStock.map((v) => `${v.brand} ${v.model} (${daysBetween(v.entryDate, now)}d)`).slice(0, 3).join(", ") || "Nenhum veículo crítico."} />
            <AlertRow label="Laudos cautelares pendentes" count={pendingLaudos.length} tone={pendingLaudos.length ? "warning" : "ok"} detail={pendingLaudos.map((v) => `${v.brand} ${v.model}`).slice(0, 3).join(", ") || "Todos os laudos em dia."} />
            <AlertRow label="Transferências RENAVE/ATPV-e não concluídas" count={pendingRenave} tone={pendingRenave ? "danger" : "ok"} detail={pendingRenave ? "Há documentos de transferência pendentes." : "Nenhuma pendência de transferência."} />
            <AlertRow label="Financiamentos aguardando pagamento do banco" count={awaitingBank} tone={awaitingBank ? "warning" : "ok"} detail={awaitingBank ? "Acompanhar compensação com a instituição financeira." : "Nenhum financiamento aguardando banco."} />
          </CardContent></Card>
          <Card><CardHeader><CardTitle className="flex items-center gap-2"><Banknote className="h-4 w-4 text-emerald-600" /> Vendas recentes</CardTitle><CardDescription>Últimas negociações registradas.</CardDescription></CardHeader><CardContent className="space-y-3">
            {sales.slice(0, 5).map((s) => (
              <div key={s.id} className="flex items-center justify-between rounded-lg border p-3">
                <div><p className="text-sm font-medium">{s.vehicle.brand} {s.vehicle.model}</p><p className="text-xs text-muted-foreground">{s.client.name} · {paymentMethodLabels[s.paymentMethod]}</p></div>
                <div className="text-right"><p className="text-sm font-medium">{formatCurrency(s.salePrice)}</p><Badge className={s.status === "ENTREGUE" ? "bg-emerald-100 text-emerald-800" : s.status === "CANCELADA" ? "bg-rose-100 text-rose-800" : "bg-slate-100 text-slate-800"}>{s.status}</Badge></div>
              </div>
            ))}
          </CardContent></Card>
        </div>
      </div>
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erro inesperado ao carregar dashboard.";
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground">Não foi possível carregar os dados agora.</p>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Erro ao carregar dados</CardTitle>
            <CardDescription>Verifique a conexão com o banco de dados e tente novamente.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-lg border bg-muted/30 p-3 text-sm text-muted-foreground">{message}</div>
          </CardContent>
        </Card>
      </div>
    );
  }
}

function AlertRow({ label, count, tone, detail }: { label: string; count: number; tone: "ok" | "warning" | "danger"; detail: string }) {
  const cls = tone === "ok" ? "bg-emerald-100 text-emerald-800" : tone === "warning" ? "bg-amber-100 text-amber-800" : "bg-rose-100 text-rose-800";
  return <div className="flex items-start justify-between gap-3 rounded-lg border p-3"><div><p className="text-sm font-medium">{label}</p><p className="text-xs text-muted-foreground">{detail}</p></div><Badge className={cls}>{count}</Badge></div>;
}
