export const vehicleStatusLabels: Record<string, string> = {
  EM_PREPARACAO: "Em Preparação",
  DISPONIVEL: "Disponível",
  RESERVADO: "Reservado",
  VENDIDO: "Vendido",
  REPASSE: "Repasse",
};

export const vehicleStatusColors: Record<string, string> = {
  EM_PREPARACAO: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
  DISPONIVEL: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
  RESERVADO: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300",
  VENDIDO: "bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-200",
  REPASSE: "bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300",
};

export const originLabels: Record<string, string> = {
  PARTICULAR: "Particular",
  LOCADORA: "Locadora",
  TROCA: "Troca",
};

export const inspectionLabels: Record<string, string> = {
  PENDENTE: "Pendente",
  APROVADO: "Aprovado",
  APROVADO_COM_APONTAMENTO: "Aprovado com Apontamento",
  REPROVADO: "Reprovado",
};

export const saleStatusLabels: Record<string, string> = {
  NEGOCIACAO: "Negociação",
  PROPOSTA: "Proposta",
  FECHADA: "Fechada",
  ENTREGUE: "Entregue",
  CANCELADA: "Cancelada",
};

export const paymentMethodLabels: Record<string, string> = {
  A_VISTA: "À Vista",
  FINANCIAMENTO: "Financiamento",
  CARTAO: "Cartão",
  PARCELAMENTO_DIRETO: "Parcelamento Direto",
};

export const paymentStatusLabels: Record<string, string> = {
  PENDENTE: "Pendente",
  EM_ANALISE: "Em Análise",
  APROVADO: "Aprovado",
  CCB_ASSINADA: "CCB Assinada",
  GRAVAME_INSERIDO: "Gravame Inserido",
  PAGO_AGUARDANDO_BANCO: "Pago - Aguardando Banco",
  COMPENSADO: "Compensado/Pago",
  CANCELADO: "Cancelado",
};

export const deliveryStatusLabels: Record<string, string> = {
  PENDENTE: "Pendente",
  LIBERADO: "Liberado",
  ENTREGUE: "Entregue",
};

export const documentTypeLabels: Record<string, string> = {
  CNH: "CNH/RG",
  RG: "RG",
  COMPROVANTE_RESIDENCIA: "Comprovante de Residência",
  COMPROVANTE_RENDA: "Comprovante de Renda",
  NFE_ENTRADA: "NF-e Entrada",
  NFE_SAIDA: "NF-e Saída",
  CRLV_E: "CRLV-e",
  ATPV_E_RENAVE: "ATPV-e / Protocolo RENAVE",
  LAUDO_CAUTELAR: "Laudo Cautelar",
  LAUDO_TRANSFERENCIA_ECV: "Laudo de Transferência ECV",
  CSV_GNV: "CSV/GNV",
  CONTRATO_COMPRA_VENDA: "Contrato de Compra e Venda",
  TERMO_GARANTIA: "Termo de Garantia 90 dias",
  TERMO_ENTREGA: "Termo de Entrega",
  OUTRO: "Outro",
};

export const saleChecklist = [
  { key: "CNH", label: "CNH/RG do Cliente", group: "Cliente" },
  { key: "COMPROVANTE_RESIDENCIA", label: "Comprovante de Residência", group: "Cliente" },
  { key: "COMPROVANTE_RENDA", label: "Comprovante de Renda", group: "Cliente" },
  { key: "NFE_ENTRADA", label: "NF-e Entrada", group: "Loja/Veículo" },
  { key: "NFE_SAIDA", label: "NF-e Saída", group: "Loja/Veículo" },
  { key: "CRLV_E", label: "CRLV-e", group: "Loja/Veículo" },
  { key: "ATPV_E_RENAVE", label: "ATPV-e / Protocolo RENAVE", group: "Loja/Veículo" },
  { key: "LAUDO_CAUTELAR", label: "Laudo Cautelar", group: "Laudos" },
  { key: "LAUDO_TRANSFERENCIA_ECV", label: "Laudo de Transferência ECV", group: "Laudos" },
  { key: "CONTRATO_COMPRA_VENDA", label: "Contrato de Compra e Venda", group: "Contratos" },
  { key: "TERMO_GARANTIA", label: "Termo de Garantia 90 dias", group: "Contratos" },
  { key: "TERMO_ENTREGA", label: "Termo de Entrega", group: "Contratos" },
] as const;
