import { useState } from 'react';
import { Send, Sparkles } from 'lucide-react';
import { sendConciergeMessage } from '../services/aiConciergeService';

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

interface Props {
  onBack: () => void;
}

const quickPrompts = [
  'Plan 7 days luxury tour',
  'Halal family trip',
  'Best hotels near Sigiriya',
  'Vehicle with chauffeur',
];

export default function AIChatScreen({ onBack }: Props) {
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      text: 'Welcome to Ceylon AI Concierge. I can help you plan luxury routes, hotels, vehicles, halal-friendly stops, and private tours in Sri Lanka.',
    },
  ]);

  const sendMessage = async (text: string) => {
    const clean = text.trim();
    if (!clean || isThinking) return;

    const nextMessages: ChatMessage[] = [...messages, { role: 'user', text: clean }];
    setMessages(nextMessages);
    setInput('');
    setIsThinking(true);

    try {
      const response = await sendConciergeMessage(nextMessages.map((message) => ({
        role: message.role,
        content: message.text,
      })));

      const suggestions = response.suggestions?.length ? `\n\nNext: ${response.suggestions.join(' · ')}` : '';
      setMessages((current) => [...current, { role: 'assistant', text: `${response.message}${suggestions}` }]);
    } catch (error) {
      console.error('AI concierge failed', error);
      setMessages((current) => [...current, { role: 'assistant', text: 'I could not generate a response now. Please try again with a shorter travel request.' }]);
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <div className="flex h-full flex-col bg-bg-deep px-6 pt-14 pb-6">
      <button onClick={onBack} className="mb-5 w-fit rounded-full border border-white/10 bg-black/40 px-4 py-2 text-sm text-white/80">
        Back
      </button>

      <div className="luxury-card luxury-border gold-luxury-glow mb-5 rounded-[2rem] p-5">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gold/15 text-gold">
          <Sparkles size={22} />
        </div>
        <p className="cinzel text-[10px] uppercase tracking-[0.3em] text-gold">AI Concierge</p>
        <h1 className="serif-heading mt-2 text-3xl font-bold text-white">Ask your travel expert</h1>
        <p className="mt-3 text-xs leading-5 text-white/45">Local AI preview now. Gemini can be connected later through Firebase Functions.</p>
      </div>

      <div className="no-scrollbar flex-1 space-y-4 overflow-y-auto pb-4">
        {messages.map((message, index) => (
          <div key={index} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[82%] whitespace-pre-line rounded-[1.4rem] px-4 py-3 text-sm leading-6 ${message.role === 'user' ? 'bg-gold text-black' : 'luxury-card text-white/75'}`}>
              {message.text}
            </div>
          </div>
        ))}
        {isThinking && <div className="luxury-card w-fit rounded-[1.4rem] px-4 py-3 text-sm text-gold">AI concierge is planning...</div>}
      </div>

      <div className="mb-4 flex gap-2 overflow-x-auto no-scrollbar">
        {quickPrompts.map((prompt) => (
          <button key={prompt} onClick={() => { void sendMessage(prompt); }} className="shrink-0 rounded-full border border-gold/20 bg-gold/10 px-4 py-2 text-xs text-gold">
            {prompt}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-2">
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => { if (event.key === 'Enter') void sendMessage(input); }}
          placeholder="Ask about hotels, routes, vehicles..."
          className="flex-1 bg-transparent px-3 text-sm text-white outline-none placeholder:text-white/30"
        />
        <button disabled={isThinking} onClick={() => { void sendMessage(input); }} className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold text-black disabled:opacity-50">
          <Send size={18} />
        </button>
      </div>
    </div>
  );
}
