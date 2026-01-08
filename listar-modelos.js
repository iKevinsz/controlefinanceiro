// listar-modelos.js
require('dotenv').config();

async function listar() {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    console.error("ERRO: Chave não encontrada no .env");
    return;
  }

  console.log("Consultando API do Google para listar modelos disponíveis...");
  
  // Faz uma requisição direta sem usar a biblioteca (SDK) para isolar o problema
  const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${key}`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    if (data.error) {
      console.error("ERRO DA API:", data.error.message);
    } else {
      console.log("\n✅ SUCESSO! Modelos disponíveis para sua chave:");
      // Filtra apenas modelos que geram texto (chat)
      const chatModels = data.models.filter(m => m.supportedGenerationMethods.includes("generateContent"));
      
      chatModels.forEach(model => {
        console.log(`- ${model.name.replace('models/', '')}`);
      });
      
      console.log("\nCopie um dos nomes acima (ex: gemini-1.5-flash) e coloque no seu arquivo teste-gemini.js");
    }
  } catch (err) {
    console.error("Erro de conexão:", err);
  }
}

listar();