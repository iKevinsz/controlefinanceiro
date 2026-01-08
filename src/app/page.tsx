import { PrismaClient } from "@prisma/client";
import { DashboardView } from "./components/DashboardView"; // Importe o componente novo

const prisma = new PrismaClient();

export default async function Home() {
  const anoAtual = 2026;

  // 1. Buscar dados no Servidor
  const [categoriasDb, transacoesDb, cartoesDb] = await Promise.all([
    prisma.categoria.findMany({ orderBy: { ordem: 'asc' } }), 
    prisma.transacao.findMany({ 
      where: { ano: anoAtual },
      include: { categoria: true, cartao: true } 
    }),
    prisma.cartao.findMany() 
  ]);

  // 2. Passar tudo para o componente Cliente (DashboardView)
  return (
    <main className="min-h-screen bg-[#F8FAFC] p-4 md:p-8 font-sans text-slate-900 selection:bg-blue-100">
        <DashboardView 
            anoAtual={anoAtual}
            categorias={categoriasDb}
            transacoes={transacoesDb}
            cartoes={cartoesDb}
        />
    </main>
  );
}