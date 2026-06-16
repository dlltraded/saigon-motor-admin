import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, Lock, Key, ShieldAlert } from 'lucide-react';

export default function IntroPortal({ onUnlock }) {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(false);
  const [shake, setShake] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [speedLines, setSpeedLines] = useState([]);

  // Generate random speed lines
  useEffect(() => {
    const lines = Array.from({ length: 15 }).map((_, idx) => ({
      id: idx,
      top: `${Math.random() * 100}%`,
      width: `${50 + Math.random() * 150}px`,
      duration: `${0.8 + Math.random() * 1.5}s`,
      delay: `${Math.random() * 2}s`
    }));
    setSpeedLines(lines);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (password === '893491') {
      setIsUnlocked(true);
      setError(false);
      // Let success transition play before entering dashboard
      setTimeout(() => {
        onUnlock();
      }, 700);
    } else {
      setError(true);
      setShake(true);
      setPassword('');
      setTimeout(() => {
        setShake(false);
      }, 400);
    }
  };

  return (
    <div className="intro-container">
      {/* CRT Scanline styling */}
      <div className="intro-scanline"></div>

      {/* Speed lines in background */}
      <div className="speed-lines-bg">
        {speedLines.map(line => (
          <div
            key={line.id}
            className="speed-line"
            style={{
              top: line.top,
              width: line.width,
              animationDuration: line.duration,
              animationDelay: line.delay
            }}
          ></div>
        ))}
      </div>

      {/* Perspectives Cyberpunk Grid */}
      <div className="intro-grid"></div>

      {/* Main Lock Card */}
      <div 
        className={`intro-card ${shake ? 'shake-animation' : ''}`}
        style={{
          transition: 'all 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
          transform: isUnlocked ? 'scale(1.1) translateY(-30px)' : 'none',
          opacity: isUnlocked ? 0 : 1,
          boxShadow: isUnlocked ? '0 0 100px rgba(249, 115, 22, 0.8)' : '0 20px 50px rgba(0, 0, 0, 0.7), 0 0 30px rgba(249, 115, 22, 0.1)'
        }}
      >
        {/* Speedometer logo representation */}
        <div style={{ position: 'relative', width: '100px', height: '100px', margin: '0 auto 24px' }}>
          <svg width="100" height="100" viewBox="0 0 100 100">
            {/* outer dial */}
            <circle cx="50" cy="50" r="45" fill="none" stroke="#27272a" strokeWidth="6" />
            <circle 
              cx="50" 
              cy="50" 
              r="45" 
              fill="none" 
              stroke="url(#introSpeedGlow)" 
              strokeWidth="5" 
              strokeDasharray="210" 
              strokeDashoffset="70" 
              strokeLinecap="round" 
              style={{
                transform: 'rotate(-20deg)',
                transformOrigin: 'center'
              }}
            />
            {/* dial markings */}
            <path d="M 50 10 L 50 16 M 90 50 L 84 50 M 50 90 L 50 84 M 10 50 L 16 50" stroke="#71717a" strokeWidth="2" />
            {/* glowing red zone */}
            <path d="M 82 25 A 45 45 0 0 1 90 50" fill="none" stroke="#ef4444" strokeWidth="5" />
            
            <defs>
              <linearGradient id="introSpeedGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f97316" />
                <stop offset="100%" stopColor="#ea580c" />
              </linearGradient>
            </defs>
            
            {/* needle pin */}
            <circle cx="50" cy="50" r="6" fill="#ea580c" />
            
            {/* needle pointer */}
            <line 
              x1="50" 
              y1="50" 
              x2="50" 
              y2="15" 
              stroke="#ea580c" 
              strokeWidth="3.5" 
              strokeLinecap="round" 
              className={isUnlocked ? '' : 'speedometer-needle'}
              style={{
                transformOrigin: '50px 50px',
                transform: isUnlocked ? 'rotate(130deg)' : undefined,
                transition: isUnlocked ? 'transform 0.5s cubic-bezier(0.19, 1, 0.22, 1)' : undefined
              }}
            />
          </svg>
          
          <div style={{
            position: 'absolute',
            bottom: '10px',
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'var(--bg-primary)',
            padding: '2px 8px',
            border: '1px solid var(--border-color)',
            borderRadius: '4px',
            fontSize: '9px',
            fontFamily: 'var(--font-mono)',
            color: 'var(--brand-color)',
            fontWeight: '600'
          }}>
            {isUnlocked ? '220 KM/H' : 'REV LIMIT'}
          </div>
        </div>

        {/* Brand Header */}
        <img src="/logo.png" alt="Saigon Motor Logo" style={{ width: '120px', height: 'auto', marginBottom: '16px', margin: '0 auto' }} />
        <h1 
          className="text-neon-glow" 
          style={{ 
            fontSize: '28px', 
            fontWeight: '800', 
            color: 'var(--text-primary)', 
            marginBottom: '4px',
            letterSpacing: '0.05em' 
          }}
        >
          SAIGON MOTOR
        </h1>
        <p 
          style={{ 
            fontSize: '11px', 
            fontFamily: 'var(--font-mono)', 
            color: 'var(--brand-color)', 
            textTransform: 'uppercase',
            letterSpacing: '0.2em',
            marginBottom: '32px'
          }}
        >
          368 Group • Internal System
        </p>

        {/* Lock Portal Body */}
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '20px', textAlign: 'left', position: 'relative' }}>
            <label 
              htmlFor="intro-password"
              style={{ 
                display: 'block', 
                fontSize: '11px', 
                fontWeight: '600', 
                color: 'var(--text-secondary)', 
                marginBottom: '8px',
                textTransform: 'uppercase',
                letterSpacing: '0.05em'
              }}
            >
              Mật mã vận hành hệ thống
            </label>
            <div style={{ position: 'relative' }}>
              <Key 
                size={16} 
                style={{ 
                  position: 'absolute', 
                  left: '12px', 
                  top: '50%', 
                  transform: 'translateY(-50%)', 
                  color: error ? 'var(--risk-red)' : 'var(--text-tertiary)',
                  transition: 'color 0.15s ease'
                }} 
              />
              <input
                id="intro-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Nhập mã mở khóa (6 số)..."
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value.replace(/\D/g, '').slice(0, 8)); // restrict to numeric input for ease
                  if (error) setError(false);
                }}
                className="form-control"
                style={{
                  paddingLeft: '40px',
                  paddingRight: '40px',
                  borderColor: error ? 'var(--risk-red)' : (password ? 'var(--brand-color)' : undefined),
                  boxShadow: error ? '0 0 10px rgba(239, 68, 68, 0.15)' : (password ? '0 0 10px rgba(249, 115, 22, 0.1)' : undefined),
                  letterSpacing: !showPassword && password ? '0.3em' : 'normal',
                  fontSize: '15px',
                  fontWeight: '600'
                }}
                autoFocus
                autoComplete="off"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-tertiary)',
                  cursor: 'pointer',
                  padding: '2px'
                }}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div 
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '8px', 
                color: 'var(--risk-red)', 
                fontSize: '12px', 
                marginBottom: '20px',
                background: 'var(--risk-red-bg)',
                border: '1px solid var(--risk-red-border)',
                padding: '8px 12px',
                borderRadius: '6px'
              }}
              className="animated-fade-in"
            >
              <ShieldAlert size={16} style={{ flexShrink: 0 }} />
              <span>Sai mật mã vận hành. Vui lòng kiểm tra lại!</span>
            </div>
          )}

          {/* Unlock Button */}
          <button
            type="submit"
            className="btn btn-primary"
            style={{
              width: '100%',
              padding: '12px',
              fontWeight: '700',
              fontSize: '13px',
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
              background: isUnlocked 
                ? 'var(--risk-green)' 
                : 'linear-gradient(135deg, var(--brand-color) 0%, var(--brand-hover) 100%)',
              boxShadow: isUnlocked 
                ? '0 0 20px rgba(16, 185, 129, 0.4)' 
                : '0 4px 15px rgba(249, 115, 22, 0.3)',
              border: 'none',
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              cursor: 'pointer',
              transition: 'all 0.3s cubic-bezier(0.19, 1, 0.22, 1)'
            }}
            disabled={isUnlocked}
          >
            <Lock size={14} style={{ display: isUnlocked ? 'none' : 'block' }} />
            <span>{isUnlocked ? 'ĐÃ KHỚP - ĐANG MỞ KHÓA...' : 'MỞ KHÓA HỆ THỐNG'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
