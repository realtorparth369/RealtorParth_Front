import { useState } from 'react';
import { Send } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'agent';
  timestamp: Date;
}

export default function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: "Hi! I'm the website assistant for Parth Brahmbhatt, REALTOR® with Diamond Realty & Associates Ltd. How can I help you today?",
      sender: 'agent',
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: input,
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      if (isSupabaseConfigured) {
        await supabase.from('leads').insert({
          email: 'website-visitor@realtorparth.ca',
          chat_summary: input,
          classification_tag: 'unclassified',
        });
      }

      const agentMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: 'Thanks for your message! Parth will review this and get back to you shortly.',
        sender: 'agent',
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, agentMessage]);
    } catch (error) {
      console.error('Error saving lead:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex flex-col ${message.sender === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm shadow-sm ${message.sender === 'user'
                ? 'bg-gradient-to-br from-bronze to-bronze-dark text-white rounded-tr-sm'
                : 'bg-gray-100 text-charcoal-dark rounded-tl-sm border border-gray-200'
                }`}
            >
              {message.text}
            </div>
            <span className="text-[10px] text-gray-400 mt-1 px-1">
              {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        ))}
      </div>

      <form onSubmit={handleSend} className="p-4 bg-white border-t border-gray-100">
        <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-full px-4 py-2 focus-within:ring-2 focus-within:ring-bronze/20 focus-within:border-bronze/50 transition-all">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message..."
            className="flex-1 bg-transparent border-none focus:ring-0 text-sm text-charcoal-dark placeholder-gray-400"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="p-1.5 bg-bronze text-[#111827] rounded-full hover:bg-bronze-light disabled:opacity-50 disabled:hover:bg-bronze transition-colors"
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        <p className="text-[10px] text-center text-gray-400 mt-2">
          Powered by Real Estate Realist AI
        </p>
      </form>
    </div>
  );
}
