import { TicketIcon } from '@phosphor-icons/react/ssr';

export const metadata = { title: 'Halaman tidak ditemukan · KarcisUrang' };

export default function NotFound() {
  return (
    <main id="top">
      <section className="section" aria-labelledby="nf-h">
        <div className="wrap state-view nf">
          <TicketIcon size={40} aria-hidden="true" />
          <h1 id="nf-h">Halaman tidak ditemukan</h1>
          <p>Alamat ini tidak ada di KarcisUrang. Mungkin tautannya salah ketik atau halamannya sudah dipindah.</p>
          <a className="btn btn--primary" href="/#event">Cari tiket
            <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true"><path className="m-arrow__stem" d="M1 6h8" /><path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" /></svg>
          </a>
        </div>
      </section>
      <style>{`.nf { display: flex; flex-direction: column; align-items: flex-start; gap: var(--s-3); } .nf > svg { color: var(--accent); } .nf h1 { margin: 0; font-size: var(--t-h2); } .nf p { margin: 0; color: var(--muted); }`}</style>
    </main>
  );
}
