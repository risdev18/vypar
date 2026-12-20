import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateInvoice,
  formatINR,
  paiseToIndianWords,
  amountPaiseToBaseQty,
  buildUpiQrPayload,
  isValidGstin,
} from './index.ts';

test('tax-inclusive MRP line reconciles to the exact paisa', () => {
  const result = calculateInvoice({
    gstScheme: 'regular',
    isInterState: false,
    enableRoundOff: false,
    lines: [
      {
        id: '1',
        productId: 'p1',
        name: 'Fortune Oil 1L',
        hsnCode: '1514',
        qtyBaseUnit: 2,
        baseUnit: 'pcs',
        saleUnit: 'pcs',
        unitPricePaise: 15000, // ₹150.00 inclusive of 5% GST
        mrpPaise: 16500,
        costPricePaise: 13200,
        gstRatePercent: 5,
        priceIsTaxInclusive: true,
      },
    ],
  });

  assert.equal(result.invoiceType, 'tax_invoice');
  assert.equal(result.grandTotalPaise, 30000);
  assert.equal(result.taxablePaise + result.cgstPaise + result.sgstPaise, 30000);
  assert.equal(result.totalTaxPaise, result.cgstPaise + result.sgstPaise);
});

test('loose item sold by rupee amount ("₹20 ka sugar") converts accurately', () => {
  // ₹40/kg sugar, customer asks for ₹20
  const grams = amountPaiseToBaseQty(2000, 4000);
  assert.equal(grams, 500);

  const result = calculateInvoice({
    gstScheme: 'regular',
    isInterState: false,
    lines: [
      {
        id: '1',
        productId: 'sugar',
        name: 'Sugar Loose',
        hsnCode: '1701',
        qtyBaseUnit: grams,
        baseUnit: 'g',
        saleUnit: 'kg',
        unitPricePaise: 4000,
        mrpPaise: 4000,
        costPricePaise: 3600,
        gstRatePercent: 0,
        priceIsTaxInclusive: true,
        isLoose: true,
      },
    ],
  });

  assert.equal(result.grandTotalPaise, 2000);
  assert.equal(result.lines[0].displayQty, 0.5);
});

test('composition scheme issues Bill of Supply with zero tax', () => {
  const result = calculateInvoice({
    gstScheme: 'composition',
    isInterState: false,
    lines: [
      {
        id: '1',
        productId: 'soap',
        name: 'Lifebuoy Soap',
        hsnCode: '3401',
        qtyBaseUnit: 3,
        baseUnit: 'pcs',
        saleUnit: 'pcs',
        unitPricePaise: 3600,
        mrpPaise: 3600,
        costPricePaise: 3000,
        gstRatePercent: 18,
        priceIsTaxInclusive: true,
      },
    ],
  });

  assert.equal(result.invoiceType, 'bill_of_supply');
  assert.equal(result.totalTaxPaise, 0);
  assert.equal(result.grandTotalPaise, 10800);
});

test('bill-level discount allocates proportionally and matches grand total', () => {
  const result = calculateInvoice({
    gstScheme: 'regular',
    isInterState: false,
    billDiscountPercent: 20,
    enableRoundOff: false,
    lines: [
      {
        id: '1',
        productId: 'a',
        name: 'Sugar',
        hsnCode: '1701',
        qtyBaseUnit: 1000,
        baseUnit: 'g',
        saleUnit: 'kg',
        unitPricePaise: 4000,
        mrpPaise: 4000,
        costPricePaise: 3500,
        gstRatePercent: 0,
        priceIsTaxInclusive: true,
      },
      {
        id: '2',
        productId: 'b',
        name: 'Rice',
        hsnCode: '1006',
        qtyBaseUnit: 1000,
        baseUnit: 'g',
        saleUnit: 'kg',
        unitPricePaise: 6000,
        mrpPaise: 6000,
        costPricePaise: 5200,
        gstRatePercent: 0,
        priceIsTaxInclusive: true,
      },
    ],
  });

  assert.equal(result.subtotalPaise, 10000);
  assert.equal(result.billDiscountPaise, 2000);
  assert.equal(result.grandTotalPaise, 8000);
});

test('Indian currency formatting, words, UPI QR, and GSTIN validation', () => {
  assert.equal(formatINR(12345600), '₹1,23,456.00');
  assert.equal(formatINR(10000, { hideZeroDecimals: true }), '₹100');
  assert.equal(paiseToIndianWords(10000), 'One Hundred Only /-');
  assert.equal(paiseToIndianWords(12550), 'One Hundred Twenty Five and Fifty Paise Only /-');
  assert.ok(buildUpiQrPayload({ vpa: 'ravikumar@upi', payeeName: 'Ravi Kumar', amountPaise: 10000, invoiceNo: '63' }).startsWith('upi://pay?'));
  assert.equal(isValidGstin('07AAAAA0000A1Z5'), true);
  assert.equal(isValidGstin('INVALID'), false);
});
