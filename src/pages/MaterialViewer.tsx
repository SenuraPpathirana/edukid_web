import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ExternalLink, FileText } from 'lucide-react';

interface Material {
  material_id: string;
  title: string;
  description: string;
  subject: string;
  grade: string;
  file_url: string;
  access_type: string;
  uploaded_date: string;
}

const MaterialViewer: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const material = location.state?.material as Material | undefined;

  if (!material) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-24 h-24 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-6">
            <FileText className="w-12 h-12 text-slate-400" />
          </div>
          <h3 className="text-2xl font-bold text-slate-800 mb-3">Material Not Found</h3>
          <p className="text-slate-600 mb-8">The requested material could not be loaded</p>
          <button
            onClick={() => navigate('/learning')}
            className="px-8 py-4 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl"
          >
            Back to Learning
          </button>
        </div>
      </div>
    );
  }

  const fileUrl = material.file_url;
  const extension = fileUrl.split('.').pop()?.toLowerCase() || '';
  const isImage = ['png', 'jpg', 'jpeg', 'gif', 'webp'].includes(extension);
  const isPdf = extension === 'pdf';
  const isOfficeDoc = ['docx', 'pptx'].includes(extension);
  const canEmbedDirectly = isImage || isPdf || isOfficeDoc;
  const embeddedUrl = isOfficeDoc
    ? `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(fileUrl)}`
    : fileUrl;

  return (
    <div className="h-[100dvh] flex flex-col overflow-hidden bg-slate-900">
      {/* Top Header */}
      <header className="bg-white border-b border-slate-200 shadow-sm flex-shrink-0">
        <div className="px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4 flex-1 min-w-0">
            <button
              onClick={() => navigate(-1)}
              className="p-2 hover:bg-slate-100 rounded-lg transition-all flex-shrink-0"
            >
              <ArrowLeft className="w-6 h-6 text-slate-600" />
            </button>
            <div className="min-w-0 flex-1">
              <h1 className="text-lg font-bold text-slate-800 truncate">{material.title}</h1>
              <p className="text-sm text-slate-500">{material.subject} • Grade {material.grade}</p>
            </div>
          </div>
          <button
            onClick={() => window.location.assign(fileUrl)}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-md flex items-center gap-2 flex-shrink-0"
          >
            <ExternalLink className="w-4 h-4" />
            Open File
          </button>
        </div>
      </header>

      {/* Content Area */}
      <div className="flex-1 min-h-0 bg-slate-100">
        {canEmbedDirectly ? (
          isPdf ? (
            <iframe
              src={`${embeddedUrl}#zoom=page-width&view=FitH&navpanes=0`}
              title={material.title}
              className="w-full h-full block border-0"
            />
          ) : (
            <iframe
              src={embeddedUrl}
              title={material.title}
              className="w-full h-full block border-0"
            />
          )
        ) : (
          <div className="h-full flex flex-col items-center justify-center gap-6 p-8 text-center">
            <div className="w-24 h-24 rounded-full bg-white flex items-center justify-center shadow-lg">
              <FileText className="w-12 h-12 text-indigo-600" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">Preview Not Available</h3>
              <p className="text-slate-600 mb-6 max-w-md">
                This file type cannot be previewed in the browser. Click below to open it in a new window.
              </p>
            </div>
            <button
              onClick={() => window.location.assign(fileUrl)}
              className="px-8 py-4 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl flex items-center gap-2"
            >
              <ExternalLink className="w-5 h-5" />
              Open File
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default MaterialViewer;
