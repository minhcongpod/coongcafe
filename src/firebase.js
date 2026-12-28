import { initializeApp } from 'firebase/app';
import { initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, browserSessionPersistence, connectAuthEmulator } from 'firebase/auth';
import { initializeFirestore, connectFirestoreEmulator, persistentLocalCache, persistentMultipleTabManager } from 'firebase/firestore';

import { firebaseConfig } from './firebaseConfig';

export const app = initializeApp(firebaseConfig);
// Như getAuth() nhưng bỏ phần đăng nhập bằng popup/chuyển trang (app chỉ đăng nhập ẩn danh) cho nhẹ.
// Giữ nguyên cách lưu phiên như getAuth() nên máy đã đăng nhập vẫn giữ tài khoản cũ.
export const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence, browserSessionPersistence] });
// WebKit từ bản 26.4 (Safari và mọi trình duyệt trên iPhone/iPad, kể cả trong Messenger, Telegram, Zalo) giữ lại gói cuối của kết nối
// streaming tới khi có gói sau, thường là 30 giây: Firestore tưởng mất mạng -> khách thấy "Chưa kết nối được".
// Tự dò (autoDetect) không phải lần nào cũng bắt được lỗi này, nên máy dùng WebKit luôn đi long-polling; máy khác vẫn tự dò như trước.
// https://github.com/firebase/firebase-js-sdk/issues/9789 · https://bugs.webkit.org/show_bug.cgi?id=322545
const isWebKit = () => {
  const ua = navigator.userAgent;
  return /iPad|iPhone|iPod/.test(ua)
    || (/Macintosh/.test(ua) && /AppleWebKit/.test(ua) && !/Chrome|Chromium|Edg\//.test(ua)); // Safari trên Mac, iPad giả dạng Mac
};
// Nhớ dữ liệu trên máy (IndexedDB): mở lại app thấy ngay menu, đơn, ví lần trước rồi mới cập nhật phần mới từ máy chủ.
// Trình duyệt không cho dùng IndexedDB thì Firestore tự quay về bộ nhớ tạm như trước.
export const db = initializeFirestore(app, {
  ...(isWebKit() ? { experimentalForceLongPolling: true } : { experimentalAutoDetectLongPolling: true }),
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
});

// Chạy với trình giả lập: VITE_USE_EMULATOR=1 npm run dev
if (import.meta.env.VITE_USE_EMULATOR) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  connectFirestoreEmulator(db, '127.0.0.1', 8080);
}
