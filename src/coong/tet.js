// Theme Tết: hoa mai và đồng tiền vàng rơi ở trang chủ và trang chi tiết mọi món, mỗi lần chạm màn hình bắn một quả pháo bông vàng nhỏ: bay vút lên từ chỗ chạm rồi nổ, lúc nổ có tiếng.
// Chỉ chạy khi html[data-theme=tet]; đổi theme là tự gỡ. Dùng chung cho app khách và app quản lý.
// mo: độ nhoè, vẽ sẵn trong hình nên máy không phải tính lại khi rơi
const svg = (x) => (mo) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='-3 -3 30 30'>${mo ? `<filter id='m' x='-.3' y='-.3' width='1.600' height='1.600'><feGaussianBlur stdDeviation='${mo}'/></filter><g filter='url(#m)'>${x}</g>` : x}</svg>`)}")`;
// hoa mai vàng 5 cánh và đồng tiền vàng lỗ vuông
const MAI = svg(`<g fill='#ffd21f' stroke='#f0a800' stroke-width='.5'>${[0, 72, 144, 216, 288].map((d) => `<path transform='rotate(${d} 12 12)' d='M12 12C7.500 9.500 7.500 2 12 1.500 16.500 2 16.500 9.500 12 12Z'/>`).join('')}</g><circle cx='12' cy='12' r='2.300' fill='#e8890c'/><g fill='#b3400e'>${[0, 60, 120, 180, 240, 300].map((d) => `<circle transform='rotate(${d} 12 12)' cx='12' cy='8.600' r='.7'/>`).join('')}</g>`);
const XU = svg(`<circle cx='12' cy='12' r='11' fill='#e09a12'/><circle cx='12' cy='12' r='10' fill='#ffcf45'/><circle cx='12' cy='12' r='8' fill='none' stroke='#d98f10' stroke-width='1'/><path d='M9 9h6v6H9Z' fill='#7a4a00' stroke='#d98f10' stroke-width='1'/><path d='M4.500 9A8.500 8.500 0 0 1 9 4.500' fill='none' stroke='#fff3c4' stroke-width='1.400' stroke-linecap='round'/>`);
// các lớp xa gần: số lượng, cỡ px, độ đậm, số giây rơi, độ nhoè. Xa thì bé, mờ, chậm; gần thì to, nhanh; vài cái sát màn hình to và nhoè.
// sau: ở trang chủ rơi phía sau thẻ đồ uống; chỉ hoa, xu mờ mới rơi phía trước thẻ
const LOP = [
  { n: 8, size: [13, 19], op: [.6, .85], dur: [12, 16], mo: 0, sau: true },
  { n: 5, size: [24, 33], op: [.95, 1], dur: [8, 11], mo: 0, sau: true },
  { n: 3, size: [40, 54], op: [.3, .45], dur: [6, 8], mo: 1.7 },
].map((l) => ({ ...l, img: [MAI(l.mo), XU(l.mo)].map((u) => u.replace(/"/g, '&quot;')) }));
const CSS = `
html[data-theme=tet] .homesnow::before,html[data-theme=tet] .homesnow::after,html[data-theme=tet] .snowfx::before,html[data-theme=tet] .snowfx::after{display:none!important}
html[data-theme=tet] .homesnow,html[data-theme=tet] .snowfx{animation:tet-host 1ms}
@keyframes tet-host{from{outline-color:transparent}to{outline-color:transparent}}
html[data-theme=tet] #detail .snowfx,html[data-theme=tet] .dr-detail .snowfx{display:block}
html[data-theme=tet] .hello img.lgx,html[data-theme=tet] img.o-logo{object-fit:contain;object-position:left center}
.tet-back{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:-1}
.tet-nav{position:absolute;left:-24px;right:-24px;top:-8px;bottom:-24px;overflow:hidden;pointer-events:none}
.tet-nav>i{position:absolute;transform-origin:0 0}
/* app quản lý: trang Đồ uống nằm trên thanh dưới và vùng rơi kéo dài tới hết màn hình, nên chỉ có một lớp hoa liền mạch; phần đệm dưới cho chạm xuyên qua để bấm thanh dưới */
html[data-theme=tet] .a-tab:has(>.dr-home){z-index:1;pointer-events:none}
html[data-theme=tet] .a-tab:has(>.dr-home)>*{pointer-events:auto}
html[data-theme=tet] .a-tab>.dr-home{overflow:visible;clip-path:inset(0 0 -80px 0)}
html[data-theme=tet] .a-tab>.dr-home>.homesnow,.a-tab>.dr-home>.tet-back{bottom:-80px}
.tet-p{position:absolute;pointer-events:none;will-change:transform;animation:tet-fall linear infinite}
.tet-p b{display:block;width:100%;height:100%;background:center/contain no-repeat;animation:tet-flutter ease-in-out infinite alternate}
@keyframes tet-fall{to{transform:translate3d(var(--dx),var(--fall),0)}}
@keyframes tet-flutter{from{transform:translate3d(calc(var(--sw)*-1),0,0) rotate(var(--r0)) rotateX(10deg) rotateY(-25deg)}to{transform:translate3d(var(--sw),0,0) rotate(var(--r1)) rotateX(55deg) rotateY(40deg)}}
`;
const TAIL = 6, GOLD = ['#ffe9a8', '#ffd45e', '#ffbf2e', '#ffcb45'];
// hai kiểu pháo thay phiên nhau mỗi lần chạm: thấp nhỏ rồi cao to; trong mỗi kiểu thì độ cao, độ lệch, cỡ bông (px) đều ngẫu nhiên
const KIEU = [
  { cao: [100, 175], lech: [5, 40], R: [46, 62], rise: 600, n: [24, 12] },
  { cao: [270, 430], lech: [45, 120], R: [84, 112], rise: 900, n: [34, 18] },
];
const MAX_BURSTS = 6; // chạm liên tục thì bỏ quả cũ nhất, máy yếu không bị giật
let lan = 0, huong = 1, on = false, cv = null, g = null, bursts = [], raf = 0, last = 0, style = null, down = null;

const reduced = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd = (a, b) => a + Math.random() * (b - a);

/* ---- hoa mai ---- */
function fill(host) {
  if (!on || reduced() || host.querySelector('.tet-p')) return;
  const home = host.matches('.homesnow'), nav = home && host.closest('#home') && document.querySelector('#home .nav');
  const h = (host.clientHeight || innerHeight) + 60;
  let back = host;
  if (home) { back = document.createElement('i'); back.className = 'tet-back'; back.setAttribute('aria-hidden', 'true'); host.before(back); }
  for (const { n, size: z, op, dur: d, img, sau } of LOP) for (let i = 0; i < n; i++) {
    const p = document.createElement('i'), size = rnd(...z), dur = rnd(...d), r = rnd(0, 360);
    p.className = 'tet-p';
    p.style.cssText = `left:${(((i + Math.random()) / n) * 108 - 2).toFixed(1)}%;top:${-size - 6}px;width:${size}px;height:${size}px;opacity:${rnd(...op).toFixed(2)};animation-duration:${dur.toFixed(1)}s;animation-delay:-${rnd(0, dur).toFixed(1)}s;--fall:${h + size}px;--dx:${rnd(-70, 30).toFixed(0)}px`;
    // hai hoa mai thì một đồng tiền
    p.innerHTML = `<b style="background-image:${img[i % 3 === 1 ? 1 : 0]};animation-duration:${rnd(1.8, 3.4).toFixed(1)}s;animation-delay:-${rnd(0, 3).toFixed(1)}s;--sw:${rnd(8, 22).toFixed(0)}px;--r0:${r.toFixed(0)}deg;--r1:${(r + rnd(60, 150)).toFixed(0)}deg"></b>`;
    (sau ? back : host).appendChild(p);
  }
  if (nav) overNav(host, back, nav);
}
// app khách, hoa rơi phía trên thanh dưới: bản sao của đúng những hoa đang rơi, đặt trong thanh dưới và chỉ lộ ra ở dải đó, nên nối liền với phần phía trên
let placeNav = null;
function overNav(host, back, nav) {
  nav.querySelectorAll('.tet-nav').forEach((n) => n.remove());
  const strip = document.createElement('i'), box = document.createElement('i');
  strip.className = 'tet-nav'; strip.setAttribute('aria-hidden', 'true');
  // hoa mờ vốn đã nằm trên thanh dưới, chỉ cần sao lớp hoa rõ
  back.querySelectorAll('.tet-p').forEach((p) => box.appendChild(p.cloneNode(true)));
  strip.appendChild(box); nav.appendChild(strip);
  placeNav = () => {
    const par = nav.offsetParent; if (!par || !host.isConnected) return;
    const a = par.getBoundingClientRect(), b = host.getBoundingClientRect(), k = a.width / par.offsetWidth || 1, w = host.offsetWidth, q = b.width / w || 1; // k, q: độ phóng của khung chứa thanh dưới và của vùng rơi
    if (!b.height) return;
    const top = nav.offsetTop - 8, y = (b.top - a.top) / k;
    box.style.cssText = `left:${(par.offsetWidth - b.width / k) / 2 - nav.offsetLeft + 24}px;top:${y - top}px;width:${w}px;height:${host.offsetHeight}px;transform:scale(${q / k})`;
    back.style.clipPath = `inset(0 0 ${Math.max(0, b.height - (top - y) * k) / q}px 0)`;
  };
  placeNav();
}
// trang chủ của app quản lý được dựng lại mỗi khi đổi trang: host vừa hiện ra thì animation tet-host báo để rải hoa mai
const onHost = (e) => { if (e.animationName === 'tet-host') fill(e.target); };

/* ---- pháo hoa ---- */
// quả pháo bay từ (x, y0) lên tới (x, y) trong b.rise ms (t < 0), tới nơi thì nổ (t >= 0)
function burst(x0, y0) {
  if (reduced() || !cv) return;
  const k = KIEU[lan++ % 2], R = rnd(...k.R), ps = [];
  // lần sau thường bay sang hướng khác lần trước; sát mép màn hình thì bay vào trong
  if (Math.random() < .8) huong = -huong;
  const d = rnd(...k.lech), m = Math.min(60, innerWidth / 6);
  if (x0 + huong * d < m || x0 + huong * d > innerWidth - m) huong = x0 < innerWidth / 2 ? 1 : -1;
  const x = x0 + huong * d, y = Math.max(Math.min(R * .8, y0 * .6), y0 - rnd(...k.cao));
  const add = (n, v0, v1, m0, m1) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rnd(-.06, .06), v = R * rnd(v0, v1);
      ps.push({ c: Math.cos(a) * v, s: Math.sin(a) * v, max: rnd(m0, m1), k: GOLD[(Math.random() * GOLD.length) | 0], w: rnd(.9, 1.5) });
    }
  };
  add(k.n[0], .88, 1.05, 1200, 1600); add(k.n[1], .4, .62, 1000, 1400);
  moTieng();
  bursts.push({ x, y, x0, y0, R, rise: k.rise, t: -k.rise, ps });
  if (bursts.length > MAX_BURSTS) bursts.shift();
  if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
}
/* ---- tiếng nổ ---- */
// tự tạo bằng Web Audio nên không phải tải file: một tiếng "bùm" trầm rồi lách tách nhỏ dần. Nút loa đang tắt thì im.
let ac = null, noise = null;
const loaBat = () => { try { return localStorage.getItem('coong-music') !== '0'; } catch (e) { return true; } };
// điện thoại chỉ cho mở tiếng ngay trong lần chạm, nên mở lúc bắn; lúc nổ (sau đó 0,6 đến 0,9 giây) mới kêu
function moTieng() {
  if (!loaBat() || !window.AudioContext) return;
  if (!ac) {
    ac = new AudioContext();
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ac.state !== 'running') ac.resume().catch(() => {});
}
function no(b) {
  if (!ac || ac.state !== 'running' || !loaBat()) return;
  const t = ac.currentTime, to = b.R > 75, vol = to ? .5 : .3, out = ac.createGain();
  out.gain.value = vol; out.connect(ac.destination);
  const ong = (type, f, len, peak) => { // một luồng ồ qua bộ lọc, tắt dần trong len giây
    const n = ac.createBufferSource(), l = ac.createBiquadFilter(), v = ac.createGain();
    n.buffer = noise; n.loop = true; l.type = type; l.frequency.setValueAtTime(f, t);
    v.gain.setValueAtTime(peak, t); v.gain.exponentialRampToValueAtTime(.001, t + len);
    n.connect(l).connect(v).connect(out); n.start(t, Math.random() * .5); n.stop(t + len); return l;
  };
  ong('lowpass', to ? 900 : 1300, to ? .7 : .45, .9).frequency.exponentialRampToValueAtTime(120, t + (to ? .7 : .45));
  const o = ac.createOscillator(), og = ac.createGain(); // phần trầm
  o.frequency.setValueAtTime(to ? 120 : 160, t); o.frequency.exponentialRampToValueAtTime(45, t + .25);
  og.gain.setValueAtTime(.8, t); og.gain.exponentialRampToValueAtTime(.001, t + .35); o.connect(og).connect(out); o.start(t); o.stop(t + .35);
  const h = ac.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = 3000; h.connect(out); // lách tách
  for (let i = 0; i < (to ? 22 : 12); i++) {
    const k = t + .15 + Math.random() * (to ? 1.1 : .7), n = ac.createBufferSource(), v = ac.createGain();
    n.buffer = noise; v.gain.setValueAtTime(rnd(.08, .25) * (1 - (k - t) / 1.6), k); v.gain.exponentialRampToValueAtTime(.001, k + .03);
    n.connect(v).connect(h); n.start(k, Math.random() * .9, .03);
  }
}
// vị trí hạt theo thời gian: bung nhanh rồi chậm dần, sau đó rủ xuống như liễu
const ease = (t) => 1 - Math.exp(-t / 380);
const drop = (t) => 16 * Math.pow(t / 1000, 2);

// quả pháo đang bay: chạy nhanh rồi chậm lại khi tới đỉnh, kéo theo đuôi lửa
function rocket(b) {
  const at = (t) => { const k = Math.min(1, Math.max(0, t / b.rise)), e = 1 - (1 - k) * (1 - k); return [b.x0 + (b.x - b.x0) * e, b.y0 + (b.y - b.y0) * e]; };
  const t = b.t + b.rise, [x, y] = at(t);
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
    if (!b.keu) { b.keu = true; no(b); }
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
const fit = () => { if (!cv) return; const d = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * d; cv.height = innerHeight * d; if (placeNav) placeNav(); };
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
  cancelAnimationFrame(raf); raf = 0; bursts = []; lan = 0; down = null; placeNav = null;
  if (ac) { ac.close().catch(() => {}); ac = noise = null; }
  document.querySelectorAll('.tet-p,.tet-back,.tet-nav').forEach((n) => n.remove());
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
