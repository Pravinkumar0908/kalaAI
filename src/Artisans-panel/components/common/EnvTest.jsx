// components/common/QuickEnvTest.jsx
import React from 'react';

const QuickEnvTest = () => {
  const envStatus = {
    vision: process.env.REACT_APP_GOOGLE_VISION_API_KEY,
    gemini: process.env.REACT_APP_GEMINI_API_KEY,
    cloudinary: process.env.REACT_APP_CLOUDINARY_CLOUD_NAME,
    preset: process.env.REACT_APP_CLOUDINARY_UPLOAD_PRESET
  };

  console.log('🧪 Environment Status:', envStatus);

  return (
    <div className="p-4 bg-yellow-100 border border-yellow-300 rounded-lg m-4">
      <h3 className="font-bold text-yellow-800 mb-2">🧪 Environment Test</h3>
      <div className="text-sm space-y-1">
        <p>Vision API: {envStatus.vision ? '✅ Loaded' : '❌ Missing'}</p>
        <p>Gemini API: {envStatus.gemini ? '✅ Loaded' : '❌ Missing'}</p>
        <p>Cloudinary: {envStatus.cloudinary ? '✅ Loaded' : '❌ Missing'}</p>
        <p>Upload Preset: {envStatus.preset ? '✅ Loaded' : '❌ Missing'}</p>
      </div>
      
      {!envStatus.vision && (
        <div className="mt-3 p-2 bg-red-100 text-red-700 text-xs rounded">
          ⚠️ Environment variables not loaded. Please restart server completely.
        </div>
      )}
    </div>
  );
};

export default QuickEnvTest;
