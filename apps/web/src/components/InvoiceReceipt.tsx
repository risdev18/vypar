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
  const [format, setFormat] = useState<'A4' | '80mm'>('A4');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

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

  const shareWhatsApp = () => {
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
    window.open(`https://wa.me/91${invoice.customerPhone}?text=${encodeURIComponent(lines)}`, '_blank');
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

        <div className="flex items-center gap-2">
          <button
            onClick={shareWhatsApp}
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700"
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
            className="inline-flex items-center gap-1.5 rounded-full bg-[#F25533] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#DF4625]"
          >
            <Plus className="h-4 w-4" /> New Bill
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
        /* 80mm Thermal Receipt Fallback */
        <div className="print-only-sheet mx-auto max-w-[340px] rounded-xl bg-white p-5 font-mono text-xs text-black shadow-float">
          <div className="text-center border-b border-dashed border-neutral-400 pb-3">
            <p className="text-base font-extrabold">{store.name}</p>
            <p>{store.ownerName} · Ph: {store.phone}</p>
            {store.gstin && <p>GSTIN: {store.gstin}</p>}
          </div>
          <div className="my-2 flex justify-between border-b border-dashed border-neutral-400 pb-2">
            <span>Bill: #{invoice.invoiceNo}</span>
            <span>{new Date(invoice.createdAt).toLocaleDateString('en-IN')}</span>
          </div>
          <div className="space-y-1.5 border-b border-dashed border-neutral-400 pb-2">
            {invoice.items.map((item, i) => (
              <div key={i} className="flex justify-between gap-2">
                <span className="truncate">
                  {item.name} ({formatQtyDisplay(item.qtyBaseUnit, item.baseUnit, item.saleUnit)})
                </span>
                <span className="font-bold shrink-0">{formatINR(item.lineTotalPaise)}</span>
              </div>
            ))}
          </div>
          <div className="mt-2 space-y-1 border-b border-dashed border-neutral-400 pb-2">
            <div className="flex justify-between">
              <span>Taxable</span>
              <span>{formatINR(invoice.taxablePaise)}</span>
            </div>
            <div className="flex justify-between">
              <span>CGST + SGST</span>
              <span>{formatINR(invoice.cgstPaise + invoice.sgstPaise)}</span>
            </div>
            <div className="flex justify-between text-sm font-extrabold pt-1">
              <span>TOTAL</span>
              <span>{formatINR(invoice.grandTotalPaise)}</span>
            </div>
          </div>
          {qrDataUrl && (
            <div className="mt-3 flex flex-col items-center">
              <img src={qrDataUrl} alt="UPI QR" className="h-28 w-28" />
              <p className="mt-1 text-[10px]">Scan & Pay via UPI ({store.upiVpa})</p>
            </div>
          )}
          <p className="mt-3 text-center text-[10px]">Thank you! Visit again 🙏</p>
        </div>
      )}
    </div>
  );
};
