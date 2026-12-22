import React, { useEffect, useRef, useState } from 'react';
import { BrowserMultiFormatReader, IScannerControls } from '@zxing/browser';
import {
  AlertTriangle,
  Camera,
  CameraOff,
  CheckCircle2,
  Pause,
  Play,
  RefreshCw,
  ScanBarcode,
  ShoppingBag,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { Product } from '../types';

interface BarcodeScanStripProps {
  products: Product[];
  cartCount?: number;
  initialSoundEnabled?: boolean;
  onBarcodeDetected: (code: string) => void;
  onClose: () => void;
}

/** Authentic D-Mart / Supermarket dual-tone POS chime ("ting-tong!" / "toot-ten!") */
export function playScanBeep(kind: 'ok' | 'error') {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const playTone = (freq: number, start: number, dur: number, vol: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(vol, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + dur);
    };

    if (kind === 'ok') {
      // Crisp D-Mart dual-tone "ting-tong!"
      playTone(1318.5, now, 0.08, 0.14); // E6
      playTone(1760.0, now + 0.075, 0.14, 0.16); // A6
    } else {
      // Gentle low "toot-ten" for new/unknown barcode
      playTone(392, now, 0.09, 0.1);
      playTone(311, now + 0.1, 0.14, 0.1);
    }
  } catch {
    // ignore autoplay audio errors
  }
}

export const BarcodeScanStrip: React.FC<BarcodeScanStripProps> = ({
  products,
  cartCount = 0,
  initialSoundEnabled = true,
  onBarcodeDetected,
  onClose,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const controlsRef = useRef<IScannerControls | null>(null);
  const lastCodeRef = useRef<{ code: string; at: number }>({ code: '', at: 0 });
  const pausedRef = useRef(false);

  const [cameraState, setCameraState] = useState<'starting' | 'active' | 'fallback'>('starting');
  const [cameraError, setCameraError] = useState<string>('');
  const [facing, setFacing] = useState<'environment' | 'user'>('environment');
  const [paused, setPaused] = useState(false);
  const [soundOn, setSoundOn] = useState(initialSoundEnabled);
  const [lastFeedback, setLastFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [manualCode, setManualCode] = useState('');

  pausedRef.current = paused;

  const handleDetected = (rawCode: string) => {
    if (pausedRef.current) return;
    const code = rawCode.trim();
    if (!code) return;
    const now = Date.now();
    // 1.2s duplicate guard
    if (lastCodeRef.current.code === code && now - lastCodeRef.current.at < 1200) {
      return;
    }
    lastCodeRef.current = { code, at: now };

    const found = products.find((p) => p.barcode.toLowerCase() === code.toLowerCase());
    if (soundOn) playScanBeep(found ? 'ok' : 'error');

    if (found) {
      setLastFeedback({ kind: 'ok', text: `Added: ${found.name}` });
    } else if (code.toLowerCase().startsWith('upi://')) {
      setLastFeedback({ kind: 'err', text: 'UPI payment QR (not a product)' });
    } else {
      setLastFeedback({ kind: 'err', text: `New barcode: ${code}` });
    }
    onBarcodeDetected(code);
  };

  // Start camera once per facing change (pausing does NOT tear down the camera, so zero flicker/delay!)
  useEffect(() => {
    let cancelled = false;

    async function startZxing() {
      if (!navigator.mediaDevices?.getUserMedia) {
        if (!cancelled) {
          setCameraState('fallback');
          setCameraError('Camera unavailable here. Type barcode or use USB scanner.');
        }
        return;
      }

      if (!videoRef.current) return;
      setCameraState('starting');
      setCameraError('');

      try {
        const reader = new BrowserMultiFormatReader();
        const controls = await reader.decodeFromConstraints(
          {
            video: {
              facingMode: { ideal: facing },
              width: { ideal: 1280 },
              height: { ideal: 720 },
            },
          },
          videoRef.current,
          (result) => {
            if (!cancelled && result) {
              handleDetected(result.getText());
            }
          }
        );

        if (cancelled) {
          controls.stop();
          return;
        }
        controlsRef.current = controls;
        setCameraState('active');
      } catch (err) {
        if (!cancelled) {
          setCameraState('fallback');
          const msg = err instanceof Error ? err.message : 'Camera permission denied';
          setCameraError(`${msg}. Allow camera in browser settings.`);
        }
      }
    }

    startZxing();

    return () => {
      cancelled = true;
      controlsRef.current?.stop();
      controlsRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [facing]);

  return (
    /* Full-screen on mobile (<768px) for instant scanning; clean wide strip on desktop */
    <div className="fixed inset-0 z-50 flex flex-col bg-black text-white md:static md:mx-6 md:mt-3 md:mb-1 md:rounded-3xl md:border md:border-neutral-800 md:bg-[#141414] md:shadow-float">
      {/* Top Overlay Header */}
      <div className="flex items-center justify-between gap-2 bg-black/70 px-4 py-3 backdrop-blur md:bg-transparent md:border-b md:border-white/10">
        <div className="flex items-center gap-2">
          <ScanBarcode className="h-5 w-5 text-[#F25533]" />
          <div>
            <p className="text-xs font-extrabold">Scan Barcode / QR</p>
            <p className="text-[10px] text-neutral-400">Hold steady inside the box</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setFacing((f) => (f === 'environment' ? 'user' : 'environment'))}
            className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1.5 text-[11px] font-bold hover:bg-white/25"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            {facing === 'environment' ? 'Rear' : 'Front'}
          </button>
          <button
            onClick={() => setPaused((p) => !p)}
            className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1.5 text-[11px] font-bold hover:bg-white/25"
          >
            {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            {paused ? 'Resume' : 'Pause'}
          </button>
          <button
            onClick={() => setSoundOn((s) => !s)}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 hover:bg-white/25"
          >
            {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 hover:bg-red-500"
            aria-label="Close scanner"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Camera Viewfinder — Takes full remaining screen on mobile! */}
      <div className="relative flex-1 overflow-hidden bg-black md:flex md:flex-row md:items-center md:gap-4 md:p-3.5">
        <div className="relative h-full w-full overflow-hidden bg-black md:h-44 md:w-80 md:shrink-0 md:rounded-2xl">
          <video
            ref={videoRef}
            muted
            playsInline
            autoPlay
            className={`h-full w-full object-cover ${cameraState === 'active' ? 'opacity-100' : 'opacity-0'}`}
          />

          {cameraState !== 'active' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
              {cameraState === 'starting' ? (
                <>
                  <Camera className="mb-2 h-8 w-8 animate-pulse text-neutral-400" />
                  <span className="text-xs font-semibold text-neutral-300">
                    Opening camera...
                  </span>
                </>
              ) : (
                <>
                  <CameraOff className="mb-2 h-8 w-8 text-amber-400" />
                  <span className="text-xs leading-relaxed text-neutral-300">
                    {cameraError}
                  </span>
                </>
              )}
            </div>
          )}

          {/* Attractive D-Mart / UPI style glowing corner-bracket viewfinder */}
          <div className="pointer-events-none absolute inset-10 md:inset-4">
            <div className="absolute left-0 top-0 h-7 w-7 rounded-tl-2xl border-l-4 border-t-4 border-[#F25533]" />
            <div className="absolute right-0 top-0 h-7 w-7 rounded-tr-2xl border-r-4 border-t-4 border-[#F25533]" />
            <div className="absolute bottom-0 left-0 h-7 w-7 rounded-bl-2xl border-b-4 border-l-4 border-[#F25533]" />
            <div className="absolute bottom-0 right-0 h-7 w-7 rounded-br-2xl border-b-4 border-r-4 border-[#F25533]" />
            {!paused && cameraState === 'active' && (
              <div className="absolute inset-x-2 top-1/2 h-0.5 bg-gradient-to-r from-transparent via-[#F25533] to-transparent shadow-[0_0_12px_#F25533]" />
            )}
          </div>

          {paused && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/60 text-sm font-extrabold">
              Paused
            </div>
          )}

          {/* Live feedback pill right over camera on mobile */}
          {lastFeedback && (
            <div
              className={`absolute left-1/2 top-4 -translate-x-1/2 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold shadow-lg ${
                lastFeedback.kind === 'ok'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-amber-500 text-black'
              }`}
            >
              {lastFeedback.kind === 'ok' ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : (
                <AlertTriangle className="h-3.5 w-3.5" />
              )}
              <span className="whitespace-nowrap">{lastFeedback.text}</span>
            </div>
          )}
        </div>

        {/* Manual input + quick test + Mobile "View Bill" bottom bar */}
        <div className="bg-[#141414] p-4 space-y-3 md:flex-1 md:bg-transparent md:p-0">
          <div className="flex gap-2">
            <input
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && manualCode.trim()) {
                  handleDetected(manualCode);
                  setManualCode('');
                }
              }}
              placeholder="Or type / USB-scan barcode..."
              className="flex-1 rounded-full bg-white/10 px-4 py-2 text-xs font-medium text-white placeholder:text-neutral-400 focus:bg-white/15 focus:outline-none"
            />
            <button
              onClick={() => {
                if (manualCode.trim()) {
                  handleDetected(manualCode);
                  setManualCode('');
                }
              }}
              className="rounded-full bg-[#F25533] px-4 py-2 text-xs font-bold text-white"
            >
              Add
            </button>
          </div>

          <button
            onClick={onClose}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-white py-3 text-xs font-extrabold text-[#141414] md:hidden"
          >
            <ShoppingBag className="h-4 w-4" />
            Done · View Bill ({cartCount} items)
          </button>
        </div>
      </div>
    </div>
  );
};
