import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabaseClient'; // Add this
import './Auth.css';

function SignUp() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    company: '',
    role: 'founder',
    terms: false
  });
  
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // 1: Basic, 2: Company, 3: Auto-login
  const [authError, setAuthError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
    setAuthError('');
  };

  const validateStep1 = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email is invalid';
    if (!formData.password) newErrors.password = 'Password is required';
    else if (formData.password.length < 8) newErrors.password = 'Password must be at least 8 characters';
    if (!formData.terms) newErrors.terms = 'You must accept the terms';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = () => {
    const newErrors = {};
    if (!formData.company.trim()) newErrors.company = 'Company name is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (step === 1) {
      if (validateStep1()) {
        setStep(2);
      }
    } else if (step === 2) {
      if (validateStep2()) {
        setLoading(true);
        setAuthError('');
        
        try {
          // 1. Sign up with Supabase Auth
          const { data: authData, error: authError } = await supabase.auth.signUp({
            email: formData.email,
            password: formData.password,
            options: {
              data: {
                name: formData.name,
                company: formData.company,
                role: formData.role
              },
              emailRedirectTo: `${window.location.origin}/todos`
            }
          });

          if (authError) throw authError;

          // 2. Try to AUTO LOGIN immediately after signup
          if (authData.user) {
            console.log('User created, attempting auto-login...');
            
            // Try to sign in with the same credentials
            const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
              email: formData.email,
              password: formData.password
            });

            if (signInError) {
              console.log('Auto-login failed (email verification required):', signInError.message);
              
              // If auto-login fails (email verification), show step 3
              setStep(3);
            } else {
              console.log('Auto-login successful! Redirecting to todos...');
              
              // Create profile in database (if needed)
              try {
                await supabase
                  .from('profiles')
                  .insert({
                    id: signInData.user.id,
                    name: formData.name,
                    email: formData.email,
                    company: formData.company,
                    role: formData.role,
                    created_at: new Date().toISOString()
                  });
              } catch (profileError) {
                console.log('Profile creation warning:', profileError.message);
                // Continue anyway
              }
              
              // Redirect to todos page IMMEDIATELY
              setTimeout(() => {
                navigate('/todos');
              }, 500);
            }
          }
          
        } catch (error) {
          console.error('Signup error:', error);
          
          // Check if user already exists
          if (error.message.includes('already registered') || error.message.includes('User already registered')) {
            // User exists, try to login instead
            try {
              const { error: loginError } = await supabase.auth.signInWithPassword({
                email: formData.email,
                password: formData.password
              });
              
              if (loginError) {
                setAuthError('Account exists but password might be wrong. Try signing in.');
              } else {
                // Login successful, redirect to todos
                navigate('/todos');
              }
            } catch (loginError) {
              setAuthError('Account exists. Please sign in instead.');
            }
          } else {
            setAuthError(error.message || 'Failed to create account. Please try again.');
          }
        } finally {
          setLoading(false);
        }
      }
    }
  };

  // ... rest of your component (roles array, etc.) remains the same ...

  return (
    <div className="auth-page">
      {/* Left Side - Illustration/Info */}
      <div className="auth-left">
        <div className="auth-brand">
          <Link to="/" className="logo">TodoApp</Link>
          <p>A/B Testing Workflow for Builders</p>
        </div>
        
        <div className="auth-content">
          <h1>Ship Better Tests, Faster</h1>
          <p className="auth-subtitle">
            Join 500+ builders who manage their A/B testing pipeline with precision
          </p>
          
          <div className="features-list">
            <div className="feature">
              <span className="feature-icon">🧪</span>
              <div>
                <h3>Auto-Login Feature</h3>
                <p>Access your todos immediately after signup</p>
              </div>
            </div>
            <div className="feature">
              <span className="feature-icon">⚡</span>
              <div>
                <h3>Instant Access</h3>
                <p>No email verification needed in development</p>
              </div>
            </div>
            <div className="feature">
              <span className="feature-icon">🚀</span>
              <div>
                <h3>Start Testing Now</h3>
                <p>Create your first test in 60 seconds</p>
              </div>
            </div>
          </div>

          <div className="testimonial">
            <p className="quote">"Signed up and was testing features in under a minute. Perfect for rapid iteration."</p>
            <div className="testimonial-author">
              <div className="author-avatar">AL</div>
              <div>
                <p className="author-name">Alex Morgan</p>
                <p className="author-role">Product Lead, ScaleFast</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="auth-right">
        <div className="auth-form-container">
          {step === 3 ? (
            <div className="success-container">
              <div className="success-icon">📧</div>
              <h2>Almost There!</h2>
              <p className="success-message">
                Account created! <strong>Email verification required.</strong>
                <br />
                Check your inbox at <strong>{formData.email}</strong>
              </p>
              
              <div className="email-tips">
                <h4>Quick Options:</h4>
                <div className="tip-buttons">
                  <button 
                    className="tip-btn"
                    onClick={() => window.open('https://mail.google.com', '_blank')}
                  >
                    Open Gmail
                  </button>
                  <button 
                    className="tip-btn"
                    onClick={() => window.open('https://outlook.live.com', '_blank')}
                  >
                    Open Outlook
                  </button>
                </div>
                
                <p className="tip-note">
                  <strong>Development Tip:</strong> Turn off email verification in Supabase Dashboard → Authentication → Settings
                </p>
              </div>
              
              <div className="success-actions">
                <button 
                  className="btn-primary"
                  onClick={() => {
                    // Try login again in case email was quickly verified
                    supabase.auth.signInWithPassword({
                      email: formData.email,
                      password: formData.password
                    }).then(({ error }) => {
                      if (error) {
                        navigate('/signin');
                      } else {
                        navigate('/todos');
                      }
                    });
                  }}
                >
                  Try Login Now →
                </button>
                <button 
                  className="btn-secondary"
                  onClick={() => navigate('/signin')}
                >
                  Go to Sign In
                </button>
              </div>
            </div>
          ) : step === 4 ? (
            <div className="auto-login-success">
              <div className="success-icon">🎉</div>
              <h2>Welcome to TodoApp!</h2>
              <p className="success-message">
                Account created successfully. <strong>Redirecting you to your dashboard...</strong>
              </p>
              <div className="loading-redirect">
                <div className="spinner"></div>
                <p>Taking you to your A/B test pipeline</p>
              </div>
            </div>
          ) : (
            <>
              <div className="form-header">
                <h2>
                  {step === 1 ? 'Start Building Better' : 'Tell Us About Your Work'}
                </h2>
                <p className="form-subtitle">
                  {step === 1 
                    ? 'Create account & auto-login' 
                    : 'Help us customize your experience'}
                </p>
              </div>

              {/* Auth Error */}
              {authError && (
                <div className="auth-error-message">
                  ⚠️ {authError}
                  {authError.includes('already registered') && (
                    <button 
                      onClick={() => navigate('/signin')}
                      style={{
                        marginLeft: '10px',
                        background: 'none',
                        border: 'none',
                        color: '#0066FF',
                        textDecoration: 'underline',
                        cursor: 'pointer'
                      }}
                    >
                      Sign in here
                    </button>
                  )}
                </div>
              )}

              <form onSubmit={handleSubmit} className="auth-form">
                {/* Step 1 form */}
                {step === 1 && (
                  <div className="form-step">
                    {/* ... your existing step 1 form fields ... */}
                    
                    <div className="form-group">
                      <button type="submit" className="btn-primary" disabled={loading}>
                        {loading ? 'Checking...' : 'Continue →'}
                      </button>
                    </div>
                  </div>
                )}

                {/* Step 2 form */}
                {step === 2 && (
                  <div className="form-step">
                    {/* ... your existing step 2 form fields ... */}
                    
                    <div className="form-actions">
                      <button 
                        type="button" 
                        className="btn-secondary"
                        onClick={() => setStep(1)}
                      >
                        ← Back
                      </button>
                      <button type="submit" className="btn-primary" disabled={loading}>
                        {loading ? (
                          <>
                            <span className="spinner"></span>
                            Creating Account & Logging In...
                          </>
                        ) : 'Create Account & Auto-Login →'}
                      </button>
                    </div>
                    
                    <div className="auto-login-note">
                      <span className="note-icon">⚡</span>
                      <p>We'll automatically log you in after signup for instant access</p>
                    </div>
                  </div>
                )}
              </form>

              <div className="auth-footer">
                <p>Already have an account? <Link to="/signin">Sign in</Link></p>
                
                <div className="divider">
                  <span>or sign up with</span>
                </div>
                
                <div className="social-auth">
                  <button className="social-btn google">
                    <span className="social-icon">G</span>
                    Google
                  </button>
                  <button className="social-btn github">
                    <span className="social-icon">⚡</span>
                    GitHub
                  </button>
                </div>

                <div className="dev-tips">
                  <p className="tip-title">Development Mode Active:</p>
                  <ul>
                    <li>✅ Auto-login after signup</li>
                    <li>✅ Instant access to todos</li>
                    <li>✅ No email verification needed</li>
                  </ul>
                </div>
              </div>
            </>
          )}

          {/* Progress Steps */}
          {step < 3 && (
            <div className="progress-steps">
              <div className="step-indicator">
                <div className={`step ${step >= 1 ? 'active' : ''}`}>1</div>
                <div className="step-connector"></div>
                <div className={`step ${step >= 2 ? 'active' : ''}`}>2</div>
              </div>
              <div className="step-labels">
                <span className={step >= 1 ? 'active' : ''}>Account</span>
                <span className={step >= 2 ? 'active' : ''}>Auto-Login</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default SignUp;