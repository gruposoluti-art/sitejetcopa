// Monta o motor scrollcraft. Com movimento reduzido, os atos fixos viram blocos estáticos.
declare global { interface Window { ScrollCraft?: { mount: (el: HTMLElement) => unknown } } }
const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (reduzido) {
  document.querySelectorAll<HTMLElement>('[data-corrida], [data-nascer]').forEach((el) => {
    el.removeAttribute('data-sc-act');
    el.removeAttribute('data-sc-span');
    el.classList.add('estatico');
  });
}
document.documentElement.classList.toggle('mov-reduzido', reduzido);
window.ScrollCraft?.mount(document.body);
export {};
