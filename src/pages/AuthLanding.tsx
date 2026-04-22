import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import owlLogo from '@/assests/logo.png';

const AuthLanding: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex flex-col">
      <div className="flex-1 flex flex-col items-center justify-center px-8 py-12">
        {/* Logo */}
        <div className="w-40 h-40 flex items-center justify-center mb-8 animate-scale-in">
          <img src={owlLogo} alt="EduKid Logo" className="w-full h-full object-contain drop-shadow-lg" />
        </div>
        
        {/* Title */}
        <h1 className="text-5xl font-bold text-slate-800 mb-3 animate-fade-in">{t('auth.appName')}</h1>
        <p className="text-slate-600 text-center text-lg mb-12 animate-fade-in max-w-md">
          {t('auth.tagline')}
        </p>

        {/* Actions */}
        <div className="w-full max-w-sm space-y-4 animate-fade-in">
          <button
            onClick={() => navigate('/signup')}
            className="w-full px-8 py-4 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl text-lg"
          >
            {t('auth.signUp')}
          </button>
          <button
            onClick={() => navigate('/login')}
            className="w-full px-8 py-4 rounded-xl border-2 border-indigo-600 text-indigo-600 font-semibold hover:bg-indigo-50 transition-all text-lg"
          >
            {t('auth.login')}
          </button>
        </div>
      </div>

      {/* Language link */}
      <div className="px-8 pb-8 text-center">
        <button
          onClick={() => navigate('/language')}
          className="text-sm text-slate-600 hover:text-indigo-600 transition-colors font-medium"
        >
          {t('auth.changeLanguage')}
        </button>
      </div>
    </div>
  );
};

export default AuthLanding;

