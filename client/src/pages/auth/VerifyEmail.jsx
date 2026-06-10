import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/outline';
import api from '../../services/api';
import SEO from '../../components/common/SEO';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const VerifyEmail = () => {
  const { token } = useParams();
  const [status, setStatus] = useState('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const verify = async () => {
      try {
        const { data } = await api.get(`/auth/verify-email/${token}`);
        setStatus('success');
        setMessage(data.message);
      } catch (err) {
        setStatus('error');
        setMessage(err.response?.data?.message || 'Verification failed');
      }
    };
    verify();
  }, [token]);

  return (
    <>
      <SEO title="Verify Email" />
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <div className="card p-8 max-w-md w-full text-center">
          {status === 'loading' && <LoadingSpinner size="lg" />}
          {status === 'success' && (
            <>
              <CheckCircleIcon className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h1 className="text-2xl font-bold mb-2">Email Verified</h1>
              <p className="text-gray-600 dark:text-gray-400 mb-6">{message}</p>
              <Link to="/login" className="btn-primary">Continue to Login</Link>
            </>
          )}
          {status === 'error' && (
            <>
              <XCircleIcon className="w-16 h-16 text-red-500 mx-auto mb-4" />
              <h1 className="text-2xl font-bold mb-2">Verification Failed</h1>
              <p className="text-gray-600 dark:text-gray-400 mb-6">{message}</p>
              <Link to="/" className="btn-primary">Go Home</Link>
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default VerifyEmail;
