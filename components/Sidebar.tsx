
import React from 'react';

interface SidebarProps {
  activeView: 'generate' | 'models';
  setActiveView: (view: 'generate' | 'models') => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeView, setActiveView }) => {
  return (
    <div className="w-64 bg-slate-900 text-white h-screen flex flex-col fixed left-0 top-0 shadow-xl z-10">
      <div className="p-6 border-b border-slate-800">
        <h1 className="text-xl font-bold flex items-center gap-2">
          <i className="fas fa-pen-nib text-blue-400"></i>
          <span>Writer Studio</span>
        </h1>
      </div>
      
      <nav className="flex-1 p-4 space-y-2">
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

      <div className="p-6 border-t border-slate-800 text-xs text-slate-500">
        <p>© 2024 AI Professional Writer Studio</p>
        <p className="mt-1">Powered by Gemini 3</p>
      </div>
    </div>
  );
};

export default Sidebar;
