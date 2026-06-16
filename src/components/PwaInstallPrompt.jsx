import React, { useState, useEffect } from 'react';
import { Download, Info, X } from 'lucide-react';

export default function PwaInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showIosPrompt, setShowIosPrompt] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    // Check if already installed
    if (window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone) {
      setIsStandalone(true);
      return;
    }

    // Handle beforeinstallprompt for Android/Windows
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // Detect iOS Safari
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIos = /iphone|ipad|ipod/.test(userAgent);
    const isSafari = /safari/.test(userAgent) && !/chrome|crios|fxios/.test(userAgent);
    
    if (isIos && isSafari) {
      setShowIosPrompt(true);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
    }
  };

  // Do not show if already installed or user dismissed
  if (isStandalone || isDismissed) return null;
  
  // Do not show if not installable (unless iOS)
  if (!deferredPrompt && !showIosPrompt) return null;

  return (
    <div style={{
      margin: '12px',
      padding: '12px',
      background: 'rgba(16, 185, 129, 0.1)',
      border: '1px dashed #10b981',
      borderRadius: '8px',
      position: 'relative'
    }}>
      <button 
        onClick={() => setIsDismissed(true)}
        style={{ position: 'absolute', top: '4px', right: '4px', background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
      >
        <X size={14} />
      </button>

      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
        <Download size={16} color="#10b981" />
        <span style={{ fontWeight: '600', fontSize: '13px', color: 'var(--text-primary)' }}>Cài đặt App</span>
      </div>

      {deferredPrompt ? (
        <>
          <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '8px', lineHeight: '1.4' }}>
            Cài đặt Saigon Motor ra màn hình chính để sử dụng nhanh hơn.
          </p>
          <button 
            onClick={handleInstallClick}
            style={{
              width: '100%',
              padding: '6px',
              background: '#10b981',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              fontSize: '12px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            Cài đặt ngay
          </button>
        </>
      ) : showIosPrompt ? (
        <div style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
          Để cài đặt App trên iPhone, bấm nút <strong>Chia sẻ (Share)</strong> ở thanh công cụ Safari và chọn <strong>"Thêm vào MH chính" (Add to Home Screen)</strong>.
        </div>
      ) : null}
    </div>
  );
}
