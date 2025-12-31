
import React, { useState } from 'react';
import { LicenseService } from '../services/database';
import { UserRole } from '../types';

interface AuthScreenProps {
  onAuthSuccess: (role: UserRole, key: string) => void;
}

const AuthScreen: React.FC<AuthScreenProps> = ({ onAuthSuccess }) => {
  const [key, setKey] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const validation = await LicenseService.validateKey(key);
      if (validation === 'admin') {
        onAuthSuccess('admin', key);
      } else if (validation === 'user') {
        onAuthSuccess('user', key);
      } else {
        setError('License key không hợp lệ hoặc đã hết hạn.');
        setIsSubmitting(false);
      }
    } catch (err) {
      setError('Lỗi kết nối máy chủ. Vui lòng thử lại.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600 rounded-full blur-[120px]"></div>
      </div>

      <div className="max-w-md w-full animate-fade-in relative z-10">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-600 rounded-3xl shadow-2xl mb-6 transform rotate-12">
            <i className="fas fa-pen-nib text-3xl text-white"></i>
          </div>
          <h1 className="text-4xl font-black text-white tracking-tighter mb-2 uppercase">Writer Studio</h1>
          <p className="text-slate-400 font-medium tracking-tight">Cloud Content Infrastructure</p>
        </div>

        <div className="bg-slate-900/50 backdrop-blur-xl p-8 rounded-3xl border border-white/10 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">
                Access License Key
              </label>
              <div className="relative">
                <input
                  type="password"
                  autoFocus
                  className="w-full bg-slate-950/50 border-2 border-slate-800 p-4 rounded-xl text-white placeholder-slate-600 focus:ring-2 focus:ring-blue-500 outline-none transition-all font-mono"
                  placeholder="Nhập mã bản quyền..."
                  value={key}
                  onChange={(e) => setKey(e.target.value)}
                  disabled={isSubmitting}
                />
                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-700">
                  <i className="fas fa-key"></i>
                </div>
              </div>
              {error && (
                <p className="text-red-400 text-xs mt-3 font-bold flex items-center gap-2 animate-pulse">
                  <i className="fas fa-exclamation-triangle"></i> {error}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting || !key}
              className={`w-full py-4 rounded-xl font-black uppercase tracking-widest transition-all ${
                isSubmitting || !key
                  ? 'bg-slate-800 text-slate-600 cursor-not-allowed'
                  : 'bg-blue-600 text-white hover:bg-blue-500 shadow-lg shadow-blue-900/40 active:scale-95'
              }`}
            >
              {isSubmitting ? (
                <i className="fas fa-spinner fa-spin text-xl"></i>
              ) : (
                'Verify & Enter'
              )}
            </button>
          </form>

          <div className="mt-8 pt-8 border-t border-white/5 text-center">
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
              Secured Cloud Storage Enabled
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthScreen;
