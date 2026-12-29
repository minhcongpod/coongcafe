/* Màn chờ Tết: con dê vàng bóng lật trái phải nhanh dần như đồng xu, dừng lại rồi chuyển trắng và thu vào chữ O, các chữ còn lại lật ra thành logo.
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
  // Vàng gương 24K: hai lớp phản chiếu ngược nhau đổi chỗ theo góc quay, quầng sáng và tia lấp lánh. Chỉ đổi opacity và transform cho nhẹ máy
  const grad = (id, stops) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="17" y1="3" x2="36" y2="23">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  const GOLD = [[0, '#ffeeb0'], [.25, '#ecc04e'], [.5, '#c8921f'], [.66, '#fbe08a'], [1, '#a87212']];
  const GOLD2 = [[0, '#b98018'], [.32, '#f9dc82'], [.46, '#fff3c4'], [.62, '#dba92f'], [1, '#c08a1c']];
  const HALO = '<div style="position:absolute;inset:-60%;border-radius:50%;background:radial-gradient(closest-side,rgba(236,184,66,.42),rgba(236,184,66,.14) 45%,transparent)"></div>';
  const STARS = [[8, 20, 34, 300], [92, 34, 26, 560], [16, 84, 24, 780], [78, 4, 38, 930], [96, 78, 32, 1060], [2, 54, 28, 1130]];   // ngang %, dọc %, cỡ, lúc loé
  const star = ([x, y, s]) => `<svg viewBox="-10 -10 20 20" fill="#fff1c0" aria-hidden="true" style="position:absolute;width:${s}px;height:${s}px;left:calc(${x}% - ${s / 2}px);top:calc(${y}% - ${s / 2}px)"><path d="M0-10Q1-1 10 0 1 1 0 10-1 1-10 0-1-1 0-10Z"/></svg>`;
  let t0 = 0;   // lúc bắt đầu: trang quản trị vẽ lại màn chờ giữa chừng thì chạy tiếp, không chạy lại từ đầu

  const left = () => (RM.matches || !document.documentElement.animate ? 0 : t0 ? Math.max(0, MS - (performance.now() - t0)) : MS);

  function mount(box) {
    const svg = (ids, fill, view, style) => `<svg viewBox="${view}" fill="${fill}" aria-hidden="true" style="position:absolute;overflow:visible;${style}">${ids.map((i) => `<path d="${P[i]}"/>`).join('')}</svg>`;
    const goatSvg = (fill, defs = '') => svg([4, 9, 10], fill, `${OX - 13} ${OY - 13} 26 26`, 'left:0;top:0;width:100%;height:100%').replace('<path', `${defs}<path`);
    const full = `left:0;top:${TOP}px;width:197px;height:${33 * U}px;`;
    box.innerHTML = LETTERS.map(([, i, x]) => svg([i], i > 4 ? '#FFCC00' : '#fff', '0 0 167 33', `${full}transform-origin:${x * U}px ${OY * U}px`)).join('')
      + `<div style="position:absolute;width:${SIZE}px;height:${SIZE}px;left:${OX * U - SIZE / 2}px;top:${TOP + OY * U - SIZE / 2}px;transform:${HOME}">`
      + `<div style="position:absolute;inset:0">${goatSvg('#fff')}</div></div>`;
    const rest = left();
    if (!rest) return () => {};
    if (!t0) t0 = performance.now();
    const goat = box.lastElementChild, turn = goat.firstElementChild, white = turn.firstElementChild, list = [];
    turn.insertAdjacentHTML('beforeend', goatSvg('url(#de-vang)', grad('de-vang', GOLD)) + goatSvg('url(#de-vang2)', grad('de-vang2', GOLD2)));
    goat.insertAdjacentHTML('afterbegin', HALO);
    goat.insertAdjacentHTML('beforeend', STARS.map(star).join(''));
    const [, gold, gold2] = turn.children, [halo, , ...stars] = goat.children;
    const go = (el, kf, o) => { const a = el.animate(kf, { fill: 'both', ...o }); a.currentTime = MS - rest; list.push(a); };
    const all = TURN + BRAKE, n = Math.round(all / 12), spin = [];
    for (let i = 0; i <= n; i++) spin.push({ transform: `perspective(560px) rotateY(${angle(i / n * all)}deg)` });
    go(turn, spin, { duration: all });
    go(goat, [{ opacity: 0 }, { opacity: 1 }], { duration: 180 });
    go(gold2, spin.map((_, k) => { const t = k / n * all; return { opacity: t < 1190 ? .5 - .5 * Math.cos(angle(t) * Math.PI / 90) : 0 }; }), { duration: all });
    go(halo, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: .45, transform: 'scale(.8)', offset: .5 }, { opacity: 1, transform: 'scale(1)', offset: .8 }, { opacity: 0, transform: 'scale(1.25)' }], { duration: 1480 });
    stars.forEach((el, i) => go(el, [{ opacity: 0, transform: 'scale(0) rotate(0)' }, { opacity: 1, transform: 'scale(1) rotate(35deg)', offset: .4 }, { opacity: 0, transform: 'scale(0) rotate(80deg)' }], { delay: STARS[i][3], duration: 340, easing: 'ease-out' }));
    // lúc thu vào chữ O: vàng chuyển dần sang trắng
    go(white, [{ opacity: 0 }, { opacity: 1 }], { delay: 1240, duration: 160 });
    go(gold, [{ opacity: 1 }, { opacity: 0 }], { delay: 1330, duration: 300, easing: 'ease-in-out' });
    go(goat, [{ transform: BIG }, { transform: HOME }], { delay: 1190, duration: 480, easing: 'cubic-bezier(.55,0,.2,1)' });
    LETTERS.forEach((l, i) => go(box.children[i], [{ opacity: 0, transform: 'perspective(260px) rotateY(-100deg)' }, { opacity: 1, transform: 'none' }],
      { delay: 1400 + i * 45, duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' }));
    // xong thì gỡ hiệu ứng: logo đứng yên, nét căng
    const stop = () => { clearTimeout(timer); list.forEach((a) => a.cancel()); [gold, gold2, halo, ...stars].forEach((el) => el.remove()); };
    const timer = setTimeout(stop, rest);
    return stop;
  }
  return { mount, left };
})();
