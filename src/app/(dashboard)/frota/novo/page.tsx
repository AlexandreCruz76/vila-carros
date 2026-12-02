"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Select, Textarea } from "@/components/ui/form";
import { Button } from "@/components/ui/button";

const initial = { brand:"", model:"", version:"", yearFab:2024, yearModel:2024, plate:"", renavam:"", chassis:"", color:"", km:0, purchasePrice:0, salePrice:0, fipePrice:0, status:"EM_PREPARACAO", origin:"PARTICULAR", inspectionStatus:"PENDENTE", antiCorrosionOk:false, notes:"" };

export default function NovoVeiculoPage() {
  const router = useRouter();
  const [form, setForm] = useState<any>(initial);
  const [costs, setCosts] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);
  const set = (k:string,v:any)=>setForm((f:any)=>({...f,[k]:v}));
  const addCost = () => setCosts(c=>[...c,{description:"",category:"Mecânica",amount:0}]);
  const margin = Number(form.salePrice||0) - Number(form.purchasePrice||0) - costs.reduce((s,c)=>s+Number(c.amount||0),0);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setSaving(true);
    const res = await fetch("/api/vehicles", { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ ...form, preparationCosts: costs }) });
    setSaving(false);
    if (res.ok) router.push("/frota"); else alert("Erro ao salvar veículo");
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <div><h1 className="text-2xl font-semibold">Novo veículo</h1><p className="text-sm text-muted-foreground">Cadastre o veículo, checklist de entrada e custos de preparação.</p></div>
      <form onSubmit={submit} className="space-y-6">
        <Card><CardHeader><CardTitle>Dados do veículo</CardTitle></CardHeader><CardContent className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <div><Label>Marca</Label><Input value={form.brand} onChange={e=>set("brand",e.target.value)} required /></div>
          <div><Label>Modelo</Label><Input value={form.model} onChange={e=>set("model",e.target.value)} required /></div>
          <div><Label>Versão</Label><Input value={form.version} onChange={e=>set("version",e.target.value)} required /></div>
          <div><Label>Ano Fab.</Label><Input type="number" value={form.yearFab} onChange={e=>set("yearFab",e.target.value)} required /></div>
          <div><Label>Ano Mod.</Label><Input type="number" value={form.yearModel} onChange={e=>set("yearModel",e.target.value)} required /></div>
          <div><Label>Placa</Label><Input value={form.plate} onChange={e=>set("plate",e.target.value.toUpperCase())} required /></div>
          <div><Label>Renavam</Label><Input value={form.renavam} onChange={e=>set("renavam",e.target.value)} /></div>
          <div><Label>Chassi</Label><Input value={form.chassis} onChange={e=>set("chassis",e.target.value)} /></div>
          <div><Label>Cor</Label><Input value={form.color} onChange={e=>set("color",e.target.value)} required /></div>
          <div><Label>KM</Label><Input type="number" value={form.km} onChange={e=>set("km",e.target.value)} required /></div>
          <div><Label>Status</Label><Select value={form.status} onChange={e=>set("status",e.target.value)}><option value="EM_PREPARACAO">Em Preparação</option><option value="DISPONIVEL">Disponível</option><option value="RESERVADO">Reservado</option><option value="VENDIDO">Vendido</option><option value="REPASSE">Repasse</option></Select></div>
          <div><Label>Origem</Label><Select value={form.origin} onChange={e=>set("origin",e.target.value)}><option value="PARTICULAR">Particular</option><option value="LOCADORA">Locadora</option><option value="TROCA">Troca</option></Select></div>
        </CardContent></Card>
        <Card><CardHeader><CardTitle>Valores e margem</CardTitle></CardHeader><CardContent className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div><Label>Valor de compra (R$)</Label><Input type="number" step="0.01" value={form.purchasePrice} onChange={e=>set("purchasePrice",e.target.value)} required /></div>
          <div><Label>Valor FIPE (R$)</Label><Input type="number" step="0.01" value={form.fipePrice} onChange={e=>set("fipePrice",e.target.value)} /></div>
          <div><Label>Preço loja (R$)</Label><Input type="number" step="0.01" value={form.salePrice} onChange={e=>set("salePrice",e.target.value)} required /></div>
          <div className="rounded-lg border bg-muted/30 p-3"><p className="text-sm text-muted-foreground">Margem estimada</p><p className={`text-xl font-semibold ${margin>=0?"text-emerald-600":"text-red-600"}`}>R$ {margin.toLocaleString("pt-BR",{minimumFractionDigits:2})}</p></div>
        </CardContent></Card>
        <Card><CardHeader><CardTitle>Checklist de entrada</CardTitle></CardHeader><CardContent className="grid gap-4 sm:grid-cols-3">
          <div><Label>Laudo cautelar</Label><Select value={form.inspectionStatus} onChange={e=>set("inspectionStatus",e.target.value)}><option value="PENDENTE">Pendente</option><option value="APROVADO">Aprovado</option><option value="APROVADO_COM_APONTAMENTO">Aprovado com Apontamento</option><option value="REPROVADO">Reprovado</option></Select></div>
          <div className="flex items-center gap-2 pt-6"><input id="anti" type="checkbox" checked={form.antiCorrosionOk} onChange={e=>set("antiCorrosionOk",e.target.checked)} /><Label htmlFor="anti">Inspeção anti-maresia/corrosão OK</Label></div>
          <div><Label>Observações</Label><Input value={form.notes} onChange={e=>set("notes",e.target.value)} /></div>
        </CardContent></Card>
        <Card><CardHeader className="flex flex-row items-center justify-between"><CardTitle>Custos de preparação</CardTitle><Button type="button" variant="outline" onClick={addCost}>Adicionar custo</Button></CardHeader><CardContent className="space-y-3">
          {costs.map((c,i)=>(<div key={i} className="grid gap-3 sm:grid-cols-4"><Input placeholder="Descrição" value={c.description} onChange={e=>setCosts(arr=>arr.map((x,j)=>j===i?{...x,description:e.target.value}:x))} /><Select value={c.category} onChange={e=>setCosts(arr=>arr.map((x,j)=>j===i?{...x,category:e.target.value}:x))}><option>Mecânica</option><option>Funilaria</option><option>Estética</option><option>Inspeção</option><option>Outro</option></Select><Input type="number" step="0.01" placeholder="Valor" value={c.amount} onChange={e=>setCosts(arr=>arr.map((x,j)=>j===i?{...x,amount:e.target.value}:x))} /><Button type="button" variant="ghost" onClick={()=>setCosts(arr=>arr.filter((_,j)=>j!==i))}>Remover</Button></div>))}
          {!costs.length && <p className="text-sm text-muted-foreground">Nenhum custo adicionado.</p>}
        </CardContent></Card>
        <div className="flex gap-3"><Button type="submit" disabled={saving}>{saving?"Salvando...":"Salvar veículo"}</Button><Button type="button" variant="outline" onClick={()=>router.back()}>Cancelar</Button></div>
      </form>
    </div>
  );
}
