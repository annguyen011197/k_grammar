import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Save, Key, Shield, AlertCircle } from 'lucide-react';
import PocketBase from 'pocketbase';

const pb = new PocketBase(import.meta.env.VITE_POCKETBASE_URL || 'http://localhost:8090');

export function Settings() {
  const [provider, setProvider] = useState('gemini');
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const records = await pb.collection('settings').getList(1, 1, {
          filter: `user = "${pb.authStore.model?.id}"`,
        });
        if (records.items.length > 0) {
          const settings = records.items[0];
          if (settings.provider) setProvider(settings.provider);
          if (settings.api_key) setApiKey(settings.api_key);
          if (settings.model) setModel(settings.model);
        }
      } catch (err) {
        console.error('Failed to load settings:', err);
      }
    };

    if (pb.authStore.isValid) {
      loadSettings();
    }
  }, []);

  const handleSave = async () => {
    setLoading(true);
    setMessage('');
    
    // Validate: OpenRouter requires model name
    if (provider === 'openrouter' && !model.trim()) {
      setMessage('Model name is required for OpenRouter');
      setLoading(false);
      return;
    }
    
    try {
      const records = await pb.collection('settings').getList(1, 1, {
        filter: `user = "${pb.authStore.model?.id}"`,
      });

      if (records.items.length > 0) {
        // Update existing settings
        await pb.collection('settings').update(records.items[0].id, {
          provider,
          api_key: apiKey,
          model,
        });
      } else {
        // Create new settings
        await pb.collection('settings').create({
          user: pb.authStore.model?.id,
          provider,
          api_key: apiKey,
          model,
        });
      }

      setMessage('Settings saved successfully');
    } catch (err) {
      console.error('Error saving settings:', err);
      setMessage('Error saving settings');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">AI Configuration</h1>
        <p className="text-slate-400">Configure your LLM providers for enhanced grammar checking and deep analysis.</p>
      </header>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-8">
        {/* Provider Selection */}
        <div className="space-y-4">
          <label className="block text-sm font-medium text-slate-300">API Provider</label>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            {['gemini', 'openai', 'anthropic', 'openrouter'].map((p) => (
              <button
                key={p}
                onClick={() => setProvider(p)}
                className={`flex items-center justify-center px-4 py-3 border rounded-lg text-sm font-medium capitalize transition-all ${
                  provider === p
                    ? 'bg-blue-600 border-blue-500 text-white ring-2 ring-blue-500/20'
                    : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* API Key Input */}
        <div className="space-y-4">
          <label className="block text-sm font-medium text-slate-300">API Key</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Key className="h-5 w-5 text-slate-500" />
            </div>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="block w-full pl-10 bg-slate-800 border-slate-700 rounded-lg text-slate-200 focus:ring-blue-500 focus:border-blue-500 sm:text-sm py-2.5 placeholder-slate-500"
              placeholder={`Enter your ${provider} API key`}
            />
          </div>
          <p className="text-xs text-slate-500 flex items-center gap-1">
            <Shield className="w-3 h-3" />
            Your key is stored securely and only used for your requests.
          </p>
        </div>

        {/* Model Selection */}
        <div className="space-y-4">
          <label className="block text-sm font-medium text-slate-300">
            Model {provider === 'openrouter' && <span className="text-red-400">*</span>}
          </label>
          <input
            type="text"
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className={`block w-full bg-slate-800 border-slate-700 rounded-lg text-slate-200 focus:ring-blue-500 focus:border-blue-500 sm:text-sm py-2.5 placeholder-slate-500 ${
              provider === 'openrouter' && !model ? 'border-red-500 focus:border-red-500' : ''
            }`}
            placeholder={
              provider === 'gemini' ? 'gemini-2.0-flash' :
              provider === 'openai' ? 'gpt-4o' :
              provider === 'anthropic' ? 'claude-3-5-sonnet' :
              provider === 'openrouter' ? 'anthropic/claude-3.5-sonnet' :
              'model-name'
            }
          />
          {provider === 'openrouter' && !model && (
            <p className="text-xs text-red-400">Model name is required for OpenRouter</p>
          )}
        </div>

        {/* Save Button */}
        <div className="pt-4 flex items-center justify-between border-t border-slate-800">
          <div className="text-sm">
            {message && (
              <span className={message.includes('success') ? 'text-green-400' : 'text-red-400'}>
                {message}
              </span>
            )}
          </div>
          <button
            onClick={handleSave}
            disabled={loading}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-lg font-medium transition-all disabled:opacity-50"
          >
            {loading ? <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
            Save Changes
          </button>
        </div>
      </div>

      <div className="mt-6 bg-blue-900/20 border border-blue-900/50 rounded-lg p-4 flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-blue-200">
          <p className="font-medium mb-1">Note on API Usage</p>
          <p className="opacity-80">
            By default, application uses a shared Gemini key for demonstration.
            Providing your own key allows for higher rate limits and privacy.
          </p>
        </div>
      </div>
    </div>
  );
}
