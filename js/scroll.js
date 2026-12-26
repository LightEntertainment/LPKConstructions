// The self-playing building film: highlights the current stage and shows the built height.
(() => {
  // Timing inside 03-transformation.mp4: still start, build, finished house, fade back to the start.
  const HOLD = 1.2, BUILD = 11, clamp = x => Math.min(1, Math.max(0, x));
  // Built height in metres at each point of the film. These match the 3D model.
  const H = [[0, 0], [.115, 0], [.165, .55], [.235, 3.6], [.305, 3.77], [.355, 6.75], [.42, 6.92], [.6, 9.78], [1, 9.78]];
  const height = p => { for (let i = 1; i < H.length; i++) if (p <= H[i][0]) { const [a, x] = H[i - 1], [b, y] = H[i]; return x + (y - x) * (p - a) / (b - a); } return 9.78; };
  const phase = p => p < .165 ? 'Ground' : p < .42 ? 'Frame' : p < .68 ? 'Walls' : p < .86 ? 'Finish' : 'Home';
  document.querySelectorAll('[data-film]').forEach(box => {
    const v = box.querySelector('video');
    const steps = box.closest('.journey') ? [...document.querySelectorAll('.j-steps li')] : [], level = box.querySelector('.level');
    const show = () => {
      const p = clamp((v.currentTime - HOLD) / BUILD);
      if (steps.length) { let k = 0; steps.forEach((s, i) => { if (p >= +s.dataset.a) k = i; }); steps.forEach((s, i) => s.classList.toggle('on', i === k)); }
      if (level) { const m = height(p); level.style.setProperty('--lv', m / 9.78); level.querySelector('b').textContent = '+' + m.toFixed(2) + ' m'; level.querySelector('span').textContent = phase(p); }
    };
    let id = 0; const tick = () => { show(); id = v.paused ? 0 : requestAnimationFrame(tick); };
    v.addEventListener('playing', () => { cancelAnimationFrame(id); tick(); });
  });
})();
