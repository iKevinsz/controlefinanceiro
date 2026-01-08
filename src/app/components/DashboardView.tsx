"use client";

import { useState, useMemo } from "react";
import { CelulaPlanilha } from "./CelulaPlanilha";
import { ModalNovaCategoria } from "./ModalNovaCategoria";
import { Wallet, CalendarClock, ArrowUpRight, ArrowDownRight, Lock, Filter, ChevronDown, Plus } from "lucide-react";
import { DashboardCharts } from "./DashboardCharts";
import { TabsGerenciador } from "./TabsGerenciador";
import { ConsultorIA } from "./ConsultorIA";

const MESES = [
  "JAN", "FEV", "MAR", "ABR", "MAI", "JUN",
  "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"
];

interface DashboardViewProps {
  categorias: any[];
  transacoes: any[];
  cartoes: any[];
  anoAtual: number;
}

export function DashboardView({ categorias, transacoes, cartoes, anoAtual }: DashboardViewProps) {
  const [mesFiltro, setMesFiltro] = useState<number>(0);

  const catsReceita = categorias.filter((c) => c.tipo === "RECEITA");
  const catsDespesa = categorias.filter((c) => c.tipo === "DESPESA");

  const getValor = (catId: string, mesIdx: number): number => {
    const transacoesDoMes = transacoes.filter(
      (t) => t.categoriaId === catId && t.mes === mesIdx + 1
    );
    return transacoesDoMes.reduce((acc, t) => acc + t.valor, 0);
  };

  // --- CÁLCULOS REATIVOS ---
  const kpis = useMemo(() => {
    let transacoesFiltradas = transacoes;
    if (mesFiltro !== 0) {
      transacoesFiltradas = transacoes.filter((t) => t.mes === mesFiltro);
    }

    const rec = transacoesFiltradas
      .filter((t) => t.categoria.tipo === "RECEITA")
      .reduce((acc, t) => acc + t.valor, 0);

    const desp = transacoesFiltradas
      .filter((t) => t.categoria.tipo === "DESPESA")
      .reduce((acc, t) => acc + t.valor, 0);

    return { receitas: rec, despesas: desp, saldo: rec - desp };
  }, [transacoes, mesFiltro]);

  const dadosGraficoMensal = MESES.map((mes, idx) => {
    const rec = catsReceita.reduce((acc, cat) => acc + getValor(cat.id, idx), 0);
    const desp = catsDespesa.reduce((acc, cat) => acc + getValor(cat.id, idx), 0);
    return { name: mes, Receitas: rec, Despesas: desp };
  });

  const dadosGraficoPizza = catsDespesa
    .map((cat) => {
        let valorCat = 0;
        if (mesFiltro !== 0) {
            valorCat = getValor(cat.id, mesFiltro - 1);
        } else {
            valorCat = MESES.reduce((acc, _, idx) => acc + getValor(cat.id, idx), 0);
        }
        return { name: cat.nome, value: valorCat };
    })
    .filter((item) => item.value > 0)
    .sort((a, b) => b.value - a.value);

  const dadosParaIA = {
    ano: anoAtual,
    meses: MESES,
    filtroAplicado: mesFiltro === 0 ? "Ano Completo" : MESES[mesFiltro - 1],
    kpis: { ...kpis, saldoGeral: kpis.saldo },
    receitasDetalhadas: catsReceita.map(cat => ({
        categoria: cat.nome,
        valores: MESES.map((_, idx) => getValor(cat.id, idx))
    })),
    despesasDetalhadas: catsDespesa.map(cat => ({
        categoria: cat.nome,
        valores: MESES.map((_, idx) => getValor(cat.id, idx))
    }))
  };

  return (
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

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full md:w-auto">
            <div className="relative group min-w-[180px]">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-600 pointer-events-none z-10">
                    <Filter size={16} />
                </div>
                <select 
                    value={mesFiltro} 
                    onChange={(e) => setMesFiltro(Number(e.target.value))}
                    className="w-full appearance-none bg-white border border-gray-200 rounded-full py-3 pl-11 pr-10 text-sm font-bold text-slate-700 shadow-sm outline-none cursor-pointer transition-all duration-300 hover:border-blue-300 hover:shadow-md focus:ring-2 focus:ring-blue-100 focus:border-blue-500"
                >
                    <option value={0}>Ano Completo</option>
                    <optgroup label="Selecione um mês">
                        {MESES.map((m, i) => (
                            <option key={i} value={i + 1}>{m}</option>
                        ))}
                    </optgroup>
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none group-hover:text-blue-500 transition-colors">
                    <ChevronDown size={16} strokeWidth={2.5} />
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full sm:w-auto">
                <div className="scale-95 sm:scale-100 contents"> 
                    <KpiCard title="Entradas" value={kpis.receitas} trend="up" />
                    <KpiCard title="Saídas" value={kpis.despesas} trend="down" />
                    <KpiCard title="Saldo" value={kpis.saldo} trend="neutral" isMain />
                </div>
            </div>
        </div>
      </header>

      {/* CONTEÚDO */}
      <TabsGerenciador cartoes={cartoes} categorias={catsDespesa} transacoes={transacoes}>
        <div className="space-y-8 animate-in fade-in duration-500">
          <DashboardCharts dadosMensais={dadosGraficoMensal} dadosPorCategoria={dadosGraficoPizza} />

          <div className="bg-white rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-100 overflow-hidden flex flex-col relative">
            <div className="overflow-x-auto custom-scrollbar pb-4">
              <table className="w-full border-collapse min-w-[1200px] text-sm">
                <thead>
                  <tr className="h-16">
                    <th className="sticky left-0 z-40 bg-gray-50/95 backdrop-blur-sm w-20 border-b border-r border-gray-200"></th>
                    <th className="sticky left-20 z-40 bg-gray-50/95 backdrop-blur-sm p-5 text-left w-64 border-b border-r border-gray-200 font-bold text-gray-400 uppercase text-[11px] tracking-widest shadow-[4px_0_5px_-2px_rgba(0,0,0,0.05)]">
                      Categoria
                    </th>
                    {MESES.map((mes, idx) => {
                        const isSelected = idx + 1 === mesFiltro;
                        return (
                            <th key={mes} className={`p-4 text-center border-b border-r border-gray-100 w-28 tracking-widest text-[11px] uppercase transition-colors ${isSelected ? 'bg-blue-600 text-white font-black' : 'bg-gray-50/80 text-gray-400 font-bold'}`}>
                                {mes}
                            </th>
                        )
                    })}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  
                  {/* === 1. ENTRADAS === */}
                  {/* Lógica para caso esteja vazio */}
                  {catsReceita.length === 0 && (
                      <tr className="h-14">
                           <td rowSpan={2} className="sticky left-0 z-30 bg-white border-r border-gray-100 p-0 align-top">
                                <div className="h-full w-20 flex flex-col items-center justify-start py-6 gap-3 border-l-4 border-l-emerald-500 bg-emerald-50/20">
                                    <div className="rotate-180 [writing-mode:vertical-rl] text-[10px] font-black uppercase text-emerald-800 tracking-widest whitespace-nowrap py-2">ENTRADAS FIXAS</div>
                                    <div className="opacity-40 p-2 bg-emerald-100 rounded-lg"><Lock size={14} /></div>
                                </div>
                           </td>
                           <td className="sticky left-20 z-20 bg-white px-6 text-gray-400 italic">Nenhuma receita</td>
                           {MESES.map((_, i) => <td key={i} className="border-r border-gray-50"></td>)}
                      </tr>
                  )}

                  {catsReceita.map((cat, index) => (
                    <tr key={cat.id} className="group hover:bg-gray-50 transition-colors h-14">
                      {index === 0 && (
                        <td rowSpan={catsReceita.length + 1} className="sticky left-0 z-30 bg-white border-r border-gray-100 p-0 align-top">
                          <div className="h-full w-20 flex flex-col items-center justify-start py-6 gap-3 border-l-4 border-l-emerald-500 bg-emerald-50/20">
                            <div className="rotate-180 [writing-mode:vertical-rl] text-[10px] font-black uppercase text-emerald-800 tracking-widest whitespace-nowrap py-2">
                              ENTRADAS FIXAS
                            </div>
                            <div className="opacity-40 p-2 bg-emerald-100 rounded-lg"><Lock size={14} /></div>
                          </div>
                        </td>
                      )}
                      <td className="sticky left-20 z-20 bg-white group-hover:bg-gray-50 border-r border-gray-100 px-6 font-semibold text-slate-700 shadow-[4px_0_5px_-2px_rgba(0,0,0,0.05)] text-sm">
                        {cat.nome}
                      </td>
                      {MESES.map((_, idx) => {
                        const isSelected = idx + 1 === mesFiltro;
                        return (
                            <td key={idx} className={`border-r border-gray-50 p-0 relative ${isSelected ? 'bg-blue-50/30' : ''}`}>
                                <CelulaPlanilha valorInicial={getValor(cat.id, idx)} categoriaId={cat.id} mes={idx + 1} ano={anoAtual} tipo="RECEITA" />
                            </td>
                        )
                      })}
                    </tr>
                  ))}
                    {/* TOTAL ENTRADAS */}
                    <tr className="bg-emerald-50 text-emerald-800 font-bold border-y border-emerald-100 h-12">
                        <td className="sticky left-20 z-20 bg-emerald-100/50 border-r border-emerald-200 px-6 text-xs uppercase tracking-wider shadow-[4px_0_5px_-2px_rgba(0,0,0,0.05)]">TOTAL ENTRADAS</td>
                        {MESES.map((_, idx) => {
                            const totalMes = catsReceita.reduce((acc, cat) => acc + getValor(cat.id, idx), 0);
                            const isSelected = idx + 1 === mesFiltro;
                            return (
                                <td key={idx} className={`border-r border-emerald-200 px-3 text-right text-xs ${isSelected ? 'bg-emerald-200/50' : ''}`}>
                                    {totalMes > 0 ? totalMes.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) : '-'}
                                </td>
                            );
                        })}
                    </tr>

                  {/* === 2. SAÍDAS (CORRIGIDO) === */}
                  
                  {/* CASO: NENHUMA CATEGORIA CADASTRADA (Mostra o botão de adicionar) */}
                  {catsDespesa.length === 0 && (
                      <tr className="h-14">
                           <td rowSpan={2} className="sticky left-0 z-30 bg-white border-r border-gray-100 p-0 align-top">
                                <div className="h-full w-20 flex flex-col items-center justify-start py-6 gap-3 border-l-4 border-l-rose-500 bg-rose-50/20">
                                    <div className="rotate-180 [writing-mode:vertical-rl] text-[10px] font-black uppercase text-rose-800 tracking-widest whitespace-nowrap py-2">
                                        SAÍDAS VARIÁVEIS
                                    </div>
                                    <div className="scale-90 shadow-sm relative z-50">
                                         {/* BOTÃO APARECE AQUI AGORA */}
                                         <ModalNovaCategoria tipo="DESPESA" />
                                    </div>
                                </div>
                           </td>
                           <td className="sticky left-20 z-20 bg-white px-6 text-gray-400 italic border-r border-gray-100 shadow-[4px_0_5px_-2px_rgba(0,0,0,0.05)]">
                                Nenhuma despesa cadastrada
                           </td>
                           {MESES.map((_, i) => <td key={i} className="border-r border-gray-50"></td>)}
                      </tr>
                  )}

                  {/* CASO: LISTA POPULADA */}
                  {catsDespesa.map((cat, index) => (
                    <tr key={cat.id} className="group hover:bg-gray-50 transition-colors h-14">
                      {index === 0 && (
                        <td rowSpan={catsDespesa.length + 1} className="sticky left-0 z-30 bg-white border-r border-gray-100 p-0 align-top">
                          <div className="h-full w-20 flex flex-col items-center justify-start py-6 gap-3 border-l-4 border-l-rose-500 bg-rose-50/20">
                            <div className="rotate-180 [writing-mode:vertical-rl] text-[10px] font-black uppercase text-rose-800 tracking-widest whitespace-nowrap py-2">
                              SAÍDAS VARIÁVEIS
                            </div>
                            <div className="scale-90 shadow-sm relative z-50">
                                {/* Botão para quando já existem categorias */}
                                <ModalNovaCategoria tipo="DESPESA" />
                            </div>
                          </div>
                        </td>
                      )}

                      <td className="sticky left-20 z-20 bg-white group-hover:bg-gray-50 border-r border-gray-100 px-6 font-semibold text-slate-700 shadow-[4px_0_5px_-2px_rgba(0,0,0,0.05)] text-sm">
                        {cat.nome}
                      </td>
                      {MESES.map((_, idx) => {
                         const isSelected = idx + 1 === mesFiltro;
                         return (
                            <td key={idx} className={`border-r border-gray-50 p-0 relative ${isSelected ? 'bg-blue-50/30' : ''}`}>
                                <CelulaPlanilha valorInicial={getValor(cat.id, idx)} categoriaId={cat.id} mes={idx + 1} ano={anoAtual} tipo="DESPESA" />
                            </td>
                         )
                      })}
                    </tr>
                  ))}

                    {/* TOTAL SAÍDAS */}
                    <tr className="bg-rose-50 text-rose-800 font-bold border-y border-rose-100 h-12">
                        <td className="sticky left-20 z-20 bg-rose-100/50 border-r border-rose-200 px-6 text-xs uppercase tracking-wider shadow-[4px_0_5px_-2px_rgba(0,0,0,0.05)]">TOTAL SAÍDAS</td>
                        {MESES.map((_, idx) => {
                            const totalMes = catsDespesa.reduce((acc, cat) => acc + getValor(cat.id, idx), 0);
                            const isSelected = idx + 1 === mesFiltro;
                            return (
                                <td key={idx} className={`border-r border-rose-200 px-3 text-right text-xs ${isSelected ? 'bg-rose-200/50' : ''}`}>
                                    {totalMes > 0 ? totalMes.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) : '-'}
                                </td>
                            );
                        })}
                    </tr>

                  {/* RESULTADO MENSAL */}
                  <tr className="bg-slate-900 text-white font-bold h-20 relative z-40">
                    <td className="sticky left-0 z-40 bg-slate-900 border-r border-slate-700"></td>
                    <td className="sticky left-20 z-40 bg-slate-900 px-6 border-r border-slate-700 shadow-[4px_0_20px_rgba(0,0,0,0.4)] flex items-center h-20 tracking-wider text-xs uppercase">RESULTADO MENSAL</td>
                    {MESES.map((_, idx) => {
                      const rec = catsReceita.reduce((acc, cat) => acc + getValor(cat.id, idx), 0);
                      const desp = catsDespesa.reduce((acc, cat) => acc + getValor(cat.id, idx), 0);
                      const saldo = rec - desp;
                      const isSelected = idx + 1 === mesFiltro;
                      return (
                        <td key={idx} className={`text-right px-4 border-r border-slate-800 font-mono text-base tracking-tight ${saldo < 0 ? "text-rose-400" : "text-emerald-400"} ${isSelected ? "bg-slate-800 border-t-4 border-t-blue-500" : ""}`}>
                          {saldo !== 0 ? saldo.toLocaleString("pt-BR", { style: "decimal", minimumFractionDigits: 2 }) : "-"}
                        </td>
                      );
                    })}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </TabsGerenciador>

      <ConsultorIA dados={dadosParaIA} />
    </div>
  );
}

// Pequeno componente para KPI Card interno (mantido igual)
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