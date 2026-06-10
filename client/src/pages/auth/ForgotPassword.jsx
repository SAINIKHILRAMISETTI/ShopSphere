import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import SEO from '../../components/common/SEO';
import toast from 'react-hot-toast';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
      toast.success('Reset link sent to your email');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send reset email');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SEO title="Forgot Password" />
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <h1 className="text-3xl font-bold text-center mb-2">Forgot Password</h1>
          <p className="text-gray-500 text-center mb-8">Enter your email to receive a reset link</p>

          {sent ? (
            <div className="card p-8 text-center">
              <p className="text-green-600 font-medium mb-4">Check your email for the reset link!</p>
              <Link to="/login" className="text-primary-600 hover:underline">Back to Login</Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="card p-8 space-y-5">
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="your@email.com" className="input-field" required />
              <button type="submit" disabled={loading} className="btn-primary w-full py-3">
                {loading ? 'Sending...' : 'Send Reset Link'}
              </button>
              <Link to="/login" className="block text-center text-sm text-primary-600 hover:underline">Back to Login</Link>
            </form>
          )}
        </div>
      </div>
    </>
  );
};

export default ForgotPassword;
