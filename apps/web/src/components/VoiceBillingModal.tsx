import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Mic, MicOff, Sparkles, X } from 'lucide-react';
import { formatINR } from '@kiranaos/shared';
import { Product } from '../types';

export interface VoiceParsedRow {
  key: string;
  product?: Product;
  name: string;
  qtyBaseUnit: number;
  isLoose: boolean;
  unitPricePaise: number;
  label: string;
}

interface VoiceBillingModalProps {
  products: Product[];
  accentColor: string;
  onConfirmAdd: (items: { product?: Product; name: string; qtyBaseUnit: number; isLoose: boolean; unitPricePaise: number }[], transcript: string) => void;
  onClose: () => void;
}

const NUMBER_WORDS: Record<string, number> = {
  ek: 1, one: 1, एक: 1,
  do: 2, two: 2, दो: 2, दोन: 2,
  teen: 3, three: 3, तीन: 3,
  char: 4, four: 4, चार: 4,
  paanch: 5, panch: 5, five: 5, पांच: 5, पाच: 5,
  das: 10, ten: 10, दस: 10, दहा: 10,
  aadha: 0.5, half: 0.5, आधा: 0.5, अर्धा: 0.5,
};

const COMMON_LOOSE_ALIASES: { keywords: string[]; name: string; isLoose: boolean; defaultPricePaise: number }[] = [
  { keywords: ['cheeni', 'chini', 'sugar', 'sakhar', 'चीनी', 'साखर'], name: 'Sugar (Cheeni)', isLoose: true, defaultPricePaise: 4200 },
  { keywords: ['chawal', 'rice', 'tandul', 'चावल', 'तांदूळ'], name: 'Rice (Chawal)', isLoose: true, defaultPricePaise: 6000 },
  { keywords: ['atta', 'aata', 'आटा', 'पीठ'], name: 'Wheat Atta', isLoose: true, defaultPricePaise: 4000 },
  { keywords: ['dal', 'daal', 'दाल', 'डाळ'], name: 'Toor Dal', isLoose: true, defaultPricePaise: 14000 },
  { keywords: ['tel', 'oil', 'तेल'], name: 'Cooking Oil', isLoose: false, defaultPricePaise: 15000 },
  { keywords: ['doodh', 'milk', 'dudh', 'दूध'], name: 'Milk', isLoose: false, defaultPricePaise: 2800 },
  { keywords: ['maggi', 'maggie', 'मैगी'], name: 'Maggi Noodles', isLoose: false, defaultPricePaise: 1400 },
  { keywords: ['parle', 'parle-g', 'पारले'], name: 'Parle-G Biscuit', isLoose: false, defaultPricePaise: 1000 },
];

function parseVoiceTranscript(text: string, products: Product[]): VoiceParsedRow[] {
  const cleaned = text.trim();
  if (!cleaned) return [];

  // Split by comma or "aur" / "and" into clean item phrases
  const phrases = cleaned
    .split(/[,।\n]+|\s+(?:aur|and|और|आणि)\s+/i)
    .map((s) => s.trim())
    .filter(Boolean);

  const results: VoiceParsedRow[] = [];

  phrases.forEach((phrase, idx) => {
    const lower = phrase.toLowerCase();
    const words = lower.split(/\s+/);

    let qty = 1;
    let isKg = false;
    let spokenTotalRupees: number | null = null;

    // Detect quantity at the start & optional spoken price ("80 rupaye" / trailing number)
    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      if (w === 'kg' || w === 'kilo' || w === 'kilogram' || w === 'किलो') {
        isKg = true;
        continue;
      }
      const num = Number(w);
      if (!Number.isNaN(num) && num > 0) {
        if (i <= 1) qty = num;
        else spokenTotalRupees = num;
        continue;
      }
      if (NUMBER_WORDS[w] && i <= 1) {
        qty = NUMBER_WORDS[w];
      }
    }

    // Match against shop's existing products first
    const matchedProd = products.find((p) => {
      const tokens = [
        p.name.toLowerCase(),
        ...p.name.toLowerCase().split(/\s+/).filter((t) => t.length >= 3),
        ...p.nameLocal.toLowerCase().split(/\s+/).filter((t) => t.length >= 2),
      ];
      return tokens.some((t) => lower.includes(t));
    });

    const alias = COMMON_LOOSE_ALIASES.find((a) => a.keywords.some((k) => lower.includes(k)));
    const isLoose = matchedProd ? matchedProd.isLoose : Boolean(alias?.isLoose || isKg);
    const qtyBaseUnit = isLoose
      ? Math.round((isKg || qty <= 20 ? qty * 1000 : qty))
      : Math.max(1, Math.round(qty));

    const label = isLoose
      ? qtyBaseUnit >= 1000
        ? `${qtyBaseUnit / 1000} kg`
        : `${qtyBaseUnit} g`
      : `${qtyBaseUnit} ${matchedProd?.saleUnit ?? 'pkt'}`;

    let unitPricePaise = matchedProd?.salePricePaise ?? alias?.defaultPricePaise ?? 0;
    if (spokenTotalRupees !== null && spokenTotalRupees > 0) {
      // Convert spoken total ₹ into per-unit / per-kg paise
      const units = isLoose ? qtyBaseUnit / 1000 : qtyBaseUnit;
      unitPricePaise = Math.round((spokenTotalRupees * 100) / Math.max(0.01, units));
    }

    const cleanName =
      matchedProd?.name ??
      alias?.name ??
      phrase
        .replace(/\b(kg|kilo|kilogram|rupaye|rs|rupees|किलो)\b/gi, '')
        .replace(/\b\d+(\.\d+)?\b/g, '')
        .trim();

    if (!cleanName) return;

    results.push({
      key: `${idx}-${cleanName}`,
      product: matchedProd,
      name: cleanName,
      qtyBaseUnit,
      isLoose,
      unitPricePaise,
      label,
    });
  });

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
  const [interimText, setInterimText] = useState('');
  const [lang, setLang] = useState<'hi-IN' | 'mr-IN' | 'en-IN'>('hi-IN');
  const [note, setNote] = useState('');
  const [priceOverrides, setPriceOverrides] = useState<Record<string, number>>({});
  const recognitionRef = useRef<{ stop: () => void } | null>(null);

  const parsed = useMemo(() => {
    return parseVoiceTranscript(transcript, products).map((row) => ({
      ...row,
      unitPricePaise:
        priceOverrides[row.key] !== undefined ? priceOverrides[row.key] : row.unitPricePaise,
    }));
  }, [transcript, products, priceOverrides]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const startListening = () => {
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;

    if (!SpeechRec) {
      setNote('Voice API unavailable in this browser — type your items below.');
      return;
    }

    try {
      const rec = new SpeechRec() as {
        lang: string;
        continuous: boolean;
        interimResults: boolean;
        onresult: (e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
        stop: () => void;
      };
      rec.lang = lang;
      rec.continuous = true;
      rec.interimResults = true;

      // Only append finalized speech segments so text NEVER flutters or jumps!
      rec.onresult = (e) => {
        let finalChunk = '';
        let interimChunk = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const res = e.results[i];
          if (res.isFinal) {
            finalChunk += `${res[0].transcript.trim()} `;
          } else {
            interimChunk += `${res[0].transcript} `;
          }
        }
        if (finalChunk.trim()) {
          setTranscript((prev) => (prev ? `${prev}, ${finalChunk.trim()}` : finalChunk.trim()));
        }
        setInterimText(interimChunk.trim());
      };

      rec.onerror = () => {
        setListening(false);
        setInterimText('');
        setNote('Mic stopped or blocked — you can also type items directly below.');
      };
      rec.onend = () => {
        setListening(false);
        setInterimText('');
      };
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
    setInterimText('');
  };

  const demoPhrases = [
    '2 kilo cheeni 84, 1 kilo dal 140',
    '1 Maggi 14, 5 Parle-G 50',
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
            <h3 className="mt-1.5 text-xl font-extrabold text-[#141414]">Speak & Set Price</h3>
            <p className="text-xs text-neutral-500">
              Say item, quantity, and optional ₹ price — edit any rate before adding.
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

        {/* Mic trigger + stable transcript input */}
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
            placeholder='Speak or type: "2 kilo cheeni 84, 1 kilo dal 140"'
            className="flex-1 bg-transparent text-sm font-semibold text-[#141414] focus:outline-none"
          />
        </div>

        {interimText && (
          <p className="mt-1.5 px-2 text-xs italic text-neutral-400">Hearing: “{interimText}”...</p>
        )}
        {note && <p className="mt-2 text-[11px] font-semibold text-amber-700">{note}</p>}

        <div className="mt-3 flex flex-wrap gap-1.5">
          <span className="text-[10px] font-bold text-neutral-400 self-center mr-1">Example:</span>
          {demoPhrases.map((phrase) => (
            <button
              key={phrase}
              onClick={() => setTranscript(phrase)}
              className="rounded-full bg-neutral-100 px-2.5 py-1 text-[10px] font-bold text-neutral-700 hover:bg-neutral-200"
            >
              “{phrase}”
            </button>
          ))}
        </div>

        {/* Preview with editable ₹ rate per item! */}
        <div className="mt-4 max-h-52 overflow-y-auto rounded-2xl border border-neutral-200 p-3">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-wide text-neutral-400">
            Detected Items ({parsed.length}) — Edit rate if needed
          </p>
          {parsed.length === 0 ? (
            <p className="py-4 text-center text-xs text-neutral-400">
              Speak items like “2 kilo cheeni 84, 1 kilo dal 140”.
            </p>
          ) : (
            <div className="space-y-2">
              {parsed.map((item) => {
                const lineTotalPaise = Math.round(
                  (item.unitPricePaise * item.qtyBaseUnit) / (item.isLoose ? 1000 : 1)
                );
                return (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-2 rounded-xl bg-neutral-50 px-3 py-2 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-bold text-[#141414]">{item.name}</p>
                      <p className="text-[10px] text-neutral-500">
                        Qty: {item.label} · {item.product ? 'In Catalog' : 'Will save to shop'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <div className="flex items-center rounded-lg border border-neutral-200 bg-white px-2 py-1">
                        <span className="text-[10px] font-bold text-neutral-400 mr-1">
                          ₹/{item.isLoose ? 'kg' : 'unit'}
                        </span>
                        <input
                          type="number"
                          value={Math.round(item.unitPricePaise / 100)}
                          onChange={(e) =>
                            setPriceOverrides((prev) => ({
                              ...prev,
                              [item.key]: Math.round(Number(e.target.value || 0) * 100),
                            }))
                          }
                          className="w-14 text-right text-xs font-extrabold focus:outline-none"
                        />
                      </div>
                      <span className="min-w-[54px] text-right font-extrabold">
                        {formatINR(lineTotalPaise)}
                      </span>
                    </div>
                  </div>
                );
              })}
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
              onConfirmAdd(parsed, transcript);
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
