
import React, { useState, useEffect } from 'react';
import { WritingModel } from '../types';
import { WritingModelService } from '../services/database';
import { generateArticle } from '../services/geminiService';

interface ArticleWriterProps {
  sessionKey: string;
  userApiKey: string;
}

const ArticleWriter: React.FC<ArticleWriterProps> = ({ sessionKey, userApiKey }) => {
  const [models, setModels] = useState<WritingModel[]>([]);
  const [selectedModelId, setSelectedModelId] = useState<string>('');
  const [topic, setTopic] = useState('');
  const [wordCount, setWordCount] = useState<number>(800);
  const [result, setResult] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingModels, setIsLoadingModels] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    loadModels();
  }, [sessionKey]);

  const loadModels = async () => {
    setIsLoadingModels(true);
    try {
      const data = await WritingModelService.getModels(sessionKey);
      setModels(data);
      if (data.length > 0) setSelectedModelId(data[0].id);
    } finally {
      setIsLoadingModels(false);
    }
  };

  const handleGenerate = async () => {
    if (!userApiKey) {
      setError("Bạn chưa cấu hình Gemini API Key. Vui lòng nhấn vào biểu tượng chìa khóa ở góc trên để nhập Key.");
      return;
    }
    if (!selectedModelId || !topic) return;
    const model = models.find(m => m.id === selectedModelId);
    if (!model) return;
    setIsLoading(true);
    setError(null);
    setResult('');
    try {
      const content = await generateArticle(topic, model, wordCount, userApiKey);
      setResult(content);
    } catch (err: any) {
      setError(err.message || "Đã xảy ra lỗi trong quá trình tạo bài viết.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    if (!result) return;
    navigator.clipboard.writeText(result).then(() => {
      setIsCopied(true);
      setTimeout(() => {
        setIsCopied(false);
      }, 5000);
    });
  };

  return (
    <div className="max-w-5xl mx-auto py-8 px-4">
      {!userApiKey && (
        <div className="mb-6 bg-amber-50 border-l-4 border-amber-400 p-4 rounded-r-xl flex items-center gap-4">
          <i className="fas fa-exclamation-circle text-amber-500 text-xl"></i>
          <div>
            <h4 className="font-bold text-amber-800">Thiếu API Key cá nhân</h4>
            <p className="text-sm text-amber-700">Vui lòng cấu hình API Key của bạn để sử dụng tính năng viết bài.</p>
          </div>
        </div>
      )}

      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-800">Tạo bài viết mới</h2>
        <p className="text-slate-500">Sử dụng model đã lưu trên cloud để viết bài theo đúng phong cách của bạn.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <div className="mb-6">
              <label className="block text-sm font-semibold text-slate-700 mb-2">Chọn Writing Model</label>
              <select
                disabled={isLoadingModels}
                value={selectedModelId}
                onChange={e => setSelectedModelId(e.target.value)}
                className="w-full border p-2 rounded-lg bg-slate-50 outline-none focus:ring-2 focus:ring-blue-500"
              >
                {isLoadingModels ? (
                  <option>Đang tải models...</option>
                ) : models.length === 0 ? (
                  <option value="">Không có model nào</option>
                ) : (
                  models.map(m => <option key={m.id} value={m.id}>{m.name}</option>)
                )}
              </select>
            </div>
            
            <div className="mb-6">
              <label className="block text-sm font-semibold text-slate-700 mb-2">Số lượng từ: {wordCount}</label>
              <input type="range" min="300" max="3000" step="100" value={wordCount} onChange={e => setWordCount(parseInt(e.target.value))} className="w-full accent-blue-600" />
            </div>
            <div className="mb-6">
              <label className="block text-sm font-semibold text-slate-700 mb-2">Chủ đề bài viết</label>
              <textarea className="w-full border p-3 rounded-lg h-32 bg-slate-50" value={topic} onChange={e => setTopic(e.target.value)} placeholder="Nhập chủ đề..." />
            </div>
            <button 
              onClick={handleGenerate} 
              disabled={isLoading || !selectedModelId || !topic} 
              className={`w-full py-3 text-white rounded-lg font-bold transition ${
                !userApiKey ? 'bg-slate-400' : 'bg-blue-600 hover:bg-blue-700'
              } disabled:opacity-50`}
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <i className="fas fa-spinner fa-spin"></i> AI đang viết...
                </span>
              ) : 'Bắt đầu viết'}
            </button>
          </div>
          {error && <div className="text-red-500 text-sm bg-red-50 p-4 rounded-xl border border-red-100">{error}</div>}
        </div>
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 min-h-[500px] p-8 relative group">
            {result && (
              <button
                onClick={handleCopy}
                className={`absolute top-4 right-4 px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 shadow-sm z-10 ${
                  isCopied 
                  ? 'bg-emerald-500 text-white' 
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <i className={`fas ${isCopied ? 'fa-check' : 'fa-copy'}`}></i>
                {isCopied ? 'Copied!' : 'Copy'}
              </button>
            )}
            
            {result ? (
              <div className="whitespace-pre-wrap font-serif text-lg leading-relaxed animate-fade-in pr-4">{result}</div>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-300">
                <i className="fas fa-feather-alt text-5xl mb-4 opacity-20"></i>
                <p>Nội dung bài viết sẽ xuất hiện tại đây.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ArticleWriter;
