// src/Buyer-panel/services/TranslationService.js
import axios from 'axios';

class TranslationService {
  constructor() {
    // 👇 REPLACE WITH YOUR ACTUAL API KEY
    this.API_KEY = 'AIzaSyAobq24J8vs5jBhuFhfdtRn-GlqvnzBJqI'; // Example - Use your real key
    this.API_URL = 'https://translation.googleapis.com/language/translate/v2';
    this.cache = new Map();
    this.defaultLanguage = 'en';
    this.currentLanguage = localStorage.getItem('selectedLanguage') || 'en';
    this.isOnline = navigator.onLine;
    this.debugMode = true; // Enable debugging
    
    console.log('🚀 TranslationService initialized');
    console.log('📍 Current Language:', this.currentLanguage);
    console.log('🔑 API Key Length:', this.API_KEY.length);
    console.log('🌐 Online Status:', this.isOnline);
    
    // Add event listeners for online/offline
    window.addEventListener('online', () => {
      this.isOnline = true;
      console.log('🌐 Back online');
    });
    
    window.addEventListener('offline', () => {
      this.isOnline = false;
      console.log('🌐 Gone offline');
    });
  }

  // Debug log function
  debug(message, data = null) {
    if (this.debugMode) {
      console.log(`🐛 [TranslationService] ${message}`, data || '');
    }
  }

  // Supported languages
  getSupportedLanguages() {
    this.debug('Getting supported languages');
    return {
      'en': 'English',
      'hi': 'हिंदी', 
      'ur': 'اردو',
      'bn': 'বাংলা',
      'es': 'Español',
      'fr': 'Français',
      'ar': 'العربية',
      'de': 'Deutsch',
      'it': 'Italiano',
      'pt': 'Português',
      'ru': 'Русский',
      'ja': '日本語',
      'ko': '한국어',
      'zh': '中文'
    };
  }

  // Set current language
  setLanguage(langCode) {
    this.debug(`Language change requested: ${this.currentLanguage} → ${langCode}`);
    
    if (langCode === this.currentLanguage) {
      this.debug('Same language selected, skipping');
      return;
    }
    
    this.currentLanguage = langCode;
    localStorage.setItem('selectedLanguage', langCode);
    
    this.debug('Language changed successfully', {
      newLanguage: langCode,
      stored: localStorage.getItem('selectedLanguage')
    });
    
    // Dispatch event
    const event = new CustomEvent('languageChanged', { 
      detail: {
        language: langCode,
        timestamp: Date.now()
      }
    });
    window.dispatchEvent(event);
    
    this.debug('Language change event dispatched');
  }

  // Get current language
  getCurrentLanguage() {
    return this.currentLanguage;
  }

  // Create cache key
  getCacheKey(text, targetLang) {
    return `${text.substring(0, 50).replace(/\s+/g, '_')}_${targetLang}`;
  }

  // Check if API key is valid format
  isValidApiKey() {
    const isValid = this.API_KEY && 
           this.API_KEY.length > 20 && 
           this.API_KEY.startsWith('AIza') &&
           this.API_KEY !== 'YOUR_GOOGLE_TRANSLATE_API_KEY_HERE';
    
    this.debug('API Key validation', {
      hasKey: !!this.API_KEY,
      length: this.API_KEY?.length || 0,
      startsCorrect: this.API_KEY?.startsWith('AIza'),
      isValid
    });
    
    return isValid;
  }

  // Translate single text with extensive debugging
  async translateText(text, targetLanguage = this.currentLanguage) {
    this.debug('Translation request started', {
      text: text?.substring(0, 50) + '...',
      targetLanguage,
      currentLanguage: this.currentLanguage
    });

    // Early returns with debugging
    if (!text || typeof text !== 'string' || text.trim() === '') {
      this.debug('Empty or invalid text provided');
      return text;
    }
    
    if (targetLanguage === this.defaultLanguage) {
      this.debug('Target language is default language, returning original');
      return text;
    }

    if (!this.isOnline) {
      this.debug('Offline mode - returning original text');
      return text;
    }

    if (!this.isValidApiKey()) {
      console.error('❌ Invalid Google Translate API key format');
      console.error('Expected format: AIza... with length > 20');
      console.error('Current key length:', this.API_KEY?.length || 0);
      return text;
    }

    const cacheKey = this.getCacheKey(text, targetLanguage);
    
    // Check cache first
    if (this.cache.has(cacheKey)) {
      this.debug('Using cached translation', { cacheKey });
      return this.cache.get(cacheKey);
    }

    try {
      this.debug('Making API request', {
        url: this.API_URL,
        text: text.substring(0, 50) + '...',
        target: targetLanguage,
        source: this.defaultLanguage
      });
      
      const requestData = {
        q: text,
        target: targetLanguage,
        source: this.defaultLanguage,
        format: 'text'
      };

      console.log('🌐 API Request:', {
        url: `${this.API_URL}?key=${this.API_KEY.substring(0, 10)}...`,
        data: requestData
      });
      
      const response = await axios.post(
        `${this.API_URL}?key=${this.API_KEY}`,
        requestData,
        {
          timeout: 10000,
          headers: {
            'Content-Type': 'application/json',
          }
        }
      );

      console.log('✅ API Response received:', {
        status: response.status,
        hasData: !!response.data,
        hasTranslations: !!response.data?.data?.translations
      });

      if (response.data && response.data.data && response.data.data.translations && response.data.data.translations.length > 0) {
        const translatedText = response.data.data.translations[0].translatedText;
        
        // Cache the result
        this.cache.set(cacheKey, translatedText);
        
        this.debug('Translation successful', {
          original: text.substring(0, 30) + '...',
          translated: translatedText.substring(0, 30) + '...',
          cached: true
        });
        
        console.log(`✅ Translation: "${text.substring(0, 30)}..." → "${translatedText.substring(0, 30)}..."`);
        return translatedText;
      } else {
        console.error('❌ Invalid API response structure:', response.data);
        throw new Error('Invalid response format from Google Translate API');
      }
      
    } catch (error) {
      console.error('❌ Translation API Error:');
      console.error('Message:', error.message);
      console.error('Status:', error.response?.status);
      console.error('Status Text:', error.response?.statusText);
      console.error('Response Data:', error.response?.data);
      
      if (error.response?.status === 400) {
        console.error('❌ Bad Request - Check API key and request format');
      } else if (error.response?.status === 403) {
        console.error('❌ Forbidden - Check API key permissions');
      } else if (error.response?.status === 429) {
        console.error('❌ Too Many Requests - API quota exceeded');
      }
      
      // Return original text on error
      return text;
    }
  }

  // Get debug info
  getDebugInfo() {
    return {
      currentLanguage: this.currentLanguage,
      cacheSize: this.cache.size,
      isOnline: this.isOnline,
      hasValidKey: this.isValidApiKey(),
      apiKeyLength: this.API_KEY?.length || 0,
      supportedLanguages: Object.keys(this.getSupportedLanguages()).length
    };
  }

  // Clear cache
  clearCache() {
    this.cache.clear();
    this.debug('Translation cache cleared');
  }

  // Get cache size
  getCacheSize() {
    return this.cache.size;
  }
}

const translationService = new TranslationService();
export default translationService;
