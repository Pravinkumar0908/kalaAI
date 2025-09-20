// src/Buyer-panel/components/TranslationWrapper.jsx
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import translationService from '../../service/TranslationService';

// Create Translation Context
const TranslationContext = createContext();

// Translation Provider Component
export const TranslationProvider = ({ children }) => {
  const [currentLanguage, setCurrentLanguage] = useState(translationService.getCurrentLanguage());
  const [isTranslating, setIsTranslating] = useState(false);
  const [translationError, setTranslationError] = useState(null);
  const [debugInfo, setDebugInfo] = useState(translationService.getDebugInfo());

  console.log('🔄 TranslationProvider initialized with language:', currentLanguage);

  useEffect(() => {
    const handleLanguageChange = (event) => {
      console.log('🔔 Language change event received:', event.detail);
      
      const newLanguage = event.detail?.language || event.detail;
      
      console.log('🔄 Processing language change:', {
        from: currentLanguage,
        to: newLanguage,
        eventDetail: event.detail
      });
      
      setCurrentLanguage(newLanguage);
      setIsTranslating(true);
      setTranslationError(null);
      setDebugInfo(translationService.getDebugInfo());
      
      // Clear translating state after delay
      const timer = setTimeout(() => {
        setIsTranslating(false);
        console.log('✅ Translation loading state cleared');
      }, 2000);

      return () => clearTimeout(timer);
    };

    window.addEventListener('languageChanged', handleLanguageChange);
    console.log('📡 Language change listener attached');
    
    return () => {
      window.removeEventListener('languageChanged', handleLanguageChange);
      console.log('📡 Language change listener removed');
    };
  }, [currentLanguage]);

  const changeLanguage = useCallback((langCode) => {
    console.log('🌐 TranslationProvider.changeLanguage called:', langCode);
    console.log('🔍 Current state:', {
      currentLanguage,
      isTranslating,
      newLanguage: langCode
    });
    
    translationService.setLanguage(langCode);
  }, [currentLanguage, isTranslating]);

  const translate = useCallback(async (text) => {
    if (!text || typeof text !== 'string') {
      console.log('⚠️ Invalid text for translation:', text);
      return text;
    }
    
    console.log('🔤 Translate function called:', {
      text: text.substring(0, 30) + '...',
      currentLanguage,
      textLength: text.length
    });
    
    try {
      const result = await translationService.translateText(text, currentLanguage);
      console.log('✅ Translation result:', {
        original: text.substring(0, 20) + '...',
        translated: result.substring(0, 20) + '...',
        success: result !== text
      });
      return result;
    } catch (error) {
      console.error('❌ Translation error in hook:', error);
      setTranslationError(error.message);
      return text;
    }
  }, [currentLanguage]);

  const clearError = useCallback(() => {
    setTranslationError(null);
  }, []);

  const contextValue = {
    currentLanguage, 
    changeLanguage, 
    translate, 
    isTranslating,
    translationError,
    clearError,
    supportedLanguages: translationService.getSupportedLanguages(),
    cacheSize: translationService.getCacheSize(),
    debugInfo
  };

  console.log('🎯 TranslationProvider context value:', {
    currentLanguage: contextValue.currentLanguage,
    isTranslating: contextValue.isTranslating,
    hasError: !!contextValue.translationError,
    cacheSize: contextValue.cacheSize
  });

  return (
    <TranslationContext.Provider value={contextValue}>
      {children}
    </TranslationContext.Provider>
  );
};

// Custom Hook for Translation
export const useTranslation = () => {
  const context = useContext(TranslationContext);
  if (!context) {
    throw new Error('useTranslation must be used within TranslationProvider');
  }
  return context;
};

// Translation Text Component with extensive debugging
export const TranslateText = ({ children, className = "", fallback = null }) => {
  const { translate, currentLanguage, isTranslating } = useTranslation();
  const [translatedText, setTranslatedText] = useState(children);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const translateContent = async () => {
      console.log('🔤 TranslateText effect triggered:', {
        children: typeof children === 'string' ? children.substring(0, 30) + '...' : children,
        currentLanguage,
        childrenType: typeof children
      });

      if (typeof children === 'string' && currentLanguage !== 'en' && children.trim()) {
        setIsLoading(true);
        console.log('⏳ Starting translation for TranslateText');
        
        try {
          const translated = await translate(children);
          setTranslatedText(translated);
          console.log('✅ TranslateText translation completed:', {
            original: children.substring(0, 20) + '...',
            result: translated.substring(0, 20) + '...'
          });
        } catch (error) {
          console.error('❌ TranslateText error:', error);
          setTranslatedText(fallback || children);
        } finally {
          setIsLoading(false);
        }
      } else {
        setTranslatedText(children);
        console.log('🔄 TranslateText using original text (no translation needed)');
      }
    };

    translateContent();
  }, [children, translate, currentLanguage, fallback]);

  if (isLoading || isTranslating) {
    return <span className={`${className} animate-pulse bg-blue-100`}>...</span>;
  }

  return <span className={className}>{translatedText}</span>;
};

// Debug Panel Component
export const TranslationDebugPanel = () => {
  const { debugInfo, currentLanguage, isTranslating, translationError, cacheSize } = useTranslation();
  const [testResult, setTestResult] = useState('');
  const [testing, setTesting] = useState(false);

  const runTest = async () => {
    setTesting(true);
    console.log('🧪 Running translation test');
    
    try {
      const result = await translationService.translateText('Hello World', currentLanguage);
      setTestResult(result);
      console.log('🧪 Test completed:', result);
    } catch (error) {
      console.error('🧪 Test failed:', error);
      setTestResult('Test failed: ' + error.message);
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 bg-white border-2 border-gray-300 rounded-lg p-4 shadow-xl z-50 max-w-sm">
      <h3 className="font-bold text-lg mb-2">🐛 Translation Debug</h3>
      
      <div className="space-y-2 text-sm">
        <div><strong>Language:</strong> {currentLanguage}</div>
        <div><strong>Cache Size:</strong> {cacheSize}</div>
        <div><strong>Is Translating:</strong> {isTranslating ? '✅' : '❌'}</div>
        <div><strong>Has Error:</strong> {translationError ? '❌' : '✅'}</div>
        <div><strong>API Key Valid:</strong> {debugInfo?.hasValidKey ? '✅' : '❌'}</div>
        <div><strong>Online:</strong> {debugInfo?.isOnline ? '✅' : '❌'}</div>
      </div>

      {translationError && (
        <div className="mt-2 p-2 bg-red-100 text-red-700 rounded text-xs">
          {translationError}
        </div>
      )}

      <div className="mt-3 space-y-2">
        <button 
          onClick={runTest}
          disabled={testing}
          className="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600 disabled:opacity-50"
        >
          {testing ? 'Testing...' : 'Test Translation'}
        </button>
        
        {testResult && (
          <div className="p-2 bg-gray-100 rounded text-xs">
            <strong>Result:</strong> {testResult}
          </div>
        )}

        <button 
          onClick={() => translationService.clearCache()}
          className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600"
        >
          Clear Cache
        </button>
      </div>
    </div>
  );
};

// Language Selector Component with debugging
export const LanguageSelector = ({ className = "" }) => {
  const { currentLanguage, changeLanguage, supportedLanguages, isTranslating } = useTranslation();

  const handleLanguageChange = (e) => {
    const newLang = e.target.value;
    console.log('🔄 LanguageSelector change event:', {
      from: currentLanguage,
      to: newLang,
      event: e.type
    });
    changeLanguage(newLang);
  };

  return (
    <div className={`language-selector ${className}`}>
      <select 
        value={currentLanguage} 
        onChange={handleLanguageChange}
        className="form-select bg-white border rounded px-3 py-1"
        disabled={isTranslating}
      >
        {Object.entries(supportedLanguages).map(([code, name]) => (
          <option key={code} value={code}>
            {name}
          </option>
        ))}
      </select>
      
      {isTranslating && (
        <div className="text-xs text-blue-500 mt-1">Translating...</div>
      )}
    </div>
  );
};
