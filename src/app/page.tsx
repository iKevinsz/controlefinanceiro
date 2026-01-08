import { PrismaClient } from "@prisma/client";
import { CelulaPlanilha } from "./components/CelulaPlanilha";
import { ModalNovaCategoria } from "./components/ModalNovaCategoria";
import { Wallet, CalendarClock, ArrowUpRight, ArrowDownRight, Lock } from "lucide-react";
import { DashboardCharts } from "./components/DashboardCharts";
import { TabsGerenciador } from "./components/TabsGerenciador"; 

const prisma = new PrismaClient();

const MESES = [
  "JAN", "FEV", "MAR", "ABR", "MAI", "JUN",
  "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"
];

export default async function Home() {
  const anoAtual = 2026;

  // 1. Buscar dados
  const [categoriasDb, transacoesDb, cartoesDb] = await Promise.all([
    prisma.categoria.findMany({ orderBy: { ordem: 'asc' } }), 
    prisma.transacao.findMany({ 
      where: { ano: anoAtual },
      include: { categoria: true, cartao: true } 
    }),
    prisma.cartao.findMany() 
  ]);

  const catsReceita = categoriasDb.filter(c => c.tipo === "RECEITA");
  const catsDespesa = categoriasDb.filter(c => c.tipo === "DESPESA");

  const getValor = (catId: string, mesIdx: number): number => {
    const transacoesDoMes = transacoesDb.filter(t => t.categoriaId === catId && t.mes === mesIdx + 1);
    return transacoesDoMes.reduce((acc, t) => acc + t.valor, 0);
  };

  // Cálculos Gráficos e KPI
  const dadosGraficoMensal = MESES.map((mes, idx) => {
    const rec = catsReceita.reduce((acc, cat) => acc + getValor(cat.id, idx), 0);
    const desp = catsDespesa.reduce((acc, cat) => acc + getValor(cat.id, idx), 0);
    return { name: mes, Receitas: rec, Despesas: desp };
  });

  const dadosGraficoPizza = catsDespesa.map(cat => {
    const totalAnual = MESES.reduce((acc, _, idx) => acc + getValor(cat.id, idx), 0);
    return { name: cat.nome, value: totalAnual };
  }).filter(item => item.value > 0).sort((a, b) => b.value - a.value);

  const totalReceitas = transacoesDb.filter(t => t.categoria.tipo === "RECEITA").reduce((acc, curr) => acc + curr.valor, 0);
  const totalDespesas = transacoesDb.filter(t => t.categoria.tipo === "DESPESA").reduce((acc, curr) => acc + curr.valor, 0);
  const saldoGeral = totalReceitas - totalDespesas;

  return (
    <main className="min-h-screen bg-[#F8FAFC] p-4 md:p-8 font-sans text-slate-900 selection:bg-blue-100">
      <div className="max-w-[1600px] mx-auto space-y-8 pb-20">
        
        {/* HEADER */}
        <header className="flex flex-col md:flex-row justify-between items-end gap-6 animate-in fade-in slide-in-from-top-4 duration-700">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-gray-200 shadow-sm text-xs font-bold text-gray-500 mb-3">
               <CalendarClock size={14} className="text-blue-600" />
               PLANEJAMENTO {anoAtual}
            </div>
            <h1 className="text-4xl font-extrabold text-slate-800 tracking-tight">
              Visão Financeira
            </h1>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full md:w-auto">
            <KpiCard title="Entradas" value={totalReceitas} trend="up" />
            <KpiCard title="Saídas" value={totalDespesas} trend="down" />
            <KpiCard title="Saldo Líquido" value={saldoGeral} trend="neutral" isMain />
          </div>
        </header>

        {/* CONTEÚDO */}
        <TabsGerenciador cartoes={cartoesDb} categorias={catsDespesa} transacoes={transacoesDb}> 
            
            <div className="space-y-8 animate-in fade-in duration-500">
                <DashboardCharts dadosMensais={dadosGraficoMensal} dadosPorCategoria={dadosGraficoPizza} />

                {/* Tabela Principal */}
                <div className="bg-white rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-100 overflow-hidden flex flex-col relative">
                    
                    <div className="overflow-x-auto custom-scrollbar pb-4">
                        <table className="w-full border-collapse min-w-[1200px] text-sm">
                            <thead>
                                <tr className="h-16">
                                    {/* Cabeçalho da Coluna Lateral (Vazio) */}
                                    <th className="sticky left-0 z-40 bg-gray-50/95 backdrop-blur-sm w-20 border-b border-r border-gray-200"></th>
                                    
                                    <th className="sticky left-20 z-40 bg-gray-50/95 backdrop-blur-sm p-5 text-left w-64 border-b border-r border-gray-200 font-bold text-gray-400 uppercase text-[11px] tracking-widest shadow-[4px_0_5px_-2px_rgba(0,0,0,0.05)]">
                                        Categoria
                                    </th>
                                    {MESES.map((mes) => (
                                        <th key={mes} className="p-4 text-center bg-gray-50/80 text-gray-400 font-bold text-[11px] uppercase border-b border-r border-gray-100 w-28 tracking-widest">
                                        {mes}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                
                                {/* === 1. ENTRADAS (TOPO) === */}
                                {catsReceita.map((cat, index) => (
                                <tr key={cat.id} className="group hover:bg-gray-50 transition-colors h-14">
                                    
                                    {/* Lateral Agrupadora Entradas */}
                                    {index === 0 && (
                                        <td 
                                            rowSpan={catsReceita.length + 1} 
                                            className="sticky left-0 z-30 bg-white border-r border-gray-100 p-0 align-top"
                                        >
                                            <div className="h-full w-20 flex flex-col items-center justify-start py-6 gap-3 border-l-4 border-l-emerald-500 bg-emerald-50/20">
                                                <div className="rotate-180 [writing-mode:vertical-rl] text-[10px] font-black uppercase text-emerald-800 tracking-widest whitespace-nowrap py-2">
                                                    ENTRADAS FIXAS
                                                </div>
                                                <div className="opacity-40 p-2 bg-emerald-100 rounded-lg">
                                                    <Lock size={14}/>
                                                </div>
                                            </div>
                                        </td>
                                    )}

                                    <td className="sticky left-20 z-20 bg-white group-hover:bg-gray-50 border-r border-gray-100 px-6 font-semibold text-slate-700 shadow-[4px_0_5px_-2px_rgba(0,0,0,0.05)] text-sm">
                                        {cat.nome}
                                    </td>
                                    {MESES.map((_, idx) => (
                                    <td key={idx} className="border-r border-gray-50 p-0 relative">
                                        <CelulaPlanilha valorInicial={getValor(cat.id, idx)} categoriaId={cat.id} mes={idx + 1} ano={anoAtual} tipo="RECEITA" />
                                    </td>
                                    ))}
                                </tr>
                                ))}

                                {/* Total Entradas */}
                                <tr className="bg-emerald-50 text-emerald-800 font-bold border-y border-emerald-100 h-12">
                                    <td className="sticky left-20 z-20 bg-emerald-100/50 border-r border-emerald-200 px-6 text-xs uppercase tracking-wider shadow-[4px_0_5px_-2px_rgba(0,0,0,0.05)]">
                                        TOTAL ENTRADAS
                                    </td>
                                    {MESES.map((_, idx) => {
                                        const totalMes = catsReceita.reduce((acc, cat) => acc + getValor(cat.id, idx), 0);
                                        return (
                                            <td key={idx} className="border-r border-emerald-200 px-3 text-right text-xs">
                                                {totalMes > 0 ? totalMes.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) : '-'}
                                            </td>
                                        );
                                    })}
                                </tr>


                                {/* === 2. SAÍDAS (BAIXO) === */}
                                {catsDespesa.map((cat, index) => (
                                <tr key={cat.id} className="group hover:bg-gray-50 transition-colors h-14">
                                    
                                    {/* Lateral Agrupadora Saídas */}
                                    {index === 0 && (
                                        <td 
                                            rowSpan={catsDespesa.length + 1} 
                                            className="sticky left-0 z-30 bg-white border-r border-gray-100 p-0 align-top"
                                        >
                                            <div className="h-full w-20 flex flex-col items-center justify-start py-6 gap-3 border-l-4 border-l-rose-500 bg-rose-50/20">
                                                <div className="rotate-180 [writing-mode:vertical-rl] text-[10px] font-black uppercase text-rose-800 tracking-widest whitespace-nowrap py-2">
                                                    SAÍDAS VARIÁVEIS
                                                </div>
                                                <div className="scale-90 shadow-sm">
                                                    <ModalNovaCategoria tipo="DESPESA" />
                                                </div>
                                            </div>
                                        </td>
                                    )}

                                    <td className="sticky left-20 z-20 bg-white group-hover:bg-gray-50 border-r border-gray-100 px-6 font-semibold text-slate-700 shadow-[4px_0_5px_-2px_rgba(0,0,0,0.05)] text-sm">
                                        {cat.nome}
                                    </td>
                                    {MESES.map((_, idx) => (
                                    <td key={idx} className="border-r border-gray-50 p-0 relative">
                                        <CelulaPlanilha valorInicial={getValor(cat.id, idx)} categoriaId={cat.id} mes={idx + 1} ano={anoAtual} tipo="DESPESA" />
                                    </td>
                                    ))}
                                </tr>
                                ))}

                                {/* Total Saídas */}
                                <tr className="bg-rose-50 text-rose-800 font-bold border-y border-rose-100 h-12">
                                    <td className="sticky left-20 z-20 bg-rose-100/50 border-r border-rose-200 px-6 text-xs uppercase tracking-wider shadow-[4px_0_5px_-2px_rgba(0,0,0,0.05)]">
                                        TOTAL SAÍDAS
                                    </td>
                                    {MESES.map((_, idx) => {
                                        const totalMes = catsDespesa.reduce((acc, cat) => acc + getValor(cat.id, idx), 0);
                                        return (
                                            <td key={idx} className="border-r border-rose-200 px-3 text-right text-xs">
                                                {totalMes > 0 ? totalMes.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) : '-'}
                                            </td>
                                        );
                                    })}
                                </tr>


                                {/* RESULTADO MENSAL */}
                                <tr className="bg-slate-900 text-white font-bold h-20 relative z-40">
                                    <td className="sticky left-0 z-40 bg-slate-900 border-r border-slate-700"></td>
                                    
                                    <td className="sticky left-20 z-40 bg-slate-900 px-6 border-r border-slate-700 shadow-[4px_0_20px_rgba(0,0,0,0.4)] flex items-center h-20 tracking-wider text-xs uppercase">
                                        RESULTADO MENSAL
                                    </td>
                                    {MESES.map((_, idx) => {
                                        const rec = catsReceita.reduce((acc, cat) => acc + getValor(cat.id, idx), 0);
                                        const desp = catsDespesa.reduce((acc, cat) => acc + getValor(cat.id, idx), 0);
                                        const saldo = rec - desp;
                                        return (
                                            <td key={idx} className={`text-right px-4 border-r border-slate-800 font-mono text-base tracking-tight ${saldo < 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                                            {saldo !== 0 ? saldo.toLocaleString('pt-BR', { style: 'decimal', minimumFractionDigits: 2 }) : '-'}
                                            </td>
                                        )
                                    })}
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

        </TabsGerenciador>

      </div>
    </main>
  );
}

// Componentes auxiliares

function KpiCard({ title, value, trend, isMain }: any) {
    const isPositive = trend === 'up';
    const isNeutral = trend === 'neutral';
    
    return (
      <div className={`
        relative overflow-hidden p-6 rounded-3xl border transition-all duration-300 hover:-translate-y-1 hover:shadow-xl
        ${isMain ? 'bg-slate-900 text-white border-slate-800' : 'bg-white text-slate-800 border-white shadow-sm'}
      `}>
        <div className="flex justify-between items-start mb-3">
          <p className={`text-[10px] font-black uppercase tracking-widest ${isMain ? 'text-slate-400' : 'text-slate-400'}`}>{title}</p>
          <div className={`p-2 rounded-full ${isMain ? 'bg-slate-800' : 'bg-slate-50'}`}>
            {isPositive ? <ArrowUpRight size={18} className="text-emerald-500"/> : 
             isNeutral ? <Wallet size={18} className={isMain ? "text-blue-400" : "text-blue-600"}/> :
             <ArrowDownRight size={18} className="text-rose-500"/>}
          </div>
        </div>
        <div className="flex items-baseline gap-1">
          <span className="text-3xl font-black tracking-tight">
            {value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
          </span>
        </div>
        <div className={`absolute -bottom-6 -right-6 w-32 h-32 rounded-full opacity-10 blur-2xl ${isPositive ? 'bg-emerald-500' : isNeutral ? 'bg-blue-500' : 'bg-rose-500'}`} />
      </div>
    )
}