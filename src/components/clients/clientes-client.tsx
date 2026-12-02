"use client";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { formatDate } from "@/lib/utils";

export function ClientesClient({ initial }: { initial: any[] }) {
  const [clients, setClients] = useState(initial);
  const [form, setForm] = useState<any>({ type:"PF", name:"", email:"", phone:"", cpfCnpj:"", city:"", state:"", income:"" });
  const [saving, setSaving] = useState(false);

  async function addClient(e: React.FormEvent) {
    e.preventDefault(); setSaving(true);
    const res = await fetch("/api/clients", { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify(form) });
    setSaving(false);
    if (res.ok) window.location.reload(); else alert("Erro ao cadastrar cliente");
  }

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-semibold tracking-tight">Clientes (CRM Simples)</h1><p className="text-sm text-muted-foreground">Cadastro PF/PJ, histórico, documentos e lembretes de pós-venda.</p></div>
      <div className="grid gap-4 xl:grid-cols-[360px_1fr]">
        <Card><CardHeader><CardTitle>Novo cliente</CardTitle></CardHeader><CardContent><form onSubmit={addClient} className="space-y-3">
          <div><Label>Tipo</Label><Select value={form.type} onChange={e=>setForm({...form,type:e.target.value})}><option value="PF">Pessoa Física</option><option value="PJ">Pessoa Jurídica</option></Select></div>
          <div><Label>Nome / Razão social</Label><Input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required /></div>
          <div><Label>Email</Label><Input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} /></div>
          <div><Label>Telefone</Label><Input value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} /></div>
          <div><Label>CPF/CNPJ</Label><Input value={form.cpfCnpj} onChange={e=>setForm({...form,cpfCnpj:e.target.value})} /></div>
          <div className="grid grid-cols-2 gap-2"><div><Label>Cidade</Label><Input value={form.city} onChange={e=>setForm({...form,city:e.target.value})} /></div><div><Label>UF</Label><Input value={form.state} onChange={e=>setForm({...form,state:e.target.value})} /></div></div>
          <div><Label>Renda / Faturamento</Label><Input type="number" step="0.01" value={form.income} onChange={e=>setForm({...form,income:e.target.value})} /></div>
          <Button type="submit" disabled={saving} className="w-full">{saving?"Salvando...":"Cadastrar cliente"}</Button>
        </form></CardContent></Card>

        <Card><CardHeader><CardTitle>Base de clientes</CardTitle></CardHeader><CardContent className="p-0"><Table><THead><TR><TH>Cliente</TH><TH>Contato</TH><TH>Histórico</TH><TH>Pós-venda</TH></TR></THead><TBody>
          {clients.map((c:any) => (
            <TR key={c.id}>
              <TD><div className="font-medium">{c.name}</div><div className="text-xs text-muted-foreground">{c.type} · {c.cpfCnpj || "-"}</div></TD>
              <TD><div className="text-sm">{c.email || "-"}</div><div className="text-xs text-muted-foreground">{c.phone || "-"}</div></TD>
              <TD><div className="text-sm">{c.sales?.length || 0} compra(s)</div><div className="text-xs text-muted-foreground">{c.sales?.slice(0,2).map((s:any)=>`${s.vehicle?.brand} ${s.vehicle?.model}`).join(", ") || "Sem histórico"}</div></TD>
              <TD>
                <div className="space-y-1">
                  {(c.reminders||[]).slice(0,2).map((r:any)=>(
                    <div key={r.id} className="text-xs"><Badge className={r.completed?"bg-emerald-100 text-emerald-800":"bg-amber-100 text-amber-800"}>{r.dayOffset}d</Badge> <span className="text-muted-foreground">{formatDate(r.dueDate)}</span></div>
                  ))}
                  {!c.reminders?.length && <span className="text-xs text-muted-foreground">Sem lembretes</span>}
                </div>
              </TD>
            </TR>
          ))}
          {!clients.length && <TR><TD colSpan={4} className="text-center text-muted-foreground py-8">Nenhum cliente cadastrado.</TD></TR>}
        </TBody></Table></CardContent></Card>
      </div>
    </div>
  );
}
