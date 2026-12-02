"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Select, Textarea } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle } from "lucide-react";

export function NovaVendaClient({ vehicles, clients }: { vehicles: any[]; clients: any[] }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<any>({
    vehicleId: vehicles[0]?.id || "", clientId: clients[0]?.id || "", status: "NEGOCIACAO",
    paymentMethod: "A_VISTA", paymentStatus: "PENDENTE", deliveryStatus: "PENDENTE",
    salePrice: vehicles[0]?.salePrice || 0, downPayment: 0, tradeInValue: 0, financedAmount: 0, installments: 12, installmentValue: 0,
    bankName: "", cardTaxPercent: 0, notes: "", contractSigned: false, bankConfirmed: false, paidToStore: false,
  });
  const [hasTradeIn, setHasTradeIn] = useState(false);
  const [tradeIn, setTradeIn] = useState<any>({ brand:"", model:"", version:"", yearFab:"", yearModel:"", plate:"", color:"", km:"", evaluatedValue:0, debtAmount:0, debtNotes:"", inspectionNotes:"", approved:false });
  const set = (k:string,v:any)=>setForm((f:any)=>({...f,[k]:v}));
  const deliveryBlocked = (form.deliveryStatus === "ENTREGUE" || form.status === "ENTREGUE") && form.paymentStatus !== "COMPENSADO";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (deliveryBlocked) { alert("Entrega bloqueada: pagamento integral não compensado/pago."); return; }
    setSaving(true);
    const payload = { ...form, tradeIn: hasTradeIn ? tradeIn : undefined };
    const res = await fetch("/api/sales", { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify(payload) });
    setSaving(false);
    if (res.ok) router.push("/vendas");
    else { const err = await res.json().catch(()=>({})); alert(err.error || "Erro ao salvar venda"); }
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <div><h1 className="text-2xl font-semibold">Nova venda / negociação</h1><p className="text-sm text-muted-foreground">Registre a venda, modalidade de pagamento, troca e status documental.</p></div>
      <form onSubmit={submit} className="space-y-6">
        <Card><CardHeader><CardTitle>Dados da negociação</CardTitle></CardHeader><CardContent className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <div><Label>Veículo</Label><Select value={form.vehicleId} onChange={e=>{ const v=vehicles.find(x=>x.id===e.target.value); set("vehicleId",e.target.value); if(v) set("salePrice",v.salePrice); }}>{vehicles.map(v=><option key={v.id} value={v.id}>{v.brand} {v.model} - {v.plate}</option>)}</Select></div>
          <div><Label>Cliente</Label><Select value={form.clientId} onChange={e=>set("clientId",e.target.value)}>{clients.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</Select></div>
          <div><Label>Valor da venda (R$)</Label><Input type="number" step="0.01" value={form.salePrice} onChange={e=>set("salePrice",e.target.value)} /></div>
          <div><Label>Status da venda</Label><Select value={form.status} onChange={e=>set("status",e.target.value)}><option value="NEGOCIACAO">Negociação</option><option value="PROPOSTA">Proposta</option><option value="FECHADA">Fechada</option><option value="ENTREGUE">Entregue</option><option value="CANCELADA">Cancelada</option></Select></div>
          <div><Label>Status de entrega</Label><Select value={form.deliveryStatus} onChange={e=>set("deliveryStatus",e.target.value)}><option value="PENDENTE">Pendente</option><option value="LIBERADO">Liberado</option><option value="ENTREGUE">Entregue</option></Select></div>
          <div><Label>Entrada (R$)</Label><Input type="number" step="0.01" value={form.downPayment} onChange={e=>set("downPayment",e.target.value)} /></div>
        </CardContent></Card>

        <Card><CardHeader><CardTitle>Modalidade de pagamento</CardTitle></CardHeader><CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <div><Label>Modalidade</Label><Select value={form.paymentMethod} onChange={e=>set("paymentMethod",e.target.value)}><option value="A_VISTA">À Vista (Pix/TED)</option><option value="FINANCIAMENTO">Entrada + Financiamento Bancário (CDC)</option><option value="CARTAO">Entrada + Cartão de Crédito</option><option value="PARCELAMENTO_DIRETO">Entrada + Parcelamento Direto na Loja</option></Select></div>
            <div><Label>Status do pagamento</Label><Select value={form.paymentStatus} onChange={e=>set("paymentStatus",e.target.value)}><option value="PENDENTE">Pendente</option><option value="EM_ANALISE">Em Análise</option><option value="APROVADO">Aprovado</option><option value="CCB_ASSINADA">CCB Assinada</option><option value="GRAVAME_INSERIDO">Gravame Inserido</option><option value="PAGO_AGUARDANDO_BANCO">Pago - Aguardando Banco</option><option value="COMPENSADO">Compensado/Pago</option><option value="CANCELADO">Cancelado</option></Select></div>
          </div>

          {form.paymentMethod === "A_VISTA" && (
            <div className="grid gap-4 sm:grid-cols-3 rounded-lg border p-4 bg-muted/20">
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.bankConfirmed} onChange={e=>set("bankConfirmed",e.target.checked)} /> Confirmação bancária recebida</label>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.paidToStore} onChange={e=>set("paidToStore",e.target.checked)} /> Valor compensado na conta da loja</label>
              <p className="text-xs text-muted-foreground sm:col-span-3">Pix/TED: marque compensado somente após confirmação no extrato.</p>
            </div>
          )}

          {form.paymentMethod === "FINANCIAMENTO" && (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 rounded-lg border p-4 bg-muted/20">
              <div><Label>Banco</Label><Input value={form.bankName} onChange={e=>set("bankName",e.target.value)} /></div>
              <div><Label>Valor financiado (R$)</Label><Input type="number" step="0.01" value={form.financedAmount} onChange={e=>set("financedAmount",e.target.value)} /></div>
              <div><Label>Parcelas</Label><Input type="number" value={form.installments} onChange={e=>set("installments",e.target.value)} /></div>
              <div><Label>Valor parcela (R$)</Label><Input type="number" step="0.01" value={form.installmentValue} onChange={e=>set("installmentValue",e.target.value)} /></div>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.contractSigned} onChange={e=>set("contractSigned",e.target.checked)} /> CCB assinada</label>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.paidToStore} onChange={e=>set("paidToStore",e.target.checked)} /> Pago à loja</label>
            </div>
          )}

          {form.paymentMethod === "CARTAO" && (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 rounded-lg border p-4 bg-muted/20">
              <div><Label>Valor no cartão (R$)</Label><Input type="number" step="0.01" value={form.financedAmount} onChange={e=>set("financedAmount",e.target.value)} /></div>
              <div><Label>Nº parcelas</Label><Input type="number" value={form.installments} onChange={e=>set("installments",e.target.value)} /></div>
              <div><Label>Taxa/antecipação (%)</Label><Input type="number" step="0.01" value={form.cardTaxPercent} onChange={e=>set("cardTaxPercent",e.target.value)} /></div>
              <label className="flex items-center gap-2 text-sm pt-6"><input type="checkbox" checked={form.paidToStore} onChange={e=>set("paidToStore",e.target.checked)} /> Valor compensado</label>
            </div>
          )}

          {form.paymentMethod === "PARCELAMENTO_DIRETO" && (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 rounded-lg border p-4 bg-muted/20">
              <div><Label>Valor parcelado (R$)</Label><Input type="number" step="0.01" value={form.financedAmount} onChange={e=>set("financedAmount",e.target.value)} /></div>
              <div><Label>Parcelas</Label><Input type="number" value={form.installments} onChange={e=>set("installments",e.target.value)} /></div>
              <div><Label>Valor parcela (R$)</Label><Input type="number" step="0.01" value={form.installmentValue} onChange={e=>set("installmentValue",e.target.value)} /></div>
              <div className="text-xs text-muted-foreground flex items-end pb-2">Controle por promissórias/boletos e cláusula de reserva de domínio.</div>
            </div>
          )}
        </CardContent></Card>

        <Card><CardHeader className="flex flex-row items-center justify-between"><CardTitle>Veículo na troca (entrada)</CardTitle><Button type="button" variant="outline" onClick={()=>setHasTradeIn(v=>!v)}>{hasTradeIn?"Remover troca":"Adicionar troca"}</Button></CardHeader>
          {hasTradeIn && <CardContent className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div><Label>Marca</Label><Input value={tradeIn.brand} onChange={e=>setTradeIn({...tradeIn,brand:e.target.value})} /></div>
            <div><Label>Modelo</Label><Input value={tradeIn.model} onChange={e=>setTradeIn({...tradeIn,model:e.target.value})} /></div>
            <div><Label>Versão</Label><Input value={tradeIn.version} onChange={e=>setTradeIn({...tradeIn,version:e.target.value})} /></div>
            <div><Label>Placa</Label><Input value={tradeIn.plate} onChange={e=>setTradeIn({...tradeIn,plate:e.target.value.toUpperCase()})} /></div>
            <div><Label>Ano Fab/Mod</Label><Input placeholder="2020/2021" value={`${tradeIn.yearFab||""}${tradeIn.yearModel?"/"+tradeIn.yearModel:""}`} onChange={e=>{ const [a,b]=e.target.value.split("/"); setTradeIn({...tradeIn,yearFab:a||"",yearModel:b||""}); }} /></div>
            <div><Label>KM</Label><Input type="number" value={tradeIn.km} onChange={e=>setTradeIn({...tradeIn,km:e.target.value})} /></div>
            <div><Label>Valor avaliação (R$)</Label><Input type="number" step="0.01" value={tradeIn.evaluatedValue} onChange={e=>{ setTradeIn({...tradeIn,evaluatedValue:e.target.value}); set("tradeInValue",e.target.value); }} /></div>
            <div><Label>Débitos/multas (R$)</Label><Input type="number" step="0.01" value={tradeIn.debtAmount} onChange={e=>setTradeIn({...tradeIn,debtAmount:e.target.value})} /></div>
            <div className="sm:col-span-2"><Label>Consulta débitos/observações</Label><Input value={tradeIn.debtNotes} onChange={e=>setTradeIn({...tradeIn,debtNotes:e.target.value})} /></div>
            <div className="sm:col-span-2"><Label>Avaliação física</Label><Input value={tradeIn.inspectionNotes} onChange={e=>setTradeIn({...tradeIn,inspectionNotes:e.target.value})} /></div>
          </CardContent>}
        </Card>

        {deliveryBlocked && (
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
            <AlertTriangle className="h-5 w-5 mt-0.5" />
            <div><p className="font-medium">Trava de segurança ativa</p><p className="text-sm">O veículo não pode ser marcado como "Entregue" enquanto o pagamento integral não estiver com status <strong>Compensado/Pago</strong>.</p></div>
          </div>
        )}

        <div className="space-y-2"><Label>Observações</Label><Textarea value={form.notes} onChange={e=>set("notes",e.target.value)} /></div>
        <div className="flex gap-3"><Button type="submit" disabled={saving || deliveryBlocked}>{saving?"Salvando...":"Registrar venda"}</Button><Button type="button" variant="outline" onClick={()=>router.back()}>Cancelar</Button></div>
      </form>
    </div>
  );
}
