import { PrismaClient, VehicleStatus, VehicleOrigin, InspectionStatus, ClientType, SaleStatus, PaymentMethod, PaymentStatus, DeliveryStatus, DocumentType, DocumentOwnerType } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.postSaleReminder.deleteMany();
  await prisma.document.deleteMany();
  await prisma.tradeIn.deleteMany();
  await prisma.sale.deleteMany();
  await prisma.preparationCost.deleteMany();
  await prisma.vehicle.deleteMany();
  await prisma.client.deleteMany();

  const vehicles = await Promise.all([
    prisma.vehicle.create({ data: { brand: "Toyota", model: "Corolla", version: "XEi 2.0 Flex", yearFab: 2022, yearModel: 2023, plate: "RTA4F21", renavam: "01234567890", chassis: "9BRBL3HE0P0123456", color: "Prata", km: 28500, purchasePrice: 112000, salePrice: 124900, fipePrice: 121000, status: VehicleStatus.DISPONIVEL, origin: VehicleOrigin.PARTICULAR, inspectionStatus: InspectionStatus.APROVADO, antiCorrosionOk: true, entryDate: new Date("2026-03-10"), preparationCosts: { create: [{ description: "Polimento e higienização", category: "Estética", amount: 850 }, { description: "Troca de pneus dianteiros", category: "Mecânica", amount: 1600 }] } } }),
    prisma.vehicle.create({ data: { brand: "Honda", model: "HR-V", version: "Touring 1.5 Turbo", yearFab: 2021, yearModel: 2022, plate: "QWE1D23", renavam: "02345678901", chassis: "93HRV1850MZ123456", color: "Branco Pérola", km: 41200, purchasePrice: 128000, salePrice: 139900, fipePrice: 136500, status: VehicleStatus.RESERVADO, origin: VehicleOrigin.LOCADORA, inspectionStatus: InspectionStatus.APROVADO_COM_APONTAMENTO, antiCorrosionOk: true, entryDate: new Date("2026-04-02"), preparationCosts: { create: [{ description: "Reparo em para-choque traseiro", category: "Funilaria", amount: 2200 }] } } }),
    prisma.vehicle.create({ data: { brand: "Jeep", model: "Compass", version: "Longitude T270", yearFab: 2023, yearModel: 2024, plate: "JKL9M88", renavam: "03456789012", chassis: "98867543PRK123456", color: "Cinza", km: 19800, purchasePrice: 145000, salePrice: 159900, fipePrice: 154000, status: VehicleStatus.EM_PREPARACAO, origin: VehicleOrigin.PARTICULAR, inspectionStatus: InspectionStatus.PENDENTE, antiCorrosionOk: false, entryDate: new Date("2026-04-20"), preparationCosts: { create: [{ description: "Revisão 20.000km", category: "Mecânica", amount: 1800 }, { description: "Detalhamento interno", category: "Estética", amount: 650 }] } } }),
    prisma.vehicle.create({ data: { brand: "Volkswagen", model: "T-Cross", version: "Highline 1.4 TSI", yearFab: 2020, yearModel: 2021, plate: "ABC1B34", renavam: "04567890123", chassis: "9BWKB45U5L4123456", color: "Preto", km: 55800, purchasePrice: 98000, salePrice: 109900, fipePrice: 107000, status: VehicleStatus.DISPONIVEL, origin: VehicleOrigin.TROCA, inspectionStatus: InspectionStatus.APROVADO, antiCorrosionOk: true, entryDate: new Date("2026-01-15"), preparationCosts: { create: [{ description: "Alinhamento e balanceamento", category: "Mecânica", amount: 320 }] } } }),
    prisma.vehicle.create({ data: { brand: "Hyundai", model: "Creta", version: "Ultimate 2.0", yearFab: 2023, yearModel: 2023, plate: "HYC2E45", renavam: "05678901234", chassis: "95PZBN7HPB1234567", color: "Azul", km: 15200, purchasePrice: 118000, salePrice: 129900, fipePrice: 127500, status: VehicleStatus.VENDIDO, origin: VehicleOrigin.PARTICULAR, inspectionStatus: InspectionStatus.APROVADO, antiCorrosionOk: true, entryDate: new Date("2026-02-05"), soldDate: new Date("2026-04-18"), preparationCosts: { create: [{ description: "Cristalização de pintura", category: "Estética", amount: 700 }] } } }),
    prisma.vehicle.create({ data: { brand: "Fiat", model: "Pulse", version: "Impetus 1.0 Turbo", yearFab: 2022, yearModel: 2023, plate: "PUL7G56", renavam: "06789012345", chassis: "9BD363B14P1234567", color: "Vermelho", km: 33100, purchasePrice: 89000, salePrice: 99900, fipePrice: 98500, status: VehicleStatus.DISPONIVEL, origin: VehicleOrigin.PARTICULAR, inspectionStatus: InspectionStatus.APROVADO, antiCorrosionOk: true, entryDate: new Date("2026-03-28"), preparationCosts: { create: [{ description: "Troca de pastilhas de freio", category: "Mecânica", amount: 780 }] } } }),
    prisma.vehicle.create({ data: { brand: "Chevrolet", model: "Tracker", version: "Premier 1.2 Turbo", yearFab: 2021, yearModel: 2021, plate: "TRK3H67", renavam: "07890123456", chassis: "9BGEP76B0MB123456", color: "Prata", km: 60200, purchasePrice: 93000, salePrice: 104900, fipePrice: 102000, status: VehicleStatus.REPASSE, origin: VehicleOrigin.LOCADORA, inspectionStatus: InspectionStatus.REPROVADO, antiCorrosionOk: false, entryDate: new Date("2026-02-20"), preparationCosts: { create: [{ description: "Avaliação técnica", category: "Inspeção", amount: 450 }] } } }),
    prisma.vehicle.create({ data: { brand: "Nissan", model: "Kicks", version: "Advance 1.6 CVT", yearFab: 2024, yearModel: 2025, plate: "NKS5J78", renavam: "08901234567", chassis: "3N1CP5CV0SL123456", color: "Branco", km: 8900, purchasePrice: 109000, salePrice: 119900, fipePrice: 118000, status: VehicleStatus.VENDIDO, origin: VehicleOrigin.PARTICULAR, inspectionStatus: InspectionStatus.APROVADO, antiCorrosionOk: true, entryDate: new Date("2026-03-01"), soldDate: new Date("2026-04-10"), preparationCosts: { create: [{ description: "Higienização completa", category: "Estética", amount: 500 }] } } }),
  ]);

  const clients = await Promise.all([
    prisma.client.create({ data: { type: ClientType.PF, name: "Mariana Souza", email: "mariana.souza@email.com", phone: "(11) 99876-1234", cpfCnpj: "123.456.789-00", address: "Rua das Acácias, 120", city: "São Paulo", state: "SP", income: 12500 } }),
    prisma.client.create({ data: { type: ClientType.PF, name: "Carlos Henrique Lima", email: "carlos.lima@email.com", phone: "(11) 98765-4321", cpfCnpj: "987.654.321-00", address: "Av. Paulista, 900", city: "São Paulo", state: "SP", income: 18000 } }),
    prisma.client.create({ data: { type: ClientType.PJ, name: "TechLog Transportes Ltda", email: "compras@techlog.com.br", phone: "(11) 3456-7890", cpfCnpj: "12.345.678/0001-90", address: "Rod. Anhanguera, km 24", city: "Osasco", state: "SP", income: 85000 } }),
    prisma.client.create({ data: { type: ClientType.PF, name: "Fernanda Alves", email: "fernanda.alves@email.com", phone: "(11) 97654-3210", cpfCnpj: "321.654.987-00", address: "Rua Bela Vista, 45", city: "Santo André", state: "SP", income: 9500 } }),
    prisma.client.create({ data: { type: ClientType.PF, name: "Rafael Mendes", email: "rafael.mendes@email.com", phone: "(11) 96543-2109", cpfCnpj: "456.789.123-00", address: "Alameda Santos, 300", city: "São Paulo", state: "SP", income: 22000 } }),
  ]);

  const sale1 = await prisma.sale.create({ data: { vehicleId: vehicles[4].id, clientId: clients[0].id, status: SaleStatus.ENTREGUE, paymentMethod: PaymentMethod.FINANCIAMENTO, paymentStatus: PaymentStatus.COMPENSADO, deliveryStatus: DeliveryStatus.ENTREGUE, salePrice: 129900, downPayment: 30000, financedAmount: 99900, installments: 48, installmentValue: 2890.5, bankName: "Banco Santander", contractSigned: true, bankConfirmed: true, paidToStore: true, deliveredAt: new Date("2026-04-22"), notes: "Cliente já retirou o veículo." } });
  const sale2 = await prisma.sale.create({ data: { vehicleId: vehicles[7].id, clientId: clients[1].id, status: SaleStatus.FECHADA, paymentMethod: PaymentMethod.A_VISTA, paymentStatus: PaymentStatus.COMPENSADO, deliveryStatus: DeliveryStatus.PENDENTE, salePrice: 119900, downPayment: 119900, bankConfirmed: true, paidToStore: true, contractSigned: true, notes: "Aguardando agendamento de entrega." } });
  const sale3 = await prisma.sale.create({ data: { vehicleId: vehicles[1].id, clientId: clients[3].id, status: SaleStatus.PROPOSTA, paymentMethod: PaymentMethod.CARTAO, paymentStatus: PaymentStatus.EM_ANALISE, deliveryStatus: DeliveryStatus.PENDENTE, salePrice: 139900, downPayment: 40000, financedAmount: 99900, installments: 12, installmentValue: 9157.5, cardTaxPercent: 9.5, notes: "Aguardando aprovação da operadora de cartão." } });
  const sale4 = await prisma.sale.create({ data: { vehicleId: vehicles[3].id, clientId: clients[4].id, status: SaleStatus.NEGOCIACAO, paymentMethod: PaymentMethod.PARCELAMENTO_DIRETO, paymentStatus: PaymentStatus.PENDENTE, deliveryStatus: DeliveryStatus.PENDENTE, salePrice: 109900, downPayment: 30000, tradeInValue: 25000, financedAmount: 54900, installments: 24, installmentValue: 2287.5, notes: "Parcelamento direto com reserva de domínio." } });

  await prisma.tradeIn.create({ data: { saleId: sale4.id, brand: "Ford", model: "Ka", version: "SE 1.0", yearFab: 2018, yearModel: 2019, plate: "FKA1A11", color: "Branco", km: 78500, evaluatedValue: 25000, debtAmount: 1200, debtNotes: "Multa pendente a regularizar antes da transferência", inspectionNotes: "Pequenos riscos na lateral, mecânica ok", approved: true } });

  const doc = (data: any) => prisma.document.create({ data });
  await doc({ type: DocumentType.CNH, ownerType: DocumentOwnerType.CLIENT, name: "CNH Mariana Souza", fileName: "cnh-mariana.pdf", filePath: "/uploads/demo/cnh-mariana.pdf", status: "OK", clientId: clients[0].id, saleId: sale1.id });
  await doc({ type: DocumentType.CONTRATO_COMPRA_VENDA, ownerType: DocumentOwnerType.SALE, name: "Contrato Venda Creta", fileName: "contrato-creta.pdf", filePath: "/uploads/demo/contrato-creta.pdf", status: "OK", saleId: sale1.id, vehicleId: vehicles[4].id });
  await doc({ type: DocumentType.NFE_SAIDA, ownerType: DocumentOwnerType.SALE, name: "NF-e Saída Creta", fileName: "nfe-saida-creta.pdf", filePath: "/uploads/demo/nfe-saida-creta.pdf", status: "OK", saleId: sale1.id, vehicleId: vehicles[4].id });
  await doc({ type: DocumentType.LAUDO_CAUTELAR, ownerType: DocumentOwnerType.VEHICLE, name: "Laudo Cautelar Corolla", fileName: "laudo-corolla.pdf", filePath: "/uploads/demo/laudo-corolla.pdf", status: "OK", vehicleId: vehicles[0].id });
  await doc({ type: DocumentType.LAUDO_CAUTELAR, ownerType: DocumentOwnerType.VEHICLE, name: "Laudo Cautelar Compass", fileName: "laudo-compass.pdf", filePath: "/uploads/demo/laudo-compass.pdf", status: "PENDENTE", vehicleId: vehicles[2].id });
  await doc({ type: DocumentType.CRLV_E, ownerType: DocumentOwnerType.VEHICLE, name: "CRLV-e HR-V", fileName: "crlve-hrv.pdf", filePath: "/uploads/demo/crlve-hrv.pdf", status: "OK", vehicleId: vehicles[1].id, saleId: sale3.id });

  await prisma.postSaleReminder.createMany({ data: [
    { saleId: sale1.id, clientId: clients[0].id, dayOffset: 7, dueDate: new Date("2026-04-29"), completed: true, notes: "Contato pós-venda realizado" },
    { saleId: sale1.id, clientId: clients[0].id, dayOffset: 30, dueDate: new Date("2026-05-22"), completed: false, notes: "Verificar satisfação e documentação" },
    { saleId: sale2.id, clientId: clients[1].id, dayOffset: 7, dueDate: new Date("2026-04-29"), completed: false, notes: "Agendar contato após entrega" },
  ]});

  console.log("Seed concluído:", { vehicles: vehicles.length, clients: clients.length, sales: 4 });
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(async () => { await prisma.$disconnect(); });
