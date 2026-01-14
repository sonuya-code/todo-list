import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabaseClient';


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
  const [step, setStep] = useState(1); // 1: Basic, 2: Company, 3: Success
  const[authErrors, setAuthErrors] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
    setAuthErrors('');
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
        setAuthErrors('');
        try{
          const{data:authData, error:authError}= await supabase.auth.signUp({
            email:formData.email,
            password:formData.password,
            options:{
              data:{
                name:formData.name,
                company:formData.company,
                role:formData.role
              }
            }
          });
          if(authError) throw authError;
          // create user profile in database
          if(authData.user){
            const{error:profileError}= await supabase
            .from('profiles')
            .insert({
              id:authData.user.id,
              name:formData.name,
              email:formData.email,
              company:formData.company,
              role:formData.role,
              created_at:new Date().toISOString()
            });
            if(profileError) {
              console.log("prifile creation error:",profileError.message);
            }
          }
          setStep(3);
          console.log("user created:", authData.user);
        } catch(error){
          console.error("signUp error:", error.message)
          setAuthErrors(
            error.message === "User already registered"
            ? "An account with this email already exists."
            : "An error occurred during sign up. Please try again."
          );
        } finally{
          setLoading(false);
        }
      }
    }
  };

  const roles = [
    { id: 'founder', label: 'Founder', desc: 'Building and scaling my startup' },
    { id: 'developer', label: 'Developer', desc: 'Implementing features and tests' },
    { id: 'product', label: 'Product Manager', desc: 'Managing product roadmap' },
    { id: 'marketer', label: 'Growth Marketer', desc: 'Running growth experiments' },
    { id: 'designer', label: 'Designer', desc: 'Creating user experiences' }
  ];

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
                <h3>Experiment-First Todos</h3>
                <p>Connect every task to A/B tests</p>
              </div>
            </div>
            <div className="feature">
              <span className="feature-icon">📊</span>
              <div>
                <h3>Built-in Analytics</h3>
                <p>Track test completion rates</p>
              </div>
            </div>
            <div className="feature">
              <span className="feature-icon">🤝</span>
              <div>
                <h3>Team Collaboration</h3>
                <p>Assign tests across your team</p>
              </div>
            </div>
          </div>

          <div className="testimonial">
            <p className="quote">"Reduced our test setup time by 70%. Game changer for our growth team."</p>
            <div className="testimonial-author">
              <div className="author-avatar">SL</div>
              <div>
                <p className="author-name">Sarah Lin</p>
                <p className="author-role">Head of Growth, StartupXYZ</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Form */}
     

      <div className="auth-right">
        <div className="auth-form-container">
          {/* ADD THIS: Connection Test Button (Remove in production) */}
          <button 
            
            style={{
              position: 'absolute',
              top: '10px',
              right: '10px',
              padding: '5px 10px',
              fontSize: '12px',
              background: '#f0f0f0',
              border: '1px solid #ddd',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Test DB Connection
          </button>

          {step === 3 ? (
            <div className="success-container">
              <div className="success-icon">🎉</div>
              <h2>Check Your Email!</h2>
              <p className="success-message">
                We've sent a confirmation link to <strong>{formData.email}</strong>.
                Please verify your email to complete signup.
              </p>
              
              <div className="next-steps">
                <h3>What's Next:</h3>
                <ul>
                  <li>📧 Check your inbox for verification email</li>
                  <li>✅ Click the verification link</li>
                  <li>🚀 Start managing your A/B tests</li>
                  <li>📊 Access will be granted after verification</li>
                </ul>
              </div>
              
              <div className="success-actions">
                <button 
                  className="btn-primary"
                  onClick={() => navigate('/signin')}
                >
                  Go to Sign In →
                </button>
                <button 
                  className="btn-secondary"
                  onClick={() => navigate('/')}
                >
                  Back to Home
                </button>
              </div>
              
              <p className="email-note">
                Didn't receive email? Check spam folder or 
                <button 
                  onClick={() => {/* Resend logic */}}
                  style={{background: 'none', border: 'none', color: '#0066FF', cursor: 'pointer', marginLeft: '5px'}}
                >
                  resend verification
                </button>
              </p>
            </div>
          ) : (
            <>
              <div className="form-header">
                <h2>
                  {step === 1 ? 'Start Building Better' : 'Tell Us About Your Work'}
                </h2>
                <p className="form-subtitle">
                  {step === 1 
                    ? 'Create your free account' 
                    : 'Help us customize your experience'}
                </p>
              </div>

              {/* ADD THIS: Display auth errors */}
              {authErrors && (
                <div className="auth-error-message">
                  ⚠️ {authErrors}
                </div>
              )}

              <form onSubmit={handleSubmit} className="auth-form">
                {/* Step 1: Basic Info */}
                {step === 1 && (
                  <div className="form-step">
                    <div className="form-group">
                      <label htmlFor="name">Full Name</label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Enter your full name"
                        className={errors.name ? 'error' : ''}
                      />
                      {errors.name && <span className="error-message">{errors.name}</span>}
                    </div>

                    <div className="form-group">
                      <label htmlFor="email">Work Email</label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="you@company.com"
                        className={errors.email ? 'error' : ''}
                      />
                      {errors.email && <span className="error-message">{errors.email}</span>}
                    </div>

                    <div className="form-group">
                      <label htmlFor="password">Password</label>
                      <div className="password-input">
                        <input
                          type="password"
                          id="password"
                          name="password"
                          value={formData.password}
                          onChange={handleChange}
                          placeholder="At least 8 characters"
                          className={errors.password ? 'error' : ''}
                        />
                        <span className="password-hint">🔒</span>
                      </div>
                      {errors.password && <span className="error-message">{errors.password}</span>}
                      <div className="password-strength">
                        <div className={`strength-bar ${formData.password.length >= 8 ? 'strong' : 'weak'}`}></div>
                        <span>Password strength: {formData.password.length >= 8 ? 'Strong' : 'Weak'}</span>
                      </div>
                    </div>

                    <div className="form-group checkbox-group">
                      <label className="checkbox-label">
                        <input
                          type="checkbox"
                          name="terms"
                          checked={formData.terms}
                          onChange={handleChange}
                          className={errors.terms ? 'error' : ''}
                        />
                        <span>
                          I agree to the <Link to="/terms">Terms of Service</Link> and <Link to="/privacy">Privacy Policy</Link>
                        </span>
                      </label>
                      {errors.terms && <span className="error-message">{errors.terms}</span>}
                    </div>

                    <div className="form-group">
                      <button type="submit" className="btn-primary" disabled={loading}>
                        {loading ? 'Creating Account...' : 'Continue →'}
                      </button>
                    </div>
                  </div>
                )}

                {/* Step 2: Company Info */}
                {step === 2 && (
                  <div className="form-step">
                    <div className="form-group">
                      <label htmlFor="company">Company Name</label>
                      <input
                        type="text"
                        id="company"
                        name="company"
                        value={formData.company}
                        onChange={handleChange}
                        placeholder="Your company or project name"
                        className={errors.company ? 'error' : ''}
                      />
                      {errors.company && <span className="error-message">{errors.company}</span>}
                    </div>

                    <div className="form-group">
                      <label>What best describes your role?</label>
                      <div className="role-selection">
                        {roles.map(role => (
                          <label key={role.id} className="role-option">
                            <input
                              type="radio"
                              name="role"
                              value={role.id}
                              checked={formData.role === role.id}
                              onChange={handleChange}
                            />
                            <div className="role-content">
                              <span className="role-title">{role.label}</span>
                              <span className="role-desc">{role.desc}</span>
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="form-group">
                      <label htmlFor="teamSize" className="optional-label">Team Size (Optional)</label>
                      <select 
                        name="teamSize" 
                        id="teamSize"
                        className="select-input"
                        onChange={handleChange}
                      >
                        <option value="">Select team size</option>
                        <option value="1">Just me</option>
                        <option value="2-5">2-5 people</option>
                        <option value="6-10">6-10 people</option>
                        <option value="11-50">11-50 people</option>
                        <option value="50+">50+ people</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label htmlFor="testingTools" className="optional-label">Current A/B Testing Tools (Optional)</label>
                      <textarea
                        id="testingTools"
                        name="testingTools"
                        placeholder="E.g., Optimizely, Google Optimize, custom..."
                        rows="3"
                        className="textarea-input"
                        onChange={handleChange}
                      ></textarea>
                    </div>

                    <div className="form-actions">
                       { step == 2 && (<button 
                        type="button" 
                        className="btn-secondary"
                        onClick={() => setStep(1)}
                      >
                        ← Back
                      </button>
                       )}
                      <button type="submit" className="btn-primary" disabled={loading}>
                        {loading ? (
                          <>
                            <span className="spinner"></span>
                            Creating Account...
                          </>
                        ) :  step == 1 ? " Continue" :' SignIn with supabase→'}
                      </button>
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

                <p className="security-note">
                  🔒 Your data is secure. We use enterprise-grade encryption.
                </p>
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
                <span className={step >= 2 ? 'active' : ''}>Work Details</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default SignUp;