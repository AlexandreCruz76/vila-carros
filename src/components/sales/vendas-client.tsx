"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/form";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { formatCurrency, formatDate } from "@/lib/utils";
import { paymentMethodLabels, paymentStatusLabels, saleStatusLabels } from "@/lib/constants";
import { Plus, Search, AlertTriangle } from "lucide-react";

export function VendasClient({ initial }: { initial: any[] }) {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const filtered = useMemo(() => initial.filter(s => {
    const text = `${s.vehicle?.brand} ${s.vehicle?.model} ${s.client?.name} ${s.vehicle?.plate}`.toLowerCase();
    return (!q || text.includes(q.toLowerCase())) && (!status || s.status === status);
  }), [initial,q,status]);

  async function markDelivered(sale: any) {
    if (sale.paymentStatus !== "COMPENSADO") { alert("Entrega bloqueada: pagamento integral não compensado/pago."); return; }
    const res = await fetch(`/api/sales/${sale.id}`, { method:"PUT", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ status:"ENTREGUE", deliveryStatus:"ENTREGUE" }) });
    if (res.ok) window.location.reload(); else { const e = await res.json(); alert(e.error || "Erro"); }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div><h1 className="text-2xl font-semibold tracking-tight">Vendas e Negociações</h1><p className="text-sm text-muted-foreground">Pipeline, modalidades de pagamento, trocas e controle de entrega.</p></div>
        <Link href="/vendas/nova"><Button><Plus className="h-4 w-4" /> Nova venda</Button></Link>
      </div>
      <Card><CardContent className="p-4 flex flex-col gap-3 md:flex-row"><div className="relative flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input className="pl-9" placeholder="Buscar cliente, veículo, placa..." value={q} onChange={e=>setQ(e.target.value)} /></div><Select value={status} onChange={e=>setStatus(e.target.value)} className="md:w-52"><option value="">Todos os status</option>{Object.entries(saleStatusLabels).map(([k,v])=><option key={k} value={k}>{v}</option>)}</Select></CardContent></Card>
      <Card><CardContent className="p-0"><Table><THead><TR><TH>Veículo</TH><TH>Cliente</TH><TH>Pagamento</TH><TH>Status pgto.</TH><TH>Valor</TH><TH>Status</TH><TH>Ação</TH></TR></THead><TBody>
        {filtered.map(s => (
          <TR key={s.id}>
            <TD><div className="font-medium">{s.vehicle?.brand} {s.vehicle?.model}</div><div className="text-xs text-muted-foreground">{s.vehicle?.plate}</div></TD>
            <TD>{s.client?.name}</TD>
            <TD>{paymentMethodLabels[s.paymentMethod]}</TD>
            <TD><Badge className={s.paymentStatus==="COMPENSADO"?"bg-emerald-100 text-emerald-800":"bg-amber-100 text-amber-800"}>{paymentStatusLabels[s.paymentStatus]}</Badge></TD>
            <TD>{formatCurrency(s.salePrice)}</TD>
            <TD><Badge className="bg-slate-100 text-slate-800">{saleStatusLabels[s.status]}</Badge></TD>
            <TD>
              {s.deliveryStatus !== "ENTREGUE" ? (
                <Button size="sm" variant={s.paymentStatus==="COMPENSADO"?"default":"outline"} onClick={()=>markDelivered(s)} title={s.paymentStatus!=="COMPENSADO"?"Pagamento não compensado":""}>
                  {s.paymentStatus!=="COMPENSADO" && <AlertTriangle className="h-3.5 w-3.5" />} Entregar
                </Button>
              ) : <span className="text-xs text-emerald-600">Entregue {formatDate(s.deliveredAt)}</span>}
            </TD>
          </TR>
        ))}
        {!filtered.length && <TR><TD colSpan={7} className="text-center text-muted-foreground py-8">Nenhuma venda encontrada.</TD></TR>}
      </TBody></Table></CardContent></Card>
    </div>
  );
}
