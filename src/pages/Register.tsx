import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import SEOHead from '../components/SEOHead';
import { absoluteUrl } from '../constants/site';

export default function Register() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signUp } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    try {
      await signUp(email, password);
      navigate('/login');
    } catch (err) {
      setError((err as any).message || 'Failed to register');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-charcoal-dark to-charcoal flex items-center justify-center px-4">
      <SEOHead
        title="Create Account | Realtor Parth"
        description="Create an account on realtorparth.ca."
        url={absoluteUrl('/register')}
        robots="noindex, nofollow"
      />
      <div className="w-full max-w-md glass-card rounded-lg p-8">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center w-12 h-12 bg-bronze rounded-lg mx-auto mb-4">
            <UserPlus className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-charcoal-dark">Create Account</h1>
          <p className="text-charcoal mt-2">The Real Estate Realist Platform</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-charcoal-dark mb-2">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-white/50 border border-charcoal/20 rounded px-4 py-2 text-charcoal-dark placeholder-charcoal-light focus:border-bronze focus:outline-none transition-colors"
              placeholder="your@email.com"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-charcoal-dark mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-white/50 border border-charcoal/20 rounded px-4 py-2 text-charcoal-dark placeholder-charcoal-light focus:border-bronze focus:outline-none transition-colors"
              placeholder="••••••••"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-charcoal-dark mb-2">Confirm Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full bg-white/50 border border-charcoal/20 rounded px-4 py-2 text-charcoal-dark placeholder-charcoal-light focus:border-bronze focus:outline-none transition-colors"
              placeholder="••••••••"
              required
            />
          </div>

          {error && (
            <div className="p-3 bg-red-100 border border-red-300 rounded text-red-800 text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full px-4 py-2 bg-bronze text-[#111827] font-semibold rounded hover:bg-bronze-light disabled:opacity-50 transition-colors"
          >
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-charcoal text-sm mt-6">
          Already have an account?{' '}
          <a href="/login" className="text-bronze hover:text-bronze-dark font-semibold transition-colors">
            Sign in here
          </a>
        </p>
      </div>
    </div>
  );
}
