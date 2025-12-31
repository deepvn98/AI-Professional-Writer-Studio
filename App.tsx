
import React, { useState, useEffect } from 'react';
import ModelManager from './components/ModelManager';
import ArticleWriter from './components/ArticleWriter';
import AdminDashboard from './components/AdminDashboard';
import AuthScreen from './components/AuthScreen';
import { UserRole } from './types';

const App: React.FC = () => {
  const [userRole, setUserRole] = useState<UserRole>(() => {
    return (localStorage.getItem('studio_session_role') as UserRole) || 'none';
  });

  const [sessionKey, setSessionKey] = useState<string>(() => {
    return localStorage.getItem('studio_session_key') || '';
  });

  const [userApiKey, setUserApiKey] = useState<string>(() => {
    return localStorage.getItem('user_gemini_api_key') || '';
  });
  
  const [activeView, setActiveView] = useState<'generate' | 'models' | 'admin'>('generate');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [tempApiKey, setTempApiKey] = useState(userApiKey);

  useEffect(() => {
    if (userRole === 'admin') {
      setActiveView('admin');
    } else if (userRole === 'user') {
      setActiveView('generate');
    }
  }, [userRole]);

  const handleAuthSuccess = (role: UserRole, key: string) => {
    setUserRole(role);
    setSessionKey(key);
    localStorage.setItem('studio_session_role', role);
    localStorage.setItem('studio_session_key', key);
  };

  const handleLogout = () => {
    setUserRole('none');
    setSessionKey('');
    localStorage.removeItem('studio_session_role');
    localStorage.removeItem('studio_session_key');
  };

  const saveApiKey = () => {
    setUserApiKey(tempApiKey);
    localStorage.setItem('user_gemini_api_key', tempApiKey);
    setIsSettingsOpen(false);
  };

  if (userRole === 'none') {
    return <AuthScreen onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <div className="w-64 bg-slate-900 text-white h-screen flex flex-col fixed left-0 top-0 shadow-xl z-20">
        <div className="p-6 border-b border-slate-800">
          <h1 className="text-xl font-bold flex items-center gap-2">
            <i className={`fas fa-pen-nib ${userRole === 'admin' ? 'text-indigo-400' : 'text-blue-400'}`}></i>
            <span>Writer Studio</span>
          </h1>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          {userRole === 'admin' && (
            <button
              onClick={() => setActiveView('admin')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                activeView === 'admin' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <i className="fas fa-shield-alt"></i>
              <span className="font-medium">Admin Control</span>
            </button>
          )}

          <button
            onClick={() => setActiveView('generate')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              activeView === 'generate' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <i className="fas fa-magic"></i>
            <span className="font-medium">Generate Article</span>
          </button>
          
          <button
            onClick={() => setActiveView('models')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              activeView === 'models' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <i className="fas fa-tools"></i>
            <span className="font-medium">Model Builder</span>
          </button>
        </nav>

        <div className="p-4 space-y-2 border-t border-slate-800">
          <button
            onClick={() => {
              setTempApiKey(userApiKey);
              setIsSettingsOpen(true);
            }}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <i className="fas fa-key"></i>
            <span className="font-medium">Gemini API Key</span>
          </button>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-slate-400 hover:bg-red-900/30 hover:text-red-400 transition-colors"
          >
            <i className="fas fa-sign-out-alt"></i>
            <span className="font-medium">Thoát ra</span>
          </button>
        </div>
      </div>
      
      <main className="flex-1 ml-64 p-8 bg-slate-50">
        <header className="mb-12 flex justify-between items-start">
          <div>
            <span className={`${userRole === 'admin' ? 'text-indigo-600' : 'text-blue-600'} font-bold tracking-tighter text-sm uppercase`}>
              {userRole === 'admin' ? 'System Controller' : 'Creative Engine'}
            </span>
            <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">
              {activeView === 'admin' ? 'License Manager' : 'Studio Dashboard'}
            </h1>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setTempApiKey(userApiKey);
                setIsSettingsOpen(true);
              }}
              className={`p-2.5 rounded-xl border flex items-center justify-center transition shadow-sm ${
                userApiKey 
                ? 'bg-white text-emerald-600 border-emerald-100 hover:bg-emerald-50' 
                : 'bg-amber-50 text-amber-600 border-amber-200 hover:bg-amber-100 animate-pulse'
              }`}
              title="Cấu hình Gemini API Key"
            >
              <i className="fas fa-key text-lg"></i>
            </button>

            {userRole === 'admin' && (
              <button
                onClick={() => setActiveView(activeView === 'admin' ? 'generate' : 'admin')}
                className={`px-5 py-2.5 rounded-xl text-sm font-bold transition flex items-center gap-2 shadow-lg ${
                  activeView === 'admin' 
                  ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-200' 
                  : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200'
                }`}
              >
                <i className={`fas ${activeView === 'admin' ? 'fa-magic' : 'fa-shield-alt'}`}></i>
                {activeView === 'admin' ? 'Vào Studio' : 'Admin Control'}
              </button>
            )}

            <div className="flex items-center gap-4 bg-white p-2 px-4 rounded-full shadow-sm border ml-2">
              <div className={`w-8 h-8 rounded-full ${userRole === 'admin' ? 'bg-indigo-100 text-indigo-600' : 'bg-blue-100 text-blue-600'} flex items-center justify-center`}>
                <i className={`fas ${userRole === 'admin' ? 'fa-user-shield' : 'fa-user'} text-sm`}></i>
              </div>
              <span className="text-sm font-medium text-slate-700 uppercase tracking-tighter">
                {userRole}
              </span>
            </div>
          </div>
        </header>

        <div className="animate-fade-in">
          {activeView === 'admin' && userRole === 'admin' && <AdminDashboard />}
          {activeView === 'generate' && <ArticleWriter sessionKey={sessionKey} userApiKey={userApiKey} />}
          {activeView === 'models' && <ModelManager sessionKey={sessionKey} />}
        </div>
      </main>

      {/* API Key Settings Modal */}
      {isSettingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-fade-in">
            <div className="p-8 border-b border-slate-100">
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
                  <i className="fas fa-key text-xl"></i>
                </div>
                <button onClick={() => setIsSettingsOpen(false)} className="text-slate-400 hover:text-slate-600">
                  <i className="fas fa-times"></i>
                </button>
              </div>
              <h3 className="text-2xl font-bold text-slate-800">Cấu hình Gemini API</h3>
              <p className="text-slate-500 text-sm mt-1">Sử dụng API Key cá nhân để thực hiện các tác vụ AI.</p>
            </div>
            
            <div className="p-8 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Gemini API Key</label>
                <input
                  type="password"
                  className="w-full border-2 border-slate-100 p-4 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all font-mono text-sm"
                  placeholder="Dán mã API Key tại đây..."
                  value={tempApiKey}
                  onChange={e => setTempApiKey(e.target.value)}
                />
              </div>
              <div className="bg-blue-50 p-4 rounded-xl">
                <p className="text-xs text-blue-700 leading-relaxed">
                  <i className="fas fa-info-circle mr-1"></i>
                  Bạn có thể lấy mã API hoàn toàn miễn phí tại 
                  <a href="https://aistudio.google.com/app/apikey" target="_blank" className="font-bold underline ml-1">Google AI Studio</a>.
                </p>
              </div>
            </div>

            <div className="p-8 bg-slate-50 flex gap-3">
              <button 
                onClick={() => setIsSettingsOpen(false)}
                className="flex-1 py-3 text-slate-500 font-bold hover:text-slate-800 transition"
              >
                Hủy
              </button>
              <button 
                onClick={saveApiKey}
                className="flex-1 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-blue-600 transition shadow-lg shadow-slate-200"
              >
                Lưu cài đặt
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fadeIn 0.4s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default App;
