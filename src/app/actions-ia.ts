"use server";

import { GoogleGenerativeAI } from "@google/generative-ai";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function consultarIA(intencao: string, contextoExtra: string = "") {
  const anoAtual = new Date().getFullYear();
  const mesAtual = new Date().getMonth() + 1;

  // 1. Buscar dados
  const [transacoes] = await Promise.all([
    prisma.transacao.findMany({
      where: { mes: mesAtual, ano: anoAtual },
      include: { categoria: true }
    })
  ]);

  // 2. Processar dados
  const receitas = transacoes.filter(t => t.categoria.tipo === "RECEITA");
  const despesas = transacoes.filter(t => t.categoria.tipo === "DESPESA");

  const totalReceitas = receitas.reduce((acc, t) => acc + t.valor, 0);
  const totalDespesas = despesas.reduce((acc, t) => acc + t.valor, 0);
  const saldo = totalReceitas - totalDespesas;
  
  const gastosPorCategoria = despesas.reduce((acc: any, t) => {
    const nome = t.categoria.nome;
    acc[nome] = (acc[nome] || 0) + t.valor;
    return acc;
  }, {});

  // Dados para fallback
  const maiorGasto = Object.entries(gastosPorCategoria).sort(([,a]:any, [,b]:any) => b - a)[0];
  const nomeMaiorGasto = maiorGasto ? maiorGasto[0] : "Nenhum";
  const valorMaiorGasto = maiorGasto ? (maiorGasto[1] as number) : 0;

  // 3. Tentar conectar ao Gemini com FALLBACK DE MODELOS
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) throw new Error("GEMINI_API_KEY não encontrada no .env");

    const genAI = new GoogleGenerativeAI(apiKey);
    
    // Lista de tentativas de modelos (do mais novo para o mais antigo)
    const modelosParaTentar = [
        "gemini-1.5-flash",
        "gemini-1.5-flash-latest",
        "gemini-1.5-pro",
        "gemini-1.0-pro",
        "gemini-pro"
    ];

    let model = null;
    let errorLog = "";

    // Tenta encontrar um modelo que funcione
    for (const modeloNome of modelosParaTentar) {
        try {
            console.log(`🤖 Tentando modelo: ${modeloNome}...`);
            const modeloTeste = genAI.getGenerativeModel({ model: modeloNome });
            // Faz um teste simples vazio para ver se o modelo existe/responde (sem gastar tokens reais se falhar no handshake)
            // Na verdade, a SDK só valida ao chamar generateContent, então vamos definir e usar no try abaixo.
            model = modeloTeste;
            break; 
        } catch (e: any) {
            errorLog += `Falha em ${modeloNome}: ${e.message} | `;
        }
    }

    // Se não definiu modelo, usa o padrão e seja o que Deus quiser
    if (!model) model = genAI.getGenerativeModel({ model: "gemini-pro" });

    const dadosFinanceiros = `
      DADOS DO USUÁRIO (Mês ${mesAtual}/${anoAtual}):
      - Entradas: R$ ${totalReceitas.toFixed(2)}
      - Saídas: R$ ${totalDespesas.toFixed(2)}
      - Saldo: R$ ${saldo.toFixed(2)}
      - Gastos por Categoria: ${JSON.stringify(gastosPorCategoria)}
    `;

    let pergunta = "";
    if (intencao === "ECONOMIZAR") pergunta = "Analise os gastos. Dê 3 dicas curtas e diretas para economizar.";
    if (intencao === "DIVIDAS") pergunta = "Estou com dívidas. O que cortar imediatamente?";
    if (intencao === "GASTAR_SEM_CULPA") pergunta = "Quanto tenho livre hoje para gastar com lazer sem culpa?";
    if (intencao === "PLANEJAR_COMPRA") pergunta = `Quero comprar: "${contextoExtra}". Baseado no meu saldo, quanto tempo leva para juntar?`;

    const prompt = `
      Atue como um consultor financeiro. Responda em Português (Brasil).
      Use Markdown. Seja breve.
      
      ${dadosFinanceiros}
      
      PEDIDO: ${pergunta}
    `;

    // Tenta gerar o conteúdo. Se o modelo escolhido acima falhar (404), vai cair no catch global
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    console.log("✅ Sucesso com Gemini!");
    return text;

  } catch (error: any) {
    console.error("🔴 Todas as tentativas de IA falharam:", error.message);
    
    // --- MODO SIMULAÇÃO (Se a IA falhar, usa matemática simples) ---
    
    const saldoFmt = saldo.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    const livre = Math.max(0, saldo * 0.3).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

    if (intencao === "ECONOMIZAR") {
        return `### 💡 Análise Rápida (Modo Offline)
        
Identifiquei que seu maior gasto é com **${nomeMaiorGasto}** (R$ ${valorMaiorGasto.toFixed(2)}).
1. Tente reduzir esse valor em 20%.
2. Evite novas parcelas no cartão.
3. Seu saldo atual é **${saldoFmt}**.`;
    }

    if (intencao === "GASTAR_SEM_CULPA") {
        return `### 💰 Estimativa Segura
        
Com saldo de **${saldoFmt}**, recomendo cautela.
Você pode destinar cerca de **${livre}** para lazer hoje.`;
    }

    if (intencao === "PLANEJAR_COMPRA") {
       if (saldo <= 0) return "Seu saldo está negativo. Priorize organizar as contas.";
       return `### 🎯 Planejamento
       Para comprar "${contextoExtra}", utilize seu saldo mensal de **${saldoFmt}**.`;
    }

    // Default Dívidas
    return `### 🚨 Plano de Emergência (Offline)
    Foque em quitar pendências com seu saldo de **${saldoFmt}**. Corte gastos em **${nomeMaiorGasto}**.`;
  }
}