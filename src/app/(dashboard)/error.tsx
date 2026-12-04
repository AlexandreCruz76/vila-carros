"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function DashboardError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[dashboard-error]", error);
  }, [error]);

  return (
    <div className="mx-auto max-w-2xl py-12">
      <Card>
        <CardHeader>
          <CardTitle>Não foi possível carregar esta página</CardTitle>
          <CardDescription>Ocorreu um erro ao renderizar o painel. Você pode tentar novamente.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg border bg-muted/30 p-3 text-sm text-muted-foreground">
            {error.message || "Erro inesperado."}
          </div>
          <div className="flex gap-2">
            <Button onClick={reset}>Tentar novamente</Button>
            <Button variant="outline" onClick={() => window.location.reload()}>Recarregar página</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
