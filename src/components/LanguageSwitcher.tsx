import React from 'react';
import { useTranslation } from 'react-i18next';
import { Globe } from 'lucide-react';

export const LanguageSwitcher: React.FC = () => {
  const { i18n } = useTranslation();

  return (
    <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
      <Globe className="hidden sm:block w-4 h-4 text-gray-600 dark:text-gray-400 flex-shrink-0" />
      <button
        onClick={() => i18n.changeLanguage('en')}
        className={`px-2 py-1 text-xs sm:px-3 sm:py-1.5 sm:text-sm rounded-md font-medium whitespace-nowrap transition-all ${
          i18n.language === 'en'
            ? 'bg-blue-600 text-white'
            : 'bg-gray-200 text-gray-800 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600'
        }`}
      >
        EN
      </button>
      <button
        onClick={() => i18n.changeLanguage('si')}
        className={`px-2 py-1 text-xs sm:px-3 sm:py-1.5 sm:text-sm rounded-md font-medium whitespace-nowrap transition-all ${
          i18n.language === 'si'
            ? 'bg-blue-600 text-white'
            : 'bg-gray-200 text-gray-800 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600'
        }`}
      >
        SI
      </button>
    </div>
  );
};
