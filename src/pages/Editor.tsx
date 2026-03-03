import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, AlertCircle, Sparkles, X, Copy, Loader2 } from 'lucide-react';
import TextareaAutosize from 'react-textarea-autosize';
import { clsx } from 'clsx';
import PocketBase from 'pocketbase';

const pb = new PocketBase(import.meta.env.VITE_POCKETBASE_URL || 'http://localhost:8090');

interface Correction {
  type: 'spelling' | 'grammar' | 'style' | 'wordiness';
  original: string;
  suggestion: string;
  explanation: string;
  position: { start: number; end: number };
}

interface AnalysisResult {
  score: number;
  summary: string;
  stats: {
    critical: number;
    grammar: number;
    style: number;
  };
  corrections: Correction[];
  improved_text: string;
}

export function Editor() {
  const [text, setText] = useState('');
  const [context, setContext] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const handleCheck = async () => {
    if (!text.trim()) return;
    setLoading(true);
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${pb.authStore.token}`,
        },
        body: JSON.stringify({ text, context }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResult(data);
    } catch (error) {
      console.error(error);
      alert(`Failed to analyze text: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const applyCorrection = (correction: Correction) => {
    // Simple replace for now - in a real app, we'd need to track offsets carefully
    // or use the improved_text directly.
    // For this demo, let's just replace the first occurrence or use the improved text if user wants all.
    setText(text.replace(correction.original, correction.suggestion));
    
    // Remove correction from list locally
    if (result) {
      setResult({
        ...result,
        corrections: result.corrections.filter((c) => c !== correction),
      });
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Refine Your Writing with AI Precision</h1>
        <p className="text-slate-400">Paste your text below to analyze grammar, style, and tone in real-time.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Editor */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-slate-900 rounded-xl border border-slate-800 p-4 shadow-sm min-h-[400px] flex flex-col">
            <div className="flex justify-between items-center mb-4 pb-4 border-b border-slate-800">
              <div className="flex gap-2">
                <span className="text-xs font-mono text-slate-500 uppercase tracking-wider">Editor</span>
              </div>
              <div className="flex gap-2 text-slate-400 text-sm">
                <span>{text.split(/\s+/).filter(Boolean).length} words</span>
                <button onClick={() => navigator.clipboard.writeText(text)} className="hover:text-white transition-colors">
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            </div>
            <TextareaAutosize
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type or paste your text here..."
              className="w-full bg-transparent text-slate-200 resize-none focus:outline-none text-lg leading-relaxed flex-1 font-sans"
              minRows={10}
            />
          </div>

          {/* Context Editor */}
          <div className="bg-slate-900 rounded-xl border border-slate-800 p-4 shadow-sm min-h-[150px] flex flex-col">
            <div className="flex justify-between items-center mb-4 pb-4 border-b border-slate-800">
              <div className="flex gap-2">
                <span className="text-xs font-mono text-slate-500 uppercase tracking-wider">Context</span>
                <span className="text-xs text-slate-500">(Optional - helps AI understand your writing better)</span>
              </div>
              <div className="flex gap-2 text-slate-400 text-sm">
                <span>{context.split(/\s+/).filter(Boolean).length} words</span>
                <button onClick={() => navigator.clipboard.writeText(context)} className="hover:text-white transition-colors">
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            </div>
            <TextareaAutosize
              value={context}
              onChange={(e) => setContext(e.target.value)}
              placeholder="Add context about your writing (e.g., target audience, purpose, tone, topic)..."
              className="w-full bg-transparent text-slate-300 resize-none focus:outline-none text-base leading-relaxed flex-1 font-sans"
              minRows={3}
            />
          </div>

          <div className="flex justify-end gap-3">
            <button
              onClick={() => setText('')}
              className="px-4 py-2 text-slate-400 hover:text-white transition-colors text-sm font-medium"
            >
              Clear
            </button>
            {result && (
              <button
                onClick={() => setText(result.improved_text)}
                className="flex items-center gap-2 bg-green-600 hover:bg-green-500 text-white px-6 py-2 rounded-lg font-medium transition-all"
              >
                <Check className="w-4 h-4" />
                Apply All Improvements
              </button>
            )}
            <button
              onClick={handleCheck}
              disabled={loading || !text.trim()}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-lg font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {loading ? 'Analyzing...' : 'Check Text'}
            </button>
          </div>
        </div>

        {/* Sidebar Analysis */}
        <div className="space-y-6">
          {result ? (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              {/* Score Card */}
              <div className="bg-slate-900 p-6 rounded-xl border border-slate-800">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-slate-400 font-medium text-sm uppercase tracking-wider">Content Score</h3>
                  <div className="relative w-16 h-16 flex items-center justify-center">
                    <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 36 36">
                      <path
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none"
                        stroke="#1e293b"
                        strokeWidth="3"
                      />
                      <path
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none"
                        stroke={result.score > 80 ? '#22c55e' : result.score > 50 ? '#eab308' : '#ef4444'}
                        strokeWidth="3"
                        strokeDasharray={`${result.score}, 100`}
                      />
                    </svg>
                    <span className="text-xl font-bold text-white">{result.score}</span>
                  </div>
                </div>
                <p className="text-slate-300 text-sm">{result.summary}</p>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-center">
                  <div className="text-2xl font-bold text-red-500">{result.stats.critical}</div>
                  <div className="text-xs text-slate-500 uppercase mt-1">Critical</div>
                </div>
                <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-center">
                  <div className="text-2xl font-bold text-yellow-500">{result.stats.grammar}</div>
                  <div className="text-xs text-slate-500 uppercase mt-1">Grammar</div>
                </div>
                <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-center">
                  <div className="text-2xl font-bold text-blue-500">{result.stats.style}</div>
                  <div className="text-xs text-slate-500 uppercase mt-1">Style</div>
                </div>
              </div>

              {/* Suggestions List */}
              <div className="space-y-3">
                <h3 className="text-slate-400 font-medium text-sm uppercase tracking-wider mb-2">Suggestions</h3>
                {result.corrections.length === 0 ? (
                  <div className="text-slate-500 text-center py-8">No issues found! Great job.</div>
                ) : (
                  result.corrections.map((correction, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="bg-slate-900 p-4 rounded-xl border border-slate-800 hover:border-slate-700 transition-colors group"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span
                          className={clsx(
                            'text-xs font-bold px-2 py-1 rounded uppercase',
                            correction.type === 'grammar' && 'bg-yellow-500/10 text-yellow-500',
                            correction.type === 'spelling' && 'bg-red-500/10 text-red-500',
                            correction.type === 'style' && 'bg-blue-500/10 text-blue-500',
                            correction.type === 'wordiness' && 'bg-purple-500/10 text-purple-500'
                          )}
                        >
                          {correction.type}
                        </span>
                        <button
                          onClick={() => applyCorrection(correction)}
                          className="text-xs bg-slate-800 hover:bg-blue-600 hover:text-white text-slate-400 px-2 py-1 rounded transition-colors"
                        >
                          Apply
                        </button>
                      </div>
                      <div className="mb-1">
                        <span className="text-red-400 line-through mr-2">{correction.original}</span>
                        <span className="text-green-400 font-medium">{correction.suggestion}</span>
                      </div>
                      <p className="text-xs text-slate-500 mt-2">{correction.explanation}</p>
                    </motion.div>
                  ))
                )}
              </div>
            </motion.div>
          ) : (
            <div className="h-full flex items-center justify-center text-slate-500 text-sm border border-dashed border-slate-800 rounded-xl p-8">
              Analysis results will appear here
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
