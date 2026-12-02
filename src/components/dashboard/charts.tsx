"use client";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, Legend } from "recharts";

const COLORS = ["#0f172a", "#059669", "#2563eb", "#d97706", "#dc2626"];

export function SalesByPaymentChart({ data }: { data: { name: string; value: number }[] }) {
  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius={65} outerRadius={100} paddingAngle={3}>
            {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function SalesFlowChart({ data }: { data: { month: string; vendas: number; faturamento: number }[] }) {
  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="month" />
          <YAxis yAxisId="left" allowDecimals={false} />
          <YAxis yAxisId="right" orientation="right" tickFormatter={(v) => `R$${Math.round(v/1000)}k`} />
          <Tooltip formatter={(value: any, name: any) => name === "faturamento" ? new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(Number(value)) : value} />
          <Legend />
          <Bar yAxisId="left" dataKey="vendas" name="Vendas" fill="#0f172a" radius={[6,6,0,0]} />
          <Bar yAxisId="right" dataKey="faturamento" name="Faturamento" fill="#059669" radius={[6,6,0,0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
