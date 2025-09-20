import React, { useState } from 'react';
import { 
  signInWithEmailAndPassword, 
  signInWithPhoneNumber, 
  signInWithPopup,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  RecaptchaVerifier 
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { auth, db } from '../../config/firebase';
import OTPVerification from '../components/common/OTPVerification';
import SuccessPopup from '../components/common/SuccessPopup';

const AuthPage = () => {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    phoneNumber: '',
    name: ''
  });
  const [isPhoneAuth, setIsPhoneAuth] = useState(false);
  const [showOTP, setShowOTP] = useState(false);
  const [confirmationResult, setConfirmationResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const generateUniqueArtisanId = () => {
    const timestamp = Date.now().toString(36);
    const randomStr = Math.random().toString(36).substr(2, 5);
    return `ARTISAN_${timestamp}_${randomStr}`.toUpperCase();
  };

  const setupRecaptcha = () => {
    if (!window.recaptchaVerifier) {
      window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
        size: 'invisible',
        callback: (response) => {
          console.log('Recaptcha verified');
        }
      });
    }
  };

  const showSuccessAndRedirect = (message) => {
    setSuccessMessage(message);
    setShowSuccess(true);
    setTimeout(() => {
      navigate('/artisan');
    }, 2000);
  };

  const handleGoogleAuth = async () => {
    setLoading(true);
    setError('');
    const provider = new GoogleAuthProvider();
    
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      const artisanDoc = await getDoc(doc(db, 'artisans', user.uid));
      if (!artisanDoc.exists()) {
        await setDoc(doc(db, 'artisans', user.uid), {
          email: user.email,
          displayName: user.displayName,
          photoURL: user.photoURL,
          artisanId: generateUniqueArtisanId(),
          createdAt: new Date(),
          loginMethod: 'google',
          isProfileComplete: false
        });
        showSuccessAndRedirect('Account created successfully with Google!');
      } else {
        showSuccessAndRedirect('Welcome back! Login successful.');
      }
    } catch (error) {
      setError('Google authentication failed: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEmailAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validation for signup
    if (!isLogin && formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    if (!isLogin && formData.password.length < 6) {
      setError('Password should be at least 6 characters');
      setLoading(false);
      return;
    }

    try {
      let user;
      
      if (isLogin) {
        // Login
        const userCredential = await signInWithEmailAndPassword(auth, formData.email, formData.password);
        user = userCredential.user;
        showSuccessAndRedirect('Welcome back! Login successful.');
      } else {
        // Signup
        const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
        user = userCredential.user;
        
        await setDoc(doc(db, 'artisans', user.uid), {
          email: user.email,
          displayName: formData.name,
          artisanId: generateUniqueArtisanId(),
          createdAt: new Date(),
          loginMethod: 'email',
          isProfileComplete: false
        });
        
        showSuccessAndRedirect('Account created successfully! Welcome to Artisan Hub.');
      }
      
      // Check if artisan profile exists for login
      if (isLogin) {
        const artisanDoc = await getDoc(doc(db, 'artisans', user.uid));
        if (!artisanDoc.exists()) {
          await setDoc(doc(db, 'artisans', user.uid), {
            email: user.email,
            artisanId: generateUniqueArtisanId(),
            createdAt: new Date(),
            loginMethod: 'email',
            isProfileComplete: false
          });
        }
      }
      
    } catch (error) {
      if (error.code === 'auth/email-already-in-use') {
        setError('Email is already registered. Try logging in instead.');
      } else if (error.code === 'auth/invalid-email') {
        setError('Please enter a valid email address.');
      } else if (error.code === 'auth/weak-password') {
        setError('Password should be at least 6 characters.');
      } else if (error.code === 'auth/user-not-found') {
        setError('No account found with this email. Please sign up first.');
      } else if (error.code === 'auth/wrong-password') {
        setError('Incorrect password. Please try again.');
      } else {
        setError(error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePhoneAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (formData.phoneNumber.length !== 10) {
      setError('Please enter a valid 10-digit phone number');
      setLoading(false);
      return;
    }

    try {
      setupRecaptcha();
      const phoneNumber = `+91${formData.phoneNumber}`;
      const confirmation = await signInWithPhoneNumber(auth, phoneNumber, window.recaptchaVerifier);
      setConfirmationResult(confirmation);
      setShowOTP(true);
    } catch (error) {
      setError('Failed to send OTP: ' + error.message);
      if (window.recaptchaVerifier) {
        window.recaptchaVerifier.clear();
        window.recaptchaVerifier = null;
      }
    } finally {
      setLoading(false);
    }
  };

  const handleOTPVerification = async (otp) => {
    try {
      const result = await confirmationResult.confirm(otp);
      const user = result.user;
      
      const artisanDoc = await getDoc(doc(db, 'artisans', user.uid));
      if (!artisanDoc.exists()) {
        await setDoc(doc(db, 'artisans', user.uid), {
          phoneNumber: user.phoneNumber,
          artisanId: generateUniqueArtisanId(),
          createdAt: new Date(),
          loginMethod: 'phone',
          isProfileComplete: false
        });
        showSuccessAndRedirect('Account created successfully with phone number!');
      } else {
        showSuccessAndRedirect('Welcome back! Login successful.');
      }
      
      setShowOTP(false);
    } catch (error) {
      setError('Invalid OTP. Please try again.');
    }
  };

  const handleResendOTP = () => {
    setShowOTP(false);
    handlePhoneAuth({ preventDefault: () => {} });
  };

  if (showOTP) {
    return (
      <OTPVerification 
        onVerify={handleOTPVerification}
        onResend={handleResendOTP}
        error={error}
        phoneNumber={formData.phoneNumber}
      />
    );
  }

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
        <div className="w-full max-w-6xl">
          <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
            <div className="flex flex-col lg:flex-row">
              
              {/* Left Side - Image */}
              <div className="lg:w-1/2 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 relative overflow-hidden p-8 lg:p-12">
                <div className="absolute inset-0 bg-black bg-opacity-20"></div>
                
                {/* Decorative Elements */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-white bg-opacity-10 rounded-full -translate-y-16 translate-x-16"></div>
                <div className="absolute bottom-0 left-0 w-24 h-24 bg-white bg-opacity-10 rounded-full -translate-x-12 translate-y-12"></div>
                
                <div className="relative z-10 flex flex-col justify-center h-full text-white">
                  <div className="max-w-md">
                    <div className="mb-8">
                      <div className="w-16 h-16 bg-white bg-opacity-20 rounded-2xl flex items-center justify-center mb-6 backdrop-blur-sm">
                        <span className="text-2xl">🎨</span>
                      </div>
                      <h1 className="text-4xl lg:text-5xl font-bold mb-4 leading-tight">
                        {isLogin ? 'Welcome Back to' : 'Join'}
                        <span className="block text-yellow-300">Artisan Hub</span>
                      </h1>
                      <p className="text-lg lg:text-xl mb-8 opacity-90 leading-relaxed">
                        {isLogin 
                          ? 'Sign in to showcase your crafts and connect with customers'
                          : 'Start your journey as an artisan and showcase your beautiful handmade creations'
                        }
                      </p>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-white bg-opacity-20 p-4 rounded-xl backdrop-blur-sm hover:bg-opacity-30 transition-all duration-300">
                        <div className="text-2xl mb-2">🏺</div>
                        <span className="block text-sm font-medium">Traditional Pottery</span>
                      </div>
                      <div className="bg-white bg-opacity-20 p-4 rounded-xl backdrop-blur-sm hover:bg-opacity-30 transition-all duration-300">
                        <div className="text-2xl mb-2">🧵</div>
                        <span className="block text-sm font-medium">Handwoven Textiles</span>
                      </div>
                      <div className="bg-white bg-opacity-20 p-4 rounded-xl backdrop-blur-sm hover:bg-opacity-30 transition-all duration-300">
                        <div className="text-2xl mb-2">💎</div>
                        <span className="block text-sm font-medium">Artisan Jewelry</span>
                      </div>
                      <div className="bg-white bg-opacity-20 p-4 rounded-xl backdrop-blur-sm hover:bg-opacity-30 transition-all duration-300">
                        <div className="text-2xl mb-2">🪵</div>
                        <span className="block text-sm font-medium">Wood Crafts</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="absolute bottom-0 left-0 right-0">
                  <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M0,64L48,69.3C96,75,192,85,288,80C384,75,480,53,576,48C672,43,768,53,864,69.3C960,85,1056,107,1152,112C1248,117,1344,107,1392,101.3L1440,96L1440,120L1392,120C1344,120,1248,120,1152,120C1056,120,960,120,864,120C768,120,672,120,576,120C480,120,384,120,288,120C192,120,96,120,48,120L0,120Z" fill="rgba(255,255,255,0.1)"/>
                  </svg>
                </div>
              </div>

              {/* Right Side - Auth Form */}
              <div className="lg:w-1/2 p-8 lg:p-12 flex items-center justify-center">
                <div className="w-full max-w-md">
                  
                  <div className="text-center mb-8">
                    <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-3">
                      {isLogin ? 'Welcome Back!' : 'Create Account'}
                    </h2>
                    <p className="text-gray-600 text-lg">
                      {isLogin ? 'Sign in to your artisan account' : 'Join the artisan community today'}
                    </p>
                  </div>

                  {/* Login/Signup Toggle */}
                  <div className="flex bg-gray-100 p-1 rounded-xl mb-6">
                    <button
                      onClick={() => {
                        setIsLogin(true);
                        setError('');
                        setFormData({
                          email: '',
                          password: '',
                          confirmPassword: '',
                          phoneNumber: '',
                          name: ''
                        });
                      }}
                      className={`flex-1 py-3 px-4 rounded-lg text-sm font-medium transition-all duration-200 ${
                        isLogin
                          ? 'bg-white text-gray-900 shadow-sm'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      Sign In
                    </button>
                    <button
                      onClick={() => {
                        setIsLogin(false);
                        setError('');
                        setFormData({
                          email: '',
                          password: '',
                          confirmPassword: '',
                          phoneNumber: '',
                          name: ''
                        });
                      }}
                      className={`flex-1 py-3 px-4 rounded-lg text-sm font-medium transition-all duration-200 ${
                        !isLogin
                          ? 'bg-white text-gray-900 shadow-sm'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      Sign Up
                    </button>
                  </div>

                  {/* Google Auth Button */}
                  <button
                    onClick={handleGoogleAuth}
                    disabled={loading}
                    className="w-full mb-6 bg-white border-2 border-gray-200 hover:border-gray-300 text-gray-700 py-3 px-4 rounded-xl font-medium transition-all duration-200 flex items-center justify-center hover:shadow-md active:scale-95"
                  >
                    <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                    </svg>
                    Continue with Google
                  </button>

                  <div className="relative mb-6">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-gray-300"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="bg-white px-4 text-gray-500">Or continue with</span>
                    </div>
                  </div>

                  {/* Auth Method Toggle */}
                  <div className="flex bg-gray-100 p-1 rounded-xl mb-6">
                    <button
                      onClick={() => setIsPhoneAuth(false)}
                      className={`flex-1 py-3 px-4 rounded-lg text-sm font-medium transition-all duration-200 ${
                        !isPhoneAuth
                          ? 'bg-white text-gray-900 shadow-sm'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      Email
                    </button>
                    <button
                      onClick={() => setIsPhoneAuth(true)}
                      className={`flex-1 py-3 px-4 rounded-lg text-sm font-medium transition-all duration-200 ${
                        isPhoneAuth
                          ? 'bg-white text-gray-900 shadow-sm'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      Phone
                    </button>
                  </div>

                  {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-4 text-sm">
                      {error}
                    </div>
                  )}

                  <form onSubmit={isPhoneAuth ? handlePhoneAuth : handleEmailAuth} className="space-y-5">
                    {!isPhoneAuth ? (
                      <>
                        {!isLogin && (
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Full Name
                            </label>
                            <input
                              type="text"
                              name="name"
                              required={!isLogin}
                              value={formData.name}
                              onChange={handleInputChange}
                              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                              placeholder="Enter your full name"
                            />
                          </div>
                        )}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Email Address
                          </label>
                          <input
                            type="email"
                            name="email"
                            required
                            value={formData.email}
                            onChange={handleInputChange}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                            placeholder="Enter your email"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Password
                          </label>
                          <input
                            type="password"
                            name="password"
                            required
                            value={formData.password}
                            onChange={handleInputChange}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                            placeholder="Enter your password"
                            minLength="6"
                          />
                        </div>
                        {!isLogin && (
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Confirm Password
                            </label>
                            <input
                              type="password"
                              name="confirmPassword"
                              required={!isLogin}
                              value={formData.confirmPassword}
                              onChange={handleInputChange}
                              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                              placeholder="Confirm your password"
                              minLength="6"
                            />
                          </div>
                        )}
                      </>
                    ) : (
                      <>
                        {!isLogin && (
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Full Name
                            </label>
                            <input
                              type="text"
                              name="name"
                              required={!isLogin}
                              value={formData.name}
                              onChange={handleInputChange}
                              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                              placeholder="Enter your full name"
                            />
                          </div>
                        )}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Phone Number
                          </label>
                          <div className="relative">
                            <span className="absolute left-4 top-3.5 text-gray-500 font-medium">+91</span>
                            <input
                              type="tel"
                              name="phoneNumber"
                              required
                              value={formData.phoneNumber}
                              onChange={handleInputChange}
                              className="w-full pl-14 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                              placeholder="Enter your phone number"
                              maxLength="10"
                              pattern="[0-9]{10}"
                            />
                          </div>
                        </div>
                      </>
                    )}

                    <button
                      type="submit"
                      disabled={loading}
                      className={`w-full py-3 px-4 border border-transparent rounded-xl text-sm font-medium text-white transition-all duration-200 ${
                        loading
                          ? 'bg-gray-400 cursor-not-allowed'
                          : 'bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 hover:shadow-lg transform hover:-translate-y-0.5'
                      }`}
                    >
                      {loading ? (
                        <div className="flex items-center justify-center">
                          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                          Processing...
                        </div>
                      ) : isPhoneAuth ? (
                        'Send OTP'
                      ) : isLogin ? (
                        'Sign In'
                      ) : (
                        'Create Account'
                      )}
                    </button>
                  </form>

                  <div id="recaptcha-container"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Success Popup */}
      {showSuccess && (
        <SuccessPopup 
          message={successMessage}
          onClose={() => setShowSuccess(false)}
        />
      )}
    </>
  );
};

export default AuthPage;
