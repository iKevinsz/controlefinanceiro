require('dotenv').config();
const { GoogleGenerativeAI } = require("@google/generative-ai");

async function teste() {
  console.log("Teste de chave iniciada...");

  if (!process.env.GEMINI_API_KEY) {
    console.error("ERRO: A variável GEMINI_API_KEY não foi encontrada no .env");
    return;
  }

  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    
    // ATUALIZADO: Usando um modelo que apareceu na sua lista
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = "Diga 'Olá, funcionou!' se você estiver me ouvindo.";
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    console.log("SUCESSO! Resposta da IA:");
    console.log(text);

  } catch (error) {
    console.error("ERRO ao conectar com a API:");
    console.error(error);
  }
}

teste();