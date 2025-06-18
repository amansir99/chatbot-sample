"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";

interface Message {
  sender: "user" | "bot";
  text: string;
}

const formatBotMessage = (text: string) => {
  const lines = text.split('\n');
  return (
    <div> {/* Use a div as a wrapper instead of a fragment for now */}
      {lines.map((line, index) => {
        if (line.trim().startsWith('*') && !line.trim().endsWith('**')) {
          // Handle list items (lines starting with * but not ending with **)
          return <li key={index} className="ml-4 list-disc">{line.trim().substring(1).trim()}</li>;
        } else if (line.trim().startsWith('**') && line.trim().endsWith('**')) {
          // Handle sub-section titles (lines starting and ending with **)
          const title = line.trim().substring(2, line.trim().length - 2).trim();
          return <p key={index}><strong>{title}</strong></p>;
        }
        else {
          // Handle bolding for other lines (text enclosed in *...*)
          const formattedLine = line.replace(/\*(.*?)\*/g, '<strong>$1</strong>');
          return <p key={index} dangerouslySetInnerHTML={{ __html: formattedLine }} />;
        }
      })}
    </div>
  );
};

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([
    { sender: "bot", text: "Hi! I am SmartChat. How can I help you today?" },
  ]);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMessage: Message = { sender: "user", text: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: input }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        { sender: "bot", text: data.reply || data.error || "Sorry, I couldn't understand that." } as Message,
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { sender: "bot", text: "Sorry, there was an error contacting the AI." } as Message,
      ]);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") handleSend();
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background text-foreground p-4">
      <div className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-xl shadow-lg flex flex-col h-[70vh] border border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center justify-center py-4 border-b border-zinc-200 dark:border-zinc-800">
          <span className="text-xl font-bold tracking-tight text-blue-600 dark:text-blue-400">SmartChat</span>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`px-4 py-2 rounded-2xl max-w-[80%] text-sm shadow-md ${
                  msg.sender === "user"
                    ? "bg-blue-500 text-white rounded-br-none"
                    : "bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 rounded-bl-none"
                }`}
              >
                {msg.sender === "bot" ? formatBotMessage(msg.text) : msg.text}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
        <div className="p-4 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900">
          <div className="flex gap-2">
            <input
              className="flex-1 px-4 py-2 rounded-2xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-400"
              type="text"
              placeholder="Type your message..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              autoFocus
            />
            <button
              className="px-4 py-2 rounded-2xl bg-blue-500 text-white font-semibold hover:bg-blue-600 transition disabled:opacity-50"
              onClick={handleSend}
              disabled={!input.trim()}
            >
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
