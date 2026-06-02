import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Send, Bot, Sparkles, User, Loader2, Phone, HelpCircle, Check, ArrowRight, RotateCcw } from "lucide-react";
import { ChatMessage } from "../types";

const SUGGESTIONS = [
  "Wie erhalte ich ein neues Kassensystem?",
  "Ich brauche TikTok & Instagram Sichtbarkeit",
  "Wie schnell druckt euer Inhouse Printservice?",
  "Erzähl mir vom Erlebnispark-Projekt"
];

export default function AIConsultant() {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem("bliss_ai_messages");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // Fallback
      }
    }
    return [
      {
        sender: "assistant",
        text: "Hallo! Ich bin der digitale Berater von Bliss Solutions. 🚀 Wie kann ich Dir oder Deinem Geschäft heute helfen, Prozesse zu automatisieren, Kassen abzusichern oder mehr Kunden anzuziehen?",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ];
  });
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem("bliss_ai_messages", JSON.stringify(messages));
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleReset = () => {
    const initialMsg: ChatMessage = {
      sender: "assistant",
      text: "Hallo! Ich bin der digitale Berater von Bliss Solutions. 🚀 Wie kann ich Dir oder Deinem Geschäft heute helfen, Prozesse zu automatisieren, Kassen abzusichern oder mehr Kunden anzuziehen?",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages([initialMsg]);
    localStorage.removeItem("bliss_ai_messages");
  };

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      sender: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInput("");
    setIsLoading(true);

    try {
      const savedInfo = localStorage.getItem("bliss_office_info");
      let currentOfficeInfo = null;
      if (savedInfo) {
        try {
          currentOfficeInfo = JSON.parse(savedInfo);
        } catch (e) {}
      }

      const response = await fetch("/api/consult", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          message: textToSend,
          history: updatedMessages.map(m => ({
            sender: m.sender,
            text: m.text
          })),
          officeInfo: currentOfficeInfo
        }),
      });

      if (!response.ok) {
        throw new Error("Netzwerkfehler beim Kontaktieren des Beraters.");
      }

      const data = await response.json();
      const botMsg: ChatMessage = {
        sender: "assistant",
        text: data.reply || "Ich konnte leider keine Antwort generieren.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        sender: "assistant",
        text: `⚠️ Entschuldigung, es gab eine Störung bei der Anfrage: ${err.message || "Unbekannter Fehler"}. Du kannst uns auch direkt unter 017641250315 anrufen!`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  // Safe and super simple markdown formatter to format output text beautifully
  const formatText = (text: string) => {
    return text.split("\n").map((line, idx) => {
      // Bold text processing **text** => <strong>text</strong>
      let formattedLine = line;
      const boldRegex = /\*\*(.*?)\*\*/g;
      
      // Inline bullets replacement or numbers
      const isBullet = line.trim().startsWith("-") || line.trim().startsWith("•");
      const cleanLine = isBullet ? line.trim().substring(1).trim() : line;

      // Replace bold
      const parts = [];
      let lastIndex = 0;
      let match;
      while ((match = boldRegex.exec(cleanLine)) !== null) {
        if (match.index > lastIndex) {
          parts.push(cleanLine.substring(lastIndex, match.index));
        }
        parts.push(<strong key={match.index} className="text-brand-cyan font-semibold">{match[1]}</strong>);
        lastIndex = boldRegex.lastIndex;
      }
      if (lastIndex < cleanLine.length) {
        parts.push(cleanLine.substring(lastIndex));
      }

      const lineContent = parts.length > 0 ? parts : cleanLine;

      if (isBullet) {
        return (
          <li key={idx} className="flex items-start space-x-2 my-1 text-sm text-gray-300">
            <span className="text-brand-cyan text-xs mt-1.5">•</span>
            <span>{lineContent}</span>
          </li>
        );
      }

      // Check if title (starts with ### or ##)
      if (line.trim().startsWith("###")) {
        return (
          <h4 key={idx} className="text-brand-cyan font-display font-semibold mt-4 mb-2 text-base">
            {line.replace("###", "").trim()}
          </h4>
        );
      }
      if (line.trim().startsWith("##")) {
        return (
          <h3 key={idx} className="text-brand-cyan font-display font-semibold mt-4 mb-2 text-lg">
            {line.replace("##", "").trim()}
          </h3>
        );
      }

      if (line.trim() === "") {
        return <div key={idx} className="h-2" />;
      }

      return (
        <p key={idx} className="text-sm leading-relaxed text-gray-200 mb-2">
          {lineContent}
        </p>
      );
    });
  };

  return (
    <div className="bg-[#0c0f17] border border-gray-800 rounded-2xl glow-card overflow-hidden h-[540px] flex flex-col relative">
      {/* Consult Top Frame */}
      <div className="bg-gradient-to-r from-brand-muted to-[#0c0f17] p-4 border-b border-gray-800 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-xl bg-brand-cyan/10 flex items-center justify-center border border-brand-cyan/20">
              <Bot className="w-5 h-5 text-brand-cyan" />
            </div>
            <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-[#0c0f17] rounded-full animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="font-display font-medium text-white text-sm">Bliss AI Advisor</h3>
              <span className="bg-brand-cyan/10 text-brand-cyan text-[10px] uppercase tracking-wider font-mono px-1.5 py-0.5 rounded">Digital Twin</span>
            </div>
            <p className="text-xs text-gray-400">Pragmatisch & Lösungsorientiert</p>
          </div>
        </div>
        <div className="flex items-center space-x-3 text-xs text-gray-400">
          <div className="hidden sm:flex items-center space-x-2">
            <div className="w-2 h-2 rounded-full bg-brand-cyan animate-ping" />
            <span>Direkte Leipzig API</span>
          </div>
          {messages.length > 1 && (
            <button
              onClick={handleReset}
              className="px-2.5 py-1 text-gray-400 hover:text-brand-cyan bg-brand-muted hover:bg-brand-muted/80 border border-gray-800 rounded-lg flex items-center space-x-1.5 transition duration-200 cursor-pointer active:scale-95"
              title="Chat zurücksetzen"
            >
              <RotateCcw className="w-3 h-3" />
              <span className="text-[10px] uppercase font-mono tracking-wider font-semibold">Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Suggestion Quick Chips */}
      {messages.length === 1 && (
        <div className="p-3 bg-brand-dark/50 border-b border-gray-800/50 flex flex-wrap gap-2">
          {SUGGESTIONS.map((s, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(s)}
              className="text-xs bg-brand-muted hover:bg-brand-muted/80 text-gray-300 hover:text-brand-cyan border border-gray-800 rounded-full px-3 py-1 transition duration-200 flex items-center space-x-1 cursor-pointer"
            >
              <Sparkles className="w-3 h-3 text-brand-cyan" />
              <span>{s}</span>
            </button>
          ))}
        </div>
      )}

      {/* Messages Output Area */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-gradient-to-b from-[#0c0f17] to-brand-dark/60">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`flex ${m.sender === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`flex items-start space-x-2.5 max-w-[85%] ${
                m.sender === "user" ? "flex-row-reverse space-x-reverse" : "flex-row"
              }`}
            >
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${
                  m.sender === "user"
                    ? "bg-brand-cyan/20 border-brand-cyan/30 text-brand-cyan"
                    : "bg-brand-muted border-gray-800 text-gray-300"
                }`}
              >
                {m.sender === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4 text-brand-cyan" />}
              </div>
              <div>
                <div
                  className={`p-3.5 rounded-2xl ${
                    m.sender === "user"
                      ? "bg-brand-cyan/10 border border-brand-cyan/20 text-white rounded-tr-none"
                      : "bg-brand-muted/70 border border-gray-800 text-gray-100 rounded-tl-none"
                  }`}
                >
                  {m.sender === "user" ? (
                    <p className="text-sm whitespace-pre-wrap leading-relaxed">{m.text}</p>
                  ) : (
                    <div>{formatText(m.text)}</div>
                  )}
                </div>
                <div
                  className={`text-[10px] text-gray-500 mt-1 flex items-center ${
                    m.sender === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <span>{m.timestamp}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="flex items-start space-x-2.5 max-w-[85%]">
              <div className="w-8 h-8 rounded-lg bg-brand-muted border border-gray-800 flex items-center justify-center shrink-0 text-brand-cyan">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-brand-muted/50 border border-gray-800/50 p-4 rounded-2xl rounded-tl-none flex flex-col space-y-2.5 min-w-[220px]">
                <div className="flex items-center space-x-3">
                  {/* Staggered high-fidelity wave bars representing dynamic thinking process */}
                  <div className="flex items-end space-x-1 h-6 select-none">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <motion.div
                        key={i}
                        className="w-[3px] bg-brand-cyan rounded-full shadow-[0_0_8px_rgba(0,240,255,0.4)]"
                        animate={{
                          height: ["6px", "20px", "6px"],
                        }}
                        transition={{
                          duration: 1.1,
                          repeat: Infinity,
                          ease: "easeInOut",
                          delay: (i - 1) * 0.15,
                        }}
                      />
                    ))}
                  </div>
                  <span className="text-[11px] text-brand-cyan font-mono uppercase tracking-wider animate-pulse">Denkprozess aktiv</span>
                </div>
                <span className="text-xs text-gray-400 font-sans font-light">Bliss AI berechnet optimale Lösung...</span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Box */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend(input);
        }}
        className="p-3 bg-brand-dark border-t border-gray-800 flex items-center space-x-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Fragen zu Kassen, DSGVO, Social Media, Preisen..."
          className="flex-1 bg-brand-muted/50 text-white placeholder-gray-500 text-sm border border-gray-800 rounded-xl px-4 py-2.5 focus:outline-none focus:border-brand-cyan transition duration-200"
          disabled={isLoading}
        />
        <button
          type="submit"
          className="bg-brand-cyan text-brand-dark font-medium h-10 w-10 rounded-xl flex items-center justify-center hover:bg-[#33f3ff] active:scale-95 transition-all cursor-pointer disabled:opacity-50"
          disabled={!input.trim() || isLoading}
        >
          <Send className="w-4.5 h-4.5" />
        </button>
      </form>
    </div>
  );
}
