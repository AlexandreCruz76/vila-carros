"use client";
import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { saleChecklist, documentTypeLabels } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
import { Upload, FileText, Download } from "lucide-react";

export function DocumentosClient({ documents: initialDocs, sales, vehicles, clients }: any) {
  const [documents, setDocuments] = useState(initialDocs);
  const [filter, setFilter] = useState("");
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({ name: "", type: "OUTRO", ownerType: "SALE", saleId: sales[0]?.id || "", vehicleId: vehicles[0]?.id || "", clientId: clients[0]?.id || "", status: "OK" });
  const [file, setFile] = useState<File | null>(null);

  const filtered = useMemo(() => documents.filter((d: any) => {
    const text = `${d.name} ${d.type} ${d.vehicle?.plate||""} ${d.client?.name||""}`.toLowerCase();
    return !filter || text.includes(filter.toLowerCase());
  }), [documents, filter]);

  async function upload(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return alert("Selecione um arquivo");
    setUploading(true);
    const fd = new FormData(); fd.append("file", file);
    const up = await fetch("/api/upload", { method: "POST", body: fd });
    const upData = await up.json();
    if (!up.ok) { setUploading(false); return alert(upData.error || "Erro no upload"); }
    const payload: any = { ...form, fileName: upData.fileName, filePath: upData.filePath, mimeType: upData.mimeType, size: upData.size };
    if (form.ownerType !== "SALE") payload.saleId = null;
    if (form.ownerType !== "VEHICLE") payload.vehicleId = null;
    if (form.ownerType !== "CLIENT") payload.clientId = null;
    const res = await fetch("/api/documents", { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify(payload) });
    setUploading(false);
    if (res.ok) window.location.reload(); else alert("Erro ao salvar documento");
  }

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-semibold tracking-tight">Central de Documentação e Laudos</h1><p className="text-sm text-muted-foreground">Repositório por veículo e venda, com checklist obrigatório e upload de arquivos.</p></div>

      <Card>
        <CardHeader><CardTitle>Checklist obrigatório por venda</CardTitle><CardDescription>Progresso dos documentos exigidos para cada venda.</CardDescription></CardHeader>
        <CardContent className="space-y-4">
          {sales.map((s: any) => {
            const present = new Set((s.documents||[]).map((d:any)=>d.type));
            const done = saleChecklist.filter(i => present.has(i.key)).length;
            const pct = Math.round((done / saleChecklist.length) * 100);
            return (
              <div key={s.id} className="rounded-lg border p-4 space-y-3">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div><p className="font-medium">{s.vehicle?.brand} {s.vehicle?.model} · {s.client?.name}</p><p className="text-xs text-muted-foreground">{s.vehicle?.plate} · {s.status}</p></div>
                  <Badge className={pct===100?"bg-emerald-100 text-emerald-800":"bg-amber-100 text-amber-800"}>{done}/{saleChecklist.length} ({pct}%)</Badge>
                </div>
                <div className="h-2 rounded-full bg-muted"><div className="h-2 rounded-full bg-emerald-500" style={{width:`${pct}%`}} /></div>
                <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3 text-xs">
                  {saleChecklist.map(item => (
                    <div key={item.key} className={`rounded-md border px-2 py-1.5 ${present.has(item.key)?"bg-emerald-50 border-emerald-200 text-emerald-800":"bg-background text-muted-foreground"}`}>{item.label}</div>
                  ))}
                </div>
              </div>
            );
          })}
          {!sales.length && <p className="text-sm text-muted-foreground">Nenhuma venda registrada.</p>}
        </CardContent>
      </Card>

      <div className="grid gap-4 xl:grid-cols-[360px_1fr]">
        <Card>
          <CardHeader><CardTitle>Upload de documento</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={upload} className="space-y-3">
              <div><Label>Nome</Label><Input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required /></div>
              <div><Label>Tipo</Label><Select value={form.type} onChange={e=>setForm({...form,type:e.target.value})}>{Object.entries(documentTypeLabels).map(([k,v])=><option key={k} value={k}>{v}</option>)}</Select></div>
              <div><Label>Vincular a</Label><Select value={form.ownerType} onChange={e=>setForm({...form,ownerType:e.target.value})}><option value="SALE">Venda</option><option value="VEHICLE">Veículo</option><option value="CLIENT">Cliente</option></Select></div>
              {form.ownerType==="SALE" && <div><Label>Venda</Label><Select value={form.saleId} onChange={e=>setForm({...form,saleId:e.target.value})}>{sales.map((s:any)=><option key={s.id} value={s.id}>{s.vehicle?.brand} {s.vehicle?.model} - {s.client?.name}</option>)}</Select></div>}
              {form.ownerType==="VEHICLE" && <div><Label>Veículo</Label><Select value={form.vehicleId} onChange={e=>setForm({...form,vehicleId:e.target.value})}>{vehicles.map((v:any)=><option key={v.id} value={v.id}>{v.brand} {v.model} - {v.plate}</option>)}</Select></div>}
              {form.ownerType==="CLIENT" && <div><Label>Cliente</Label><Select value={form.clientId} onChange={e=>setForm({...form,clientId:e.target.value})}>{clients.map((c:any)=><option key={c.id} value={c.id}>{c.name}</option>)}</Select></div>}
              <div><Label>Status</Label><Select value={form.status} onChange={e=>setForm({...form,status:e.target.value})}><option value="OK">OK</option><option value="PENDENTE">Pendente</option></Select></div>
              <div><Label>Arquivo</Label><Input type="file" onChange={e=>setFile(e.target.files?.[0]||null)} required /></div>
              <Button type="submit" disabled={uploading} className="w-full"><Upload className="h-4 w-4" /> {uploading?"Enviando...":"Enviar documento"}</Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Documentos</CardTitle><CardDescription>Arquivos enviados, com acesso para download.</CardDescription></CardHeader>
          <CardContent className="space-y-3">
            <Input placeholder="Filtrar por nome, tipo, placa, cliente..." value={filter} onChange={e=>setFilter(e.target.value)} />
            {filtered.map((d:any) => (
              <div key={d.id} className="flex items-center justify-between gap-3 rounded-lg border p-3">
                <div className="flex items-center gap-3 min-w-0">
                  <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
                  <div className="min-w-0"><p className="text-sm font-medium truncate">{d.name}</p><p className="text-xs text-muted-foreground truncate">{documentTypeLabels[d.type]||d.type} · {d.vehicle ? `${d.vehicle.brand} ${d.vehicle.model}` : d.client?.name || d.sale?.client?.name || "-"} · {formatDate(d.createdAt)}</p></div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge className={d.status==="OK"?"bg-emerald-100 text-emerald-800":"bg-amber-100 text-amber-800"}>{d.status}</Badge>
                  <a href={d.filePath} target="_blank" rel="noreferrer" className="inline-flex h-9 w-9 items-center justify-center rounded-lg border hover:bg-accent"><Download className="h-4 w-4" /></a>
                </div>
              </div>
            ))}
            {!filtered.length && <p className="text-sm text-muted-foreground">Nenhum documento encontrado.</p>}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
