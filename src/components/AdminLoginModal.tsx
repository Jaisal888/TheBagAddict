import React, { useState } from 'react';
import { X, ShieldAlert, Lock, Mail, Eye, EyeOff, Sparkles } from 'lucide-react';

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  highContrast: boolean;
}

export default function AdminLoginModal({
  isOpen,
  onClose,
  onSuccess,
  highContrast
}: AdminLoginModalProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.toLowerCase().trim(), password })
      });

      if (response.ok) {
        onSuccess();
        onClose();
        setEmail('');
        setPassword('');
      } else {
        const data = await response.json();
        setError(data.error || 'Invalid credentials. Please verify the security key details.');
      }
    } catch (err) {
      setError('A connection error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" id="admin-login-modal-overlay">
      
      {/* Modal Card */}
      <div 
        className={`relative w-full max-w-md p-8 border overflow-hidden transition-all duration-300 ${
          highContrast 
            ? 'bg-black text-white border-white' 
            : 'bg-white text-brand-primary border-gray-200 shadow-2xl'
        }`}
        id="admin-login-modal-container"
      >
        
        {/* Editorial Decorative Header */}
        {!highContrast && (
          <>
            <div className="absolute inset-0 z-0 pointer-events-none bg-[radial-gradient(circle_at_50%_0%,rgba(212,175,55,0.06),transparent_50%)]"></div>
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent"></div>
          </>
        )}

        {/* Close Button */}
        <button
          onClick={onClose}
          className={`absolute top-4 right-4 p-1.5 transition-colors border ${
            highContrast
              ? 'border-white text-white hover:bg-white hover:text-black bg-transparent'
              : 'border-gray-150 text-gray-400 hover:text-brand-primary hover:border-gray-300 bg-white'
          }`}
          id="close-login-modal-btn"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="relative z-10 text-center space-y-2 mb-6">
          <div className={`mx-auto w-10 h-10 flex items-center justify-center border ${
            highContrast ? 'border-white text-white' : 'border-[#D4AF37] text-[#D4AF37] bg-amber-50/20'
          }`}>
            <Lock className="w-5 h-5" />
          </div>
          
          <span className="text-[9px] uppercase tracking-[0.3em] font-bold text-[#D4AF37] block">
            Authorized Personnel Only
          </span>
          <h2 className="text-lg font-bold font-display uppercase tracking-wider">
            HQ Admin Gate
          </h2>
          <p className="text-xs text-gray-500 font-sans max-w-xs mx-auto leading-relaxed">
            Please authenticate using your sovereign security key credentials.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 font-sans text-xs">
          
          {error && (
            <div className="flex items-center gap-2 p-3 border border-red-200 bg-red-50 text-red-800 font-semibold rounded-none animate-shake">
              <ShieldAlert className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider block mb-1.5 text-gray-500">
              Admin Email Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                <Mail className="w-4 h-4" />
              </span>
              <input
                type="email"
                required
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`w-full pl-9 pr-3 py-2.5 rounded-none border focus:outline-none focus:border-[#D4AF37] font-sans ${
                  highContrast ? 'bg-black text-white border-white' : 'bg-white border-gray-200 text-brand-primary'
                }`}
                id="login-email-input"
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider block mb-1.5 text-gray-500">
              Security Key Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                <Lock className="w-4 h-4" />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`w-full pl-9 pr-10 py-2.5 rounded-none border focus:outline-none focus:border-[#D4AF37] font-mono ${
                  highContrast ? 'bg-black text-white border-white' : 'bg-white border-gray-200 text-brand-primary'
                }`}
                id="login-password-input"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-brand-primary"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className={`w-full py-3.5 mt-2 font-display text-xs uppercase tracking-widest font-bold rounded-none transition-all duration-300 flex items-center justify-center gap-2 ${
              isSubmitting 
                ? 'bg-neutral-200 text-gray-400 cursor-not-allowed'
                : highContrast
                  ? 'bg-white text-black hover:bg-neutral-200'
                  : 'bg-brand-primary text-white hover:bg-[#D4AF37] hover:text-black shadow-lg'
            }`}
            id="admin-login-submit-btn"
          >
            {isSubmitting ? 'Verifying Sentry Gate...' : 'Authenticate Access'}
          </button>

        </form>

      </div>

    </div>
  );
}
