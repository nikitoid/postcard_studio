import React, { useState, useEffect } from 'react';
import { Toaster } from 'sonner';

const MOBILE_MEDIA_QUERY = '(max-width: 1023px)';

/**
 * Editorial styled Toast Notification Provider using Sonner.
 * Positions toasts at top-center on mobile viewports to avoid overlapping the sticky export bar.
 */
export const ToastProvider: React.FC = () => {
  const [isMobile, setIsMobile] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false;
    }
    return window.matchMedia(MOBILE_MEDIA_QUERY).matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }

    const mediaQuery = window.matchMedia(MOBILE_MEDIA_QUERY);
    const handleChange = (event: MediaQueryListEvent) => {
      setIsMobile(event.matches);
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  return (
    <Toaster
      position={isMobile ? 'top-center' : 'bottom-right'}
      richColors
      closeButton
      toastOptions={{
        className: 'editorial-toast-notification',
        style: {
          background: '#F6F4EE',
          border: '1px solid rgba(50, 71, 55, 0.16)',
          color: '#1F4D34',
          fontFamily: "'Montserrat', system-ui, sans-serif",
          boxShadow: '0 10px 30px rgba(50, 71, 55, 0.08)',
          borderRadius: '16px',
        },
      }}
    />
  );
};

export default ToastProvider;

