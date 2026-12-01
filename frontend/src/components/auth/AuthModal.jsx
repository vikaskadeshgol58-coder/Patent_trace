import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Circle, Eye, EyeOff, X, Check } from 'lucide-react';

/* =========================================================================
   INLINE ICON COMPONENTS (lucide-react 1.x compat)
   ========================================================================= */
function GoogleIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
    </svg>
  );
}

function GithubIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
    </svg>
  );
}

const VIDEO_URL = "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260506_081238_406ed0e3-5d83-436e-a512-0bbff7ec5b95.mp4";

/* =========================================================================
   STYLES — all inline, no Tailwind dependency
   ========================================================================= */
const S = {
  overlay: {
    position: 'fixed', inset: 0, zIndex: 50,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: '8px',
    backgroundColor: 'rgba(0,0,0,0.85)',
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
  },
  modal: {
    position: 'relative',
    display: 'flex',
    width: '100%',
    maxWidth: '900px',
    maxHeight: '92vh',
    minHeight: '580px',
    backgroundColor: '#000',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '24px',
    overflow: 'hidden',
    boxShadow: '0 25px 60px rgba(0,0,0,0.6)',
  },
  closeBtn: {
    position: 'absolute', top: '20px', right: '20px', zIndex: 30,
    padding: '8px',
    color: 'rgba(255,255,255,0.5)',
    backgroundColor: 'rgba(255,255,255,0.05)',
    border: 'none', borderRadius: '50%',
    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
    transition: 'all 0.2s',
  },
  // LEFT COLUMN
  leftCol: {
    position: 'relative',
    width: '52%',
    flexShrink: 0,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: '32px',
    paddingLeft: '24px',
    paddingRight: '24px',
    overflow: 'hidden',
  },
  bgVideo: {
    position: 'absolute', inset: 0,
    width: '100%', height: '100%',
    objectFit: 'cover',
    pointerEvents: 'none',
  },
  leftContent: {
    position: 'relative', zIndex: 10,
    width: '100%', maxWidth: '280px',
    display: 'flex', flexDirection: 'column', gap: '24px',
  },
  brand: {
    display: 'flex', alignItems: 'center', gap: '8px',
  },
  brandText: {
    fontSize: '1.1rem', fontWeight: 600, letterSpacing: '-0.02em', color: '#fff',
  },
  headingBlock: {
    display: 'flex', flexDirection: 'column', gap: '8px',
  },
  heading: {
    fontSize: '2rem', fontWeight: 500, letterSpacing: '-0.03em',
    color: '#fff', lineHeight: 1.15,
  },
  headingDesc: {
    fontSize: '0.82rem', color: 'rgba(255,255,255,0.6)', lineHeight: 1.6, paddingLeft: '4px',
  },
  stepsList: {
    display: 'flex', flexDirection: 'column', gap: '8px',
  },
  // RIGHT COLUMN
  rightCol: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '40px 32px',
    overflowY: 'auto',
  },
  rightInner: {
    width: '100%', maxWidth: '400px',
    display: 'flex', flexDirection: 'column', gap: '24px',
  },
  formHeader: {
    display: 'flex', flexDirection: 'column', gap: '6px',
  },
  formTitle: {
    fontSize: '1.6rem', fontWeight: 500, letterSpacing: '-0.03em', color: '#fff',
  },
  formSubtitle: {
    fontSize: '0.82rem', color: 'rgba(255,255,255,0.4)',
  },
  socialGrid: {
    display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px',
  },
  divider: {
    display: 'flex', alignItems: 'center', gap: '12px',
  },
  dividerLine: {
    flex: 1, height: '1px', backgroundColor: 'rgba(255,255,255,0.1)',
  },
  dividerText: {
    fontSize: '0.75rem', color: 'rgba(255,255,255,0.3)',
    fontWeight: 500, whiteSpace: 'nowrap',
  },
  guestBtn: {
    width: '100%', padding: '11px 16px',
    backgroundColor: 'rgba(139,92,246,0.12)',
    border: '1px solid rgba(139,92,246,0.3)',
    borderRadius: '12px',
    color: '#c4b5fd', fontSize: '0.85rem', fontWeight: 500,
    cursor: 'pointer', display: 'flex', alignItems: 'center',
    justifyContent: 'center', gap: '8px',
    transition: 'all 0.2s',
  },
  nameRow: {
    display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px',
  },
  submitBtn: {
    width: '100%', height: '48px',
    backgroundColor: '#fff', color: '#000',
    border: 'none', borderRadius: '12px',
    fontSize: '0.9rem', fontWeight: 600,
    cursor: 'pointer', display: 'flex',
    alignItems: 'center', justifyContent: 'center',
    gap: '8px', transition: 'all 0.15s',
    marginTop: '8px',
  },
  toggleLink: {
    textAlign: 'center', paddingTop: '4px',
    fontSize: '0.82rem', color: 'rgba(255,255,255,0.5)',
  },
};

/* =========================================================================
   STEP ITEM — inline styles
   ========================================================================= */
export function StepItem({ number, text, active = false }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: '12px',
      padding: '12px 14px', borderRadius: '16px',
      backgroundColor: active ? '#fff' : '#1A1A1A',
      color: active ? '#000' : '#fff',
      border: active ? '1px solid #fff' : '1px solid transparent',
      transition: 'all 0.3s',
    }}>
      <div style={{
        width: '22px', height: '22px', borderRadius: '50%',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '11px', fontWeight: 700, flexShrink: 0,
        backgroundColor: active ? '#000' : 'rgba(255,255,255,0.1)',
        color: active ? '#fff' : 'rgba(255,255,255,0.4)',
      }}>
        {active ? <Check size={12} strokeWidth={3} /> : number}
      </div>
      <span style={{ fontSize: '0.84rem', fontWeight: 500, letterSpacing: '-0.01em' }}>
        {text}
      </span>
    </div>
  );
}

/* =========================================================================
   SOCIAL BUTTON — inline styles
   ========================================================================= */
export function SocialButton({ icon, label, onClick }) {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        gap: '8px', height: '44px',
        backgroundColor: hovered ? 'rgba(255,255,255,0.05)' : '#000',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: '12px', color: '#fff',
        fontSize: '0.82rem', fontWeight: 500,
        cursor: 'pointer', transition: 'all 0.2s',
      }}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

/* =========================================================================
   INPUT GROUP — inline styles
   ========================================================================= */
export function InputGroup({ label, placeholder, type = 'text', value, onChange, required = false }) {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', width: '100%', textAlign: 'left' }}>
      <label style={{ fontSize: '0.82rem', fontWeight: 500, color: '#fff', letterSpacing: '-0.01em' }}>
        {label}
      </label>
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required={required}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          width: '100%',
          backgroundColor: '#1A1A1A',
          border: `1px solid ${focused ? 'rgba(255,255,255,0.3)' : 'transparent'}`,
          borderRadius: '12px', height: '44px',
          padding: '0 16px', color: '#fff',
          fontSize: '0.84rem', outline: 'none',
          fontFamily: 'inherit',
          transition: 'border-color 0.2s',
        }}
      />
    </div>
  );
}

/* =========================================================================
   AUTH MODAL — main export
   ========================================================================= */
export function AuthModal({ isOpen, onClose, initialMode = 'signup', onLoginSuccess }) {
  const [isSignUp, setIsSignUp] = useState(initialMode === 'signup');
  const [showPassword, setShowPassword] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [closeBtnHovered, setCloseBtnHovered] = useState(false);
  const [submitHovered, setSubmitHovered] = useState(false);

  if (!isOpen) return null;

  const handleGuestLogin = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      if (onLoginSuccess) {
        onLoginSuccess({ name: 'Guest Analyst', email: 'guest@patenttrace.com', isGuest: true });
      }
      onClose();
    }, 400);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      const displayName = isSignUp
        ? `${firstName || 'Enterprise'} ${lastName || 'User'}`.trim()
        : (email.split('@')[0] || 'Patent Analyst');
      if (onLoginSuccess) {
        onLoginSuccess({ name: displayName, email: email || 'user@patenttrace.com', isGuest: false });
      }
      onClose();
    }, 500);
  };

  // Stagger variants for left column
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.15, delayChildren: 0.2 } },
  };
  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
  };

  return (
    <div style={S.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        style={S.modal}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="Close modal"
          onMouseEnter={() => setCloseBtnHovered(true)}
          onMouseLeave={() => setCloseBtnHovered(false)}
          style={{
            ...S.closeBtn,
            color: closeBtnHovered ? '#fff' : 'rgba(255,255,255,0.5)',
            backgroundColor: closeBtnHovered ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.05)',
          }}
        >
          <X size={20} />
        </button>

        {/* ── LEFT COLUMN (hidden on narrow viewports via media simulation) ── */}
        <div style={S.leftCol}>
          {/* Pure video — no overlays */}
          <video
            src={VIDEO_URL}
            style={S.bgVideo}
            autoPlay muted loop playsInline
          />
          {/* Hero content */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            style={S.leftContent}
          >
            {/* Brand */}
            <motion.div variants={itemVariants} style={S.brand}>
              <Circle size={18} fill="#fff" color="#fff" />
              <span style={S.brandText}>Aurora</span>
            </motion.div>
            {/* Heading */}
            <motion.div variants={itemVariants} style={S.headingBlock}>
              <h2 style={S.heading}>Join Aurora</h2>
              <p style={S.headingDesc}>Follow these 3 quick phases to activate your space.</p>
            </motion.div>
            {/* Steps */}
            <motion.div variants={itemVariants} style={S.stepsList}>
              <StepItem number={1} text="Register your identity" active />
              <StepItem number={2} text="Configure your studio" />
              <StepItem number={3} text="Finalize your profile" />
            </motion.div>
          </motion.div>
        </div>

        {/* ── RIGHT COLUMN ── */}
        <div style={S.rightCol}>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            style={S.rightInner}
          >
            {/* Header */}
            <div style={S.formHeader}>
              <h2 style={S.formTitle}>
                {isSignUp ? 'Create New Profile' : 'Welcome Back'}
              </h2>
              <p style={S.formSubtitle}>
                {isSignUp
                  ? 'Input your basic details to begin the journey.'
                  : 'Sign in to your Patent Trace workspace.'}
              </p>
            </div>

            {/* Social Buttons */}
            <div style={S.socialGrid}>
              <SocialButton icon={<GoogleIcon size={16} />} label="Google" onClick={() => {}} />
              <SocialButton icon={<GithubIcon size={16} />} label="GitHub" onClick={() => {}} />
            </div>

            {/* Divider */}
            <div style={S.divider}>
              <div style={S.dividerLine} />
              <span style={S.dividerText}>or continue with email</span>
              <div style={S.dividerLine} />
            </div>

            {/* Guest Login */}
            <button
              type="button"
              onClick={handleGuestLogin}
              disabled={loading}
              style={S.guestBtn}
            >
              <span>⚡</span>
              <span>Continue as Guest</span>
            </button>

            {/* Form */}
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {isSignUp && (
                <div style={S.nameRow}>
                  <InputGroup label="First Name" placeholder="Jane" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
                  <InputGroup label="Last Name" placeholder="Smith" value={lastName} onChange={(e) => setLastName(e.target.value)} />
                </div>
              )}
              <InputGroup label="Email address" placeholder="jane@company.com" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              <div style={{ position: 'relative' }}>
                <InputGroup
                  label="Password"
                  placeholder="••••••••••••"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute', right: '14px', top: '34px',
                    color: 'rgba(255,255,255,0.4)', backgroundColor: 'transparent',
                    border: 'none', cursor: 'pointer', display: 'flex',
                    alignItems: 'center', padding: 0,
                    transition: 'color 0.2s',
                  }}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {isSignUp && (
                <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', paddingLeft: '4px' }}>
                  Requires at least 8 symbols.
                </p>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                onMouseEnter={() => setSubmitHovered(true)}
                onMouseLeave={() => setSubmitHovered(false)}
                style={{
                  ...S.submitBtn,
                  backgroundColor: submitHovered ? 'rgba(255,255,255,0.9)' : '#fff',
                  transform: submitHovered ? 'scale(0.99)' : 'scale(1)',
                  opacity: loading ? 0.75 : 1,
                }}
              >
                {loading ? 'Authenticating…' : (isSignUp ? 'Create Account' : 'Sign In to Workspace')}
              </button>
            </form>

            {/* Toggle */}
            <div style={S.toggleLink}>
              <button
                type="button"
                onClick={() => setIsSignUp(!isSignUp)}
                style={{ background: 'none', border: 'none', fontSize: '0.82rem', color: 'rgba(255,255,255,0.5)', cursor: 'pointer' }}
              >
                {isSignUp ? (
                  <span>Member of the team? <strong style={{ color: '#fff', textDecoration: 'underline', fontWeight: 500 }}>Log in</strong></span>
                ) : (
                  <span>New to Patent Trace? <strong style={{ color: '#fff', textDecoration: 'underline', fontWeight: 500 }}>Create an account</strong></span>
                )}
              </button>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
