const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
if (!reduced.matches && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('motion-ready');
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.remove('waiting');
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.08 },
  );
  document.querySelectorAll('.reveal').forEach((el) => {
    if (el.getBoundingClientRect().top > window.innerHeight) {
      el.classList.add('waiting');
      observer.observe(el);
    }
  });
  reduced.addEventListener('change', (event) => {
    if (event.matches) {
      document
        .querySelectorAll('.waiting')
        .forEach((el) => el.classList.remove('waiting'));
      observer.disconnect();
    }
  });
}
const menu = document.querySelector<HTMLDialogElement>('#mobile-menu');
const toggle = document.querySelector<HTMLButtonElement>('.menu-toggle');
if (menu && toggle) {
  const close = () => menu.close();
  toggle.addEventListener('click', () => {
    menu.showModal();
    toggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  });
  menu.querySelector('.menu-close')?.addEventListener('click', close);
  menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', close));
  menu.addEventListener('click', (event) => {
    const box = menu.getBoundingClientRect();
    if (event.clientY > box.bottom) close();
  });
  menu.addEventListener('close', () => {
    toggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    toggle.focus();
  });
  window
    .matchMedia('(min-width: 1121px)')
    .addEventListener('change', (event) => {
      if (event.matches && menu.open) close();
    });
}
// Animate photographic backgrounds only while visible; content remains stationary.
const animatedSections =
  document.querySelectorAll<HTMLElement>('.hero,.support');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) =>
      entry.target.classList.toggle('motion-paused', !entry.isIntersecting),
    );
  });
  animatedSections.forEach((el) => observer.observe(el));
}
document.addEventListener('visibilitychange', () =>
  document.documentElement.classList.toggle('page-paused', document.hidden),
);
