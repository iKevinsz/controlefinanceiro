// src/app/actions/consultoria.ts
'use server'

import { GoogleGenerativeAI } from "@google/generative-ai";

export async function perguntarAoConsultor(pergunta: string, dados: any) {
  if (!process.env.GEMINI_API_KEY) throw new Error("API Key não configurada");

  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

  // 🔄 MUDANÇA: Vamos usar o gemini-2.0-flash padrão.
  // Se este der 404, tente "gemini-2.5-flash" que apareceu na sua lista anteriormente.
  const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" }); 

  // Limitamos os dados para economizar tokens e evitar bater no limite rápido
  const dadosResumidos = {
    ...dados,
    receitasDetalhadas: dados.receitasDetalhadas?.slice(0, 15) || [], 
    despesasDetalhadas: dados.despesasDetalhadas?.slice(0, 15) || []
  };

  const dadosJSON = JSON.stringify(dadosResumidos, null, 2);

  const promptSistema = `
    Você é um consultor financeiro pessoal (Consultor AI).
    
    CENÁRIO FINANCEIRO:
    ${dadosJSON}

    PERGUNTA: "${pergunta}"

    DIRETRIZES:
    1. Responda curto (max 3 frases).
    2. Destaque números com markdown.
    3. Se faltar dados, avise.
  `;

  try {
    const result = await model.generateContent(promptSistema);
    const response = await result.response;
    return response.text();
  } catch (error: any) {
    console.error("Erro IA:", error.status, error.message);
    
    // Tratamento específico para limites (429) e modelo não encontrado (404)
    if (error.status === 429 || error.message?.includes('429')) {
        return "⏳ **Muitos pedidos!** Atingimos o limite gratuito do Google. Aguarde 1 minuto e tente novamente.";
    }

    if (error.status === 404 || error.message?.includes('404')) {
        return "❌ **Erro de Modelo.** O modelo configurado não está disponível na sua chave. Tente alterar para 'gemini-2.5-flash' no código.";
    }

    return "⚠️ Desculpe, o consultor está indisponível no momento. Tente novamente.";
  }
}