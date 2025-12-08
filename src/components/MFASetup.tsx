import React, { useState } from 'react';
import { QrCode, Key, Check, AlertCircle, RefreshCw } from 'lucide-react';
import { setupMFA, verifyMFA } from '../services/api';

interface MFASetupProps {
  onComplete: () => void;
}

export const MFASetup: React.FC<MFASetupProps> = ({ onComplete }) => {
  const [step, setStep] = useState<'initial' | 'verify' | 'success'>('initial');
  const [qrCode, setQrCode] = useState<string>('');
  const [secret, setSecret] = useState<string>('');
  const [token, setToken] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [instructions, setInstructions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const handleSetup = async () => {
    try {
      setIsLoading(true);
      setError('');
      const data = await setupMFA('user@example.com');
      setQrCode(data.qr_code);
      setSecret(data.secret);
      setInstructions(data.setup_instructions);
      setStep('verify');
      setRetryCount(0);
    } catch (err) {
      setError('Failed to connect to the server. Please try again.');
      setRetryCount(prev => prev + 1);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerify = async () => {
    try {
      setIsLoading(true);
      setError('');
      const isValid = await verifyMFA(token, secret);
      if (isValid) {
        setStep('success');
        setTimeout(() => {
          onComplete();
        }, 1200); // brief success state
      } else {
        setError('Invalid code. Please try again.');
      }
    } catch (err) {
      setError('Failed to verify code. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <Key className="text-blue-600" />
        <span>Setup Two-Factor Authentication</span>
      </h2>

      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-100 text-red-700 rounded-md">
          <div className="flex items-center gap-2 mb-2">
            <AlertCircle size={18} />
            <span className="font-medium">Error</span>
          </div>
          <p className="text-sm">{error}</p>
          {retryCount > 0 && (
            <button
              onClick={handleSetup}
              className="mt-2 text-sm text-red-700 hover:text-red-800 flex items-center gap-1"
            >
              <RefreshCw size={14} />
              <span>Retry connection</span>
            </button>
          )}
        </div>
      )}

      {step === 'initial' && (
        <div>
          <p className="text-gray-600 mb-6">
            Enhance your account security by setting up two-factor authentication.
          </p>
          <button
            onClick={handleSetup}
            disabled={isLoading}
            className={`w-full py-2 px-4 rounded-md text-white font-medium flex items-center justify-center gap-2
              ${isLoading ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'}`}
          >
            {isLoading ? (
              <>
                <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full" />
                <span>Setting up...</span>
              </>
            ) : (
              <>
                <QrCode size={20} />
                <span>Begin Setup</span>
              </>
            )}
          </button>
        </div>
      )}

      {step === 'verify' && (
        <div>
          {qrCode && (
            <div className="mb-6">
              <div className="bg-gray-50 p-4 rounded-lg mb-4">
                <img
                  src={`data:image/png;base64,${qrCode}`}
                  alt="QR Code"
                  className="mx-auto"
                />
              </div>
              <div className="text-sm text-gray-600 mb-4">
                <p className="font-medium mb-2">Manual entry code:</p>
                <code className="bg-gray-100 px-2 py-1 rounded select-all">{secret}</code>
              </div>
              <div className="space-y-2">
                {instructions.map((instruction, index) => (
                  <p key={index} className="text-sm text-gray-600 flex items-start gap-2">
                    <span className="text-blue-600 flex-shrink-0">•</span>
                    <span>{instruction}</span>
                  </p>
                ))}
              </div>
            </div>
          )}

          {/* THIS IS THE MISSING INPUT FIELD! */}
          <div className="space-y-4">
            <div>
              <label htmlFor="token" className="block text-sm font-medium text-gray-700 mb-1">
                Enter 6-digit code
              </label>
              <input
                type="text"
                id="token"
                value={token}
                onChange={(e) => setToken(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                placeholder="000000"
                maxLength={6}
                autoComplete="one-time-code"
                inputMode="numeric"
              />
            </div>

            <button
              onClick={handleVerify}
              disabled={isLoading || token.length !== 6}
              className={`w-full py-2 px-4 rounded-md text-white font-medium flex items-center justify-center gap-2
                ${isLoading || token.length !== 6 ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'}`}
            >
              {isLoading ? (
                <>
                  <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full" />
                  <span>Verifying...</span>
                </>
              ) : (
                <>
                  <Check size={20} />
                  <span>Verify Code</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {step === 'success' && (
        <div className="flex flex-col items-center justify-center py-8">
          <Check size={48} className="text-green-600 mb-4" />
          <p className="text-lg font-semibold text-green-700">2FA setup complete!</p>
        </div>
      )}
    </div>
  );
};
