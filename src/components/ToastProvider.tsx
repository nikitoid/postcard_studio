import React from 'react';
import { Toaster } from 'sonner';

/**
 * Editorial styled Toast Notification Provider using Sonner.
 * Tuned to match the Warm Editorial / Boutique Stationery color palette.
 */
export const ToastProvider: React.FC = () => {
  return (
    <Toaster
      position="bottom-right"
      richColors
      closeButton
      toastOptions={{
        className: 'editorial-toast-notification',
        style: {
          background: '#FAF7F2',
          border: '1px solid rgba(31, 27, 22, 0.12)',
          color: '#1F1B16',
          fontFamily: "'Inter', sans-serif",
          boxShadow: '0 8px 30px -4px rgba(31, 27, 22, 0.12)',
          borderRadius: '12px',
        },
      }}
    />
  );
};

export default ToastProvider;

