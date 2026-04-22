import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Check, ArrowLeft } from 'lucide-react';
import { languages } from '@/data/mockData';
import { cn } from '@/lib/utils';
import { userService } from '@/services/user.service';

const LanguageSelection: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t, i18n } = useTranslation();
  const [selected, setSelected] = useState(i18n.language || 'en');
  const fromProfile = location.state?.fromProfile === true;

  const handleContinue = async () => {
    i18n.changeLanguage(selected);
    if (fromProfile) {
      // Save language to backend and return to profile
      try {
        await userService.updateProfile({ default_language: selected });
      } catch {
        // best-effort — UI already updated via i18n
      }
      navigate('/profile', { state: { languageUpdated: true } });
    } else {
      navigate('/auth');
    }
  };

  const handleLanguageSelect = (code: string) => {
    setSelected(code);
    i18n.changeLanguage(code);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Top Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="p-2 hover:bg-slate-100 rounded-lg transition-all"
            >
              <ArrowLeft className="w-6 h-6 text-slate-600" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-slate-800">{t('language.title')}</h1>
              <p className="text-sm text-slate-500">Choose your preferred language</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-8 py-8">
        <div className="bg-white rounded-2xl p-8 shadow-lg border border-slate-100">
          <p className="text-slate-600 mb-6">
            {t('language.description')}
          </p>

          <div className="space-y-3 mb-8">
            {languages.map((lang) => (
              <button
                key={lang.id}
                onClick={() => handleLanguageSelect(lang.code)}
                className={cn(
                  'w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all',
                  selected === lang.code
                    ? 'border-indigo-600 bg-indigo-50'
                    : 'border-slate-200 bg-white hover:border-indigo-300'
                )}
              >
                <span className="text-2xl">{lang.flag}</span>
                <span className="flex-1 text-left font-medium text-slate-800">
                  {t(`language.${lang.code === 'en' ? 'english' : lang.code === 'si' ? 'sinhala' : 'tamil'}`)}
                </span>
                {selected === lang.code && (
                  <div className="w-6 h-6 rounded-full bg-indigo-600 flex items-center justify-center">
                    <Check className="w-4 h-4 text-white" />
                  </div>
                )}
              </button>
            ))}
          </div>

          <button
            onClick={handleContinue}
            className="w-full px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
          >
            {t('common.continue')}
          </button>
        </div>
      </main>
    </div>
  );
};

export default LanguageSelection;

