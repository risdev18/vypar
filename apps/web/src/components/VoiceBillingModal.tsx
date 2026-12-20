import React, { useMemo, useRef, useState } from 'react';
import { Check, Mic, MicOff, Sparkles, X } from 'lucide-react';
import { formatINR } from '@kiranaos/shared';
import { Product } from '../types';

interface ParsedVoiceItem {
  product: Product;
  qtyBaseUnit: number;
  label: string;
}

interface VoiceBillingModalProps {
  products: Product[];
  accentColor: string;
  onConfirmAdd: (items: { product: Product; qtyBaseUnit: number }[], transcript: string) => void;
  onClose: () => void;
}

const NUMBER_WORDS: Record<string, number> = {
  ek: 1,
  one: 1,
  do: 2,
  two: 2,
  teen: 3,
  three: 3,
  char: 4,
  four: 4,
  paanch: 5,
  panch: 5,
  five: 5,
  das: 10,
  ten: 10,
  aadha: 0.5,
  half: 0.5,
};

function parseVoiceTranscript(text: string, products: Product[]): ParsedVoiceItem[] {
  const cleaned = text.toLowerCase().replace(/[,।]+/g, ' ');
  const results: ParsedVoiceItem[] = [];

  for (const product of products) {
    const tokens = [
      ...product.name.toLowerCase().split(/\s+/),
      ...product.nameLocal.toLowerCase().split(/\s+/),
      product.brand.toLowerCase(),
    ].filter((t) => t.length >= 3);

    // Extra Hindi/Hinglish aliases for common items
    const aliases: string[] = [];
    if (product.name.toLowerCase().includes('sugar')) aliases.push('cheeni', 'chini', 'sugar', 'sakhar');
    if (product.name.toLowerCase().includes('rice')) aliases.push('chawal', 'rice', 'tandul');
    if (product.name.toLowerCase().includes('atta')) aliases.push('atta', 'aata');
    if (product.name.toLowerCase().includes('oil')) aliases.push('tel', 'oil');
    if (product.name.toLowerCase().includes('milk')) aliases.push('doodh', 'milk', 'dudh');
    if (product.name.toLowerCase().includes('parle')) aliases.push('parle', 'parle-g');
    if (product.name.toLowerCase().includes('maggi')) aliases.push('maggi', 'maggie', 'noodle');
    if (product.name.toLowerCase().includes('dolo')) aliases.push('dolo', 'paracetamol');
    if (product.name.toLowerCase().includes('charger')) aliases.push('charger');
    if (product.name.toLowerCase().includes('shirt')) aliases.push('shirt');

    const matchWord = [...aliases, ...tokens].find((w) => cleaned.includes(w));
    if (!matchWord) continue;

    // Look for quantity right before the matched word
    const idx = cleaned.indexOf(matchWord);
    const before = cleaned.slice(Math.max(0, idx - 20), idx).trim().split(/\s+/);
    let qty = 1;
    let isKg = false;

    for (let i = before.length - 1; i >= 0; i--) {
      const w = before[i];
      if (w === 'kg' || w === 'kilo' || w === 'kilogram' || w === 'किलो') {
        isKg = true;
        continue;
      }
      const num = Number(w);
      if (!Number.isNaN(num) && num > 0) {
        qty = num;
        break;
      }
      if (NUMBER_WORDS[w]) {
        qty = NUMBER_WORDS[w];
        break;
      }
    }

    const qtyBaseUnit = product.isLoose ? Math.round((isKg || qty <= 10 ? qty * 1000 : qty)) : Math.max(1, Math.round(qty));
    const label = product.isLoose
      ? qtyBaseUnit >= 1000
        ? `${qtyBaseUnit / 1000} kg`
        : `${qtyBaseUnit} g`
      : `${qtyBaseUnit} ${product.saleUnit}`;

    results.push({ product, qtyBaseUnit, label });
  }
  return results;
}

export const VoiceBillingModal: React.FC<VoiceBillingModalProps> = ({
  products,
  accentColor,
  onConfirmAdd,
  onClose,
}) => {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [lang, setLang] = useState<'en-IN' | 'hi-IN' | 'mr-IN'>('hi-IN');
  const [note, setNote] = useState('');
  const recognitionRef = useRef<{ stop: () => void } | null>(null);

  const parsed = useMemo(() => parseVoiceTranscript(transcript, products), [transcript, products]);

  const startListening = () => {
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;

    if (!SpeechRec) {
      setNote('Browser voice API unavailable here — tap a sample voice phrase or type below.');
      return;
    }

    try {
      const rec = new SpeechRec() as {
        lang: string;
        interimResults: boolean;
        onresult: (e: { results: ArrayLike<{ 0: { transcript: string } }> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
        stop: () => void;
      };
      rec.lang = lang;
      rec.interimResults = true;
      rec.onresult = (e) => {
        const text = Array.from(e.results)
          .map((r) => r[0].transcript)
          .join(' ');
        setTranscript(text);
      };
      rec.onerror = () => {
        setListening(false);
        setNote('Mic access blocked or unavailable — use the sample buttons or type below.');
      };
      rec.onend = () => setListening(false);
      recognitionRef.current = rec;
      setListening(true);
      setNote('');
      rec.start();
    } catch {
      setListening(false);
      setNote('Could not start microphone.');
    }
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setListening(false);
  };

  const demoPhrases = [
    '2 kilo cheeni, 1 Maggi, 5 Parle-G',
    '1 oil, 2 milk, 1 atta',
    '2 dolo, 1 syrup',
    '1 charger, 1 cable',
    '1 shirt, 1 kurti',
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between">
          <div>
            <span
              style={{ backgroundColor: `${accentColor}1A`, color: accentColor }}
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold"
            >
              <Sparkles className="h-3 w-3" /> Voice Billing (Hinglish · हिन्दी · मराठी)
            </span>
            <h3 className="mt-1.5 text-xl font-extrabold text-[#141414]">
              Speak to Add Items
            </h3>
            <p className="text-xs text-neutral-500">
              Review & confirm before anything is added to the bill.
            </p>
          </div>
          <button onClick={onClose} className="rounded-full p-1 hover:bg-neutral-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Language chips */}
        <div className="mt-4 flex items-center gap-2">
          {(
            [
              { id: 'hi-IN', label: 'हिन्दी / Hinglish' },
              { id: 'mr-IN', label: 'मराठी' },
              { id: 'en-IN', label: 'English (IN)' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              onClick={() => setLang(opt.id)}
              className={`rounded-full px-3 py-1 text-[11px] font-bold border transition ${
                lang === opt.id
                  ? 'bg-[#141414] text-white border-[#141414]'
                  : 'bg-neutral-50 text-neutral-600 border-neutral-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Mic trigger + transcript */}
        <div className="mt-4 flex items-center gap-3 rounded-2xl bg-[#F7F7F8] p-3">
          <button
            onClick={listening ? stopListening : startListening}
            style={{ backgroundColor: listening ? '#DC2626' : accentColor }}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white shadow-md transition hover:brightness-95"
          >
            {listening ? <MicOff className="h-5 w-5 animate-pulse" /> : <Mic className="h-5 w-5" />}
          </button>
          <input
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            placeholder='Tap mic & say: "2 kilo cheeni, 1 Maggi, 5 Parle-G"'
            className="flex-1 bg-transparent text-sm font-semibold text-[#141414] focus:outline-none"
          />
        </div>

        {note && <p className="mt-2 text-[11px] font-semibold text-amber-700">{note}</p>}

        {/* Sample quick phrases */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          <span className="text-[10px] font-bold text-neutral-400 self-center mr-1">Try:</span>
          {demoPhrases.slice(0, 3).map((phrase) => (
            <button
              key={phrase}
              onClick={() => setTranscript(phrase)}
              className="rounded-full bg-neutral-100 px-2.5 py-1 text-[10px] font-bold text-neutral-700 hover:bg-neutral-200"
            >
              “{phrase}”
            </button>
          ))}
        </div>

        {/* Preview of matched items */}
        <div className="mt-4 max-h-48 overflow-y-auto rounded-2xl border border-neutral-200 p-3">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-wide text-neutral-400">
            Detected Items ({parsed.length})
          </p>
          {parsed.length === 0 ? (
            <p className="py-4 text-center text-xs text-neutral-400">
              Speak or type items from your current shop catalog to preview them here.
            </p>
          ) : (
            <div className="space-y-2">
              {parsed.map((item) => (
                <div
                  key={item.product.id}
                  className="flex items-center justify-between rounded-xl bg-neutral-50 px-3 py-2 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{item.product.emoji}</span>
                    <div>
                      <p className="font-bold text-[#141414]">{item.product.name}</p>
                      <p className="text-[10px] text-neutral-500">Qty: {item.label}</p>
                    </div>
                  </div>
                  <span className="font-extrabold">
                    {formatINR(
                      Math.round(
                        (item.product.salePricePaise * item.qtyBaseUnit) /
                          (item.product.baseUnit === 'pcs' ? 1 : 1000)
                      )
                    )}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-5 flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 rounded-full border border-neutral-200 py-2.5 text-xs font-bold"
          >
            Cancel
          </button>
          <button
            disabled={parsed.length === 0}
            onClick={() => {
              onConfirmAdd(
                parsed.map((i) => ({ product: i.product, qtyBaseUnit: i.qtyBaseUnit })),
                transcript
              );
              onClose();
            }}
            style={{ backgroundColor: accentColor }}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full py-2.5 text-xs font-bold text-white shadow-sm disabled:opacity-40"
          >
            <Check className="h-4 w-4" /> Confirm & Add ({parsed.length})
          </button>
        </div>
      </div>
    </div>
  );
};
