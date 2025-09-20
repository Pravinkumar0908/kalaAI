// config/apiConfig.js

// Direct values (यह definitely काम करेगा)
const API_CONFIG = {
  GOOGLE_VISION_API_KEY: process.env.REACT_APP_GOOGLE_VISION_API_KEY || 'AIzaSyAobq24J8vs5jBhuFhfdtRn-GlqvnzBJqI',
  GEMINI_API_KEY: process.env.REACT_APP_GEMINI_API_KEY || 'AIzaSyAobq24J8vs5jBhuFhfdtRn-GlqvnzBJqI',
  CLOUDINARY_CLOUD_NAME: process.env.REACT_APP_CLOUDINARY_CLOUD_NAME || 'dynzrbflv',
  CLOUDINARY_UPLOAD_PRESET: process.env.REACT_APP_CLOUDINARY_UPLOAD_PRESET || 'product',
  
  // API Endpoints
  VISION_API_URL: 'https://vision.googleapis.com/v1/images:annotate',
  GEMINI_API_URL: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent',
  CLOUDINARY_UPLOAD_URL: 'https://api.cloudinary.com/v1_1'
};

// Simple validation
export const validateApiConfig = () => {
  console.log('🔍 Environment Check:');
  console.log('From .env:', !!process.env.REACT_APP_GOOGLE_VISION_API_KEY);
  console.log('Final config loaded:', !!API_CONFIG.GOOGLE_VISION_API_KEY);
  
  if (!API_CONFIG.GOOGLE_VISION_API_KEY) {
    throw new Error('API configuration failed to load');
  }
  
  console.log('✅ API Config loaded successfully');
  return true;
};

export default API_CONFIG;
