// Ví của quán không cộng đơn, khoản thu chi của đối tác. Chạy: npm run test:ledger
import test from 'node:test';
import assert from 'node:assert/strict';
import { scopeOrders, shopLedger, shopAmount, walletOrders } from '../src/admin/ledger.js';

const menu = [{ id: 'den', name: 'Đen' }, { id: 'cam', name: 'Camcha', branch: 'camcha' }];
const den = { menuId: 'den', name: 'Đen', price: 20000, quantity: 1 };
const cam = { menuId: 'cam', name: 'Camcha', price: 25000, quantity: 1 };
const order = (id, items, more) => ({ id, items, paid: true, totalAmount: items.reduce((n, x) => n + x.price * x.quantity, 0), ...more });
const pay = (o) => ({ id: 'pay_' + o.id, type: 'income', orderId: o.id, customerPhone: '09', amount: o.totalAmount });
const wallet = (txs) => txs.reduce((n, t) => n + (t.type === 'income' ? 1 : -1) * t.amount, 0);
const run = (orders, txs, { full = true, m = menu } = {}) => shopLedger(txs, orders, scopeOrders(orders, m), full);

test('đơn chỉ có món đối tác không cộng, đơn của quán cộng đủ', () => {
  const os = [order('q', [den]), order('d', [cam]), order('m', [den, cam])];
  assert.equal(wallet(run(os, os.map(pay))), 40000); // 20.000 + phần quán 20.000 của đơn lẫn món
});

test('đơn chưa tải: không cộng khi chưa biết của ai, tải đủ thì ra đúng số', () => {
  const old = order('d', [cam]), oldShop = order('q0', [den]), now = order('q', [den]);
  const txs = [old, oldShop, now].map(pay);
  assert.equal(wallet(run([now], txs, { full: false })), 20000);
  assert.equal(wallet(run([old, oldShop, now], txs)), 40000);
});

test('sổ thu chi của đối tác đã xoá không cộng, không trừ', () => {
  const txs = [{ id: 'a', type: 'income', amount: 100000 }, { id: 'b', type: 'expense', amount: 30000 },
    { id: 'bt1', type: 'income', amount: 500000, fromBranch: 'camcha' }, { id: 'bt2', type: 'expense', amount: 70000, fromBranch: 'camcha' }];
  assert.equal(wallet(run([], txs)), 70000);
});

test('đối tác đã xoá: đơn vẫn hiện nhưng không cộng tiền', () => {
  const free = [{ id: 'den', name: 'Đen' }, { id: 'cam', name: 'Camcha' }];
  const o = order('d', [{ ...cam, branch: 'camcha' }]);
  const [s] = scopeOrders([o], free);
  assert.equal(shopAmount(s), 0);
  assert.equal(wallet(run([o], [pay(o)], { m: free })), 0);
});

test('đơn đối tác (hasShop false) không cộng dù menu chưa tải hoặc món đã gỡ khỏi đối tác', () => {
  const o = order('d', [cam], { hasShop: false, branches: ['camcha'] });
  for (const m of [[], [{ id: 'cam', name: 'Camcha' }]]) {
    const [s] = scopeOrders([o], m);
    assert.equal(shopAmount(s), 0); // ghi bù bỏ qua đơn này
    assert.equal(wallet(run([o], [pay(o)], { m })), 0);
  }
});

test('đơn của đối tác đã xoá không vào ví: không tính cốc, công nợ', () => {
  const free = [{ id: 'den', name: 'Đen' }, { id: 'cam', name: 'Camcha' }];
  const dead = { ...cam, branch: 'camcha' };
  const os = [order('q', [den]), order('d', [dead], { paid: false }), order('m', [den, dead]), order('h', [cam], { hasShop: false })];
  const w = walletOrders(scopeOrders(os, free));
  assert.deepEqual(w.map((o) => [o.id, o.items.length, o.totalAmount]), [['q', 1, 20000], ['m', 1, 20000]]);
});

test('đối tác vẫn thấy đủ phần của mình', () => {
  const os = [order('q', [den]), order('d', [cam], { hasShop: false, branches: ['camcha'] }), order('m', [den, cam])];
  assert.deepEqual(scopeOrders(os, menu, 'camcha').map((o) => [o.id, o.totalAmount]), [['d', 25000], ['m', 25000]]);
});
