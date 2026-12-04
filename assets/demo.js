// Shared behaviour of the Lid-CRM demo sites: motion, phone mask, a small cart for catalogs,
// and a demo order form that sends nothing anywhere.
(function () {
    const $ = (s, r = document) => r.querySelector(s);
    const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
    const site = document.body.dataset.site || 'demo';
    const LID = `https://lid-crm.app/?utm_source=threads&utm_medium=demo&utm_campaign=${encodeURIComponent(site)}`;
    $$('a[data-lid]').forEach((a) => { a.href = LID; });

    // Reveal on scroll; children of [data-motion=stagger] come in one by one.
    const io = 'IntersectionObserver' in window ? new IntersectionObserver((es) => {
        es.forEach((e) => {
            if (!e.isIntersecting) return;
            e.target.classList.add('in');
            io.unobserve(e.target);
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }) : null;
    $$('[data-motion=stagger]').forEach((g) => $$(':scope > *', g).forEach((c, i) => c.style.setProperty('--i', i)));
    $$('[data-motion]').forEach((el) => (io ? io.observe(el) : el.classList.add('in')));

    // Marquee: the track is doubled so it can loop without a gap.
    $$('.strip .track').forEach((t) => { t.innerHTML += t.innerHTML; });

    // Gentle parallax for hero pictures.
    const par = $$('[data-parallax]');
    if (par.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        addEventListener('scroll', () => {
            const y = scrollY;
            par.forEach((el) => { el.style.transform = `translateY(${Math.min(y * 0.08, 60)}px)`; });
        }, { passive: true });
    }

    // +38 (0XX) XXX-XX-XX
    $$('input[type=tel]').forEach((inp) => {
        inp.addEventListener('focus', () => { if (!inp.value) inp.value = '+38 (0'; });
        inp.addEventListener('input', () => {
            let d = inp.value.replace(/\D/g, '');
            if (d.startsWith('380')) d = d.slice(3); else if (d.startsWith('38')) d = d.slice(2);
            if (d.startsWith('0')) d = d.slice(1);
            d = d.slice(0, 9);
            let v = '+38 (0' + d.slice(0, 2);
            if (d.length >= 2) v += ') ' + d.slice(2, 5);
            if (d.length >= 5) v += '-' + d.slice(5, 7);
            if (d.length >= 7) v += '-' + d.slice(7, 9);
            inp.value = v;
        });
    });

    // Cart for catalog pages: buttons with data-add="Name" collect into the order form.
    const cart = new Map();
    const list = $('#cartList');
    const badge = $('#cartCount');
    function renderCart() {
        if (!list) return;
        list.innerHTML = '';
        if (!cart.size) {
            list.innerHTML = '<p class="cart-empty">Оберіть товари вище або просто залиште телефон, менеджер підкаже.</p>';
        }
        for (const [name, n] of cart) {
            const row = document.createElement('div');
            row.className = 'cart-row';
            row.innerHTML = `<span>${name}</span><div class="qty"><button type="button" aria-label="Менше">−</button><b>${n}</b><button type="button" aria-label="Більше">+</button></div>`;
            const [minus, plus] = $$('button', row);
            minus.onclick = () => { n > 1 ? cart.set(name, n - 1) : cart.delete(name); renderCart(); };
            plus.onclick = () => { cart.set(name, n + 1); renderCart(); };
            list.appendChild(row);
        }
        const total = [...cart.values()].reduce((a, b) => a + b, 0);
        if (badge) { badge.textContent = total; badge.hidden = !total; }
        $$('[data-add]').forEach((b) => b.classList.toggle('added', cart.has(b.dataset.add)));
    }
    $$('[data-add]').forEach((b) => b.addEventListener('click', () => {
        const name = b.dataset.add;
        cart.set(name, (cart.get(name) || 0) + 1);
        renderCart();
        toast(`Додано: ${name}`);
    }));
    renderCart();

    let tt;
    function toast(text) {
        let t = $('.toast');
        if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
        t.textContent = text;
        t.classList.add('show');
        clearTimeout(tt);
        tt = setTimeout(() => t.classList.remove('show'), 1800);
    }

    // Demo submit: nothing leaves the page; the modal shows what Lid-CRM would do with this order.
    $$('form[data-demo]').forEach((f) => f.addEventListener('submit', (e) => {
        e.preventDefault();
        const phone = $('input[type=tel]', f);
        if (phone && phone.value.replace(/\D/g, '').length < 12) { phone.focus(); toast('Вкажіть номер повністю'); return; }
        const items = [...cart].map(([n, q]) => `${n} × ${q}`);
        const m = $('#demoModal');
        $('#demoItems', m).textContent = items.length ? items.join(', ') : ($('input[name=product]', f) || {}).value || 'товар';
        m.hidden = false;
        document.body.style.overflow = 'hidden';
    }));
    $$('[data-close]').forEach((b) => b.addEventListener('click', () => {
        $('#demoModal').hidden = true;
        document.body.style.overflow = '';
    }));
})();
