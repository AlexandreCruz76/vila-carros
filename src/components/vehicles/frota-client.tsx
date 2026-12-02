"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/form";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { formatCurrency, formatKm } from "@/lib/utils";
import { vehicleStatusLabels, vehicleStatusColors } from "@/lib/constants";
import { LayoutGrid, List, Plus, Search } from "lucide-react";

type Vehicle = any;

export function FrotaClient({ initial }: { initial: Vehicle[] }) {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [view, setView] = useState<"table"|"cards">("table");
  const filtered = useMemo(() => initial.filter(v => {
    const text = `${v.plate} ${v.brand} ${v.model} ${v.version} ${v.yearModel}`.toLowerCase();
    return (!q || text.includes(q.toLowerCase())) && (!status || v.status === status);
  }), [initial, q, status]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div><h1 className="text-2xl font-semibold tracking-tight">Gestão de Frota</h1><p className="text-sm text-muted-foreground">Controle de estoque, preparação, margem e status dos veículos.</p></div>
        <Link href="/frota/novo"><Button><Plus className="h-4 w-4" /> Novo veículo</Button></Link>
      </div>
      <Card><CardContent className="p-4 flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input className="pl-9" placeholder="Buscar por placa, modelo, ano..." value={q} onChange={e=>setQ(e.target.value)} /></div>
        <Select value={status} onChange={e=>setStatus(e.target.value)} className="md:w-52"><option value="">Todos os status</option>{Object.entries(vehicleStatusLabels).map(([k,v])=><option key={k} value={k}>{v}</option>)}</Select>
        <div className="flex gap-2"><Button variant={view==="table"?"default":"outline"} size="icon" onClick={()=>setView("table")}><List className="h-4 w-4" /></Button><Button variant={view==="cards"?"default":"outline"} size="icon" onClick={()=>setView("cards")}><LayoutGrid className="h-4 w-4" /></Button></div>
      </CardContent></Card>

      {view === "table" ? (
        <Card><CardContent className="p-0"><Table><THead><TR><TH>Veículo</TH><TH>Placa</TH><TH>Ano</TH><TH>KM</TH><TH>Preço</TH><TH>Margem est.</TH><TH>Status</TH></TR></THead><TBody>
          {filtered.map((v) => {
            const costs = (v.preparationCosts || []).reduce((s: number, c: any) => s + c.amount, 0);
            const margin = v.salePrice - v.purchasePrice - costs;
            return (
              <TR key={v.id}>
                <TD><Link href={`/frota/${v.id}`} className="font-medium hover:underline">{v.brand} {v.model}</Link><div className="text-xs text-muted-foreground">{v.version}</div></TD>
                <TD>{v.plate}</TD><TD>{v.yearFab}/{v.yearModel}</TD><TD>{formatKm(v.km)}</TD><TD>{formatCurrency(v.salePrice)}</TD>
                <TD className={margin >= 0 ? "text-emerald-600" : "text-red-600"}>{formatCurrency(margin)}</TD>
                <TD><Badge className={vehicleStatusColors[v.status]}>{vehicleStatusLabels[v.status]}</Badge></TD>
              </TR>
            );
          })}
          {!filtered.length && <TR><TD colSpan={7} className="text-center text-muted-foreground py-8">Nenhum veículo encontrado.</TD></TR>}
        </TBody></Table></CardContent></Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((v) => {
            const costs = (v.preparationCosts || []).reduce((s: number, c: any) => s + c.amount, 0);
            const margin = v.salePrice - v.purchasePrice - costs;
            return (
              <Card key={v.id}><CardContent className="p-5 space-y-3">
                <div className="flex items-start justify-between gap-2"><div><Link href={`/frota/${v.id}`} className="font-semibold hover:underline">{v.brand} {v.model}</Link><p className="text-sm text-muted-foreground">{v.version}</p></div><Badge className={vehicleStatusColors[v.status]}>{vehicleStatusLabels[v.status]}</Badge></div>
                <div className="grid grid-cols-2 gap-2 text-sm"><div><span className="text-muted-foreground">Placa</span><p>{v.plate}</p></div><div><span className="text-muted-foreground">Ano</span><p>{v.yearFab}/{v.yearModel}</p></div><div><span className="text-muted-foreground">KM</span><p>{formatKm(v.km)}</p></div><div><span className="text-muted-foreground">Cor</span><p>{v.color}</p></div></div>
                <div className="flex items-center justify-between border-t pt-3"><div><p className="text-xs text-muted-foreground">Preço loja</p><p className="font-semibold">{formatCurrency(v.salePrice)}</p></div><div className="text-right"><p className="text-xs text-muted-foreground">Margem est.</p><p className={margin>=0?"font-semibold text-emerald-600":"font-semibold text-red-600"}>{formatCurrency(margin)}</p></div></div>
              </CardContent></Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
