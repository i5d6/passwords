import { useState } from 'react';
import { Shield, AlertTriangle, CheckCircle, Eye, EyeOff, Search } from 'lucide-react';

function App() {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    breached: boolean;
    count?: number;
  } | null>(null);

  const checkPassword = async () => {
    if (!password) return;

    setLoading(true);
    setResult(null);

    try {
      const encoder = new TextEncoder();
      const data = encoder.encode(password);
      const hashBuffer = await crypto.subtle.digest('SHA-1', data);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase();

      const prefix = hashHex.substring(0, 5);
      const suffix = hashHex.substring(5);

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/check-password`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ prefix, suffix }),
        }
      );

      const data_result = await response.json();
      setResult(data_result);
    } catch (error) {
      console.error('Error checking password:', error);
      alert('Failed to check password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    checkPassword();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center mb-4">
              <Shield className="w-16 h-16 text-blue-400" />
            </div>
            <h1 className="text-4xl font-bold text-white mb-3">WebSat</h1>
            <p className="text-slate-300 text-lg">
              Check if your password has been compromised in a data breach
            </p>
          </div>

          <div className="bg-slate-800 rounded-lg shadow-xl p-8 border border-slate-700">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-slate-300 mb-2">
                  Enter Password to Check
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter your password"
                    autoComplete="off"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-300 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={!password || loading}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-medium py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Checking...
                  </>
                ) : (
                  <>
                    <Search className="w-5 h-5" />
                    Check Password
                  </>
                )}
              </button>
            </form>

            {result && (
              <div className={`mt-6 p-4 rounded-lg border ${
                result.breached
                  ? 'bg-red-900/20 border-red-500/50'
                  : 'bg-green-900/20 border-green-500/50'
              }`}>
                <div className="flex items-start gap-3">
                  {result.breached ? (
                    <AlertTriangle className="w-6 h-6 text-red-400 flex-shrink-0 mt-0.5" />
                  ) : (
                    <CheckCircle className="w-6 h-6 text-green-400 flex-shrink-0 mt-0.5" />
                  )}
                  <div>
                    <h3 className={`font-semibold mb-1 ${
                      result.breached ? 'text-red-400' : 'text-green-400'
                    }`}>
                      {result.breached ? 'Password Compromised!' : 'Password Safe'}
                    </h3>
                    <p className="text-slate-300 text-sm">
                      {result.breached ? (
                        <>
                          This password has been seen <strong>{result.count?.toLocaleString()}</strong> times in data breaches.
                          You should change it immediately if you're using it anywhere.
                        </>
                      ) : (
                        'This password has not been found in any known data breaches. However, always use strong, unique passwords.'
                      )}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="mt-8 bg-slate-800/50 rounded-lg p-6 border border-slate-700">
            <h2 className="text-white font-semibold mb-3 flex items-center gap-2">
              <Shield className="w-5 h-5 text-blue-400" />
              How It Works
            </h2>
            <ul className="space-y-2 text-slate-300 text-sm">
              <li className="flex items-start gap-2">
                <span className="text-blue-400 mt-1">•</span>
                <span>Your password is hashed locally in your browser using SHA-1</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-400 mt-1">•</span>
                <span>Only the first 5 characters of the hash are sent to check against the database</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-400 mt-1">•</span>
                <span>Your actual password never leaves your device</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-400 mt-1">•</span>
                <span>Uses k-anonymity to protect your privacy</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
