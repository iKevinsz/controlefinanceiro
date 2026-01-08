'use server' // Isso indica que a função roda no servidor, não no navegador

import { GoogleGenerativeAI } from "@google/generative-ai";

export async function categorizeTransaction(description) {
  if (!description) return null;

  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    
    // Usando o modelo que validamos
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    // Definição das categorias permitidas para evitar que a IA invente nomes aleatórios
    const categories = [
      "Alimentação", 
      "Transporte", 
      "Moradia", 
      "Saúde", 
      "Lazer", 
      "Educação", 
      "Serviços", 
      "Compras",
      "Outros"
    ];

    const prompt = `
      Atue como um especialista financeiro.
      Analise a descrição desta transação bancária: "${description}".
      
      Classifique-a EXATAMENTE em uma destas categorias: ${categories.join(", ")}.
      
      Regras:
      1. Responda APENAS com o nome da categoria.
      2. Não coloque pontuação final.
      3. Se não souber, responda "Outros".
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const category = response.text().trim(); // .trim() remove espaços extras

    return category;

  } catch (error) {
    console.error("Erro ao categorizar:", error);
    return "Erro na IA";
  }
}