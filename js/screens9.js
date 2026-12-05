/* Screens part 9: Photo / chat se bill. Dabbe ki photo + apne shabd → draft → Save → bill. Setup (Gemini key, Telegram bot). */
(function (S) {
  var h = UI.h, icon = UI.icon, money = UI.money, L = window.L, K = S.kit;
  var F = K.F, inp = K.inp, sel = K.sel, run = K.run;
  // Baat-cheet is screen par rehti hai (app band karne tak); adhoora draft browser mein bacha rehta hai
  var conv = { msgs: [], draft: null, busy: false };
  var DKEY = 'sf_smart_draft';
  try { var saved = JSON.parse(sessionStorage.getItem(DKEY) || 'null'); if (saved && saved.draft) { conv.draft = saved.draft; conv.msgs.push({ who: 'bot', res: saved }); } } catch (e) { }
  function keep(res) { try { if (res && res.draft) sessionStorage.setItem(DKEY, JSON.stringify(res)); else sessionStorage.removeItem(DKEY); } catch (e) { } }

  /** Photo ko chhota karke (lambi side 1600px, JPEG) bhejna: tez upload, aur label phir bhi saaf padha jaata hai. */
  function shrink(file, max, done) {
    var rd = new FileReader();
    rd.onload = function () {
      var img = new Image();
      img.onload = function () {
        var k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        done(c.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = function () { done(''); };
      img.src = rd.result;
    };
    rd.onerror = function () { done(''); };
    rd.readAsDataURL(file);
  }
  function itemName(i) { var a = [i.ram, i.storage].filter(Boolean).join('/'); return [i.brand, i.model, a, i.colour].filter(Boolean).join(' ') || L('Phone', 'Phone'); }

  /** Doosri screen (scan, IMEI list) se bana draft yahan kholna. */
  S.smartLoad = function (res) { if (!res || !res.draft) return; conv.draft = res.draft; conv.msgs.push({ who: 'bot', res: res }); keep(res); };
  S.smart = function (params) {
    params = params || {};
    var wrap = h('div'), status = null;
    var setupBtn = API.can('settings') ? h('button', { class: 'pillbtn', onClick: function () { setupSheet(); } }, L('Setup', 'Setup', 'सेटअप')) : null;
    wrap.appendChild(UI.topbar(L('Photo se bill', 'Bill from a photo', 'फ़ोटो से बिल'), L('photo bhejo, do line likho, bill taiyaar', 'send a photo, type two lines, the bill is ready'), { back: '#/home', right: setupBtn }));
    var thread = h('div', { class: 'chat' }), top = h('div');
    wrap.appendChild(h('div', { class: 'content', style: { paddingBottom: '150px' } }, [top, thread]));

    // ---- composer ----
    var picked = [], thumbs = h('div', { class: 'chat-thumbs' });
    var file = h('input', { type: 'file', accept: 'image/*', multiple: true, style: { display: 'none' } });
    var ta = h('textarea', { rows: 1, class: 'chat-ta', placeholder: L('Name, mobile, rate, payment…', 'Name, mobile, price, payment…') });
    var sendBtn = h('button', { class: 'chat-send', 'aria-label': 'Send', onClick: send }, icon('chev', 22));
    var camBtn = h('button', { class: 'chat-cam', 'aria-label': 'Photo', onClick: function () { file.click(); } }, icon('plus', 22));
    file.addEventListener('change', function () {
      Array.prototype.slice.call(file.files || [], 0, 4 - picked.length).forEach(function (f) { shrink(f, 1600, function (d) { if (d) { picked.push(d); drawThumbs(); } else UI.toast(L('Ye photo nahi khuli', 'Could not open this photo'), 'err'); }); });
      file.value = '';
    });
    ta.addEventListener('input', function () { ta.style.height = 'auto'; ta.style.height = Math.min(120, ta.scrollHeight) + 'px'; });
    ta.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && window.innerWidth > 800) { e.preventDefault(); send(); } });
    function drawThumbs() {
      thumbs.innerHTML = '';
      picked.forEach(function (d, i) { thumbs.appendChild(h('div', { class: 'chat-thumb' }, [h('img', { src: d }), h('button', { 'aria-label': 'Remove', onClick: function () { picked.splice(i, 1); drawThumbs(); } }, '×')])); });
    }
    var bar = h('div', { class: 'row', style: { alignItems: 'flex-end', gap: '8px' } }, [camBtn, ta, sendBtn]);
    wrap.appendChild(h('div', { class: 'footbar col chat-bar' }, [thumbs, bar, file]));
    // scan aur mic ke button: Tools (alag file) aane par judte hain, screen uska intezaar nahi karti
    function openScan() {
      Tools.scanner({ title: L('Scan se bill', 'Scan to bill', 'स्कैन से बिल'), hint: L('Dabbe ke barcode dikhao (IMEI 1, IMEI 2, product code). Ek se zyada phone ho to ek ek karke.', 'Show the box barcodes (IMEI 1, IMEI 2, product code). For several phones, one box at a time.'), want: 'imei',
        onGroup: function (codes) { var im = Tools.imeisIn(codes); return im.length ? 'IMEI ' + im.join(' / ') : { text: L('Is barcode mein IMEI nahi mila', 'No IMEI in this barcode'), bad: true }; },
        onClose: function (groups) { groups = groups.filter(function (g) { return Tools.imeisIn(g).length; }); if (groups.length) send(groups); } });
    }
    App.tools().then(function () {
      if (Tools.canScan()) bar.insertBefore(h('button', { class: 'chat-cam', 'aria-label': 'Scan', title: L('Barcode scan', 'Scan barcodes'), onClick: openScan }, icon('scan', 22)), ta);
      var mic = Tools.micBtn(ta); if (mic) bar.insertBefore(mic, sendBtn);
      if (params.scan && Tools.canScan() && !conv.busy) openScan();
      else if (params.scan) UI.toast(L('Is phone par camera scan nahi chal raha. Photo bhejo ya IMEI likho.', 'Camera scan is not available on this phone. Send a photo or type the IMEI.'), 'err', 6000);
    }).catch(function () { });

    function scrollEnd() { setTimeout(function () { window.scrollTo(0, document.body.scrollHeight); }, 30); }
    function drawTop() {
      top.innerHTML = '';
      if (!status) return;
      var us = status.usage || {}; if (API.on('memory') && (us.rule + us.memory + us.ai) > 0) top.appendChild(h('a', { href: '#/memory', class: 'xs mute', style: { display: 'block', textAlign: 'center', marginBottom: '8px', textDecoration: 'none' } }, L('Is mahine: seedha ', 'This month: direct ') + us.rule + L(' · yaad se ', ' · memory ') + us.memory + ' · AI ' + us.ai + ' →'));
      if (API.state.demo) top.appendChild(h('div', { class: 'note blue small mb' }, L('Demo mein photo nahi padhi jaati. Likh kar aazmayein, jaise: Suresh Yadav 9716840588 vivo V50 356789012345678 mop 24999 cash', 'The demo cannot read photos. Try typing, e.g.: Suresh Yadav 9716840588 vivo V50 356789012345678 mop 24999 cash')));
      else if (!status.ai) top.appendChild(h('div', { class: 'note small mb' }, [h('div', null, L('Photo padhne wali AI ki key abhi nahi lagi hai. Tab tak sirf likha hua message padha jayega (IMEI likhna hoga).', 'The AI key for reading photos is not set yet. Until then only typed messages are read (type the IMEI).')), API.can('settings') ? h('button', { class: 'btn ghost mt', style: { height: '40px' }, onClick: function () { setupSheet(); } }, L('Abhi lagao', 'Set it up now')) : h('div', { class: 'xs mute mt' }, L('Owner se bolein: More ▸ Photo se bill ▸ Setup', 'Ask the owner: More ▸ Bill from a photo ▸ Setup'))]));
      if (status.telegram && status.telegram.on) top.appendChild(h('div', { class: 'card mb', style: { display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 14px' } }, [h('div', { class: 'grow small' }, status.telegram.linked ? L('Telegram juda hai ✔ @', 'Telegram linked ✔ @') + status.telegram.bot : L('Telegram se bhi bill bana sakte ho: @', 'You can also bill from Telegram: @') + status.telegram.bot), h('button', { class: 'pillbtn', style: { borderColor: 'var(--line)', color: 'var(--ink)' }, onClick: function () { status.telegram.linked ? unlinkTg() : linkTg(); } }, status.telegram.linked ? L('Hatao', 'Unlink') : L('Jodo', 'Link'))]));
    }
    function loadStatus() { API.call('smart.status', {}).then(function (st) { status = st; drawTop(); }).catch(function () { }); }
    function linkTg() {
      API.call('smart.tgCode', {}).then(function (c) {
        UI.sheet(L('Telegram jodo', 'Link Telegram'), h('div', null, [
          h('div', { class: 'small mb' }, L('Neeche ka button dabao. Telegram khulega, wahan START dabana hai. Bas, ye chat aapke login se jud jayegi.', 'Tap the button below. Telegram opens; press START there. That links this chat to your login.')),
          h('a', { class: 'btn gold', href: c.link, target: '_blank', rel: 'noopener' }, L('Telegram kholo', 'Open Telegram')),
          h('div', { class: 'xs mute mt center' }, L('Ya bot @', 'Or send the bot @') + c.bot + L(' ko ye bhejo: ', ' this: ') + '/start ' + c.code + L(' (10 minute tak chalega)', ' (valid 10 minutes)')),
          h('button', { class: 'btn ghost mt', onClick: function () { UI.closeAllSheets(); loadStatus(); } }, L('Ho gaya', 'Done'))]));
      }).catch(function (e) { UI.toast(e.message, 'err', 6000); });
    }
    function unlinkTg() { UI.confirm(L('Telegram ko is login se hata dein?', 'Unlink Telegram from this login?')).then(function (ok) { if (ok) API.call('smart.tgUnlink', {}).then(function (st) { status = st; drawTop(); }); }); }

    // ---- thread ----
    function draw() {
      thread.innerHTML = '';
      if (!conv.msgs.length) {
        thread.appendChild(h('div', { class: 'card', style: { padding: '18px 16px' } }, [
          h('div', { class: 'b', style: { fontSize: '16px' } }, L('Aise bhejo', 'Send it like this')),
          h('div', { class: 'small mute mt' }, L('1. ＋ dabakar dabbe ke label ki photo lo (IMEI, model, RAM, colour wahin se aa jayega).', '1. Tap ＋ and take a photo of the box label (IMEI, model, RAM, colour come from it).')),
          h('div', { class: 'small mute' }, L('2. Saath mein likho: customer ka name, mobile, rate, payment.', '2. Type with it: customer name, mobile, price, payment.')),
          h('div', { class: 'small mute' }, L('3. Bill dikhega. Sahi ho to Save, galat ho to seedha likh do: "rate 45000 karo".', '3. The bill shows up. Save it, or just type the fix: "make it 45000".')),
          h('div', { class: 'chat-eg mt' }, 'Suresh Yadav 9716840588 mop 44999 cash'),
          h('div', { class: 'chat-eg' }, 'Arihant Creations ko 86000 including, payment online'),
          h('div', { class: 'xs mute mt' }, L('Business customer ho to GST certificate / portal ki photo bhi saath bhej do, GSTIN aur pata wahin se aa jayega.', 'For a business customer add a photo of the GST certificate / portal page: GSTIN and address come from it.'))]));
        return;
      }
      var lastDraft = -1; conv.msgs.forEach(function (m, i) { if (m.who === 'bot' && m.res && m.res.draft) lastDraft = i; });
      conv.msgs.forEach(function (m, i) {
        if (m.who === 'me') thread.appendChild(h('div', { class: 'bub me' }, [m.imgs && m.imgs.length ? h('div', { class: 'bub-imgs' }, m.imgs.map(function (d) { return h('img', { src: d }); })) : null, m.text ? h('div', null, m.text) : null]));
        else if (m.typing) thread.appendChild(h('div', { class: 'bub bot' }, [h('span', { class: 'spin' }), ' ', L('padh raha hoon…', 'reading…')]));
        else if (m.done) thread.appendChild(doneCard(m.done));
        else if (m.res && m.res.draft) thread.appendChild(draftCard(m.res, i === lastDraft && !!conv.draft));
        else thread.appendChild(h('div', { class: 'bub bot' + (m.err ? ' err' : '') }, m.text));
      });
      scrollEnd();
    }
    function draftCard(res, live) {
      var d = res.draft, c = d.customer || {};
      var line = function (k, v, strong) { return h('div', { class: 'dr-row' }, [h('div', { class: 'dr-k' }, k), h('div', { class: 'dr-v' + (strong ? ' b' : '') }, v)]); };
      var body = [
        line(L('Customer', 'Customer'), [h('div', { class: 'b' }, c.name || 'Walk-in Customer'), (c.mobile || c.gstin) ? h('div', { class: 'xs mute' }, [c.mobile, c.gstin ? 'GSTIN ' + c.gstin : ''].filter(Boolean).join(' · ')) : null, c.address ? h('div', { class: 'xs mute' }, c.address) : null])
      ].concat((d.items || []).map(function (it) {
        return line(L('Phone', 'Phone'), [h('div', { class: 'b' }, itemName(it) + (it.model_no ? ' (' + it.model_no + ')' : '')), it.imei1 ? h('div', { class: 'xs mute', style: { fontFamily: 'monospace' } }, 'IMEI ' + it.imei1 + (it.imei2 ? ' / ' + it.imei2 : '')) : null,
          h('div', { class: 'xs' }, [K.tag(it.in_stock ? L('stock mein ✓', 'in stock ✓') : L('stock mein nahi', 'not in stock'), it.in_stock ? 'g' : 'y'), ' ', h('span', { class: 'b' }, it.price ? money(it.price, true) : L('rate?', 'price?'))])]);
      }));
      if ((d.payments || []).length) body.push(line(L('Payment', 'Payment'), d.payments.map(function (p) { return p.mode + ' ' + money(p.amount, true); }).join(' + ')));
      body.push(line(L('Total', 'Total'), [h('span', { style: { fontSize: '20px', fontWeight: 800 } }, money(res.total, true)), h('span', { class: 'xs mute' }, ' · ' + L('GST shamil', 'incl. GST') + ' · ' + (d.bill_type === 'GST' ? 'Tax Invoice' : 'Retail bill'))]));
      var kids = [h('div', { class: 'dr-h' }, [L('Bill ka draft', 'Bill draft'), ' ', res.via && window.Tools ? Tools.viaTag(res.via) : null]), h('div', null, body)];
      if (res.missing && res.missing.length) kids.push(h('div', { class: 'note red small mt' }, [h('div', { class: 'b' }, L('Ye bata do', 'Still needed')), res.missing.map(function (x) { return h('div', null, '• ' + x); })]));
      if (res.warnings && res.warnings.length) kids.push(h('div', { class: 'note small mt' }, [h('div', { class: 'b' }, L('Ek baar dekh lo', 'Please check')), res.warnings.map(function (x) { return h('div', null, '• ' + x); })]));
      if (d.note) kids.push(h('div', { class: 'xs mute mt' }, '💬 ' + d.note));
      if (live) {
        var saveBtn = h('button', { class: 'btn gold', disabled: !res.ready, onClick: function () { doSave(saveBtn); } }, [icon('check', 20), L('Save · bill banao', 'Save · make the bill')]);
        kids.push(h('div', { class: 'row mt' }, [saveBtn, h('button', { class: 'btn ghost', style: { flex: '0 0 auto', width: 'auto' }, onClick: function () { editSheet(res); } }, [icon('edit', 18), L('Badlo', 'Edit')])]));
        kids.push(h('button', { class: 'chat-link', onClick: function () { conv.draft = null; keep(null); conv.msgs.push({ who: 'bot', text: L('Theek hai, ye chhod diya. Naya bhejo.', 'Dropped. Send a new one.') }); draw(); } }, L('Ye bill chhodo', 'Drop this bill')));
        if (!res.ready) kids.push(h('div', { class: 'xs mute mt' }, L('Jo kam hai wo neeche likh kar bhej do, ya "Badlo" se bhar do.', 'Type what is missing below, or fill it with Edit.')));
      }
      return h('div', { class: 'card dr' + (live ? '' : ' old') }, kids);
    }
    function doneCard(r) {
      var data = { settings: API.state.settings, sale: r.sale, lines: r.lines, payments: r.payments, exchange: r.exchange };
      var waHref = 'https://wa.me/' + (r.sale.cust_mobile ? '91' + r.sale.cust_mobile : '') + '?text=' + encodeURIComponent(Bill.whatsappText(data));
      var show = h('div', { class: 'hide', style: { overflow: 'auto', marginTop: '10px' } });
      return h('div', { class: 'card dr' }, [
        h('div', { style: { display: 'flex', alignItems: 'center', gap: '10px' } }, [h('div', { style: { width: '40px', height: '40px', borderRadius: '50%', background: 'var(--green-t)', color: 'var(--green)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 40px' } }, icon('check', 22)), h('div', null, [h('div', { class: 'b', style: { fontSize: '16px' } }, L('Bill ban gaya · ', 'Bill made · ') + r.sale.bill_no), h('div', { class: 'small mute' }, r.sale.cust_name + ' · ' + money(r.sale.total, true) + (r.sale.pending > 0 ? ' · ' + L('baaki ', 'due ') + money(r.sale.pending, true) : ''))])]),
        r.auto_in ? h('div', { class: 'note small mt' }, L('Ye phone stock mein nahi tha, apne aap chadh gaya. Iski purchase (Purchase) chadhana baaki hai, tab tak margin zyada dikhega.', 'This phone was not in stock, so it was added automatically. Its purchase is still to be entered; until then the margin shows too high.')) : null,
        h('div', { class: 'grid2 mt' }, [h('button', { class: 'btn black', onClick: function () { Bill.print(data); } }, [icon('print', 20), t('print')]), h('a', { class: 'btn ghost', href: waHref, target: '_blank', rel: 'noopener' }, [icon('share', 20), t('share')])]),
        S.pdfBtn ? S.pdfBtn(r.sale) : null,
        h('button', { class: 'chat-link', onClick: function () { if (show.classList.contains('hide')) { show.innerHTML = Bill.render(data); Bill.fillQr(show); show.classList.remove('hide'); } else show.classList.add('hide'); } }, L('Bill dekho', 'View the bill')), show]);
    }
    function doSave(btn) {
      if (conv.busy) return; conv.busy = true;
      btn.disabled = true; btn.innerHTML = '<span class="spin"></span>';
      // Setting "Save par WhatsApp khule": khidki abhi (tap par) kholni padti hai, warna browser rok deta hai
      var waWin = null, mob = ((conv.draft || {}).customer || {}).mobile;
      if (String((API.state.settings || {}).auto_wa_after_save) === 'true' && API.on('whatsapp') && mob) { try { waWin = window.open('', '_blank'); } catch (e0) { waWin = null; } }
      API.call('smart.save', { draft: conv.draft }).then(function (r) {
        if (waWin) { try { waWin.location = 'https://wa.me/91' + r.sale.cust_mobile + '?text=' + encodeURIComponent(Bill.whatsappText({ settings: API.state.settings, sale: r.sale, lines: r.lines, payments: r.payments, exchange: r.exchange })); } catch (e1) { try { waWin.close(); } catch (e2) { } } }
        conv.busy = false; conv.draft = null; keep(null);
        API.invalidateMasters(); API.clearFast();
        conv.msgs.push({ who: 'bot', done: r }); draw();
      }).catch(function (e) { conv.busy = false; if (waWin) { try { waWin.close(); } catch (e3) { } } UI.toast(e.message, 'err', 7000); draw(); });
    }
    function take(res) {
      conv.msgs = conv.msgs.filter(function (m) { return !m.typing; });
      if (res.other) conv.msgs.push({ who: 'bot', text: res.reply });
      else { conv.draft = res.draft; keep(res); conv.msgs.push({ who: 'bot', res: res }); }
      draw();
    }
    function send(groups) {
      groups = Array.isArray(groups) ? groups : null;
      var text = ta.value.trim(), imgs = picked.slice();
      if (conv.busy || (!text && !imgs.length && !groups)) return;
      conv.busy = true;
      conv.msgs.push({ who: 'me', text: [groups ? '▮▯▮ ' + groups.map(function (g) { return Tools.imeisIn(g)[0]; }).join(', ') : '', text].filter(Boolean).join('\n'), imgs: imgs }); conv.msgs.push({ who: 'bot', typing: true });
      ta.value = ''; ta.style.height = 'auto'; picked = []; drawThumbs(); draw();
      // photo mein barcode pehle phone khud padhta hai (muft, turant). AI tabhi lagti hai jab barcode / yaad se kaam na bane
      var codesP = groups ? Promise.resolve(groups) : (imgs.length && window.Tools ? Promise.all(imgs.map(function (d) { return Tools.detectImage(d); })) : Promise.resolve([]));
      codesP.then(function (codes) { return API.call('smart.read', { text: text, images: imgs.map(function (d) { return { data: d.replace(/^data:[^,]*,/, ''), mime: 'image/jpeg' }; }), codes: codes, draft: conv.draft }); }).then(function (res) { conv.busy = false; take(res); })
        .catch(function (e) { conv.busy = false; conv.msgs = conv.msgs.filter(function (m) { return !m.typing; }); conv.msgs.push({ who: 'bot', err: true, text: e.message }); draw(); });
    }

    // ---- haath se badlaav ----
    function editSheet(res) {
      var d = JSON.parse(JSON.stringify(res.draft)), c = d.customer || (d.customer = {});
      var name = inp(c.name), mob = inp(c.mobile, { inputmode: 'numeric', maxlength: 10 }), gst = inp(c.gstin, { maxlength: 15, style: { textTransform: 'uppercase' } }), addr = inp(c.address);
      var type = sel([['GST', 'Tax Invoice (GST)'], ['Retail', 'Retail bill']], d.bill_type || 'GST');
      var modes = ((API.state.masters || {}).paymentModes || []).filter(function (m) { return m.kind !== 'Exchange'; });
      var p0 = (d.payments || [])[0] || {}, mode = sel([['', L('Chunein', 'Choose')]].concat(modes.map(function (m) { return [m.id, m.name]; })), p0.mode_id), amt = inp(p0.amount || '', { inputmode: 'decimal', placeholder: L('poori amount', 'full amount') });
      var itemEls = (d.items || []).map(function (it) {
        var e = { brand: inp(it.brand), model: inp(it.model), ram: inp(it.ram, { inputmode: 'numeric' }), storage: inp(it.storage, { inputmode: 'numeric' }), colour: inp(it.colour), imei1: inp(it.imei1, { inputmode: 'numeric', maxlength: 15 }), imei2: inp(it.imei2, { inputmode: 'numeric', maxlength: 15 }), price: inp(it.price || '', { inputmode: 'decimal' }) };
        return { it: it, e: e, el: h('div', null, [h('div', { class: 'sec' }, [h('span', null, L('Phone', 'Phone'))]), h('div', { class: 'row' }, [F('Brand', e.brand), F('Model', e.model)]), h('div', { class: 'row' }, [F('RAM (GB)', e.ram), F('Storage (GB)', e.storage), F(L('Colour', 'Colour'), e.colour)]), h('div', { class: 'row' }, [F('IMEI 1', e.imei1), F('IMEI 2', e.imei2)]), F(L('Rate (GST shamil) ₹', 'Price (incl. GST) ₹'), e.price)]) };
      });
      var btn = h('button', { class: 'btn gold mt', onClick: function () {
        c.name = name.value.trim(); c.mobile = mob.value.trim(); c.gstin = gst.value.trim().toUpperCase(); c.address = addr.value.trim(); delete c.party_id;
        d.bill_type = type.value;
        itemEls.forEach(function (x) { Object.keys(x.e).forEach(function (k) { x.it[k] = k === 'price' ? UI.num(x.e[k].value) : x.e[k].value.trim(); }); delete x.it.unit_id; delete x.it.variant_id; });
        if (mode.value) d.payments = [{ mode_id: mode.value, amount: UI.num(amt.value) }].concat((d.payments || []).slice(1)); else if (!(d.payments || []).length) d.payments = [];
        run(btn, API.call('smart.check', { draft: d }), null, function (r) { sh.close(); conv.msgs.push({ who: 'me', text: L('(haath se badla)', '(edited by hand)') }); take(r); });
      } }, L('Theek hai', 'Done'));
      var sh = UI.sheet(L('Bill badlo', 'Edit the bill'), h('div', null, [
        h('div', { class: 'row' }, [F(L('Customer ka name', 'Customer name'), name), F('Mobile', mob)]), h('div', { class: 'row' }, [F('GSTIN', gst), F(L('Bill ka prakar', 'Bill type'), type)]), F(L('Pata', 'Address'), addr),
        itemEls.map(function (x) { return x.el; }),
        h('div', { class: 'sec' }, [h('span', null, L('Payment', 'Payment'))]), h('div', { class: 'row' }, [F(L('Kaise', 'Mode'), mode), F(L('Kitna ₹', 'Amount ₹'), amt, L('khaali = poora bill', 'blank = whole bill'))]), btn]));
    }

    // ---- setup (maalik) ----
    function setupSheet() {
      var st = status || { telegram: {} };
      var key = inp('', { type: 'password', placeholder: st.ai_own ? L('lagi hui hai · badalne ke liye nayi daalein', 'set · paste a new one to change') : (st.ai ? L('master ki key chal rahi hai', 'using the master key') : 'AIza…'), autocomplete: 'off' });
      var tok = inp('', { type: 'password', placeholder: st.telegram.on ? '@' + st.telegram.bot + L(' juda hai', ' connected') : '123456789:AAH…', autocomplete: 'off' });
      var auto = h('input', { type: 'checkbox', checked: st.auto_stock !== false, style: { flex: '0 0 20px' } });
      var pv = h('input', { type: 'checkbox', checked: st.tg_preview === true, style: { flex: '0 0 20px' } });
      pv.addEventListener('change', function () { API.call('smart.config', { tg_preview: pv.checked }).then(function (r) { status = r; UI.toast(L('Save ho gaya', 'Saved'), 'ok'); }).catch(function (e) { UI.toast(e.message, 'err'); }); });
      var b1 = h('button', { class: 'btn gold', onClick: function () { if (!key.value.trim()) return UI.toast(L('Key paste karein', 'Paste the key'), 'err'); run(b1, API.call('smart.config', { gemini_key: key.value.trim() }), L('AI chalu ho gayi ✔', 'AI is on ✔'), function (r) { status = r; sh.close(); drawTop(); }); } }, L('Key jaancho aur lagao', 'Test and save the key'));
      var b2 = h('button', { class: 'btn gold', onClick: function () { if (!tok.value.trim()) return UI.toast(L('Bot token paste karein', 'Paste the bot token'), 'err'); if (API.state.demo) return UI.toast(L('Demo mein Telegram nahi judta', 'Telegram cannot be linked in the demo'), 'err'); run(b2, API.call('smart.config', { tg_token: tok.value.trim(), api_url: (window.APP_CONFIG || {}).API_URL || '' }), L('Telegram bot jud gaya ✔', 'Telegram bot connected ✔'), function (r) { status = r; sh.close(); drawTop(); }); } }, L('Bot jodo', 'Connect the bot'));
      var b3 = st.telegram.on ? h('button', { class: 'chat-link', onClick: function () { UI.confirm(L('Telegram bot hata dein?', 'Remove the Telegram bot?')).then(function (ok) { if (ok) API.call('smart.config', { tg_token: '' }).then(function (r) { status = r; sh.close(); drawTop(); }); }); } }, L('Bot hatao', 'Remove the bot')) : null;
      var b4 = st.ai_own ? h('button', { class: 'chat-link', onClick: function () { UI.confirm(L('Is shop ki Gemini key hata dein?', "Remove this shop's Gemini key?")).then(function (ok) { if (ok) API.call('smart.config', { gemini_key: '' }).then(function (r) { status = r; sh.close(); drawTop(); }); }); } }, L('Key hatao', 'Remove the key')) : null;
      auto.addEventListener('change', function () { API.call('smart.config', { auto_stock: auto.checked }).then(function (r) { status = r; UI.toast(L('Save ho gaya', 'Saved'), 'ok'); }).catch(function (e) { UI.toast(e.message, 'err'); }); });
      var sh = UI.sheet(L('Photo se bill · Setup', 'Bill from a photo · Setup'), h('div', null, [
        h('div', { class: 'sec', style: { marginTop: 0 } }, [h('span', null, L('1. Photo padhne wali AI (Google Gemini)', '1. The AI that reads photos (Google Gemini)'))]),
        h('div', { class: 'small mute mb' }, L('aistudio.google.com kholo ▸ Get API key ▸ Create API key. Jo key mile wo yahan paste karo. Key server par rehti hai, app ya staff ko nahi dikhti.', 'Open aistudio.google.com ▸ Get API key ▸ Create API key, and paste it here. The key stays on the server; the app and staff never see it.') + (st.used ? ' · ' + L('Is mahine ', 'This month ') + st.used + L(' message padhe', ' messages read') : '')),
        F('Gemini API key', key), b1, b4,
        h('div', { class: 'sec' }, [h('span', null, L('2. Telegram bot (chaaho to)', '2. Telegram bot (optional)'))]),
        h('div', { class: 'small mute mb' }, L('Telegram mein @BotFather kholo ▸ /newbot ▸ name do. Jo token mile wo yahan paste karo. Phir har staff apni Telegram "Jodo" button se jodega.', 'In Telegram open @BotFather ▸ /newbot ▸ give it a name, and paste the token here. Each staff member then links their own Telegram with the Link button.')),
        F('Bot token', tok), b2, b3,
        h('label', { class: 'row small', style: { marginTop: '10px' } }, [pv, h('span', null, L('Telegram par Save se pehle bill ka PREVIEW (PDF) dikhao. Har draft par 2-3 second zyada lagte hain.', 'On Telegram, show a PREVIEW (PDF) of the bill before Save. Adds 2-3 seconds per draft.'))]),
        h('div', { class: 'sec' }, [h('span', null, L('3. Phone stock mein na ho to', '3. When the phone is not in stock'))]),
        h('label', { class: 'row small' }, [auto, h('span', null, L('Bill bana do, phone apne aap stock mein chadhe, purchase rate baad mein (Review mein aayega)', 'Make the bill, add the phone to stock automatically, purchase cost later (goes to Review)'))])]));
    }

    loadStatus(); draw();
    return wrap;
  };
})(window.Screens);
