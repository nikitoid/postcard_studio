import { useCallback, useEffect, useRef, type RefObject } from 'react';

interface OutboundMessage {
  source: 'postcard-studio';
  type: string;
  payload: Record<string, unknown>;
}

export interface UseEmbedBridgeOptions {
  embed: boolean;
  postMessageOrigin: string;
  onSetAnimations?: (enabled: boolean) => void;
}

function detectEmbedded(explicitEmbed: boolean): boolean {
  if (explicitEmbed) return true;
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

/**
 * Bidirectional `window.postMessage` + `ResizeObserver` bridge for iframe and portal integrations.
 */
export function useEmbedBridge(
  rootRef: RefObject<HTMLElement | null>,
  { embed, postMessageOrigin, onSetAnimations }: UseEmbedBridgeOptions
): void {
  const lastReportedHeightRef = useRef(-1);
  const isEmbedded = detectEmbedded(embed);

  const emitToHost = useCallback(
    (type: string, payload: Record<string, unknown> = {}) => {
      if (typeof window === 'undefined' || !isEmbedded) return;
      const message: OutboundMessage = {
        source: 'postcard-studio',
        type,
        payload,
      };
      try {
        window.parent.postMessage(message, postMessageOrigin);
      } catch {
        // Ignore cross-origin postMessage restrictions
      }
    },
    [isEmbedded, postMessageOrigin]
  );

  // Inbound host commands
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleMessage = (event: MessageEvent) => {
      if (postMessageOrigin !== '*' && event.origin !== postMessageOrigin) {
        return;
      }

      const data = event.data as Record<string, unknown> | null;
      if (!data || typeof data !== 'object' || data.target !== 'postcard-studio') {
        return;
      }

      if (data.command === 'set-animations') {
        onSetAnimations?.(Boolean(data.enabled));
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [onSetAnimations, postMessageOrigin]);

  // Ready notification and automatic height reporting
  useEffect(() => {
    if (typeof window === 'undefined' || !isEmbedded) return;

    emitToHost('ready', { version: '1.0.0', embed });

    const el = rootRef.current;
    if (!el) return;

    const reportHeight = () => {
      const height = Math.ceil(el.getBoundingClientRect().height);
      if (height > 0 && height !== lastReportedHeightRef.current) {
        lastReportedHeightRef.current = height;
        emitToHost('resize', { height });
      }
    };

    reportHeight();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(reportHeight);
      observer.observe(el);
      return () => observer.disconnect();
    }

    return undefined;
  }, [embed, emitToHost, isEmbedded, rootRef]);
}
