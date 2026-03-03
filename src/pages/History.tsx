import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Clock, CheckCircle, AlertTriangle, FileText, ChevronRight } from 'lucide-react';
import { clsx } from 'clsx';
import PocketBase from 'pocketbase';

const pb = new PocketBase(import.meta.env.VITE_POCKETBASE_URL || 'http://localhost:8090');

interface HistoryItem {
  id: string;
  original_text: string;
  analysis_json: any;
  created: string;
}

export function History() {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const records = await pb.collection('history').getList(1, 50, {
          sort: '-created',
        });
        setHistory(records.items as unknown as HistoryItem[]);
      } catch (err) {
        console.error('Failed to load history:', err);
      } finally {
        setLoading(false);
      }
    };

    if (pb.authStore.isValid) {
      loadHistory();
    }
  }, []);

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <header className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Request History</h1>
          <p className="text-slate-400">Review and manage your previous grammar checks.</p>
        </div>
        <button className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg font-medium transition-colors">
          + New Check
        </button>
      </header>

      {loading ? (
        <div className="text-center py-12 text-slate-500">Loading history...</div>
      ) : history.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-slate-800 rounded-xl">
          <FileText className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-slate-300">No history yet</h3>
          <p className="text-slate-500 mt-2">Start checking your text to see history here.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {history.map((item, idx) => {
            const analysis = item.analysis_json;
            const score = analysis.score || 0;
            const isGood = score > 80;

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="bg-slate-900 border border-slate-800 rounded-xl p-6 hover:border-slate-700 transition-all group cursor-pointer"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <span
                      className={clsx(
                        'text-xs font-bold px-2 py-1 rounded uppercase',
                        isGood ? 'bg-green-500/10 text-green-500' : 'bg-yellow-500/10 text-yellow-500'
                      )}
                    >
                      {isGood ? 'Good' : 'Needs Work'}
                    </span>
                    <div className="flex items-center text-slate-500 text-xs gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(item.created).toLocaleString()}
                    </div>
                  </div>
                  <div className="text-slate-400 group-hover:text-white transition-colors">
                    <ChevronRight className="w-5 h-5" />
                  </div>
                </div>

                <p className="text-slate-300 mb-4 line-clamp-2 font-serif italic text-lg">
                  "{item.original_text}"
                </p>

                <div className="flex items-center gap-6 text-sm">
                  <div className={clsx('flex items-center gap-2', isGood ? 'text-green-400' : 'text-yellow-400')}>
                    {isGood ? <CheckCircle className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                    <span>{score}/100 Score</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-400">
                    <FileText className="w-4 h-4" />
                    <span>{item.original_text.split(/\s+/).length} Words</span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
