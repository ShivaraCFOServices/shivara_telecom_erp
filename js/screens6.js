/* Screens 6 — Look & Bill design (per-shop branding) + Console (multi-tenant). */
(function (S) {
  var h = UI.h;
  var L = window.L;

  // ---------------- LOOK & BILL DESIGN ----------------
  S.branding = function () {
    var wrap = h('div'), s = API.state.settings, canEdit = API.can('settings');
    wrap.appendChild(UI.topbar(L('Look & Bill design', 'Look & Bill design'), L('Logo · colours · bill text · bank', 'Logo · colours · bill text · bank'), { back: '#/settings' }));
    var P = Theme.DEFAULT;
    var st = {
      shop_name: s.shop_name || '', shop_tagline: s.shop_tagline || '',
      theme_primary: Theme.hex(s.theme_primary) || P.primary, theme_dark: Theme.hex(s.theme_dark) || P.dark, theme_accent: Theme.hex(s.theme_accent) || P.accent, theme_mode: s.theme_mode === 'dark' ? 'dark' : 'light',
      pdf_primary: Theme.hex(s.pdf_primary) || Theme.hex(s.theme_primary) || P.primary, pdf_dark: Theme.hex(s.pdf_dark) || Theme.hex(s.theme_dark) || P.dark,
      pdf_show_logo: s.pdf_show_logo !== 'false', pdf_title_gst: s.pdf_title_gst || '', pdf_title_retail: s.pdf_title_retail || '', pdf_title_repair: s.pdf_title_repair || '',
      pdf_terms: s.pdf_terms || '', pdf_footer: s.pdf_footer || '', pdf_thankyou: s.pdf_thankyou || '', pdf_signature: s.pdf_signature || '',
      pdf_show_qr: s.pdf_show_qr === 'true', bank_name: s.bank_name || '', bank_account: s.bank_account || '', bank_ifsc: s.bank_ifsc || '', bank_branch: s.bank_branch || '', upi_id: s.upi_id || ''
    };
    var logoData = API.brand.logo && /^data:/.test(API.brand.logo) ? API.brand.logo : '';
    var pendingLogo = null; // data URL to upload on save

    // ---- live preview ----
    var pvLogo = h('img', { src: logoData || API.brand.logo });
    var pvName = h('div', { class: 'b' }, st.shop_name || API.brand.name), pvTag = h('div', { class: 'xs', style: { opacity: .8 } }, st.shop_tagline);
    var pvBillName = h('span', null, st.shop_name || API.brand.name), pvTitle = h('span', null, st.pdf_title_gst || 'TAX INVOICE');
    var preview = h('div', { class: 'preview' }, [
      h('div', { class: 'ptop' }, [pvLogo, h('div', null, [pvName, pvTag])]),
      h('div', { class: 'pbody' }, [h('div', { class: 'pcard' }, L('Aaj ki sale  ₹ 69,999', 'Today\'s sale  ₹ 69,999')), h('div', { class: 'pbtn' }, L('Nayi Sale', 'New Sale'))]),
      h('div', { class: 'pbill' }, [h('div', { class: 'bh' }, [pvBillName, pvTitle]), h('div', { class: 'bb' }), h('table', null, [h('tr', null, [h('th', null, 'ITEM'), h('th', null, 'QTY'), h('th', null, 'AMOUNT')]), h('tr', null, [h('td', null, 'vivo V80 8/256'), h('td', null, '1'), h('td', null, '₹ 69,999')]), h('tr', { class: 'gt' }, [h('td', { colSpan: 2 }, 'GRAND TOTAL'), h('td', null, '₹ 69,999')])])])
    ]);
    function refresh() {
      Theme.applyTo(preview, { primary: st.theme_primary, dark: st.theme_dark, accent: st.theme_accent, mode: st.theme_mode });
      preview.style.setProperty('--pdf-primary', st.pdf_primary); preview.style.setProperty('--pdf-dark', st.pdf_dark);
      pvName.textContent = st.shop_name || API.brand.name; pvTag.textContent = st.shop_tagline; pvBillName.textContent = st.shop_name || API.brand.name; pvTitle.textContent = st.pdf_title_gst || 'TAX INVOICE';
      pvLogo.src = pendingLogo || logoData || API.brand.logo;
    }
    refresh();

    // ---- helpers ----
    function field(label, key, opts) {
      opts = opts || {};
      var inp = opts.textarea ? h('textarea', { value: st[key], disabled: !canEdit, placeholder: opts.placeholder || '', style: { minHeight: opts.rows ? (opts.rows * 24 + 20) + 'px' : '' } }) : h('input', { value: st[key], disabled: !canEdit, placeholder: opts.placeholder || '' });
      inp.addEventListener('input', function () { st[key] = inp.value; refresh(); });
      return h('div', { class: 'field' }, [h('label', { class: 'lbl' }, label), inp, opts.help ? h('div', { class: 'xs mute' }, opts.help) : null]);
    }
    function colour(label, key) {
      var pick = h('input', { type: 'color', value: st[key], disabled: !canEdit }), txt = h('input', { value: st[key], disabled: !canEdit, style: { flex: 1 } });
      pick.addEventListener('input', function () { st[key] = pick.value.toUpperCase(); txt.value = st[key]; refresh(); });
      txt.addEventListener('input', function () { var v = Theme.hex(txt.value); if (v) { st[key] = v; pick.value = v; refresh(); } });
      return h('div', { class: 'field' }, [h('label', { class: 'lbl' }, label), h('div', { class: 'row' }, [h('div', { class: 'swatch' }, pick), txt])]);
    }
    function toggle(label, key) {
      var cb = h('input', { type: 'checkbox', checked: st[key], disabled: !canEdit, style: { flex: '0 0 20px' } });
      cb.addEventListener('change', function () { st[key] = cb.checked; refresh(); });
      return h('label', { class: 'row', style: { minHeight: '44px' } }, [cb, h('span', null, label)]);
    }
    var presets = [['Navy & Gold', '#C9A227', '#0B2A5B', '#1B9AAA'], ['Black & Gold', '#F5B800', '#111111', '#1f5fa8'], ['Green', '#2E8B57', '#0F3D2E', '#C9A227'], ['Royal Blue', '#FFB300', '#1A3C8E', '#00A3A3'], ['Maroon', '#E0B04A', '#5A1E2B', '#2A7F62'], ['Charcoal', '#FF7A00', '#222222', '#3B82F6']];
    var presetRow = h('div', { class: 'chips', style: { flexWrap: 'wrap' } }, presets.map(function (p) { return h('button', { class: 'chip', disabled: !canEdit, onClick: function () { st.theme_primary = p[1]; st.theme_dark = p[2]; st.theme_accent = p[3]; st.pdf_primary = p[1]; st.pdf_dark = p[2]; saveState(); App.render(); }, style: { borderLeft: '10px solid ' + p[2], boxShadow: 'inset 0 -3px 0 ' + p[1] } }, p[0]); }));
    var draftKey = API.KEY + '_branding_draft';
    function saveState() { try { sessionStorage.setItem(draftKey, JSON.stringify(st)); } catch (e) { } }
    try { var d = JSON.parse(sessionStorage.getItem(draftKey) || 'null'); if (d) { Object.assign(st, d); sessionStorage.removeItem(draftKey); refresh(); } } catch (e) { }

    // ---- logo upload (resized to 512px in the browser, PNG) ----
    var fileInp = h('input', { type: 'file', accept: 'image/*', style: { display: 'none' } });
    fileInp.addEventListener('change', function () {
      var f = fileInp.files[0]; if (!f) return;
      var img = new Image(), url = URL.createObjectURL(f);
      img.onload = function () {
        var size = 512, c = document.createElement('canvas'); c.width = size; c.height = size; var g = c.getContext('2d');
        g.fillStyle = '#ffffff'; g.fillRect(0, 0, size, size);
        var r = Math.min(size / img.width, size / img.height), w = img.width * r, hh = img.height * r; g.drawImage(img, (size - w) / 2, (size - hh) / 2, w, hh);
        var out = c.toDataURL('image/png'); if (out.length > 380000) out = c.toDataURL('image/jpeg', 0.85);
        pendingLogo = out; refresh(); URL.revokeObjectURL(url); logoBtn.textContent = L('Logo chuna ✓ (Save par upload hoga)', 'Logo chosen ✓ (uploads on Save)');
      };
      img.src = url;
    });
    var logoBtn = h('button', { class: 'btn dashg', disabled: !canEdit, onClick: function () { fileInp.click(); } }, L('📷 Logo upload karo (PNG/JPG, square best)', '📷 Upload logo (PNG/JPG, square best)'));
    var logoRemove = h('button', { class: 'btn ghost small', disabled: !canEdit, onClick: function () { UI.confirm(L('Logo hatana hai?', 'Remove logo?')).then(function (ok) { if (!ok) return; API.call('brand.removeLogo').then(function () { logoData = ''; pendingLogo = null; API.brand.logo = APP_CONFIG.PRODUCT_LOGO; refresh(); UI.toast(L('Logo hata diya', 'Logo removed')); }).catch(function (e) { UI.toast(e.message, 'err'); }); }); } }, L('Logo hatao', 'Remove logo'));

    // ---- save ----
    var btn = h('button', { class: 'btn gold mt', disabled: !canEdit, onClick: function () {
      btn.disabled = true; btn.innerHTML = '<span class="spin"></span>';
      var p = {};
      ['shop_name', 'shop_tagline', 'theme_primary', 'theme_dark', 'theme_accent', 'theme_mode', 'pdf_primary', 'pdf_dark', 'pdf_title_gst', 'pdf_title_retail', 'pdf_title_repair', 'pdf_terms', 'pdf_footer', 'pdf_thankyou', 'pdf_signature', 'bank_name', 'bank_account', 'bank_ifsc', 'bank_branch', 'upi_id'].forEach(function (k) { p[k] = st[k]; });
      p.pdf_show_logo = st.pdf_show_logo ? 'true' : 'false'; p.pdf_show_qr = st.pdf_show_qr ? 'true' : 'false';
      var chain = pendingLogo ? API.call('brand.uploadLogo', { data_url: pendingLogo }) : Promise.resolve();
      chain.then(function () { return API.call('settings.save', p); }).then(function () { return API.loadBrand(); }).then(function () {
        Object.assign(API.state.settings, p); pendingLogo = null; logoData = /^data:/.test(API.brand.logo) ? API.brand.logo : '';
        UI.toast(L('Save ho gaya — poore app aur bills par lagu', 'Saved — applied to the app and bills')); App.render();
      }).catch(function (e) { UI.toast(e.message, 'err'); btn.disabled = false; btn.textContent = t('save'); });
    } }, t('save'));
    var reset = h('button', { class: 'btn ghost mt', disabled: !canEdit, onClick: function () { st.theme_primary = P.primary; st.theme_dark = P.dark; st.theme_accent = P.accent; st.theme_mode = 'light'; st.pdf_primary = P.primary; st.pdf_dark = P.dark; saveState(); App.render(); } }, L('Default colours', 'Default colours'));

    var modeChips = h('div', { class: 'chips' }, [['light', L('Light', 'Light')], ['dark', L('Dark (beta)', 'Dark (beta)')]].map(function (m) { return h('button', { class: 'chip' + (st.theme_mode === m[0] ? ' on' : ''), disabled: !canEdit, onClick: function () { st.theme_mode = m[0]; saveState(); App.render(); } }, m[1]); }));

    wrap.appendChild(h('div', { class: 'content' }, [
      canEdit ? null : h('div', { class: 'note mb small' }, L('Sirf Owner / Super Admin badal sakte hain.', 'Only the Owner / Super Admin can change this.')),
      h('div', { class: 'sec' }, [h('span', null, L('Preview', 'Preview'))]), preview,
      h('div', { class: 'sec' }, [h('span', null, L('Name & logo', 'Name & logo'))]),
      h('div', { class: 'card' }, [field(L('Shop ka name (app + bill)', 'Shop name (app + bill)'), 'shop_name'), field(L('Tagline', 'Tagline'), 'shop_tagline', { placeholder: 'We deal in all brands' }), fileInp, logoBtn, logoData ? logoRemove : null, h('div', { class: 'xs mute mt' }, L('Logo app, phone icon aur PDF bill par lagega.', 'Logo appears in the app, the phone icon and on PDF bills.'))]),
      h('div', { class: 'sec' }, [h('span', null, L('App ke colours', 'App colours'))]),
      h('div', { class: 'card' }, [presetRow, h('div', { class: 'grid2 mt' }, [colour(L('Main colour (buttons)', 'Primary (buttons)'), 'theme_primary'), colour(L('Header / dark colour', 'Header / dark colour'), 'theme_dark')]), h('div', { class: 'grid2' }, [colour(L('Accent (links, tags)', 'Accent (links, tags)'), 'theme_accent'), h('div', { class: 'field' }, [h('label', { class: 'lbl' }, L('Mode', 'Mode')), modeChips])]), reset]),
      h('div', { class: 'sec' }, [h('span', null, L('Bill / PDF design', 'Bill / PDF design'))]),
      h('div', { class: 'card' }, [h('div', { class: 'grid2' }, [colour(L('Bill highlight colour', 'Bill highlight colour'), 'pdf_primary'), colour(L('Bill header colour', 'Bill header colour'), 'pdf_dark')]), toggle(L('Bill par logo dikhao', 'Show logo on bill'), 'pdf_show_logo'),
        h('div', { class: 'grid3' }, [field(L('GST bill title', 'GST bill title'), 'pdf_title_gst', { placeholder: 'TAX INVOICE' }), field(L('Retail bill title', 'Retail bill title'), 'pdf_title_retail', { placeholder: 'INVOICE' }), field(L('Repair bill title', 'Repair bill title'), 'pdf_title_repair', { placeholder: 'REPAIR BILL' })]),
        field(L('Terms & conditions (har line = 1 point)', 'Terms & conditions (one per line)'), 'pdf_terms', { textarea: true, rows: 4, placeholder: 'Goods once sold will not be taken back.\nWarranty as per manufacturer.' }),
        field(L('Thank-you line', 'Thank-you line'), 'pdf_thankyou', { placeholder: 'Thank you for shopping with us!' }), field(L('Signature label', 'Signature label'), 'pdf_signature', { placeholder: 'Authorised Signatory' }), field(L('Footer line (services)', 'Footer line (services)'), 'pdf_footer', { placeholder: 'New & Old Mobiles · Accessories · Repair · Finance' })]),
      h('div', { class: 'sec' }, [h('span', null, L('Bank / UPI (bill par)', 'Bank / UPI (on bill)'))]),
      h('div', { class: 'card' }, [h('div', { class: 'xs mute mb' }, L('Jo details yahan bhari hain wo har bill par chhapti hain (print aur PDF dono). Khaali chhodo to nahi chhapengi.', 'Whatever is filled here prints on every bill (print and PDF). Leave blank to print nothing.')), h('div', { class: 'grid2' }, [field('Bank', 'bank_name'), field('Branch', 'bank_branch')]), h('div', { class: 'grid2' }, [field('A/c No.', 'bank_account'), field('IFSC', 'bank_ifsc')]), field('UPI ID', 'upi_id', { placeholder: 'shop@upi' }), toggle(L('Bill par UPI ka QR bhi chhapo (print aur PDF dono; baaki amount bhari hui)', 'Also print the UPI QR on bills (print and PDF; due amount pre-filled)'), 'pdf_show_qr')]),
      btn
    ]));
    return wrap;
  };

  // ---------------- CONSOLE (Shivara Telecom ERP master) ----------------
  S.console = function () {
    var onlyC = API.brand.master && !API.state.demo; var wrap = h('div'); wrap.appendChild(UI.topbar('Console', L('Clients · license · DB health', 'Clients · license · DB health'), onlyC ? { logo: true } : { back: '#/more' }));
    var body = h('div', { class: 'content' }, UI.spinner()); wrap.appendChild(body);
    if (!API.brand.master) {
      body.innerHTML = ''; body.appendChild(h('div', { class: 'note' }, L('Console sirf master link par khulta hai (bina ?shop=). Link: ', 'Console opens only on the master link (without ?shop=). Link: ') + location.href.replace(/[?#].*$/, '') + '?shop='));
      return wrap;
    }
    // ---- vasooli (kis client par kitna baaki), istemal, data nikaalna ----
    var BILL = { by_client: {}, total_due: 0 }, K = window.Screens.kit;
    function ago(d) { var n = Math.round((Date.parse(UI.today()) - Date.parse(String(d).slice(0, 10))) / 864e5); return n <= 0 ? L('aaj', 'today') : L(n + ' din pehle', n + ' days ago'); }
    function useText(c) { var u = {}; try { u = JSON.parse(c.usage_json || '{}') || {}; } catch (e) { u = {}; } return (c.last_seen ? 'login ' + ago(c.last_seen) : L('abhi tak login nahi', 'never logged in')) + (u.entries_30d !== undefined ? ' · ' + L('30 din mein ' + u.entries_30d + ' bill', u.entries_30d + ' bills in 30 days') : '') + (u.last_entry ? ' · ' + L('aakhri bill ', 'last bill ') + ago(u.last_entry) : '') + (u.smart && (u.smart.ai || u.smart.memory || u.smart.rule) ? ' · AI ' + u.smart.ai + L(' / yaad ', ' / memory ') + u.smart.memory + L(' / seedha ', ' / direct ') + u.smart.rule + (u.smart.ai_calls ? ' (' + u.smart.ai_calls + L(' AI call)', ' AI calls)') : '') : ''); }
    function billing(c) {
      var box = h('div', null, UI.spinner()), kind = K.sel([['payment', L('Paisa aaya', 'Payment received')], ['charge', L('Charge lagaya (bill)', 'Charge raised (bill)')]], 'payment'), amt = K.numInp('', '₹'), dt = K.dateInp(), mode = K.inp('', { placeholder: 'UPI / cash / bank' }), note = K.inp('', { placeholder: L('jaise: saal 2026-27 ka', 'e.g. for year 2026-27') }), vt = K.dateInp('');
      function draw(d) {
        BILL.by_client = d.by_client; var x = d.by_client[c.code] || { charged: 0, paid: 0, due: 0 }; box.innerHTML = '';
        box.appendChild(h('div', { class: 'grid2 mb' }, [K.stat(L('Kul charge', 'Total charged'), UI.money(x.charged, true), L('aaya ', 'received ') + UI.money(x.paid, true)), K.stat(L('Baaki', 'Due'), UI.money(x.due, true), null, x.due > 0 ? 'red' : 'green')]));
        box.appendChild(h('div', { class: 'card pad0 list' }, d.rows.length ? d.rows.map(function (r) { return K.row(r.kind === 'payment' ? L('Paisa aaya', 'Payment received') : L('Charge lagaya', 'Charge raised'), UI.fdate(r.date) + (r.mode ? ' · ' + r.mode : '') + (r.notes ? ' · ' + r.notes : '') + (r.valid_till ? ' · till ' + UI.fdate(r.valid_till) : ''), h('div', { class: 'amt' }, (r.kind === 'payment' ? '+' : '') + UI.money(r.amount, true)), { chev: true, onClick: function () { UI.confirm(L('Ye entry hata dein?', 'Remove this entry?')).then(function (ok) { if (ok) API.call('billing.remove', { id: r.id }).then(draw).catch(function (e) { UI.toast(e.message, 'err'); }); }); } }); }) : h('div', { class: 'empty' }, L('Abhi koi entry nahi', 'No entries yet'))));
      }
      var save = h('button', { class: 'btn gold', onClick: function () { K.run(save, API.call('billing.add', { code: c.code, kind: kind.value, amount: UI.num(amt.value), date: dt.value, mode: mode.value, notes: note.value, valid_till: vt.value }), L('Save ho gaya', 'Saved'), function (d) { save.disabled = false; save.textContent = t('save'); amt.value = ''; note.value = ''; vt.value = ''; draw(d); }); } }, t('save'));
      UI.sheet(c.name + ' · ' + L('vasooli ka hisaab', 'billing'), h('div', null, [box, h('div', { class: 'sec' }, [h('span', null, L('Nayi entry', 'New entry'))]), h('div', { class: 'row' }, [K.F(L('Kya', 'What'), kind), K.F(L('Amount', 'Amount'), amt)]), h('div', { class: 'row' }, [K.F(L('Date', 'Date'), dt), K.F(L('Kaise', 'Mode'), mode)]), K.F('Note', note), K.F(L('Plan is date tak badha do (khaali = mat chhedo)', 'Extend the plan to this date (blank = leave as is)'), vt), save]), { onClose: function () { App.render(); } });
      API.call('billing.list', { code: c.code }).then(draw).catch(function (e) { UI.toast(e.message, 'err'); });
    }
    function exportData(c) {
      UI.confirm(L('Is client ke poore data ki copy banegi (password aur session hata kar). Banayein?', "A copy of all this client's data will be made (without passwords and sessions). Continue?")).then(function (ok) { if (!ok) return; UI.toast(L('Copy ban rahi hai…', 'Making the copy…')); API.call('clients.export', { code: c.code }).then(function (r) { UI.sheet(c.name + ' · data', h('div', null, [h('div', { class: 'note green mb' }, L('Copy ban gayi. Ye aapke Drive ke "Client Data Exports" folder mein hai.', 'Copy made. It is in the "Client Data Exports" folder of your Drive.')), h('div', { class: 'card mb small', style: { wordBreak: 'break-all' } }, r.file), h('a', { class: 'btn gold', href: r.xlsx, target: '_blank', rel: 'noopener' }, L('Excel file download karo', 'Download the Excel file')), h('a', { class: 'btn ghost mt', href: r.url, target: '_blank', rel: 'noopener' }, L('Google Sheet kholo', 'Open the Google Sheet')), h('div', { class: 'xs mute mt' }, L('Excel download karke client ko bhej dein. Asli data jaisa hai waisa hi rehta hai.', 'Download the Excel and send it to the client. The live data stays as it is.'))])); }).catch(function (e) { UI.toast(e.message, 'err', 6000); }); });
    }
    S.clientBilling = billing; S.clientExport = exportData; S.clientUse = useText;
    Promise.all([API.call('archive.status'), API.call('clients.list'), API.call('review.list'), API.call('billing.list', {}).catch(function () { return BILL; })]).then(function (res) {
      var st = res[0], clients = res[1], rev = res[2]; BILL = res[3] || BILL; body.innerHTML = '';
      var base = API.state.settings.app_base_url || '';
      body.appendChild(h('div', { class: 'kpis' }, [h('div', { class: 'kpi' }, [h('div', { class: 'k' }, L('Clients', 'Clients')), h('div', { class: 'v g' }, clients.length), h('div', { class: 's' }, clients.filter(function (c) { return c.active !== false && String(c.active) !== 'false'; }).length + ' active')]), h('div', { class: 'kpi' }, [h('div', { class: 'k' }, L('Review', 'Review')), h('div', { class: 'v' }, rev.length), h('div', { class: 's' }, L('pending', 'pending'))]), h('div', { class: 'kpi' }, [h('div', { class: 'k' }, 'Master DB'), h('div', { class: 'v' }, st.pct + '%'), h('div', { class: 's' }, Math.round(st.approx_cells / 1000) + 'k / 20M')])]));
      if (!base) body.appendChild(h('div', { class: 'note mt small' }, [L('Pehle app ka link set karo (clients ko bhejne ke liye): ', 'Set the app link first (for client links): '), h('button', { class: 'goldc b', onClick: function () { UI.prompt('App link (GitHub Pages)', 'https://….github.io/…/').then(function (v) { if (!v) return; API.call('settings.save', { app_base_url: v }).then(function () { API.state.settings.app_base_url = v; App.render(); }).catch(function (e) { UI.toast(e.message, 'err'); }); }); } }, L('Set karo', 'Set'))]));
      if (BILL.total_due > 0) body.appendChild(h('div', { class: 'card mt' }, [h('div', { class: 'xs mute' }, L('Sab client se lena baaki', 'Due from all clients')), h('div', { class: 'red', style: { fontSize: '20px', fontWeight: 800 } }, UI.money(BILL.total_due, true))]));
      var soon = clients.filter(function (c) { if (!c.valid_till || c.active === false || String(c.active) === 'false') return false; var d = Math.round((Date.parse(String(c.valid_till).slice(0, 10)) - Date.parse(UI.today())) / 864e5); c._left = d; return d <= 10; }).sort(function (a, b) { return a._left - b._left; });
      if (soon.length) body.appendChild(h('div', { class: 'note red mt' }, [h('div', { class: 'b' }, L('In client ka plan khatam hone wala hai', 'These clients are about to expire')), h('div', { class: 'small' }, soon.map(function (c) { return c.name + ': ' + (c._left < 0 ? L(-c._left + ' din pehle khatam', 'expired ' + (-c._left) + ' days ago') : (c._left === 0 ? L('aaj', 'today') : L(c._left + ' din bache', c._left + ' days left'))); }).join(' · '))]));
      body.appendChild(h('div', { class: 'sec' }, [h('span', null, L('Clients', 'Clients')), h('button', { class: 'goldc b', style: { textTransform: 'none', letterSpacing: 0 }, onClick: function () { newClient(); } }, '+ New client')]));
      var list = h('div', { class: 'card pad0 list' });
      if (!clients.length) list.appendChild(h('div', { class: 'empty' }, L('"+ New client" se pehli shop banao — Sheet copy + owner login + link, sab ek click mein.', 'Create the first shop with "+ New client" — sheet copy + owner login + link in one click.')));
      clients.forEach(function (c) {
        var off = c.active === false || String(c.active) === 'false', exp = c.valid_till && c.valid_till < UI.today();
        list.appendChild(h('div', { class: 'item click', onClick: function () { clientForm(c); } }, [h('div', { class: 'avatar', style: { background: off ? 'var(--soft)' : 'var(--gold-t)', color: 'var(--gold-d)' } }, UI.initials(c.name)), h('div', { class: 'grow' }, [h('div', { class: 't' }, c.name + ' · ' + c.code), h('div', { class: 's' }, (off ? '⛔ ' + L('band', 'disabled') : exp ? '⚠️ ' + L('license expired', 'license expired') : '✅ ' + L('active', 'active')) + (c.valid_till ? ' · till ' + UI.fdate(c.valid_till) : '') + (c.owner ? ' · ' + c.owner : '')), h('div', { class: 'xs mute', style: { whiteSpace: 'normal' } }, useText(c) + ((BILL.by_client[c.code] || {}).due > 0 ? ' · ' + L('baaki ', 'due ') + UI.money(BILL.by_client[c.code].due, true) : ''))]), h('div', { class: 'right' }, [c.app_link ? h('a', { href: c.app_link, target: '_blank', class: 'pillbtn', style: { borderColor: 'var(--line)', color: 'var(--gold-d)' }, onClick: function (e) { e.stopPropagation(); } }, L('Link', 'Link')) : null])]));
      });
      body.appendChild(list);
      var bk = h('button', { class: 'btn ghost mt', onClick: function () { bk.disabled = true; API.call('clients.backup', {}).then(function (r) { bk.disabled = false; UI.toast(L('Master ka backup ho gaya: ', 'Master backup done: ') + r.file, 'ok', 5000); }).catch(function (e) { bk.disabled = false; UI.toast(e.message, 'err', 6000); }); } }, L('Master (client ki list) ka backup abhi lo', 'Back up the master (client list) now'));
      body.appendChild(bk);
      body.appendChild(h('div', { class: 'xs mute mt' }, L('Har client aur master ka backup har Ravivaar raat apne aap Drive ke "Backups" folder mein banta hai, har ek ke aakhri 8 rehte hain. Kisi client ka backup abhi lena ho to us client par tap karein.', 'Every client and the master are backed up automatically every Sunday night into the Drive "Backups" folder, the last 8 of each are kept. To back up one client now, tap that client.')));
      if (onlyC) {
        body.appendChild(h('div', { class: 'sec' }, [h('span', null, L('Mera', 'Mine'))]));
        body.appendChild(h('div', { class: 'card pad0 list menu' }, [['#/users', L('Mere users (apna staff)', 'My users (own staff)')], ['#/review', t('review')], ['#/audit', t('audit')], ['#/password', t('change_pw')]].map(function (x) { return h('a', { class: 'item click', href: x[0] }, [h('div', { class: 'grow' }, h('div', { class: 't' }, x[1])), UI.icon('chev')]); })
          .concat([h('div', { class: 'item click', onClick: function () { Keys.help(); } }, [h('div', { class: 'grow' }, h('div', { class: 't' }, L('Shortcut key', 'Shortcut keys'))), h('div', { class: 'right mute' }, 'F1')]),
            h('div', { class: 'item click', onClick: function () { setLang(nextLang()); App.render(); } }, [h('div', { class: 'grow' }, h('div', { class: 't' }, t('language'))), h('div', { class: 'right mute' }, langName())]),
            h('div', { class: 'item click', onClick: function () { API.logout().then(function () { location.hash = '#/login'; }); } }, [h('div', { class: 'grow' }, h('div', { class: 't' }, t('logout')))])])));
      }
      body.appendChild(h('div', { class: 'note blue mt small' }, L('Ek hi backend sab clients ko chalata hai. Client ka link = app link + ?shop=code. Uska name/logo/colours wo khud Settings ▸ Look & Bill design se set karega.', 'One backend serves every client. Client link = app link + ?shop=code. Name/logo/colours come from that shop\'s own Settings ▸ Look & Bill design.')));
      body.appendChild(h('div', { class: 'sec' }, [h('span', null, L('Master DB tables (rows)', 'Master DB tables (rows)'))]));
      body.appendChild(h('div', { class: 'card pad0' }, h('table', { class: 'tbl' }, Object.keys(st.tables).filter(function (k) { return st.tables[k] > 0; }).sort(function (a, b) { return st.tables[b] - st.tables[a]; }).map(function (k) { return h('tr', null, [h('td', null, k), h('td', { class: 'r' }, st.tables[k])]); }))));
    }).catch(function (e) { body.innerHTML = ''; UI.toast(e.message, 'err'); });

    function newClient() {
      var name = h('input', { placeholder: 'Rahul Mobiles' }), code = h('input', { placeholder: 'rahulmobiles', autocapitalize: 'none' }), owner = h('input', { placeholder: L('Owner ka name', 'Owner name') }), ouser = h('input', { placeholder: 'manu', autocapitalize: 'none' }), opass = h('input', { placeholder: L('Owner ka pehla password', 'Owner\'s first password') }), email = h('input', { placeholder: 'owner@gmail.com' }), valid = h('input', { type: 'date' }), city = h('input', { placeholder: 'Delhi' }), state = h('input', { value: '07', placeholder: '07' });
      var stype = h('select', null, [['both', L('Retail + trading (sab chalu)', 'Retail + trading (everything on)')], ['retail', L('Sirf retail counter', 'Retail counter only')], ['trading', L('Trading (dealer se dealer)', 'Trading (dealer to dealer)')], ['distributor', 'Distributor']].map(function (o) { return h('option', { value: o[0] }, o[1]); }));
      name.addEventListener('input', function () { if (!code.dataset.touched) code.value = name.value.toLowerCase().replace(/[^a-z0-9]/g, ''); });
      code.addEventListener('input', function () { code.dataset.touched = '1'; });
      var btn = h('button', { class: 'btn gold', onClick: function () {
        if (!name.value.trim() || !code.value.trim()) return UI.toast(L('Name aur code zaroori', 'Name and code required'), 'err');
        btn.disabled = true; btn.innerHTML = '<span class="spin"></span>'; UI.toast(L('Sheet copy ban rahi hai (20–40 sec)…', 'Creating sheet copy (20–40 s)…'));
        API.call('clients.provision', { name: name.value.trim(), code: code.value.trim(), owner: owner.value, owner_username: ouser.value, owner_password: opass.value, owner_email: email.value, valid_till: valid.value, city: city.value, state_code: state.value, shop_type: stype.value }).then(function (r) {
          sh.close();
          var link = r.app_link || L('(Settings ▸ app link set karo)', '(set app link in Console)');
          var msg = r.client.name + '\n' + L('App link', 'App link') + ': ' + link + (r.owner_username ? '\nUsername: ' + r.owner_username + '\nPassword: ' + opass.value : '') + '\n' + L('Phone: link kholo ▸ Add to Home screen', 'Phone: open link ▸ Add to Home screen');
          UI.sheet(L('Client ban gaya ✅', 'Client created ✅'), h('div', null, [h('div', { class: 'card' }, h('pre', { style: { whiteSpace: 'pre-wrap', fontFamily: 'inherit', fontSize: '14px' } }, msg)), h('div', { class: 'row mt' }, [h('a', { class: 'btn gold', href: 'https://wa.me/?text=' + encodeURIComponent(msg), target: '_blank' }, 'WhatsApp'), h('button', { class: 'btn ghost', onClick: function () { navigator.clipboard && navigator.clipboard.writeText(msg); UI.toast(L('Copy ho gaya', 'Copied')); } }, 'Copy')]), h('div', { class: 'xs mute mt' }, L('Owner pehle login par password badle. Sheet: ', 'Owner should change the password on first login. Sheet: ') + r.sheet_url)]), { onClose: function () { App.render(); } });
        }).catch(function (e) { UI.toast(e.message, 'err'); btn.disabled = false; btn.textContent = L('Banao', 'Create'); });
      } }, L('Banao', 'Create'));
      var sh = UI.sheet('+ New client', h('div', null, [h('div', { class: 'grid2' }, [h('div', { class: 'field' }, [h('label', { class: 'lbl' }, L('Shop ka name', 'Shop name')), name]), h('div', { class: 'field' }, [h('label', { class: 'lbl' }, L('Shop code (link mein)', 'Shop code (in link)')), code])]),
        h('div', { class: 'field' }, [h('label', { class: 'lbl' }, L('Shop kaisi hai (isi se suvidha chalu / band hoti hai, baad mein badal sakte hain)', 'Kind of shop (sets which features are on, can be changed later)')), stype]),
        h('div', { class: 'sec' }, [h('span', null, L('Owner login', 'Owner login'))]),
        h('div', { class: 'grid2' }, [h('div', { class: 'field' }, [h('label', { class: 'lbl' }, L('Owner name', 'Owner name')), owner]), h('div', { class: 'field' }, [h('label', { class: 'lbl' }, 'Email (bill copy)'), email])]),
        h('div', { class: 'grid2' }, [h('div', { class: 'field' }, [h('label', { class: 'lbl' }, 'Username'), ouser]), h('div', { class: 'field' }, [h('label', { class: 'lbl' }, 'Password'), opass])]),
        h('div', { class: 'sec' }, [h('span', null, L('Plan & jagah', 'Plan & place'))]),
        h('div', { class: 'grid3' }, [h('div', { class: 'field' }, [h('label', { class: 'lbl' }, L('License valid till', 'License valid till')), valid]), h('div', { class: 'field' }, [h('label', { class: 'lbl' }, 'City'), city]), h('div', { class: 'field' }, [h('label', { class: 'lbl' }, 'State code'), state])]),
        btn]), { sticky: true });
    }
    function clientForm(c) {
      var name = h('input', { value: c.name }), owner = h('input', { value: c.owner || '' }), valid = h('input', { type: 'date', value: c.valid_till ? String(c.valid_till).slice(0, 10) : '' }), notes = h('textarea', { value: c.notes || '' });
      var active = h('input', { type: 'checkbox', checked: !(c.active === false || String(c.active) === 'false'), style: { flex: '0 0 20px' } });
      var btn = h('button', { class: 'btn gold', onClick: function () { btn.disabled = true; API.call('clients.save', { id: c.id, name: name.value, owner: owner.value, valid_till: valid.value, notes: notes.value, active: active.checked, plan: c.plan }).then(function () { sh.close(); App.render(); }).catch(function (e) { UI.toast(e.message, 'err'); btn.disabled = false; }); } }, t('save'));
      var sh = UI.sheet(c.name + ' · ' + c.code, h('div', null, [h('div', { class: 'field' }, [h('label', { class: 'lbl' }, 'Name'), name]), h('div', { class: 'grid2' }, [h('div', { class: 'field' }, [h('label', { class: 'lbl' }, 'Owner'), owner]), h('div', { class: 'field' }, [h('label', { class: 'lbl' }, L('License valid till (khali = no expiry)', 'License valid till (blank = no expiry)')), valid])]),
        h('label', { class: 'row', style: { minHeight: '44px' } }, [active, h('span', null, L('Active (untick = shop band, login nahi hoga)', 'Active (untick = shop disabled)'))]),
        h('div', { class: 'field' }, [h('label', { class: 'lbl' }, 'Notes'), notes]),
        c.app_link ? h('div', { class: 'card', style: { background: 'var(--soft)' } }, [h('div', { class: 'xs mute' }, 'App link'), h('div', { class: 'small b', style: { wordBreak: 'break-all' } }, c.app_link)]) : null,
        c.sheet_url ? h('a', { class: 'btn ghost mt', href: c.sheet_url, target: '_blank' }, L('Google Sheet kholo', 'Open Google Sheet')) : null,
        S.clientLock ? h('button', { class: 'btn ghost mt', onClick: function () { sh.close(); S.clientLock(c); } }, L('Suvidha chalu / band / lock', 'Features on / off / lock')) : null,
        h('div', { class: 'row mt' }, [h('button', { class: 'btn ghost', onClick: function () { sh.close(); S.clientBilling(c); } }, L('Vasooli ka hisaab', 'Billing')), h('button', { class: 'btn ghost', onClick: function () { S.clientExport(c); } }, L('Data nikaalo', 'Export data'))]), h('div', { class: 'xs mute mt' }, S.clientUse(c)),
        h('button', { class: 'btn ghost mt', onClick: function () { var b = this; b.disabled = true; API.call('clients.backup', { code: c.code }).then(function (r) { b.disabled = false; UI.toast(L('Backup ho gaya: ', 'Backup done: ') + r.file, 'ok', 5000); }).catch(function (e) { b.disabled = false; UI.toast(e.message, 'err', 6000); }); } }, L('Is client ka backup abhi lo', 'Back up this client now')),
        btn]));
    }
    return wrap;
  };
})(window.Screens);
