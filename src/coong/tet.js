// Theme Tết: nền đỏ, hoa mai và đồng tiền vàng rơi ở trang chủ (và nền chi tiết Cacao), mỗi lần chạm màn hình bắn một quả pháo bông vàng nhỏ: bay vút lên từ chỗ chạm rồi nổ.
// Chỉ chạy khi html[data-theme=tet]; đổi theme là tự gỡ. Dùng chung cho app khách và app quản lý.
const svg = (x) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'>${x}</svg>`)}")`;
// hoa mai vàng 5 cánh và đồng tiền vàng lỗ vuông; ROI: [hình, cỡ nhỏ nhất, cỡ lớn nhất], rải lần lượt
const MAI = svg(`<g fill='#ffd21f' stroke='#f0a800' stroke-width='.5'>${[0, 72, 144, 216, 288].map((d) => `<path transform='rotate(${d} 12 12)' d='M12 12C7.500 9.500 7.500 2 12 1.500 16.500 2 16.500 9.500 12 12Z'/>`).join('')}</g><circle cx='12' cy='12' r='2.300' fill='#e8890c'/><g fill='#b3400e'>${[0, 60, 120, 180, 240, 300].map((d) => `<circle transform='rotate(${d} 12 12)' cx='12' cy='8.600' r='.7'/>`).join('')}</g>`);
const XU = svg(`<circle cx='12' cy='12' r='11' fill='#e09a12'/><circle cx='12' cy='12' r='10' fill='#ffcf45'/><circle cx='12' cy='12' r='8' fill='none' stroke='#d98f10' stroke-width='1'/><path d='M9 9h6v6H9Z' fill='#7a4a00' stroke='#d98f10' stroke-width='1'/><path d='M4.500 9A8.500 8.500 0 0 1 9 4.500' fill='none' stroke='#fff3c4' stroke-width='1.400' stroke-linecap='round'/>`);
const ROI = [[MAI, 14, 24], [XU, 13, 19], [MAI, 12, 19]];
// nền đỏ của app khách; các nút, thẻ đều là lớp trắng mờ nên đặt lên nền đỏ vẫn đọc được, chỉ cần làm sáng màu chữ trạng thái. Màn chờ, đăng nhập và chi tiết món giữ nền riêng
const RED = 'radial-gradient(115% 62% at 50% 44%,#c8171f 0%,#a30d17 48%,#6d0710 100%)', BAR = '#8d0a13';
const CSS = `
html[data-theme=tet] .homesnow::before,html[data-theme=tet] .homesnow::after,html[data-theme=tet] .snowfx::before,html[data-theme=tet] .snowfx::after{display:none!important}
html[data-theme=tet] .homesnow,html[data-theme=tet] .snowfx{animation:tet-host 1ms}
@keyframes tet-host{from{outline-color:transparent}to{outline-color:transparent}}
html[data-theme=tet] img.lgx{content:url(/logo-tet.svg)}
html[data-theme=tet] #home,html[data-theme=tet] #cart,html[data-theme=tet] .page:not(#auth){background:${RED};--err:#ffc4bf;--gray:rgba(255,255,255,.7);--ok:#9df2ae;--info:#9be8ff}
html[data-theme=tet] .nav button:not(.on):not(.promo):not(.nacc),html[data-theme=tet] .nav button.nacc:not(.on)>svg{opacity:.45}
.tet-p{position:absolute;top:-24px;pointer-events:none;will-change:transform;animation:tet-fall linear infinite}
.tet-p b{display:block;width:100%;height:100%;background:center/contain no-repeat;animation:tet-flutter ease-in-out infinite alternate}
@keyframes tet-fall{to{transform:translate3d(var(--dx),var(--fall),0)}}
@keyframes tet-flutter{from{transform:translate3d(calc(var(--sw)*-1),0,0) rotate(var(--r0)) rotateX(10deg) rotateY(-25deg)}to{transform:translate3d(var(--sw),0,0) rotate(var(--r1)) rotateX(55deg) rotateY(40deg)}}
`;
const COUNT = 22, TAIL = 6, RISE = 620, GOLD = ['#ffe9a8', '#ffd45e', '#ffbf2e', '#ffcb45'];
const MAX_BURSTS = 6; // chạm liên tục thì bỏ quả cũ nhất, máy yếu không bị giật
let on = false, cv = null, g = null, bursts = [], raf = 0, last = 0, style = null, down = null;

const reduced = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd = (a, b) => a + Math.random() * (b - a);

/* ---- hoa mai ---- */
function fill(host) {
  if (!on || reduced() || host.querySelector('.tet-p')) return;
  const h = (host.clientHeight || innerHeight) + 60;
  for (let i = 0; i < COUNT; i++) {
    const p = document.createElement('i'), [img, s0, s1] = ROI[i % ROI.length], size = rnd(s0, s1), dur = rnd(10, 19), dx = rnd(-70, 30);
    p.className = 'tet-p';
    p.style.cssText = `left:${((i + Math.random()) / COUNT) * 108}%;width:${size}px;height:${size}px;opacity:${rnd(.65, .95).toFixed(2)};animation-duration:${dur.toFixed(1)}s;animation-delay:-${rnd(0, dur).toFixed(1)}s;--fall:${h}px;--dx:${dx.toFixed(0)}px`;
    const r = rnd(0, 360);
    p.innerHTML = `<b style="background-image:${img.replace(/"/g, "&quot;")};animation-duration:${rnd(1.8, 3.4).toFixed(1)}s;animation-delay:-${rnd(0, 3).toFixed(1)}s;--sw:${rnd(8, 22).toFixed(0)}px;--r0:${r.toFixed(0)}deg;--r1:${(r + rnd(60, 150)).toFixed(0)}deg"></b>`;
    host.appendChild(p);
  }
}
// trang chủ của app quản lý được dựng lại mỗi khi đổi trang: host vừa hiện ra thì animation tet-host báo để rải hoa mai
const onHost = (e) => { if (e.animationName === 'tet-host') fill(e.target); };

/* ---- pháo hoa ---- */
// quả pháo bay từ (x, y0) lên tới (x, y) trong RISE ms (t < 0), tới nơi thì nổ (t >= 0)
function burst(x0, y0) {
  if (reduced() || !cv) return;
  const R = 58, ps = [], x = x0 + rnd(-14, 14), y = Math.max(40, y0 - rnd(130, 170));
  const add = (n, v0, v1, m0, m1) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rnd(-.06, .06), v = R * rnd(v0, v1);
      ps.push({ c: Math.cos(a) * v, s: Math.sin(a) * v, max: rnd(m0, m1), k: GOLD[(Math.random() * GOLD.length) | 0], w: rnd(.9, 1.5) });
    }
  };
  add(24, .88, 1.05, 1200, 1600); add(12, .4, .62, 1000, 1400);
  bursts.push({ x, y, x0, y0, t: -RISE, ps });
  if (bursts.length > MAX_BURSTS) bursts.shift();
  if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
}
// vị trí hạt theo thời gian: bung nhanh rồi chậm dần, sau đó rủ xuống như liễu
const ease = (t) => 1 - Math.exp(-t / 380);
const drop = (t) => 16 * Math.pow(t / 1000, 2);

// quả pháo đang bay: chạy nhanh rồi chậm lại khi tới đỉnh, kéo theo đuôi lửa
function rocket(b) {
  const at = (t) => { const k = Math.min(1, Math.max(0, t / RISE)), e = 1 - (1 - k) * (1 - k); return [b.x0 + (b.x - b.x0) * e, b.y0 + (b.y - b.y0) * e]; };
  const t = b.t + RISE, [x, y] = at(t);
  g.strokeStyle = '#ffcb45';
  for (let q = 0, px = x, py = y; q < TAIL; q++) {
    const [nx, ny] = at(t - 170 * (q + 1) / TAIL);
    g.lineWidth = 2.4 * (1 - q / TAIL) + .4; g.globalAlpha = .9 * (1 - q / TAIL); g.beginPath(); g.moveTo(px, py); g.lineTo(nx, ny); g.stroke(); px = nx; py = ny;
  }
  g.fillStyle = '#ffd45e';
  for (let q = 0; q < 3; q++) { const [sx, sy] = at(t - rnd(60, 220)); g.globalAlpha = rnd(.3, .8); g.beginPath(); g.arc(sx + rnd(-3, 3), sy + rnd(0, 6), rnd(.5, 1.1), 0, 7); g.fill(); }
  g.globalAlpha = 1; g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(x, y, 2, 0, 7); g.fill();
}

function frame(now) {
  const dt = Math.min(40, now - last); last = now;
  const s = cv.width / innerWidth;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(s, 0, 0, s, 0, 0);
  g.lineCap = 'round';
  for (let i = bursts.length - 1; i >= 0; i--) {
    const b = bursts[i]; b.t += dt; let live = false;
    if (b.t < 0) { rocket(b); continue; }
    if (b.t < 260) { // chớp sáng lúc nổ
      const k = b.t / 260, r = 6 + 20 * k, f = g.createRadialGradient(b.x, b.y, 0, b.x, b.y, r);
      f.addColorStop(0, 'rgba(255,240,190,.75)'); f.addColorStop(1, 'rgba(255,200,70,0)');
      g.globalAlpha = 1 - k; g.fillStyle = f; g.beginPath(); g.arc(b.x, b.y, r, 0, 7); g.fill();
    }
    for (const p of b.ps) {
      if (b.t > p.max) continue; live = true;
      const at = (t) => [b.x + p.c * ease(t), b.y + p.s * ease(t) + drop(t)];
      const [x, y] = at(b.t), tail = 200 + b.t * .22;
      const left = 1 - b.t / p.max, a = Math.min(1, left * 2.2) * (left < .35 ? rnd(.45, 1) : 1); // gần tắt thì lấp lánh
      g.strokeStyle = p.k; g.lineWidth = p.w;
      // đuôi chia nhiều đoạn cho cong mượt, càng xa đầu hạt càng mờ
      for (let q = 0, px = x, py = y; q < TAIL; q++) {
        const [nx, ny] = at(Math.max(0, b.t - tail * (q + 1) / TAIL));
        g.globalAlpha = a * .8 * (1 - q / TAIL); g.beginPath(); g.moveTo(px, py); g.lineTo(nx, ny); g.stroke(); px = nx; py = ny;
      }
      g.globalAlpha = a; g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(x, y, p.w * .8, 0, 7); g.fill();
    }
    if (!live) bursts.splice(i, 1);
  }
  g.globalAlpha = 1;
  raf = bursts.length ? requestAnimationFrame(frame) : 0;
}

// chỉ tính là chạm khi nhấc tay gần chỗ đặt tay và không giữ lâu; vuốt, cuộn trang thì không bắn. Không chặn sự kiện nên nút vẫn bấm bình thường
const onDown = (e) => { down = e.isPrimary && !(e.button > 0) ? { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() } : null; };
const onUp = (e) => {
  const d = down; down = null;
  if (!d || d.id !== e.pointerId || performance.now() - d.t > 600 || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 10) return;
  if (e.target.closest && e.target.closest('input,textarea,select')) return;
  burst(e.clientX, e.clientY);
};
const onCancel = () => { down = null; };
const fit = () => { if (!cv) return; const d = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * d; cv.height = innerHeight * d; };
const EVENTS = [['pointerdown', onDown], ['pointerup', onUp], ['pointercancel', onCancel], ['animationstart', onHost]];

// thanh trạng thái điện thoại đổi theo nền đỏ (chỉ app khách), tắt theme thì trả lại
const bar = (c) => { const m = document.querySelector('meta[name=theme-color]'); if (m && document.getElementById('home')) m.content = c; };

function start() {
  if (on) return; on = true; bar(BAR);
  style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:2147483001';
  document.body.appendChild(cv); g = cv.getContext('2d'); fit();
  addEventListener('resize', fit); EVENTS.forEach(([t, f]) => addEventListener(t, f, true));
}
function stop() {
  if (!on) return; on = false; bar('#000000');
  removeEventListener('resize', fit); EVENTS.forEach(([t, f]) => removeEventListener(t, f, true));
  cancelAnimationFrame(raf); raf = 0; bursts = []; down = null;
  document.querySelectorAll('.tet-p').forEach((n) => n.remove());
  [style, cv].forEach((n) => n && n.remove()); style = cv = g = null;
}
const sync = () => (document.documentElement.dataset.theme === 'tet' ? start() : stop());

export function initTet() {
  if (typeof document === 'undefined' || initTet.done) return; initTet.done = true;
  // theo dõi thẳng data-theme: app quản lý gán theme sau khi file này chạy mà không báo sự kiện coong-theme
  const go = () => { sync(); new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); };
  document.body ? go() : addEventListener('DOMContentLoaded', go);
}
initTet();
