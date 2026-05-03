import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, Send, Sparkles, Loader2, X, MessageSquare, Zap, AlertTriangle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { getAppliances, calculateStats, APPLIANCE_TYPES, COST_PER_KWH } from '@/lib/types';

const GEMINI_MODEL = 'gemini-1.5-flash';

async function callGemini(prompt: string, apiKey: string): Promise<string> {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.7, maxOutputTokens: 2048 },
      }),
    }
  );
  if (!res.ok) throw new Error(`Gemini API error: ${res.status}`);
  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text || 'No response generated.';
}

function buildDataSummary() {
  const appliances = getAppliances();
  if (appliances.length === 0) return null;

  let totalKwh = 0, totalCost = 0, totalCo2 = 0;
  const details = appliances.map(a => {
    const s = calculateStats(a);
    totalKwh += s.monthlyKwh;
    totalCost += s.monthlyCost;
    totalCo2 += s.co2Emissions;
    const type = APPLIANCE_TYPES.find(t => t.value === a.name);
    return `- ${type?.label || a.name}: ${a.quantity} units, ${a.powerWatts}W, ${a.hoursPerDay}h/day, ${a.daysPerMonth} days/mo, Room: ${a.room}, Dept: ${a.department}, Monthly kWh: ${s.monthlyKwh.toFixed(1)}`;
  });

  return `Campus Energy Data Summary:
Total Monthly Consumption: ${totalKwh.toFixed(1)} kWh
Total Monthly Cost: ₹${totalCost.toFixed(0)}
Total CO₂ Emissions: ${totalCo2.toFixed(1)} kg

Appliance Details:
${details.join('\n')}`;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const AIInsights = () => {
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('gemini-api-key') || '');
  const [keyInput, setKeyInput] = useState('');
  const [insights, setInsights] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const saveKey = () => {
    localStorage.setItem('gemini-api-key', keyInput);
    setApiKey(keyInput);
  };

  const getInsights = async () => {
    const summary = buildDataSummary();
    if (!summary || !apiKey) return;
    setLoading(true);
    try {
      const prompt = `You are an energy efficiency expert for college campuses (SDG 7). Analyze this energy consumption data and provide:

1. **Key Findings** - Top 3 observations about energy usage patterns
2. **Anomalies** - Any unusual consumption patterns detected
3. **Quick Wins** - Immediate actions to reduce energy (no cost)
4. **Investment Recommendations** - Medium/long term improvements with estimated ROI
5. **Environmental Impact** - CO₂ reduction potential and sustainability score

${summary}

Format with markdown. Be specific with numbers and percentages.`;

      const result = await callGemini(prompt, apiKey);
      setInsights(result);
    } catch (e: any) {
      setInsights(`Error: ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  const sendChat = async () => {
    if (!chatInput.trim() || !apiKey) return;
    const summary = buildDataSummary();
    const userMsg: Message = { role: 'user', content: chatInput };
    setMessages(prev => [...prev, userMsg]);
    setChatInput('');
    setChatLoading(true);

    try {
      const history = messages.map(m => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`).join('\n');
      const prompt = `You are an AI energy advisor for college campuses. Answer questions about energy optimization based on this data:

${summary || 'No appliance data available yet.'}

Conversation history:
${history}

User: ${chatInput}

Provide helpful, specific answers. Use numbers when possible. Format with markdown.`;

      const result = await callGemini(prompt, apiKey);
      setMessages(prev => [...prev, { role: 'assistant', content: result }]);
    } catch (e: any) {
      setMessages(prev => [...prev, { role: 'assistant', content: `Error: ${e.message}` }]);
    } finally {
      setChatLoading(false);
    }
  };

  const suggestedQuestions = [
    "Why is Computer Lab A consuming so much?",
    "What should I prioritize first?",
    "How much will solar panels save?",
    "What's the ROI of switching to LED lights?",
  ];

  if (!apiKey) {
    return (
      <div className="p-8">
        <div className="max-w-lg mx-auto glass-card p-8">
          <Bot className="w-10 h-10 text-primary mb-4" />
          <h2 className="text-lg font-semibold text-foreground mb-2">Connect Gemini API</h2>
          <p className="text-sm text-muted-foreground mb-4">Enter your Google Gemini API key to enable AI-powered energy insights.</p>
          <div className="flex gap-2">
            <input
              type="password"
              value={keyInput}
              onChange={e => setKeyInput(e.target.value)}
              placeholder="AIzaSy..."
              className="flex-1 bg-secondary/50 border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            />
            <button onClick={saveKey} className="glow-button !px-4 !py-2 text-sm">Save</button>
          </div>
          <p className="text-xs text-muted-foreground mt-3">
            Get a free key at <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener" className="text-primary hover:underline">Google AI Studio</a>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-3">
            <Bot className="w-6 h-6 text-primary" />
            AI Energy Insights
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Powered by Google Gemini</p>
        </motion.div>

        {/* Get Insights Button */}
        <motion.div className="glass-card p-6 mb-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-foreground">Comprehensive Analysis</h3>
              <p className="text-xs text-muted-foreground mt-1">AI analyzes your campus energy data and provides actionable insights</p>
            </div>
            <button
              onClick={getInsights}
              disabled={loading}
              className="glow-button flex items-center gap-2 !px-6 !py-2.5 text-sm disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {loading ? 'Analyzing...' : '🤖 Get AI Insights'}
            </button>
          </div>
        </motion.div>

        {/* Insights Display */}
        <AnimatePresence>
          {insights && (
            <motion.div
              className="glass-card p-6 mb-6"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <div className="prose prose-sm prose-invert max-w-none [&_h1]:text-foreground [&_h2]:text-foreground [&_h3]:text-foreground [&_strong]:text-foreground [&_p]:text-muted-foreground [&_li]:text-muted-foreground [&_a]:text-primary">
                <ReactMarkdown>{insights}</ReactMarkdown>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* API Key Management */}
        <div className="glass-card p-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <AlertTriangle className="w-3 h-3" />
            API key stored locally
          </div>
          <button
            onClick={() => { localStorage.removeItem('gemini-api-key'); setApiKey(''); }}
            className="text-xs text-destructive hover:underline"
          >
            Remove API Key
          </button>
        </div>
      </div>

      {/* Floating Chatbot */}
      <div className="fixed bottom-6 right-6 z-50">
        <AnimatePresence>
          {chatOpen && (
            <motion.div
              className="absolute bottom-16 right-0 w-96 h-[500px] glass-card border border-border flex flex-col overflow-hidden"
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
            >
              {/* Chat Header */}
              <div className="p-4 border-b border-border flex items-center justify-between bg-card/80">
                <div className="flex items-center gap-2">
                  <Bot className="w-4 h-4 text-primary" />
                  <span className="text-sm font-semibold text-foreground">Energy Advisor</span>
                </div>
                <button onClick={() => setChatOpen(false)} className="text-muted-foreground hover:text-foreground">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.length === 0 && (
                  <div className="space-y-2">
                    <p className="text-xs text-muted-foreground mb-3">Try asking:</p>
                    {suggestedQuestions.map((q, i) => (
                      <button
                        key={i}
                        onClick={() => { setChatInput(q); }}
                        className="block w-full text-left text-xs p-2 rounded-lg bg-secondary/30 text-muted-foreground hover:bg-secondary/50 hover:text-foreground transition-colors"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                )}
                {messages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] rounded-xl px-3 py-2 text-xs ${
                      msg.role === 'user'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-secondary/50 text-foreground'
                    }`}>
                      {msg.role === 'assistant' ? (
                        <div className="prose prose-xs prose-invert max-w-none [&_p]:text-foreground [&_p]:text-xs [&_li]:text-xs [&_strong]:text-foreground">
                          <ReactMarkdown>{msg.content}</ReactMarkdown>
                        </div>
                      ) : msg.content}
                    </div>
                  </div>
                ))}
                {chatLoading && (
                  <div className="flex justify-start">
                    <div className="bg-secondary/50 rounded-xl px-3 py-2">
                      <Loader2 className="w-3 h-3 animate-spin text-primary" />
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Input */}
              <div className="p-3 border-t border-border">
                <div className="flex gap-2">
                  <input
                    value={chatInput}
                    onChange={e => setChatInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && sendChat()}
                    placeholder="Ask about energy..."
                    className="flex-1 bg-secondary/30 border border-border rounded-lg px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                  <button onClick={sendChat} disabled={chatLoading} className="p-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
                    <Send className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          onClick={() => setChatOpen(!chatOpen)}
          className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-lg shadow-primary/30 hover:shadow-primary/50 transition-shadow"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
        >
          {chatOpen ? <X className="w-5 h-5" /> : <MessageSquare className="w-5 h-5" />}
        </motion.button>
      </div>
    </div>
  );
};

export default AIInsights;
