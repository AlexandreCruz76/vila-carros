"use client";

import { useEffect, useState } from "react";

const COLORS = ["#0f172a", "#059669", "#2563eb", "#d97706", "#dc2626"];

function useMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}

export function SalesByPaymentChart({ data }: { data: { name: string; value: number }[] }) {
  const mounted = useMounted();
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  let acc = 0;
  const radius = 80;
  const cx = 120;
  const cy = 120;
  const circumference = 2 * Math.PI * radius;
  const segments = data.map((d, i) => {
    const pct = d.value / total;
    const dash = pct * circumference;
    const offset = -acc * circumference;
    acc += pct;
    return { ...d, dash, offset, color: COLORS[i % COLORS.length], pct };
  });

  if (!mounted) return <div className="h-72 animate-pulse rounded-lg bg-muted/40" />;

  return (
    <div className="h-72 flex items-center gap-6">
      <svg viewBox="0 0 240 240" className="h-56 w-56 shrink-0">
        <circle cx={cx} cy={cy} r={radius} fill="none" stroke="#e2e8f0" strokeWidth="28" />
        {segments.map((s, i) => (
          <circle key={i} cx={cx} cy={cy} r={radius} fill="none" stroke={s.color} strokeWidth="28"
            strokeDasharray={`${s.dash} ${circumference - s.dash}`} strokeDashoffset={s.offset} transform={`rotate(-90 ${cx} ${cy})`} />
        ))}
        <text x={cx} y={cy - 2} textAnchor="middle" className="fill-foreground text-2xl font-semibold" fontSize="22">{data.reduce((s, d) => s + d.value, 0)}</text>
        <text x={cx} y={cy + 18} textAnchor="middle" className="fill-muted-foreground" fontSize="11">vendas</text>
      </svg>
      <div className="space-y-2 text-sm min-w-0">
        {segments.map((s, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
            <span className="truncate text-muted-foreground">{s.name}</span>
            <span className="ml-auto font-medium">{s.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SalesFlowChart({ data }: { data: { month: string; vendas: number; faturamento: number }[] }) {
  const mounted = useMounted();
  const maxFat = Math.max(1, ...data.map((d) => d.faturamento));
  const maxVend = Math.max(1, ...data.map((d) => d.vendas));

  if (!mounted) return <div className="h-72 animate-pulse rounded-lg bg-muted/40" />;

  return (
    <div className="h-72 flex flex-col">
      <div className="flex-1 flex items-end gap-3 border-b pb-2">
        {data.map((d, i) => (
          <div key={i} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
            <div className="w-full flex gap-1 items-end justify-center h-full">
              <div className="w-4 rounded-t bg-slate-800" style={{ height: `${(d.vendas / maxVend) * 100}%`, minHeight: d.vendas ? 4 : 0 }} title={`Vendas: ${d.vendas}`} />
              <div className="w-4 rounded-t bg-emerald-500" style={{ height: `${(d.faturamento / maxFat) * 100}%`, minHeight: d.faturamento ? 4 : 0 }} title={`Faturamento: R$ ${d.faturamento.toLocaleString("pt-BR")}`} />
            </div>
            <span className="text-[11px] text-muted-foreground capitalize">{d.month}</span>
          </div>
        ))}
      </div>
      <div className="flex items-center gap-4 pt-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-slate-800" /> Vendas</span>
        <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" /> Faturamento</span>
      </div>
    </div>
  );
}
