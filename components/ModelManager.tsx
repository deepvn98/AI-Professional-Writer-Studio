
import React, { useState, useEffect, useRef } from 'react';
import { WritingModel } from '../types';
import { WritingModelService } from '../services/database';
import { PLACEHOLDER_INSTRUCTIONS, PLACEHOLDER_TEMPLATE, PLACEHOLDER_SAMPLE } from '../constants';

declare const mammoth: any;
declare const pdfjsLib: any;

interface ModelManagerProps {
  sessionKey: string;
}

const ModelManager: React.FC<ModelManagerProps> = ({ sessionKey }) => {
  const [models, setModels] = useState<WritingModel[]>([]);
  const [editingModel, setEditingModel] = useState<WritingModel | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isParsing, setIsParsing] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const templateFileRef = useRef<HTMLInputElement>(null);
  const sampleFileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadModels();
  }, [sessionKey]);

  const loadModels = async () => {
    setIsLoading(true);
    try {
      const data = await WritingModelService.getModels(sessionKey);
      setModels(data);
    } catch (err) {
      console.error("Error loading models:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddNew = () => {
    setEditingModel({
      id: crypto.randomUUID(),
      name: '',
      instructions: '',
      template: '',
      sampleArticle: '',
      createdAt: Date.now(),
      ownerKey: sessionKey
    });
    setIsFormOpen(true);
  };

  const handleEdit = (model: WritingModel) => {
    setEditingModel({ ...model });
    setIsFormOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Bạn có chắc chắn muốn xóa model này khỏi hệ thống cloud không?')) {
      await WritingModelService.deleteModel(id);
      loadModels();
    }
  };

  const parseFile = async (file: File): Promise<string> => {
    const extension = file.name.split('.').pop()?.toLowerCase();
    if (extension === 'txt') return await file.text();
    if (extension === 'docx' || extension === 'doc') {
      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.extractRawText({ arrayBuffer });
      return result.value;
    } 
    if (extension === 'pdf') {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      let fullText = '';
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        fullText += textContent.items.map((item: any) => item.str).join(' ') + '\n';
      }
      return fullText;
    }
    throw new Error('Định dạng file không được hỗ trợ');
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, target: 'template' | 'sample') => {
    const file = e.target.files?.[0];
    if (!file || !editingModel) return;
    setIsParsing(target);
    try {
      const text = await parseFile(file);
      setEditingModel({
        ...editingModel,
        [target === 'template' ? 'template' : 'sampleArticle']: text
      });
    } catch (err) {
      alert('Lỗi phân tích file: ' + (err instanceof Error ? err.message : 'Unknown error'));
    } finally {
      setIsParsing(null);
      e.target.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingModel) {
      if (!editingModel.name) return alert("Vui lòng đặt tên cho model.");
      await WritingModelService.saveModel(editingModel);
      setEditingModel(null);
      setIsFormOpen(false);
      loadModels();
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-40 text-slate-400 gap-3">
        <i className="fas fa-spinner fa-spin text-2xl"></i>
        <span className="font-medium">Đang tải models từ Firebase...</span>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto py-8">
      <div className="flex justify-between items-center mb-8 px-4 md:px-0">
        <div>
          <h2 className="text-3xl font-bold text-slate-800">Model Builder</h2>
          <p className="text-slate-500">Thiết kế các bộ máy viết bài riêng biệt trên nền tảng cloud.</p>
        </div>
        {!isFormOpen && (
          <button
            onClick={handleAddNew}
            className="bg-blue-600 text-white px-6 py-2.5 rounded-xl hover:bg-blue-700 transition shadow-lg flex items-center gap-2"
          >
            <i className="fas fa-plus"></i> Build New Engine
          </button>
        )}
      </div>

      {isFormOpen && editingModel ? (
        <form onSubmit={handleSave} className="space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 mx-4 md:mx-0">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-slate-700 mb-2 uppercase">Identity</label>
                <input
                  required
                  className="w-full border-2 border-slate-100 bg-slate-50 p-4 rounded-xl text-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  value={editingModel.name}
                  onChange={e => setEditingModel({ ...editingModel, name: e.target.value })}
                  placeholder="Tên model (ví dụ: Chuyên gia Phân tích Tài chính)"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-slate-700 mb-2 uppercase">Instructions</label>
                <textarea
                  className="w-full border-2 border-slate-100 p-4 rounded-xl h-24 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder={PLACEHOLDER_INSTRUCTIONS}
                  value={editingModel.instructions}
                  onChange={e => setEditingModel({ ...editingModel, instructions: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-bold text-slate-700 uppercase">Framework (Doc 1)</label>
                  <button type="button" onClick={() => templateFileRef.current?.click()} className="text-xs text-indigo-600 hover:underline">Upload</button>
                  <input type="file" ref={templateFileRef} className="hidden" onChange={e => handleFileUpload(e, 'template')} />
                </div>
                <textarea
                  className="w-full border-2 border-slate-100 p-4 rounded-xl h-80 text-sm font-mono leading-relaxed"
                  value={editingModel.template}
                  onChange={e => setEditingModel({ ...editingModel, template: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-bold text-slate-700 uppercase">Sample (Doc 2)</label>
                  <button type="button" onClick={() => sampleFileRef.current?.click()} className="text-xs text-teal-600 hover:underline">Upload</button>
                  <input type="file" ref={sampleFileRef} className="hidden" onChange={e => handleFileUpload(e, 'sample')} />
                </div>
                <textarea
                  className="w-full border-2 border-slate-100 p-4 rounded-xl h-80 text-sm leading-relaxed"
                  value={editingModel.sampleArticle}
                  onChange={e => setEditingModel({ ...editingModel, sampleArticle: e.target.value })}
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-8 pt-6 border-t">
              <button type="button" onClick={() => setIsFormOpen(false)} className="px-6 py-2.5 text-slate-500 font-medium">Hủy bỏ</button>
              <button type="submit" className="bg-slate-900 text-white px-8 py-2.5 rounded-xl hover:bg-blue-600 transition">Lưu lên Cloud</button>
            </div>
          </div>
        </form>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 px-4 md:px-0">
          {models.length === 0 ? (
            <div className="col-span-full text-center py-24 bg-white rounded-3xl border-2 border-dashed border-slate-200">
              <i className="fas fa-cloud-upload-alt text-4xl text-slate-200 mb-4"></i>
              <h3 className="text-xl font-bold text-slate-800">Chưa có model nào</h3>
              <button onClick={handleAddNew} className="mt-4 text-blue-600 font-bold hover:underline">Tạo model đầu tiên &rarr;</button>
            </div>
          ) : (
            models.map(model => (
              <div key={model.id} className="group bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl transition-all">
                <div className="flex justify-between items-start mb-4">
                  <div className="p-3 bg-blue-50 text-blue-600 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-colors">
                    <i className="fas fa-robot text-lg"></i>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => handleEdit(model)} className="p-2 text-slate-400 hover:text-blue-600"><i className="fas fa-edit"></i></button>
                    <button onClick={() => handleDelete(model.id)} className="p-2 text-slate-400 hover:text-red-500"><i className="fas fa-trash"></i></button>
                  </div>
                </div>
                <h3 className="font-bold text-slate-800 text-xl mb-1 truncate">{model.name}</h3>
                <p className="text-xs text-slate-400">Cloud ID: {model.id.substring(0, 8)}</p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default ModelManager;
