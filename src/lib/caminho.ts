// Prefixa caminhos internos com o endereço base (ex.: /sitejetcopa no GitHub Pages; / no domínio próprio).
const base = import.meta.env.BASE_URL.replace(/\/$/, '');
export const url = (p: string) => `${base}${p.startsWith('/') ? p : `/${p}`}`;
