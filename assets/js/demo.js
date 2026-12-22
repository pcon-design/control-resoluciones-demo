/* Demo estática: sin servidor ni base de datos. Navega entre páginas pregrabadas y simula los guardados. */
(() => {
    const raiz = document.currentScript.src.replace(/assets\/js\/demo\.js.*$/, '');
    const paginas = new Set(window.DEMO_PAGINAS || []);
    const limpiar = v => String(v).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '');
    /** Igual que el exportador: ruta.php?a=1&b=2 → ruta--a-1_b-2.html */
    const estatica = (ruta, params) => {
        const partes = [...params].filter(([k, v]) => v !== '' && k !== 'csrf').sort((a, b) => a[0] < b[0] ? -1 : 1).map(([k, v]) => limpiar(k) + '-' + limpiar(v));
        const base = ruta.replace(/\.php$/, '');
        return base + (partes.length ? '--' + partes.join('_') : '') + (base.startsWith('ajax/') ? '.json' : '.html');
    };

    // Aviso flotante
    const aviso = texto => {
        let t = document.getElementById('demoAviso');
        if (!t) {
            t = document.createElement('div'); t.id = 'demoAviso'; t.setAttribute('role', 'status');
            document.body.appendChild(t);
        }
        t.textContent = texto; t.classList.add('visible');
        clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('visible'), 4200);
    };

    // Búsquedas ajax (DNI) → archivos .json pregrabados
    const fetchOriginal = window.fetch.bind(window);
    window.fetch = (url, opc) => {
        const u = new URL(url, location.href);
        if (u.pathname.endsWith('.php')) {
            const ruta = decodeURIComponent(u.pathname).slice(new URL(raiz).pathname.length);
            const destino = estatica(ruta, u.searchParams);
            if (!paginas.has(destino)) return Promise.resolve(new Response('{}', { headers: { 'Content-Type': 'application/json' } }));
            return fetchOriginal(raiz + destino, opc);
        }
        return fetchOriginal(url, opc);
    };

    // Enlaces armados por JavaScript (…/ver.php?id=3) → página pregrabada
    document.addEventListener('click', e => {
        const a = e.target.closest('a[href]'); if (!a) return;
        const u = new URL(a.href, location.href);
        if (u.origin === location.origin && u.pathname.endsWith('.php')) {
            e.preventDefault();
            const destino = estatica(decodeURIComponent(u.pathname).slice(new URL(raiz).pathname.length), u.searchParams);
            if (paginas.has(destino)) location.href = raiz + destino + u.hash; else aviso('Esta página no está incluida en la demo.');
        }
    }, true);

    const enviar = form => {
        const metodo = (form.getAttribute('method') || 'get').toLowerCase();
        if (form.dataset.demo === 'login') { location.href = raiz + 'inicio.html'; return; }
        if (metodo === 'post' && /(^|\/)index\.html$/.test(form.getAttribute('action') || '')) { location.href = raiz + 'index.html'; return; }
        if (metodo === 'get' && form.dataset.demoBase) {
            const datos = new FormData(form), q = (datos.get('q') || '').toString().trim();
            datos.delete('q');
            let destino = estatica(form.dataset.demoBase, datos);
            if (!paginas.has(destino)) {
                const cambiado = form._ultimoCambio;
                const solo = new FormData(); [...form.querySelectorAll('input[type=hidden]')].forEach(i => solo.append(i.name, i.value));
                if (cambiado && datos.get(cambiado)) solo.append(cambiado, datos.get(cambiado));
                destino = estatica(form.dataset.demoBase, solo);
                if (!paginas.has(destino)) destino = estatica(form.dataset.demoBase, [...solo].filter(([k]) => k !== cambiado));
                sessionStorage.setItem('demoAviso', 'En la demo los filtros se aplican de a uno.');
            }
            location.href = raiz + destino + (q ? '#q=' + encodeURIComponent(q) : '');
            return;
        }
        const modal = form.closest('.modal');
        if (modal && window.bootstrap) bootstrap.Modal.getOrCreateInstance(modal).hide();
        aviso('Demo: en el sistema real esta acción se guarda en la base de datos.');
    };
    document.addEventListener('change', e => { if (e.target.form && e.target.name) e.target.form._ultimoCambio = e.target.name; }, true);
    document.addEventListener('submit', e => { e.preventDefault(); enviar(e.target); }, true);
    HTMLFormElement.prototype.submit = function () { enviar(this); };

    // Búsqueda por texto (#q=...): se filtran las filas de la tabla en la página
    const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\./g, '');
    const buscar = () => {
        const m = location.hash.match(/^#q=(.*)$/), q = m ? decodeURIComponent(m[1]) : '';
        const campo = document.querySelector('input[name=q]'); if (campo && m) campo.value = q;
        const palabras = norm(q).split(/\s+/).filter(Boolean);
        document.querySelectorAll('table tbody tr').forEach(tr => { tr.hidden = palabras.length > 0 && !palabras.every(p => norm(tr.textContent).includes(p)); });
    };
    window.addEventListener('hashchange', buscar);
    document.addEventListener('DOMContentLoaded', () => {
        buscar();
        const pendiente = sessionStorage.getItem('demoAviso');
        if (pendiente) { sessionStorage.removeItem('demoAviso'); aviso(pendiente); }
        // Botones "Salir"
        document.querySelectorAll('a[href$="index.html"]').forEach(a => { if (/salir/i.test(a.textContent)) a.title = 'Volver al ingreso de la demo'; });
    });
})();
