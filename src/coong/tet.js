// Theme Tết: cánh đào rơi ở trang chủ (và nền chi tiết Cacao), mỗi lần chạm màn hình bắn một quả pháo bông vàng nhỏ: bay vút lên từ chỗ chạm rồi nổ.
// Chỉ chạy khi html[data-theme=tet]; đổi theme là tự gỡ. Dùng chung cho app khách và app quản lý.
const petal = (a, b, d) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><defs><radialGradient id='g' cx='.5' cy='1' r='1'><stop offset='0' stop-color='${d}'/><stop offset='.4' stop-color='${b}'/><stop offset='1' stop-color='${a}'/></radialGradient></defs><path fill='url(#g)' d='M12 23C5 19 1.500 13 3 7.500 4 3.500 7.500 1 10.500 1.800L12 4.200 13.500 1.800C16.500 1 20 3.500 21 7.500 22.500 13 19 19 12 23Z'/></svg>`)}")`;
const CSS = `
html[data-theme=tet] .homesnow::before,html[data-theme=tet] .homesnow::after,html[data-theme=tet] .snowfx::before,html[data-theme=tet] .snowfx::after{display:none!important}
html[data-theme=tet] .homesnow,html[data-theme=tet] .snowfx{animation:tet-host 1ms}
@keyframes tet-host{from{outline-color:transparent}to{outline-color:transparent}}
html[data-theme=tet] img.lgx{content:url(/logo-tet.svg)}
.tet-p{position:absolute;top:-24px;pointer-events:none;will-change:transform;animation:tet-fall linear infinite}
.tet-p b{display:block;width:100%;height:100%;background:center/contain no-repeat;animation:tet-flutter ease-in-out infinite alternate}
.tet-p.c0 b{background-image:${petal('#ffd3df', '#ff9dba', '#e8487a')}}
.tet-p.c1 b{background-image:${petal('#ffb6cb', '#ff7fa6', '#d9336a')}}
.tet-p.c2 b{background-image:${petal('#ffeaf0', '#ffc2d3', '#f0769b')}}
@keyframes tet-fall{to{transform:translate3d(var(--dx),var(--fall),0)}}
@keyframes tet-flutter{from{transform:translate3d(calc(var(--sw)*-1),0,0) rotate(var(--r0)) rotateX(10deg) rotateY(-25deg)}to{transform:translate3d(var(--sw),0,0) rotate(var(--r1)) rotateX(55deg) rotateY(40deg)}}
`;
const PETALS = 22, TAIL = 6, RISE = 620, GOLD = ['#ffe9a8', '#ffd45e', '#ffbf2e', '#ffcb45'];
const MAX_BURSTS = 6; // chạm liên tục thì bỏ quả cũ nhất, máy yếu không bị giật
let on = false, cv = null, g = null, bursts = [], raf = 0, last = 0, style = null, down = null;

const reduced = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd = (a, b) => a + Math.random() * (b - a);

/* ---- cánh đào ---- */
function fill(host) {
  if (!on || reduced() || host.querySelector('.tet-p')) return;
  const h = (host.clientHeight || innerHeight) + 60;
  for (let i = 0; i < PETALS; i++) {
    const p = document.createElement('i'), size = rnd(9, 19), dur = rnd(10, 19), dx = rnd(-70, 30);
    p.className = `tet-p c${i % 3}`;
    p.style.cssText = `left:${((i + Math.random()) / PETALS) * 108}%;width:${size}px;height:${size}px;opacity:${rnd(.65, .95).toFixed(2)};animation-duration:${dur.toFixed(1)}s;animation-delay:-${rnd(0, dur).toFixed(1)}s;--fall:${h}px;--dx:${dx.toFixed(0)}px`;
    const r = rnd(0, 360);
    p.innerHTML = `<b style="animation-duration:${rnd(1.8, 3.4).toFixed(1)}s;animation-delay:-${rnd(0, 3).toFixed(1)}s;--sw:${rnd(8, 22).toFixed(0)}px;--r0:${r.toFixed(0)}deg;--r1:${(r + rnd(60, 150)).toFixed(0)}deg"></b>`;
    host.appendChild(p);
  }
}
// trang chủ của app quản lý được dựng lại mỗi khi đổi trang: host vừa hiện ra thì animation tet-host báo để rải cánh đào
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

function start() {
  if (on) return; on = true;
  style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:2147483001';
  document.body.appendChild(cv); g = cv.getContext('2d'); fit();
  addEventListener('resize', fit); EVENTS.forEach(([t, f]) => addEventListener(t, f, true));
}
function stop() {
  if (!on) return; on = false;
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
