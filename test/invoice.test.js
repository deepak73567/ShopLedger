'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function item(name, hsn, gstRate, price, qty) {
  return { name, sku: name, hsn, gstRate, price, qty };
}

function checkBoth(order) {
  const invoiceFigures = invoice.computeInvoiceFigures(order);
  const pricingTotals = pricing.computeTotals(order.items, order.coupon);
  return { invoiceFigures, pricingTotals };
}

test('CURRENT BEHAVIOUR: #1001-style mixed 5% and 12% order without coupon', () => {
  const order = {
    id: 1001,
    coupon: '',
    items: [
      item('Staple item', '1006', 5, 165, 2),
      item('Dairy item', '0405', 12, 140, 2)
    ]
  };
  const { invoiceFigures, pricingTotals } = checkBoth(order);

  assert.deepEqual(invoiceFigures, {
    subtotal: 610,
    discount: 0,
    tax: 50.1,
    cgst: 25.05,
    sgst: 25.05,
    total: 660.1,
    rows: [
      { name: 'Staple item', sku: 'Staple item', hsn: '1006', qty: 2, price: 165, gstPercent: 5, line: 330, lineTax: 16.5 },
      { name: 'Dairy item', sku: 'Dairy item', hsn: '0405', qty: 2, price: 140, gstPercent: 12, line: 280, lineTax: 33.6 }
    ]
  });
  assert.equal(pricingTotals.total, 660.1);
  assert.equal(pricingTotals.tax, 50.1);
});

test('CURRENT BEHAVIOUR: #1002-style SAVE10 invoice matches checkout totals', () => {
  const order = {
    id: 1002,
    coupon: 'SAVE10',
    items: [
      item('Rice', '1006', 5, 640, 1),
      item('Oil', '1512', 5, 190, 2)
    ]
  };
  const { invoiceFigures, pricingTotals } = checkBoth(order);

  assert.equal(invoiceFigures.subtotal, 1020);
  assert.equal(invoiceFigures.discount, 102);
  assert.equal(invoiceFigures.tax, 45.9);
  assert.equal(invoiceFigures.cgst, 22.95);
  assert.equal(invoiceFigures.sgst, 22.95);
  assert.equal(invoiceFigures.total, 963.9);
  assert.equal(pricingTotals.discount, 102);
  assert.equal(pricingTotals.tax, 45.9);
  assert.equal(pricingTotals.total, 963.9);
});

test('CURRENT BEHAVIOUR: #1004-style SAVE10 invoice applies the configured maximum discount', () => {
  const order = {
    id: 1004,
    coupon: 'SAVE10',
    items: [item('Groundnut oil', '1508', 5, 1120, 2)]
  };
  const { invoiceFigures, pricingTotals } = checkBoth(order);

  assert.equal(invoiceFigures.subtotal, 2240);
  assert.equal(invoiceFigures.discount, 150);
  assert.equal(invoiceFigures.tax, 104.5);
  assert.equal(invoiceFigures.cgst, 52.25);
  assert.equal(invoiceFigures.sgst, 52.25);
  assert.equal(invoiceFigures.total, 2194.5);
  assert.equal(pricingTotals.discount, 150);
  assert.equal(pricingTotals.tax, 104.5);
  assert.equal(pricingTotals.total, 2194.5);
});

test('CURRENT BEHAVIOUR: #1008-style all-18% order without coupon', () => {
  const order = {
    id: 1008,
    coupon: '',
    items: [
      item('Tea', '0902', 18, 140, 1),
      item('Sherbet', '2106', 18, 180, 2)
    ]
  };
  const { invoiceFigures, pricingTotals } = checkBoth(order);

  assert.equal(invoiceFigures.subtotal, 500);
  assert.equal(invoiceFigures.discount, 0);
  assert.equal(invoiceFigures.tax, 90);
  assert.equal(invoiceFigures.cgst, 45);
  assert.equal(invoiceFigures.sgst, 45);
  assert.equal(invoiceFigures.total, 590);
  assert.equal(pricingTotals.tax, 90);
  assert.equal(pricingTotals.total, 590);
});

test('CURRENT BEHAVIOUR: invoice matches checkout HSN tax and capped pre-tax coupon discount', () => {
  const order = {
    id: 1004,
    coupon: 'SAVE10',
    items: [
      item('Rice', '1006', 5, 1000, 1),
      item('Ghee', '0405', 12, 1000, 1)
    ]
  };
  const { invoiceFigures, pricingTotals } = checkBoth(order);

  assert.equal(invoiceFigures.subtotal, pricingTotals.subtotal);
  assert.equal(invoiceFigures.discount, 150);
  assert.equal(invoiceFigures.tax, 157.25);
  assert.equal(invoiceFigures.cgst, 78.63);
  assert.equal(invoiceFigures.sgst, 78.62);
  assert.equal(invoiceFigures.total, 2007.25);
  assert.deepEqual(invoiceFigures.rows.map((row) => [row.gstPercent, row.lineTax]), [
    [5, 46.25],
    [12, 111]
  ]);
});
