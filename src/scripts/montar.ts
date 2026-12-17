// Monta o motor scrollcraft (revelações nas páginas). A jornada da home tem script próprio (jornada.ts).
declare global { interface Window { ScrollCraft?: { mount: (el: HTMLElement) => unknown } } }
window.ScrollCraft?.mount(document.body);
export {};
