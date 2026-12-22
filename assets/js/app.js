// Funciones JS comunes a todo el sistema

/** 1234.5 -> "$ 1.234,50" */
window.fmtMoneda = v => '$ ' + (Number(v) || 0).toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Días entre dos fechas "aaaa-mm-dd" (nunca negativo) */
window.diasEntre = (desde, hasta) => {
    if (!desde || !hasta) return 0;
    return Math.max(0, Math.round((new Date(hasta + 'T00:00:00') - new Date(desde + 'T00:00:00')) / 86400000));
};

// Confirmación en formularios: <form data-confirmar="¿Eliminar?">
document.addEventListener('submit', e => {
    const f = e.target;
    if (f.matches('[data-confirmar]') && !confirm(f.dataset.confirmar)) e.preventDefault();
});

// Mostrar / ocultar contraseña: <button data-ver-clave="#idDelInput">
document.addEventListener('click', e => {
    const b = e.target.closest('[data-ver-clave]');
    if (!b) return;
    const inp = document.querySelector(b.dataset.verClave);
    inp.type = inp.type === 'password' ? 'text' : 'password';
    b.querySelector('i')?.classList.toggle('bi-eye');
    b.querySelector('i')?.classList.toggle('bi-eye-slash');
});

/** "1.234,56" | "1234,56" | "1234.56" | "150.000" -> número (mismas reglas que a_numero() en PHP) */
window.aNumero = t => {
    let s = String(t ?? '').replace(/[$\s\u00A0]/g, '');
    if (s.includes(',') && s.includes('.')) {
        s = s.lastIndexOf(',') > s.lastIndexOf('.') ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
    } else if (s.includes(',')) {
        s = s.replace(',', '.');
    } else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) {
        s = s.replace(/\./g, '');
    }
    return Number(s) || 0;
};

// Evita que un doble clic en "Guardar" mande el formulario dos veces
document.addEventListener('submit', e => {
    if (e.defaultPrevented || e.target.method !== 'post') return;
    const b = e.submitter;
    if (b) setTimeout(() => { b.disabled = true; }, 0);
});
window.addEventListener('pageshow', () => document.querySelectorAll('form[method=post] button:disabled').forEach(b => { b.disabled = false; }));

// DNI con puntos mientras se escribe: <input data-dni>
document.addEventListener('input', e => {
    const i = e.target;
    if (!i.matches('[data-dni]')) return;
    const antes = i.value.slice(0, i.selectionStart).replace(/\D/g, '').length;
    i.value = i.value.replace(/\D/g, '').slice(0, 9).replace(/\B(?=(\d{3})+$)/g, '.');
    let pos = 0, n = 0;
    while (n < antes && pos < i.value.length) if (/\d/.test(i.value[pos++])) n++;
    i.setSelectionRange(pos, pos);
});

/**
 * Hoja de cálculo para imprimir: si el contenido no entra en una página A4, se achica lo justo para que entre.
 * Se mide una copia con el ancho y los márgenes de la hoja impresa.
 */
window.ajustarHoja = (anchoMm, altoMm) => {
    const hoja = document.querySelector('.hoja');
    if (!hoja) return;
    const mm = 96 / 25.4, margen = 11 * mm, disponible = altoMm * mm - 6;
    const medir = () => {
        const copia = hoja.cloneNode(true);
        Object.assign(copia.style, { position: 'absolute', left: '-10000px', top: '0', width: anchoMm * mm + 'px', maxWidth: 'none', padding: margen + 'px', boxSizing: 'border-box', border: '0' });
        document.body.append(copia);
        const alto = z => { copia.style.zoom = z; copia.style.width = anchoMm * mm / z + 'px'; return copia.getBoundingClientRect().height; };
        let escala = Math.min(1, disponible / alto(1));
        while (escala > .3 && alto(escala) > disponible) escala *= .97;      // al achicar cambia el corte de línea: se vuelve a medir
        copia.remove();
        hoja.style.setProperty('--escala', escala.toFixed(3));
        hoja.style.setProperty('--ancho-impreso', (anchoMm * mm / escala).toFixed(1) + 'px');
    };
    medir();
    document.fonts?.ready.then(medir);
    window.addEventListener('beforeprint', medir);
};
