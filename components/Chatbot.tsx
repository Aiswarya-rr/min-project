"use client";

import { useState } from "react";
import { MessageCircle, X, Send } from 'lucide-react';
import { Button } from "./ui/button";
import { Input } from "./ui/input";

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const sendMessage = async () => {
    if (!input.trim()) return;
    const userMessage: Message = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [...messages, userMessage] }),
      });
      const data = await response.json();
      const assistantMessage: Message = { role: 'assistant', content: data.message };
      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Floating Chat Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-8 right-8 z-50 w-16 h-16 rounded-full bg-gradient-to-br from-[#14b8a6] to-[#0d9488] flex items-center justify-center shadow-2xl shadow-teal-500/50 hover:shadow-3xl hover:shadow-teal-500/60 hover:scale-110 transition-all duration-300 animate-pulse"
      >
        {isOpen ? (
          <X className="w-7 h-7 text-white" />
        ) : (
          <MessageCircle className="w-7 h-7 text-white" />
        )}
      </button>

      {/* Chat Panel */}
      {isOpen && (
        <div className="fixed bottom-28 right-8 z-50 w-96 h-[500px] bg-[#0f3535]/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#14b8a6] to-[#0d9488] px-6 py-4 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                <MessageCircle className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-white font-semibold">Health Assistant</h3>
                <p className="text-white/70 text-xs">Online now</p>
              </div>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 p-6 overflow-y-auto" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
            {messages.length === 0 && (
              <>
                {/* Bot Message */}
                <div className="flex items-start space-x-3 mb-4">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#14b8a6] to-[#0d9488] flex items-center justify-center flex-shrink-0">
                    <MessageCircle className="w-4 h-4 text-white" />
                  </div>
                  <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl rounded-tl-none px-4 py-3 max-w-[80%]">
                    <p className="text-white/90 text-sm">
                      Hi! How can I help you today?
                    </p>
                    <span className="text-white/40 text-xs mt-1 block">Just now</span>
                  </div>
                </div>

                {/* Example Options */}
                <div className="space-y-2 mt-6">
                  <p className="text-white/60 text-xs mb-3">Quick actions:</p>
                  <button className="w-full text-left px-4 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white/90 text-sm transition-colors">
                    📅 Book an appointment
                  </button>
                  <button className="w-full text-left px-4 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white/90 text-sm transition-colors">
                    🩺 Find a doctor
                  </button>
                  <button className="w-full text-left px-4 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white/90 text-sm transition-colors">
                    📋 View my reports
                  </button>
                </div>
              </>
            )}
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex items-start space-x-3 mb-4 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                {msg.role === 'assistant' && (
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#14b8a6] to-[#0d9488] flex items-center justify-center flex-shrink-0">
                    <MessageCircle className="w-4 h-4 text-white" />
                  </div>
                )}
                <div className={`backdrop-blur-sm border border-white/10 rounded-xl px-4 py-3 max-w-[80%] ${msg.role === 'user' ? 'bg-white/10 rounded-br-none' : 'bg-white/5 rounded-tl-none'}`}>
                  <p className="text-white/90 text-sm">
                    {msg.content}
                  </p>
                  <span className="text-white/40 text-xs mt-1 block">Just now</span>
                </div>
                {msg.role === 'user' && (
                  <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                    <span className="text-white text-sm">U</span>
                  </div>
                )}
              </div>
            ))}
            {isLoading && (
              <div className="flex items-start space-x-3 mb-4">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#14b8a6] to-[#0d9488] flex items-center justify-center flex-shrink-0">
                  <MessageCircle className="w-4 h-4 text-white" />
                </div>
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl rounded-tl-none px-4 py-3 max-w-[80%]">
                  <p className="text-white/90 text-sm">
                    Typing...
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Input Area */}
          <div className="p-4 border-t border-white/10">
            <div className="flex items-center space-x-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                placeholder="Type your message..."
                className="flex-1 px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-[#14b8a6] transition-colors"
              />
              <button
                onClick={sendMessage}
                disabled={isLoading}
                className="p-3 rounded-xl bg-gradient-to-br from-[#14b8a6] to-[#0d9488] text-white hover:shadow-lg hover:shadow-teal-500/50 transition-all disabled:opacity-50"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
