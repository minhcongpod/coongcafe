/* Màn chờ Tết: con dê lật trái phải nhanh dần như đồng xu, dừng lại rồi thu vào chữ O, các chữ còn lại lật ra thành logo.
   vite.config.js chèn file này thẳng vào index.html và admin.html (chỗ <!--splash-de-->) để chạy ngay, không chờ tải;
   __LOGO_TET__ được thay bằng các nét vẽ lấy từ public/logo-tet.svg.
   Trạng thái không hiệu ứng của lớp vẽ chính là logo hoàn chỉnh, đúng chỗ của /logo-tet.svg trong khung 197×80. */
window.coongDe = (() => {
  const P = __LOGO_TET__;   // thứ tự nét trong file: g, n, c, o, vành chữ O, E, F, A, C, con dê, mắt dê
  const LETTERS = [['c', 2, 8.4], ['o', 3, 44], ['n', 1, 66.6], ['g', 0, 88.3], ['C', 8, 115], ['A', 7, 131.2], ['F', 6, 146.8], ['E', 5, 160.9]];   // tên, nét, tâm ngang
  const U = 197 / 167, OX = 26.6, OY = 13.3, K = 5;   // U: tỉ lệ logo trên màn chờ; OX, OY: tâm chữ O; K: lúc đầu con dê to gấp 5 lần
  const TOP = (80 - 33 * U) / 2, SIZE = 26 * U * K;
  const HOME = `scale(${1 / K})`, BIG = `translateX(${99 - OX * U}px) scale(1)`;   // 99: giữa màn hình 390 tính từ mép khung logo (96)
  const TURN = 1180, UP = 1080, POW = 2.2, SLOW = 360;   // quay nhanh dần 3 vòng trong 1,18 giây rồi hãm lại trong 1 vòng
  const BRAKE = SLOW * 3 * TURN / (POW * UP);             // thời gian hãm để tốc độ nối liền, không khựng
  const MS = 2150;
  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  const angle = (t) => (t < TURN ? UP * Math.pow(t / TURN, POW) : UP + SLOW * (1 - Math.pow(1 - Math.min(1, (t - TURN) / BRAKE), 3)));
  let t0 = 0;   // lúc bắt đầu: trang quản trị vẽ lại màn chờ giữa chừng thì chạy tiếp, không chạy lại từ đầu

  const left = () => (RM.matches || !document.documentElement.animate ? 0 : t0 ? Math.max(0, MS - (performance.now() - t0)) : MS);

  function mount(box) {
    const svg = (ids, fill, view, style) => `<svg viewBox="${view}" fill="${fill}" aria-hidden="true" style="position:absolute;overflow:visible;${style}">${ids.map((i) => `<path d="${P[i]}"/>`).join('')}</svg>`;
    const full = `left:0;top:${TOP}px;width:197px;height:${33 * U}px;`;
    box.innerHTML = LETTERS.map(([, i, x]) => svg([i], i > 4 ? '#FFCC00' : '#fff', '0 0 167 33', `${full}transform-origin:${x * U}px ${OY * U}px`)).join('')
      + `<div style="position:absolute;width:${SIZE}px;height:${SIZE}px;left:${OX * U - SIZE / 2}px;top:${TOP + OY * U - SIZE / 2}px;transform:${HOME}">`
      + `<div style="position:absolute;inset:0">${svg([4, 9, 10], '#fff', `${OX - 13} ${OY - 13} 26 26`, 'left:0;top:0;width:100%;height:100%')}</div></div>`;
    const rest = left();
    if (!rest) return () => {};
    if (!t0) t0 = performance.now();
    const goat = box.lastElementChild, turn = goat.firstElementChild, list = [];
    const go = (el, kf, o) => { const a = el.animate(kf, { fill: 'both', ...o }); a.currentTime = MS - rest; list.push(a); };
    const all = TURN + BRAKE, n = Math.round(all / 12), spin = [];
    for (let i = 0; i <= n; i++) spin.push({ transform: `perspective(560px) rotateY(${angle(i / n * all)}deg)` });
    go(turn, spin, { duration: all });
    go(turn, [{ opacity: 0 }, { opacity: 1 }], { duration: 180 });
    go(goat, [{ transform: BIG }, { transform: HOME }], { delay: 1190, duration: 480, easing: 'cubic-bezier(.55,0,.2,1)' });
    LETTERS.forEach((l, i) => go(box.children[i], [{ opacity: 0, transform: 'perspective(260px) rotateY(-100deg)' }, { opacity: 1, transform: 'none' }],
      { delay: 1400 + i * 45, duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' }));
    // xong thì gỡ hiệu ứng: logo đứng yên, nét căng
    const stop = () => { clearTimeout(timer); list.forEach((a) => a.cancel()); };
    const timer = setTimeout(stop, rest);
    return stop;
  }
  return { mount, left };
})();
