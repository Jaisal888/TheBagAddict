import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, MessageCircle, X, Send, RefreshCw, User, HelpCircle } from 'lucide-react';

interface Message {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: Date;
}

interface AiAssistantChatProps {
  highContrast: boolean;
}

export default function AiAssistantChat({ highContrast }: AiAssistantChatProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'msg-init',
      sender: 'assistant',
      text: "Welcome to The Bag Addict, connoisseur. I am your personal AI Style Concierge. May I help you find the perfect carrypiece for your daily commutes, global travels, or rugged outdoor adventures today?",
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    const userMessage: Message = {
      id: `msg-user-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: textToSend })
      });

      if (response.ok) {
        const data = await response.json();
        const assistantMessage: Message = {
          id: `msg-asst-${Date.now()}`,
          sender: 'assistant',
          text: data.reply || "I apologize, but I'm having difficulty connecting to my luxury databases.",
          timestamp: new Date()
        };
        setMessages(prev => [...prev, assistantMessage]);
      } else {
        throw new Error('Chat failure');
      }
    } catch (err) {
      const errorMessage: Message = {
        id: `msg-err-${Date.now()}`,
        sender: 'assistant',
        text: "I do apologize. A connection issue occurred. Rest assured, our craft remains secure. Please try prompting me once more.",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendMessage(inputValue);
  };

  return (
    <div className="fixed bottom-6 right-6 z-40 font-sans" id="ai-shopping-advisor">
      
      {/* Floating Launcher Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className={`flex items-center gap-2 px-5 py-3.5 rounded-full shadow-2xl transition-all hover:scale-105 active:scale-95 group ${
            highContrast
              ? 'bg-white text-black border-2 border-black'
              : 'bg-brand-primary text-white hover:bg-brand-accent hover:text-brand-primary'
          }`}
          id="ai-chat-launcher"
        >
          <Sparkles className="w-5 h-5 text-brand-accent animate-pulse group-hover:rotate-12 transition-transform" />
          <span className="text-xs uppercase font-display font-semibold tracking-widest">AI Concierge</span>
        </button>
      )}

      {/* Expanded Advisor Chatbox */}
      {isOpen && (
        <div className={`w-[360px] sm:w-[400px] h-[520px] rounded-3xl shadow-2xl flex flex-col overflow-hidden border transition-all ${
          highContrast ? 'bg-black border-white text-white' : 'bg-white border-gray-150 text-brand-primary'
        }`} id="ai-chatbox-container">
          
          {/* Header */}
          <div className="p-4 border-b flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-full bg-brand-accent/20">
                <Sparkles className="w-4 h-4 text-brand-accent animate-spin-slow" />
              </div>
              <div>
                <h3 className="text-xs font-bold uppercase tracking-widest font-display">
                  AI Style Concierge
                </h3>
                <span className="text-[9px] opacity-50 font-semibold block uppercase tracking-wider">Powered by Gemini 3.5</span>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-full hover:bg-gray-100 text-gray-400 hover:text-brand-primary transition-colors"
              id="close-ai-chat-btn"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages list */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4" id="ai-chat-messages-scrollable">
            {messages.map(msg => (
              <div
                key={msg.id}
                className={`flex gap-2.5 max-w-[85%] ${
                  msg.sender === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'
                }`}
              >
                {/* Avatar icon */}
                <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 border ${
                  msg.sender === 'user'
                    ? 'bg-neutral-100 text-brand-primary'
                    : 'bg-brand-primary text-white border-brand-accent/30'
                }`}>
                  {msg.sender === 'user' ? <User className="w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5 text-brand-accent" />}
                </div>

                {/* Bubble message */}
                <div className={`p-3 rounded-2xl text-xs leading-relaxed ${
                  msg.sender === 'user'
                    ? (highContrast ? 'bg-neutral-800 text-white' : 'bg-brand-secondary text-brand-primary font-medium')
                    : (highContrast ? 'bg-black border border-white text-white font-light' : 'bg-brand-primary text-white font-light')
                }`}>
                  <p>{msg.text}</p>
                  <span className="text-[8px] opacity-40 block mt-1 font-mono">
                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            ))}

            {/* AI Streaming indicator */}
            {isLoading && (
              <div className="flex gap-2.5 max-w-[85%] mr-auto">
                <div className="w-7 h-7 rounded-full bg-brand-primary text-white flex items-center justify-center">
                  <RefreshCw className="w-3.5 h-3.5 text-brand-accent animate-spin" />
                </div>
                <div className="bg-brand-primary text-white p-3 rounded-2xl text-xs flex items-center gap-1.5">
                  <span className="font-light">Consulting databases</span>
                  <span className="flex gap-1">
                    <span className="w-1 h-1 bg-white rounded-full animate-bounce delay-100" />
                    <span className="w-1 h-1 bg-white rounded-full animate-bounce delay-200" />
                    <span className="w-1 h-1 bg-white rounded-full animate-bounce delay-300" />
                  </span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Advisory preset pills */}
          {messages.length < 4 && (
            <div className="px-4 pb-2 pt-1 flex flex-wrap gap-1.5" id="ai-chat-preset-questions">
              {[
                "Suggest a waterproof commute rucksack",
                "Do you have genuine leather?",
                "What discounts coupons are active?"
              ].map(q => (
                <button
                  key={q}
                  onClick={() => handleSendMessage(q)}
                  className={`text-[9px] font-semibold uppercase tracking-wider py-1.5 px-2.5 rounded-lg border text-left transition-colors ${
                    highContrast 
                      ? 'border-white bg-black text-white hover:bg-neutral-900' 
                      : 'border-gray-150 bg-white hover:border-brand-accent hover:text-brand-accent'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Form input */}
          <form onSubmit={handleFormSubmit} className="p-3.5 border-t flex gap-2" id="ai-chat-input-form">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask about materials, weights, coupons..."
              className={`flex-1 p-2.5 text-xs rounded-xl border focus:outline-none focus:ring-1 ${
                highContrast 
                  ? 'bg-black text-white border-white focus:ring-white' 
                  : 'bg-brand-secondary text-brand-primary focus:ring-brand-accent'
              }`}
            />
            <button
              type="submit"
              disabled={isLoading || !inputValue.trim()}
              className={`p-2.5 rounded-xl border flex items-center justify-center transition-all ${
                highContrast
                  ? 'bg-white text-black border-white'
                  : 'bg-brand-primary text-white hover:bg-brand-accent hover:text-brand-primary'
              }`}
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

        </div>
      )}

    </div>
  );
}
