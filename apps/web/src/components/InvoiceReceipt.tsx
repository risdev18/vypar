import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  ArrowLeft,
  MessageCircle,
  Printer,
  Receipt,
  FileText,
  Plus,
} from 'lucide-react';
import { buildUpiQrPayload, formatINR, paiseToIndianWords } from '@kiranaos/shared';
import { formatQtyDisplay } from '../data/seedData';
import { InvoiceRecord, StoreProfile } from '../types';

interface InvoiceReceiptProps {
  invoice: InvoiceRecord;
  store: StoreProfile;
  onBackToPos: () => void;
  onNewBill: () => void;
}

export const InvoiceReceipt: React.FC<InvoiceReceiptProps> = ({
  invoice,
  store,
  onBackToPos,
  onNewBill,
}) => {
  const [format, setFormat] = useState<'A4' | '80mm'>(() =>
    typeof window !== 'undefined' && window.innerWidth < 768 ? '80mm' : 'A4'
  );
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [showShareModal, setShowShareModal] = useState(false);
  const [sharePhone, setSharePhone] = useState(
    invoice.customerPhone && invoice.customerPhone !== '0000000000' ? invoice.customerPhone : ''
  );

  const upiPayload = buildUpiQrPayload({
    vpa: store.upiVpa || 'ravikumar124@okaxis',
    payeeName: store.upiPayeeName || store.ownerName,
    amountPaise: invoice.grandTotalPaise,
    invoiceNo: invoice.invoiceNo,
  });

  useEffect(() => {
    QRCode.toDataURL(upiPayload, {
      width: 160,
      margin: 1,
      color: { dark: '#111111', light: '#FFFFFF' },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));
  }, [upiPayload]);

  const invColor = store.customization.invoiceColor || '#4227A8';
  const isNonGst = store.gstScheme !== 'regular';
  const showHsn = store.customization.showHsnOnInvoice && !isNonGst;
  const showBank = store.customization.showBankOnInvoice;
  const showQr = store.customization.showQrOnInvoice;
  const showTerms = store.customization.showTermsOnInvoice;

  const formattedDate = new Date(invoice.createdAt).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  const totalQty = invoice.items.reduce(
    (sum, item) => sum + (item.baseUnit === 'pcs' ? item.qtyBaseUnit : item.qtyBaseUnit / 1000),
    0
  );

  const shareWhatsApp = (phoneOverride?: string) => {
    const lines = [
      `*${store.ownerName} (${store.name})*`,
      `Invoice No: ${invoice.invoiceNo}`,
      `Date: ${formattedDate}`,
      `Customer: ${invoice.customerName}`,
      `---`,
      ...invoice.items.map(
        (i) =>
          `${i.name} (${formatQtyDisplay(i.qtyBaseUnit, i.baseUnit, i.saleUnit)}) - ${formatINR(i.lineTotalPaise)}`
      ),
      `---`,
      `*Total: ${formatINR(invoice.grandTotalPaise)}*`,
      `Received: ${formatINR(invoice.receivedPaise)}`,
      invoice.balancePaise > 0 ? `Balance Due: ${formatINR(invoice.balancePaise)}` : `Paid in Full`,
      `UPI: ${store.upiVpa}`,
    ].join('\n');
    const cleanPhone = (phoneOverride ?? sharePhone).replace(/\D/g, '').slice(-10);
    const url =
      cleanPhone.length >= 10
        ? `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(lines)}`
        : `https://wa.me/?text=${encodeURIComponent(lines)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="min-h-screen bg-[#EEF0F4] p-4 md:p-8">
      {/* Toolbar — hidden when printing */}
      <div className="no-print mx-auto mb-6 flex max-w-[820px] flex-wrap items-center justify-between gap-3">
        <button
          onClick={onBackToPos}
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-bold text-[#141414] shadow-card transition hover:bg-neutral-50"
        >
          <ArrowLeft className="h-4 w-4" /> Back to POS
        </button>

        <div className="flex items-center gap-2 rounded-full bg-white p-1 shadow-card">
          <button
            onClick={() => setFormat('A4')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              format === 'A4' ? 'bg-[#4227A8] text-white' : 'text-neutral-600 hover:bg-neutral-100'
            }`}
          >
            <FileText className="h-3.5 w-3.5" /> A4 Invoice
          </button>
          <button
            onClick={() => setFormat('80mm')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              format === '80mm' ? 'bg-[#141414] text-white' : 'text-neutral-600 hover:bg-neutral-100'
            }`}
          >
            <Receipt className="h-3.5 w-3.5" /> 80mm Thermal
          </button>
        </div>

        <div className="hidden md:flex items-center gap-2">
          <button
            onClick={() => setShowShareModal(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#14532D] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#166534]"
          >
            <MessageCircle className="h-4 w-4" /> WhatsApp
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#141414] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-neutral-800"
          >
            <Printer className="h-4 w-4" /> Print Bill
          </button>
          <button
            onClick={onNewBill}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#EA580C] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#C2410C]"
          >
            <Plus className="h-4 w-4" /> Make new bill
          </button>
        </div>
      </div>

      {/* A4 INVOICE SHEET — Designed directly matching uploaded Image 4 */}
      {format === 'A4' ? (
        <div className="print-only-sheet mx-auto max-w-[820px] rounded-xl bg-white p-8 md:p-10 shadow-float">
          {/* Centered title */}
          <h1 className="mb-6 text-center text-3xl font-medium tracking-tight text-black">
            {isNonGst ? 'Bill of Supply' : 'Invoice'}
          </h1>

          {/* Header: Hexagon S|I Logo + Purple Owner Name */}
          <div className="mb-6 flex items-center gap-5">
            <svg
              viewBox="0 0 100 112"
              className="h-24 w-24 shrink-0"
              aria-label="Store Logo"
            >
              <polygon points="50,4 94,29 94,83 50,108 6,83 6,29" fill="#FFFFFF" stroke="#111111" strokeWidth="2.5" />
              <polygon points="50,4 50,56 6,83 6,29" fill="#111111" />
              <polygon points="50,56 94,83 50,108 6,83" fill="#F59E0B" />
              <line x1="50" y1="4" x2="50" y2="56" stroke="#111111" strokeWidth="2" />
              <line x1="50" y1="56" x2="6" y2="83" stroke="#111111" strokeWidth="2" />
              <line x1="50" y1="56" x2="94" y2="83" stroke="#111111" strokeWidth="2" />
              <text x="27" y="54" textAnchor="middle" fill="#FFFFFF" fontSize="18" fontWeight="700" fontFamily="serif">
                S
              </text>
              <text x="73" y="54" textAnchor="middle" fill="#111111" fontSize="18" fontWeight="700" fontFamily="serif">
                I
              </text>
            </svg>

            <div>
              <h2
                style={{ color: invColor }}
                className="text-[28px] font-bold leading-tight"
              >
                {store.ownerName}
              </h2>
              <p className="mt-1 text-sm text-neutral-800">Phone: {store.phone}</p>
              <p className="text-sm text-neutral-800">Email: {store.email}</p>
              {store.gstin && (
                <p className="text-xs font-medium text-neutral-600 mt-0.5">
                  GSTIN: {store.gstin} · {store.name}
                </p>
              )}
            </div>
          </div>

          {/* Cyan/Aqua Invoice No & Date Bar */}
          <div
            style={{ borderTopColor: invColor }}
            className="mb-6 flex flex-wrap items-center justify-between border-t-[3px] bg-[#CFF4F8] px-3 py-2.5 text-sm font-medium text-black"
          >
            <div>
              <span className="font-bold">Invoice No:</span> {invoice.invoiceNo}
            </div>
            <div>
              <span className="font-bold">Invoice Date:</span> {formattedDate}
            </div>
          </div>

          {/* Bill To / Ship To */}
          <div className="mb-7 grid grid-cols-2 gap-8 px-1">
            <div>
              <h3 className="text-2xl font-bold text-black">Bill To</h3>
              <p className="mt-2 text-sm text-neutral-800">{invoice.customerName}</p>
              <p className="mt-1 text-sm text-neutral-800">Phone: {invoice.customerPhone}</p>
            </div>
            <div>
              <h3 className="text-2xl font-bold text-black">Ship To</h3>
              <p className="mt-2 text-sm text-neutral-800">{invoice.customerName}</p>
              <p className="mt-1 text-sm text-neutral-800">Phone: {invoice.customerPhone}</p>
            </div>
          </div>

          {/* Items Table with Indigo Header */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr style={{ backgroundColor: invColor }} className="text-left text-white">
                  <th className="px-2.5 py-2.5 font-semibold w-8">#</th>
                  <th className="px-2.5 py-2.5 font-semibold">Items</th>
                  {showHsn && <th className="px-2.5 py-2.5 font-semibold">HSN</th>}
                  <th className="px-2.5 py-2.5 font-semibold">Quantity</th>
                  <th className="px-2.5 py-2.5 font-semibold">MRP</th>
                  <th className="px-2.5 py-2.5 font-semibold">Rate Per Unit</th>
                  {!isNonGst && <th className="px-2.5 py-2.5 font-semibold">Tax Per Unit</th>}
                  <th className="px-2.5 py-2.5 font-semibold text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {invoice.items.map((item, idx) => (
                  <tr key={`${item.productId}-${idx}`} className="border-b border-neutral-400">
                    <td className="px-2.5 py-3 align-middle">{idx + 1}</td>
                    <td className="px-2.5 py-3 align-middle">
                      <div className="flex items-center gap-2.5">
                        <div
                          style={{ backgroundColor: item.bgColor }}
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-neutral-200 text-xl"
                        >
                          {item.emoji}
                        </div>
                        <span className="font-medium text-neutral-900">{item.name}</span>
                      </div>
                    </td>
                    {showHsn && (
                      <td className="px-2.5 py-3 align-middle text-xs text-neutral-600">
                        {item.hsnCode}
                      </td>
                    )}
                    <td className="px-2.5 py-3 align-middle">
                      {formatQtyDisplay(item.qtyBaseUnit, item.baseUnit, item.saleUnit)}
                    </td>
                    <td className="px-2.5 py-3 align-middle">
                      {formatINR(item.mrpPaise, { hideZeroDecimals: true })}
                    </td>
                    <td className="px-2.5 py-3 align-middle">{formatINR(item.unitPricePaise)}</td>
                    {!isNonGst && (
                      <td className="px-2.5 py-3 align-middle">
                        {formatINR(item.taxPerUnitPaise)} ({item.gstRatePercent})
                      </td>
                    )}
                    <td className="px-2.5 py-3 align-middle text-right font-medium">
                      {formatINR(item.lineTotalPaise)}
                    </td>
                  </tr>
                ))}

                {/* Sub Total row */}
                <tr style={{ borderBottomColor: invColor }} className="border-b-[2px] font-bold">
                  <td colSpan={showHsn ? 3 : 2} className="px-2.5 py-3">
                    Sub Total
                  </td>
                  <td className="px-2.5 py-3">{totalQty.toFixed(2)}</td>
                  <td colSpan={isNonGst ? 2 : 3} />
                  <td className="px-2.5 py-3 text-right">
                    {formatINR(invoice.subtotalPaise)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Bottom Split: Bank Details + UPI QR (Left) | Tax Summary + Words (Right) */}
          <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2">
            {/* Left column */}
            <div>
              {showBank && (
                <div className="rounded-md border border-neutral-500 p-4">
                  <h4 className="mb-2.5 text-sm font-bold text-[#2F445C]">Bank Details</h4>
                  <div className="space-y-1 text-xs text-neutral-900">
                    <p>
                      <span className="font-bold">Account holder:</span> {store.bankAccountHolder}
                    </p>
                    <p>
                      <span className="font-bold">Account number:</span> {store.bankAccountNumber}
                    </p>
                    <p>
                      <span className="font-bold">Bank:</span> {store.bankName}
                    </p>
                    <p>
                      <span className="font-bold">Branch:</span> {store.bankBranch}
                    </p>
                    <p>
                      <span className="font-bold">IFSC code:</span> {store.bankIfsc}
                    </p>
                    <p>
                      <span className="font-bold">UPI ID:</span> {store.upiVpa}
                    </p>
                  </div>
                  {showQr && (
                    <div className="mt-3 flex items-center justify-between pt-2">
                      <span className="text-xs font-bold text-neutral-900">UPI QR:</span>
                      {qrDataUrl ? (
                        <img
                          src={qrDataUrl}
                          alt="UPI Payment QR"
                          className="h-24 w-24 rounded-md border border-neutral-300 bg-white p-1"
                        />
                      ) : (
                        <div className="flex h-24 w-24 items-center justify-center rounded-md border border-neutral-300 text-[10px] text-neutral-400">
                          QR Loading
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {showTerms && (
                <div className="mt-4">
                  <h4 className="text-sm font-bold text-black">Terms & Conditions</h4>
                  <div className="mt-2 space-y-2 text-xs text-neutral-800 leading-relaxed">
                    {store.terms.map((t, i) => (
                      <p key={i}>
                        Term {i + 1}: {t}
                      </p>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right column */}
            <div className="flex flex-col justify-between">
              <div className="text-sm">
                <div className="flex items-center justify-between border-t border-b border-neutral-500 py-2.5 px-2">
                  <span>Taxable Amount</span>
                  <span className="font-bold">{formatINR(invoice.taxablePaise)}</span>
                </div>
                {invoice.discountPaise > 0 && (
                  <div className="flex items-center justify-between border-b border-neutral-500 py-2.5 px-2 text-emerald-700">
                    <span>Discount</span>
                    <span className="font-bold">- {formatINR(invoice.discountPaise)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between border-b border-neutral-500 py-2.5 px-2">
                  <span>CGST @ {(invoice.cgstPaise > 0 ? 'Avg' : '0.00')}</span>
                  <span className="font-bold">{formatINR(invoice.cgstPaise)}</span>
                </div>
                <div className="flex items-center justify-between border-b border-[#4227A8] py-2.5 px-2">
                  <span>SGST @ {(invoice.sgstPaise > 0 ? 'Avg' : '0.00')}</span>
                  <span className="font-bold">{formatINR(invoice.sgstPaise)}</span>
                </div>
                <div className="flex items-center justify-between border-b border-[#4227A8] py-2.5 px-2 font-bold text-black">
                  <span>Total Amount</span>
                  <span>{formatINR(invoice.grandTotalPaise)}</span>
                </div>
                <div className="flex items-center justify-between border-b border-neutral-500 py-2.5 px-2">
                  <span>Received Amount</span>
                  <span className="font-bold">{formatINR(invoice.receivedPaise)}</span>
                </div>
                <div className="flex items-center justify-between border-b border-neutral-500 py-2.5 px-2">
                  <span>Balance</span>
                  <span className="font-bold">{formatINR(invoice.balancePaise)}</span>
                </div>
              </div>

              <div className="mt-6 text-center">
                <p className="text-sm font-bold text-black">Total Amount in Words</p>
                <p className="mt-2 text-sm text-neutral-800">
                  {paiseToIndianWords(invoice.grandTotalPaise)}
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Clean Printer-Style 80mm Thermal Receipt (Minimal Mobile View) */
        <div className="mx-auto max-w-[360px] pb-24 md:pb-8">
          {/* Printer Slot Header */}
          <div className="no-print mx-auto rounded-t-2xl bg-[#1F2421] px-5 pt-4 pb-3 text-white shadow-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <img src="/vyapro-logo.jpg" alt="Vyapro" className="h-6 w-6 rounded-md object-cover" />
                <span className="text-sm font-bold tracking-tight">{store.name}</span>
              </div>
              <span className="h-2 w-2 rounded-full bg-[#EA580C]" />
            </div>
            <div className="mt-3 h-2 w-full rounded-full bg-black/70" />
          </div>

          <div className="print-only-sheet -mt-1 mx-2 rounded-b-2xl border border-neutral-200 bg-white p-5 text-xs text-[#111827] shadow-md">
            <div className="text-center border-b border-neutral-100 pb-2.5 text-[11px] font-medium text-neutral-500">
              {formattedDate} · #{invoice.invoiceNo}
            </div>

            <div className="my-3 space-y-2.5 min-h-[120px]">
              {invoice.items.map((item, i) => (
                <div key={i} className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[#111827] truncate flex-1">{item.name}</span>
                  <span className="text-neutral-500 shrink-0">
                    {formatQtyDisplay(item.qtyBaseUnit, item.baseUnit, item.saleUnit)}
                  </span>
                  <span className="font-bold text-[#111827] shrink-0 w-16 text-right">
                    {formatINR(item.lineTotalPaise, { hideZeroDecimals: true })}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between border-t border-neutral-200 pt-3">
              <span className="text-xs font-medium text-neutral-500">
                {invoice.items.length} item{invoice.items.length > 1 ? 's' : ''}
              </span>
              <span className="text-lg font-extrabold text-[#111827]">
                {formatINR(invoice.grandTotalPaise, { hideZeroDecimals: true })}
              </span>
            </div>

            {qrDataUrl && (
              <div className="mt-4 flex flex-col items-center border-t border-dashed border-neutral-200 pt-3">
                <img src={qrDataUrl} alt="UPI QR" className="h-24 w-24" />
                <p className="mt-1 text-[10px] text-neutral-500">UPI: {store.upiVpa}</p>
              </div>
            )}
          </div>

          {/* Only 2 Clear Action Buttons: Share & Print */}
          <div className="no-print mt-4 grid grid-cols-2 gap-3 px-2">
            <button
              onClick={() => setShowShareModal(true)}
              className="flex items-center justify-center gap-2 rounded-xl border border-[#14532D]/20 bg-[#ECFDF5] py-3 text-sm font-bold text-[#14532D] shadow-sm active:scale-[0.98]"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Share</span>
            </button>
            <button
              onClick={() => window.print()}
              className="flex items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white py-3 text-sm font-bold text-[#111827] shadow-sm active:scale-[0.98]"
            >
              <Printer className="h-4 w-4" />
              <span>Print</span>
            </button>
          </div>

          {/* Fixed Bottom Bar: Back/Shop + Big Green Make New Bill */}
          <div className="no-print fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-neutral-200 bg-white px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:static md:mt-4 md:border-0 md:bg-transparent md:px-2 md:py-0">
            <button
              onClick={onBackToPos}
              aria-label="Back"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-neutral-200 bg-white text-[#111827] shadow-sm"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <button
              onClick={onNewBill}
              className="flex-1 rounded-xl bg-[#14532D] py-3.5 text-sm font-bold text-white shadow-sm hover:bg-[#166534] active:scale-[0.99]"
            >
              Make new bill
            </button>
          </div>
        </div>
      )}

      {/* Simple Phone Number Share Modal */}
      {showShareModal && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#111827]">Share bill</h3>
              <button
                onClick={() => setShowShareModal(false)}
                className="text-xs font-semibold text-neutral-500"
              >
                Close
              </button>
            </div>
            <div className="rounded-xl bg-[#F9FAFB] border border-neutral-200 p-3 space-y-1.5">
              <label className="block text-center text-xs font-semibold text-neutral-500">
                Phone number
              </label>
              <input
                type="tel"
                maxLength={10}
                value={sharePhone}
                onChange={(e) => setSharePhone(e.target.value.replace(/\D/g, ''))}
                placeholder="10-digit WhatsApp number"
                className="w-full rounded-xl border border-[#14532D] bg-white px-3 py-2.5 text-center text-sm font-bold text-[#111827] focus:outline-none"
                autoFocus
              />
            </div>
            <button
              onClick={() => {
                shareWhatsApp(sharePhone);
                setShowShareModal(false);
              }}
              className="w-full rounded-xl bg-[#14532D] py-3 text-sm font-bold text-white shadow-sm hover:bg-[#166534]"
            >
              Send message
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
