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
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { Product } from '../types';

interface BarcodeScanStripProps {
  products: Product[];
  onBarcodeDetected: (code: string) => void;
  onClose: () => void;
}

/** Tiny Web Audio beep generator (works 100% offline, no MP3 needed) */
export function playScanBeep(kind: 'ok' | 'error') {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    if (kind === 'ok') {
      osc.frequency.value = 1100;
      gain.gain.value = 0.08;
      osc.start();
      osc.stop(ctx.currentTime + 0.09);
    } else {
      osc.frequency.value = 260;
      gain.gain.value = 0.1;
      osc.start();
      osc.stop(ctx.currentTime + 0.22);
    }
  } catch {
    // ignore autoplay audio errors
  }
}

export const BarcodeScanStrip: React.FC<BarcodeScanStripProps> = ({
  products,
  onBarcodeDetected,
  onClose,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const controlsRef = useRef<IScannerControls | null>(null);
  const lastCodeRef = useRef<{ code: string; at: number }>({ code: '', at: 0 });

  const [cameraState, setCameraState] = useState<'starting' | 'active' | 'fallback'>('starting');
  const [cameraError, setCameraError] = useState<string>('');
  const [facing, setFacing] = useState<'environment' | 'user'>('environment');
  const [paused, setPaused] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [lastFeedback, setLastFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [manualCode, setManualCode] = useState('');

  const handleDetected = (rawCode: string) => {
    const code = rawCode.trim();
    if (!code) return;
    const now = Date.now();
    // 1.2s duplicate protection
    if (lastCodeRef.current.code === code && now - lastCodeRef.current.at < 1200) {
      return;
    }
    lastCodeRef.current = { code, at: now };

    const found = products.find((p) => p.barcode.toLowerCase() === code.toLowerCase());
    if (soundOn) playScanBeep(found ? 'ok' : 'error');

    if (found) {
      setLastFeedback({ kind: 'ok', text: `Scanned: ${found.name}` });
    } else if (code.toLowerCase().startsWith('upi://')) {
      setLastFeedback({ kind: 'err', text: 'This is a UPI payment QR, not a product.' });
    } else {
      setLastFeedback({ kind: 'err', text: `Not found: ${code}` });
    }
    onBarcodeDetected(code);
  };

  useEffect(() => {
    let cancelled = false;

    async function startZxing() {
      if (paused) {
        controlsRef.current?.stop();
        controlsRef.current = null;
        return;
      }

      if (!navigator.mediaDevices?.getUserMedia) {
        if (!cancelled) {
          setCameraState('fallback');
          setCameraError(
            'Camera requires HTTPS or a device with a camera. Use USB scanner or type/test below.'
          );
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
          (result, _err) => {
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
          setCameraError(
            `${msg}. Allow camera permission in browser settings, or use manual/test scan below.`
          );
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
  }, [paused, facing]);

  return (
    <div className="mx-4 mt-3 mb-1 overflow-hidden rounded-3xl border border-neutral-800 bg-[#141414] text-white shadow-float md:mx-6">
      <div className="flex flex-col gap-3 p-3.5 lg:flex-row lg:items-center">
        {/* Camera Preview Strip */}
        <div className="relative h-32 w-full shrink-0 overflow-hidden rounded-2xl bg-black lg:w-64">
          <video
            ref={videoRef}
            muted
            playsInline
            autoPlay
            className={`h-full w-full object-cover ${cameraState === 'active' ? 'opacity-100' : 'opacity-0'}`}
          />

          {cameraState !== 'active' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center px-3 text-center">
              {cameraState === 'starting' ? (
                <>
                  <Camera className="mb-1.5 h-6 w-6 animate-pulse text-neutral-400" />
                  <span className="text-[11px] font-semibold text-neutral-300">
                    Starting camera...
                  </span>
                </>
              ) : (
                <>
                  <CameraOff className="mb-1 h-6 w-6 text-amber-400" />
                  <span className="text-[10px] leading-tight text-neutral-300">
                    {cameraError}
                  </span>
                </>
              )}
            </div>
          )}

          {/* Animated scan target frame */}
          <div className="pointer-events-none absolute inset-3 rounded-xl border-2 border-dashed border-[#F25533]/80">
            {!paused && cameraState === 'active' && (
              <div className="absolute inset-x-0 top-1/2 h-0.5 bg-[#F25533] shadow-[0_0_8px_#F25533]" />
            )}
          </div>
          {paused && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/55 text-xs font-bold">
              Paused
            </div>
          )}
        </div>

        {/* Controls + Manual / USB Scanner Input + Demo Quick Scans */}
        <div className="flex flex-1 flex-col gap-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ScanBarcode className="h-4 w-4 text-[#F25533]" />
              <span className="text-xs font-extrabold">Universal Camera Barcode & QR Scanner</span>
              <span className="hidden sm:inline rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-neutral-300">
                ZXing · All Phones & Browsers
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setFacing((f) => (f === 'environment' ? 'user' : 'environment'))}
                className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-bold hover:bg-white/20"
                title="Switch Front / Rear Camera"
              >
                <RefreshCw className="h-3 w-3" />
                {facing === 'environment' ? 'Rear' : 'Front'}
              </button>
              <button
                onClick={() => setPaused((p) => !p)}
                className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-bold hover:bg-white/20"
              >
                {paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
                {paused ? 'Resume' : 'Pause'}
              </button>
              <button
                onClick={() => setSoundOn((s) => !s)}
                className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
                title="Toggle scan beep"
              >
                {soundOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              </button>
              <button
                onClick={onClose}
                className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 hover:bg-red-500/80"
                title="Close scanner"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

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
              placeholder="Scan with USB/Bluetooth gun or type barcode..."
              className="flex-1 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white placeholder:text-neutral-400 focus:bg-white/15 focus:outline-none"
            />
            <button
              onClick={() => {
                if (manualCode.trim()) {
                  handleDetected(manualCode);
                  setManualCode('');
                }
              }}
              className="rounded-full bg-[#F25533] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#DF4625]"
            >
              Scan
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-semibold text-neutral-400 mr-1">Try scan:</span>
            {[
              { label: 'Maggi', code: '8901058851290' },
              { label: 'Parle-G', code: '8901719101014' },
              { label: 'Fortune Oil', code: '8906007280115' },
              { label: 'Sugar (Loose)', code: 'KOS0001' },
            ].map((item) => (
              <button
                key={item.code}
                onClick={() => handleDetected(item.code)}
                className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-bold text-neutral-200 transition hover:bg-white/20"
              >
                {item.label}
              </button>
            ))}

            {lastFeedback && (
              <span
                className={`ml-auto inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                  lastFeedback.kind === 'ok'
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-red-500/20 text-red-300'
                }`}
              >
                {lastFeedback.kind === 'ok' ? (
                  <CheckCircle2 className="h-3 w-3" />
                ) : (
                  <AlertTriangle className="h-3 w-3" />
                )}
                {lastFeedback.text}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
