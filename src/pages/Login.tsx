import { useState } from 'react';
import { LogIn, Eye, EyeOff } from 'lucide-react';
import axios from 'axios';
import SEOHead from '../components/SEOHead';
import { absoluteUrl } from '../constants/site';

const API_URL = 'https://realtorparth.ca';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await axios.post(`${API_URL}/api/login`, {
        id: email,
        password
      });

      if (res.status === 200) {
        localStorage.setItem('adminEmail', email);
        window.location.href = '/admin';
      }
    } catch (err: any) {
      console.error('Login error:', err);

      setError(
        err?.response?.data?.message ||
        'Invalid email or password'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-charcoal-dark to-charcoal flex items-center justify-center px-4">
      <SEOHead
        title="Admin Login | Realtor Parth"
        description="Admin login for realtorparth.ca."
        url={absoluteUrl('/login')}
        robots="noindex, nofollow"
      />
      <div className="w-full max-w-md glass-card rounded-lg p-8">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center w-12 h-12 bg-bronze rounded-lg mx-auto mb-4">
            <LogIn className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-charcoal-dark">Admin Login</h1>
          <p className="text-charcoal mt-2">The Real Estate Realist Platform</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">

          {/* EMAIL */}
          <div>
            <label className="block text-sm font-semibold text-charcoal-dark mb-2">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="hello@realtorparth.ca"
              required
              className="w-full bg-white/50 border border-charcoal/20 rounded px-4 py-2 text-charcoal-dark placeholder-charcoal-light focus:border-bronze focus:outline-none transition-colors"
            />
          </div>

          {/* PASSWORD WITH EYE */}
          <div className="relative">
            <label className="block text-sm font-semibold text-charcoal-dark mb-2">
              Password
            </label>

            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="w-full pr-10 bg-white/50 border border-charcoal/20 rounded px-4 py-2 text-charcoal-dark placeholder-charcoal-light focus:border-bronze focus:outline-none transition-colors"
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-9 text-charcoal-light hover:text-charcoal-dark"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {/* ERROR */}
          {error && (
            <div className="p-3 bg-red-100 border border-red-300 rounded text-red-800 text-sm">
              {error}
            </div>
          )}

          {/* SUBMIT */}
          <button
            type="submit"
            disabled={loading}
            className="w-full px-4 py-2 bg-bronze text-[#111827] font-semibold rounded hover:bg-bronze-light disabled:opacity-50 transition-colors"
          >
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>

        </form>
      </div>
    </div>
  );
}
