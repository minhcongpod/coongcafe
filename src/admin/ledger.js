// Tách đơn và sổ thu chi theo chủ (quán / đối tác). Hàm thuần, không đụng Firestore: kiểm bằng `npm run test:ledger`.
const amt = (xs) => xs.reduce((n, x) => n + (x.price || 0) * (x.quantity || 1), 0);

// slug: đối tác chỉ giữ phần món của mình. Không có slug (chủ quán): bỏ mọi món đối tác, dù đơn có ghi trường branches hay chưa.
export const scopeOrders = (orders, menu, slug) => {
  const theirs = menu.filter((m) => (slug ? m.branch === slug : !!m.branch));
  const ids = new Set(theirs.map((m) => m.id)), names = new Set(theirs.map((m) => m.name));
  const inSet = (x) => (x.menuId ? ids.has(x.menuId) : names.has(x.name));
  return orders.map((o) => {
    const items = (o.items || []).filter((x) => (slug ? inSet(x) : !inSet(x)));
    // Đơn đối tác mà món không còn thuộc đối tác nào (đối tác đã xoá: items[].branch; món đã gỡ, đã xoá hoặc menu chưa tải: hasShop false):
    // quán vẫn thấy đơn nhưng không ghi nhận tiền
    const foreign = (x) => !!x.branch || o.hasShop === false;
    const dead = !slug && items.some(foreign);
    if (items.length === (o.items || []).length && !dead) return o;
    return { ...o, items, fullAmount: o.totalAmount, totalAmount: amt(items), ...(dead ? { revenueAmount: amt(items.filter((x) => !foreign(x))) } : {}) };
  }).filter((o) => o.items.length);
};

// Tiền của đơn tính cho quán
export const shopAmount = (o) => (typeof o.revenueAmount === 'number' ? o.revenueAmount : o.totalAmount) || 0;

// Đơn dùng cho Ví của quán (số cốc, lợi nhuận, công nợ, lịch sử): bỏ hẳn phần của đối tác đã xoá, coi như đơn ma
export const walletOrders = (scoped) => scoped.flatMap((o) => {
  if (typeof o.revenueAmount !== 'number') return [o];
  const items = o.hasShop === false ? [] : o.items.filter((x) => !x.branch);
  return items.length ? [{ ...o, items, totalAmount: o.revenueAmount }] : [];
});

// Sổ thu chi của quán, đã bỏ phần của đối tác:
// - khoản chuyển từ sổ của đối tác đã xoá (fromBranch): bỏ
// - khoản thu tự tạo của đơn (orderId): chỉ giữ phần món của quán; đơn chỉ có món đối tác thì bỏ
// - đơn chưa tải (full = false) thì chưa biết của ai: tạm bỏ, tải đủ đơn mới tính
// orders: đơn gốc, scoped: kết quả scopeOrders của chủ quán
export const shopLedger = (txs, orders, scoped, full) => {
  const raw = new Set((orders || []).map((o) => o.id));
  const mine = new Map((scoped || []).map((o) => [o.id, o]));
  return txs.flatMap((t) => {
    if (t.fromBranch) return [];
    if (!t.orderId) return [t];
    if (!raw.has(t.orderId)) return full ? [t] : [];
    const o = mine.get(t.orderId);
    if (!o) return [];
    if (o.fullAmount == null || t.type !== 'income') return [t];
    const amount = shopAmount(o);
    return amount > 0 ? [{ ...t, amount }] : [];
  });
};
