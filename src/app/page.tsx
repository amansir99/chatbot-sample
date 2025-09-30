"use client";

import { useState, useRef, useEffect } from "react";
import { MdLightMode, MdDarkMode } from "react-icons/md"; // Import icons

interface Message {
  sender: "user" | "bot";
  text: string;
  timestamp: string; // Add timestamp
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
    { sender: "bot", text: "Hi! I am SmartChat. How can I help you today?", timestamp: new Date().toLocaleTimeString() }, // Add timestamp
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false); // Add loading state
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [theme, setTheme] = useState("light"); // Add theme state

  useEffect(() => {
    // Check local storage for theme preference
    const savedTheme = localStorage.getItem("theme") || "light";
    setTheme(savedTheme);
    document.body.classList.add(savedTheme); // Apply initial theme class
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
    localStorage.setItem("theme", newTheme); // Save theme preference
    document.body.classList.remove(theme); // Remove old theme class
    document.body.classList.add(newTheme); // Add new theme class
  };

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMessage: Message = { sender: "user", text: input, timestamp: new Date().toLocaleTimeString() }; // Add timestamp
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true); // Set loading to true
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: input }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        { sender: "bot", text: data.reply || data.error || "Sorry, I couldn't understand that.", timestamp: new Date().toLocaleTimeString() } as Message, // Add timestamp
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { sender: "bot", text: "Sorry, there was an error contacting the AI.", timestamp: new Date().toLocaleTimeString() } as Message, // Add timestamp
      ]);
    } finally {
      setIsLoading(false); // Set loading to false
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") handleSend();
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background text-foreground p-4">
      <div className="w-full max-w-sm md:max-w-md lg:max-w-lg xl:max-w-xl bg-white dark:bg-zinc-900 rounded-xl shadow-lg flex flex-col h-[70vh] border border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-200 dark:border-zinc-800">
          <span className="text-xl font-bold tracking-tight text-blue-600 dark:text-blue-400">SmartChat</span>
          <button onClick={toggleTheme} className="p-1 rounded-full hover:bg-zinc-200 dark:hover:bg-zinc-700">
            {theme === "light" ? <MdDarkMode size={24} /> : <MdLightMode size={24} />}
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`px-4 py-2 rounded-2xl max-w-[85%] text-sm shadow-md ${
                  msg.sender === "user"
                    ? "bg-blue-500 text-white rounded-br-none"
                    : "bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 rounded-bl-none"
                }`}
              >
                {msg.sender === "bot" ? formatBotMessage(msg.text) : msg.text}
                <div className={`text-xs mt-1 ${msg.sender === "user" ? "text-blue-200" : "text-zinc-500 dark:text-zinc-400"}`}>
                  {msg.timestamp}
                </div>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
        <div className="p-4 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900">
          <div className="flex gap-2">
            <input
              className="flex-1 px-4 py-2 rounded-2xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-100 focus:outline-none focus:ring-2 focus:ring-blue-400"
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
              disabled={!input.trim() || isLoading} // Disable button when loading
            >
              {isLoading ? "Sending..." : "Send"} {/* Change button text when loading */}
            </button>
          </div>
          {isLoading && ( // Show loading indicator
            <div className="flex justify-center mt-2">
              <div className="w-4 h-4 border-2 border-blue-500 border-b-transparent rounded-full animate-spin"></div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
