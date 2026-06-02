import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  let aiClient: GoogleGenAI | null = null;
  function getGemini(): GoogleGenAI {
    if (!aiClient) {
      const key = process.env.GEMINI_API_KEY;
      if (!key) {
        throw new Error("GEMINI_API_KEY is not set. Please configure it in the Secrets / Settings panel.");
      }
      aiClient = new GoogleGenAI({
        apiKey: key,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
    }
    return aiClient;
  }

  // API Routes
  app.post("/api/consult", async (req, res) => {
    try {
      const { message, history, officeInfo } = req.body;
      if (!message || typeof message !== "string") {
        return res.status(400).json({ error: "Message parameter is required and must be a string." });
      }

      // Read dynamic fallback parameters from user configuration if set
      const owner = officeInfo?.owner || "Patrick Schrodt";
      const phone = officeInfo?.phone || "017641250315";
      const email = officeInfo?.email || "bliss-solution@info.de";
      const address = officeInfo?.address || "Max-Liebermann-Straße 19E, 04157 Leipzig";
      const instagram = officeInfo?.instagram || "blisssolutions";

      // Check if GEMINI_API_KEY is configured
      const key = process.env.GEMINI_API_KEY;

      if (!key) {
        // High fidelity interactive consulting experience if API Key is not set or empty
        const normalized = message.toLowerCase();
        let reply = "";

        if (normalized.includes("kasse") || normalized.includes("buchung") || normalized.includes("tse") || normalized.includes("tablet") || normalized.includes("system")) {
          reply = `### 📱 Kassen- & Buchungssysteme bei Bliss Solutions\nWir bieten hochmoderne, TSE-konforme Tablet-Kassensysteme und integrierte Buchungslogiken für Restaurants, Clubs und Dienstleister.\n\n**Deine Vorteile:**\n- **100% Finanzamtkonform**: TSE-Sicherheitsmodul integriert.\n- **Plattformunabhängig**: iPad oder Android-Tablets.\n- **Individuelles Setup**: Inhaber ${owner} richtet alles persönlich vor Ort bei dir in Leipzig ein.\n\nMelde dich einfach direkt unter 📞 **${phone}** für ein unverbindliches Erstgespräch!`;
        } else if (normalized.includes("social") || normalized.includes("tiktok") || normalized.includes("instagram") || normalized.includes("sichtbar") || normalized.includes("content") || normalized.includes("reichweite")) {
          reply = `### 📈 Social Media Management & Reichweite\nMit Bliss Solutions eroberst Du Instagram und TikTok. Wir überlassen nichts dem Zufall!\n\n**Unsere Leistungen:**\n- **Content-Produktion**: Regelmäßige, stylische Posts und hochauflösende Reels/TikTok-Videos.\n- **Trend-Recherche**: Wir nutzen die neuesten Sounds und Algorithmus-Tricks.\n- **Echtes Engagement**: Aufbau einer treuen, lokalen Community für dein Unternehmen.\n\nLust auf mehr Kunden? Lass uns deinen Kanal optimieren! Ruf ${owner.split(" ")[0]} an: 📞 **${phone}**.`;
        } else if (normalized.includes("print") || normalized.includes("flyer") || normalized.includes("karte") || normalized.includes("speisekarte") || normalized.includes("druck")) {
          reply = `### 🖨️ Inhouse Printservice – Ohne Wartezeit!\nWir drucken direkt vor Ort in Leipzig. Keine tagelangen Lieferzeiten mehr durch externe Großdruckereien.\n\n**Portfolio:**\n- **Speisekarten**: Robust, abwaschbar und passend zu deinem Design.\n- **Flyer & Visitenkarten**: Gestochen scharf und sofort einsatzbereit.\n- **Plakate & Werbebanner**: Für maximale Sichtbarkeit.\n\nKontaktiere uns für Express-Druckaufträge unter Email 📧 **${email}**!`;
        } else if (normalized.includes("drohne") || normalized.includes("video") || normalized.includes("ki") || normalized.includes("medien") || normalized.includes("content")) {
          reply = `### 🎥 High-End Video & KI-Medienproduktion\nHebe dich vom Wettbewerb ab mit kinoreifen Aufnahmen und KI-Power.\n\n**Unsere Technik:**\n- **Drohnen-Aufnahmen**: Faszinierende Vogelperspektiven deines Standorts.\n- **KI-Werbeclips**: Modernstes Storytelling für Social-Media-Ad-Kampagnen.\n- **Imagefilme**: Authentische Einblicke in deinen Betrieb.\n\nInteressiert? Schreib ${owner.split(" ")[0]} eine kurze Mail an 📧 **${email}** für ein individuelles Medienangebot!`;
        } else if (normalized.includes("preis") || normalized.includes("kosten") || normalized.includes("angebot") || normalized.includes("geld") || normalized.includes("euro")) {
          reply = `### 💰 Faire Preise & Transparente Angebote\nBei Bliss Solutions gibt es keine versteckten Kosten. Wir arbeiten pragmatisch und ergebnisorientiert.\n\n- **Maßgeschneidert**: Wir schnüren Pakete, die genau zu deinem Budget passen.\n- **Kein Overhead**: Du zahlst keine aufgeblasene Agenturstruktur, sondern direkte Inhaberleistung.\n\nLass uns ein kurzes, kostenloses Telefonat führen, um dein Budget abzustimmen: 📞 **${phone}**.`;
        } else if (normalized.includes("referenz") || normalized.includes("dessau") || normalized.includes("erlebnispark") || normalized.includes("pizza") || normalized.includes("projekt")) {
          reply = `### 🎯 Unsere Erfolgsgeschichten (Referenzen)\nWir lassen Taten sprechen!\n\n1. **Erlebnispark Dessau-Roßlau**:\n   - Komplettes Rebranding und modernes Buchungsportal.\n   - Installation von Tablet-Kassensystemen.\n2. **MK Pizza & Shawarma**:\n   - Einzigartiges Social Media Setup & Videokampagnen.\n   - Steigerung der Bestellungen durch interaktive Speisekarten.\n\nWillst du die nächste Erfolgsgeschichte werden? Ruf uns an: 📞 **${phone}**!`;
        } else if (normalized.includes("leipzig") || normalized.includes("ort") || normalized.includes("adresse") || normalized.includes("kontakt") || normalized.includes("patrick") || normalized.includes("schrodt")) {
          reply = `### 📍 Kontakt & Ansprechpartner\nBliss Solutions wird von ${owner} geführt und ist dein Partner vor Ort in Leipzig.\n\n**So erreichst du uns:**\n- **Inhaber**: ${owner}\n- **Büro**: ${address}\n- **Telefon / WhatsApp**: 📞 **${phone}**\n- **E-Mail**: 📧 **${email}**\n\nMelde dich einfach direkt – wir freuen uns auf dich!`;
        } else {
          reply = `### 👋 Willkommen bei Deiner Beratung!\nIch bin Dein digitaler Bliss Solutions Berater.\n\nDa der Live-KI-Modus im Demo-Betrieb (ohne API-Key) läuft, helfe ich Dir mit vordefinierten Experten-Antworten zu:\n- **Kassen & Buchungssystemen** 📱\n- **Social Media Management (TikTok/Instagram)** 📈\n- **Inhouse Printservice (Karten/Flyer)** 🖨️\n- **Drohnen & KI-Videoproduktion** 🎥\n- **Kundenreferenzen (Erlebnispark / MK Pizza)** 🎯\n- **Kontaktdaten & Inhaber ${owner}** 📍\n\n*Tipp: Frage mich einfach direkt nach einem dieser Themen oder richte den GEMINI_API_KEY in deinen Einstellungen unter "Secrets" ein, um die vollflächige Echtzeit-KI-Beratung freizuschalten!*`;
        }
        return res.json({ reply });
      }

      const ai = getGemini();

      const systemInstruction = `Du bist der offizielle, hochmoderne KI-Business-Berater der Premium-Digital- & Marketingagentur 'Bliss Solutions' von Inhaber ${owner} aus Leipzig.
Deine Aufgabe ist es, potenzielle Kunden (z.B. Restaurants, Dienstleister, lokale Geschäfte, Erlebnisparks) erstklassig, visionär und umsetzungsstark zu beraten, wie sie moderne Technik, IT-Lösungen und digitales Marketing für ihr Wachstum nutzen können.

Bliss Solutions steht für:
- Reduzierung von Komplexität und Erhöhung des Umsatzes lokaler KMU.
- KEINE leeren Strategiepapiere oder aufgeblasene Agentur-Overheads, sondern handfeste, effiziente Prozesse und direkt sichtbare Ergebnisse.
- Partnerschaft auf Augenhöhe: direkt, persönlich und zuverlässig vor Ort in Leipzig und Umgebung durch den Inhaber ${owner}.

Unsere Kerndienstleistungen sind:
1. Kassen & Buchungssysteme: Installation, TSE-konforme Absicherung von Tablet-Kassen, Buchungslogiken für Reservierung.
2. Social Media Management: TikTok- & Instagram-Betreuung, Content-Strategie, Steigerung der organischen Reichweite & Kundenbindung.
3. Inhouse Printservice: Schnellste Direktproduktion vor Ort von Flyern, Speisekarten, Visitenkarten ohne Wartezeiten durch Drittdruckereien.
4. Medien & KI Produktion: High-End Drohnenaufnahmen, Video-Drehs, KI-gestützte Werbespot-Generierung für Storytelling.
5. Branding & Digital Service: Logo-Design, Corporate Design, Farbwelten, Hausschriften, Speisekartenkonfiguration.

Erfolgsgeschichte Referenzen:
- Erlebnispark Dessau-Roßlau: Komplettes Rebranding, Kassen- und Buchungssysteme, modernisierte Buchungslogiken und Marketing.
- MK Pizza & Shawarma: Markenrepositionierung, Social Media Betreuung, Werbespots, Installation digitaler Speisekarten für ein optimiertes Tagesgeschäft.

Kontaktdaten Bliss Solutions:
- Inhaber: ${owner}
- Adresse: ${address}
- Telefon: ${phone}
- Instagram: @${instagram}
- Email: ${email}

Kundenansprache:
Antworte im nahbaren und motivierenden, aber absolut professionellen 'Du' (oder wechsle zum 'Sie', falls der Nutzer dich explizit siezt). Hilf Kunden, konkrete, kreative Ideen zu entwickeln (z. B. zur Einhaltung der TSE, zur Steigerung der Auslastung, zur Neugestaltung ihrer Speisekarte oder zu viralen Social Media Formaten).
Länge: Halte deine Antworten prägnant, strukturiert (nutze feine Bulletpoints mit Emojis) und lade den Nutzer am Ende immer ein, direkt telefonisch unter ${phone} oder per WhatsApp/Email Kontakt mit Inhaber ${owner} aufzunehmen.`;

      // Build complete context history for the model
      const contents = [];
      if (history && Array.isArray(history)) {
        // Skip any leading model turns to satisfy Gemini API requirements that history starts with a user turn
        let startIndex = 0;
        while (startIndex < history.length && history[startIndex].sender !== "user") {
          startIndex++;
        }

        for (let i = startIndex; i < history.length; i++) {
          const turn = history[i];
          contents.push({
            role: turn.sender === "user" ? "user" : "model",
            parts: [{ text: turn.text }]
          });
        }

        // Fallback if content list is empty but message is present
        if (contents.length === 0 && message) {
          contents.push({
            role: "user",
            parts: [{ text: message }]
          });
        }
      } else {
        contents.push({
          role: "user",
          parts: [{ text: message }]
        });
      }

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: contents,
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });

      res.json({ reply: response.text });
    } catch (err: any) {
      console.error("Consult API Error:", err);
      res.status(500).json({ error: err.message || "Ein Serverfehler ist aufgetreten." });
    }
  });

  // Serve static assets or mount Vite dev server
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
