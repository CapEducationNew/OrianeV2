import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// API health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Gemini AI Chat Proxy for ORIANE Assistant (Orientation & Education in Benin)
app.post("/api/ai-chat", async (req, res) => {
  try {
    const { message, history } = req.body;
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({ 
        error: "Clé API Gemini non configurée sur le serveur. Veuillez configurer GEMINI_API_KEY dans les secrets." 
      });
    }

    const ai = new GoogleGenAI({ apiKey });
    
    // System instruction for ORIANE expert orientation chatbot
    const systemInstruction = `Tu es ORIANE Assistant, l'intelligence artificielle officielle de la plateforme ORIANE (Système d'Orientation et de Pilotage Hybride Intégré pour l'Éducation au Bénin, piloté par la DDESTFP-Atlantique et le Ministère de l'Enseignement Secondaire, Technique et de la Formation Professionnelle).
    Tu aides les élèves, parents et enseignants à s'orienter dans les filières de l'enseignement technique et professionnel (ex: Séries F, G, Agroalimentaire, Bâtiment et Travaux Publics, Électrotechnique, etc.) ainsi que dans les lycées techniques du Bénin (Lycée Technique de Cotonou, Lycée Technique Coulibaly, Lycée Technique d'Abomey-Calavi, Lycée Technique d'Allada, etc.).
    Réponds de manière professionnelle, claire, courtoise, rigoureuse et adaptée au contexte institutionnel éducatif du Bénin. Sois précis sur les conditions d'accès, les débouchés et les contacts des DDESTFP.`;

    const chatHistory = (history || []).map((h: { role: string; content: string }) => ({
      role: h.role === 'user' ? 'user' : 'model',
      parts: [{ text: h.content }]
    }));

    // Using gemini-2.5-flash as standard recommended model
    const chat = ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction,
        temperature: 0.3,
      },
      history: chatHistory
    });

    const result = await chat.sendMessage({ message });
    res.json({ response: result.text });

  } catch (error: any) {
    console.error("Erreur Gemini AI:", error);
    res.status(500).json({ error: error.message || "Erreur interne du serveur lors de la communication avec l'assistant IA." });
  }
});

// RAG & Intelligent Answer API for ORIANE (Concours & Lycée ASBA knowledge base)
app.post("/api/rag-answer", async (req, res) => {
  try {
    const { query } = req.body;
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({ 
        error: "Clé API Gemini non configurée sur le serveur. Veuillez configurer GEMINI_API_KEY dans les secrets." 
      });
    }

    const ai = new GoogleGenAI({ apiKey });
    
    const ragContext = `
    Tu es l'assistant intelligent expert de la plateforme ORIANE et du Ministère de l'Enseignement Secondaire, Technique et de la Formation Professionnelle (MESTFP) du Bénin.
    Voici la base de connaissances officielle (RAG) pour répondre aux usagers (élèves, parents, comme M. Yves-Tall) :
    
    1. CONCOURS D'ENTRÉE DANS LES LYCÉES TECHNIQUES PUBLICS (LTC Cotonou, LTP Abomey-Calavi, LT Allada, LTP Porto-Novo, etc.) :
       - Dates de dépôt des dossiers : Du 1er au 25 août 2026 dans les DDESTFP.
       - Dates des épreuves écrites : 8 et 9 septembre 2026.
       - Pièces à fournir : 
         * Extrait d'acte de naissance légalisé
         * Fiche d'inscription officielle (disponible sur ORIANE ou au guichet DDESTFP)
         * Relevé de notes de la classe de 3ème ou bulletin du BEPC
         * Quittance de versement des frais de concours (2 000 FCFA au Trésor Public / compte MESTFP)
       - Matières de composition : Mathématiques (Coefficient 3), Français (Coefficient 2), Physique-Chimie-Technologie - PCT (Coefficient 3).
       - Filières ouvertes (Séries) :
         * Industrielles : F1 (Construction Mécanique), F2 (Électronique), F3 (Électrotechnique), F4 (Génie Civil / BTP).
         * Tertiaires : G1 (Techniques de Secrétariat), G2 (Techniques Quantitatives de Gestion / Comptabilité), G3 (Techniques Commerciales).

    2. LYCÉE PRIVÉ D'ENSEIGNEMENT TECHNIQUE ET PROFESSIONNEL "ASBA" D'AKASSATO (Département de l'Atlantique) :
       - Rôle & Statut : Établissement partenaire agréé par le MESTFP, idéal en alternative ou en cas de non-admission au concours public, ou pour un parcours en alternance de qualité.
       - Filières ouvertes : F3 (Électrotechnique), F4 (Génie Civil), G2 (Comptabilité et Gestion), Informatique de Gestion.
       - Scolarité & Frais : Entre 120 000 FCFA et 180 000 FCFA par an selon la série (possibilité d'échelonnement en 3 tranches validé par la DDESTFP Atlantique).
       - Pièces pour l'inscription : Acte de naissance, bulletins de la classe de 4ème et 3ème (ou relevé BEPC), 2 photos d'identité, frais d'inscription (10 000 FCFA) et premier versement de scolarité.

    Instructions :
    Réponds de manière claire, structurée, extrêmement professionnelle, courtoise et institutionnelle. Intègre précisément toutes les informations demandées par l'usager (dates, pièces, matières, filières, Lycée ASBA, scolarité). Utilise le format markdown avec des puces pour une lisibilité parfaite sur WhatsApp Pro.
    `;

    const model = 'gemini-2.5-flash';
    const response = await ai.models.generateContent({
      model,
      contents: [
        { role: 'user', parts: [{ text: `${ragContext}\n\nQuestion de l'usager : "${query}"\n\nFournis une réponse professionnelle complète et détaillée :` }] }
      ],
      config: {
        temperature: 0.2
      }
    });

    res.json({ response: response.text });
  } catch (error: any) {
    console.error("Erreur RAG API:", error);
    res.status(500).json({ error: error.message || "Erreur interne lors de la génération de la réponse RAG." });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Serveur ORIANE démarré sur http://localhost:${PORT}`);
  });
}

startServer();
