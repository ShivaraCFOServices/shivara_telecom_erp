/* Screens part 10 (zaroorat par load): Smart kaam hub · Scan se bill · Smart Purchase · Stock ginti · Poochho / likho · Seekha hua */
(function (S) {
  var h = UI.h, icon = UI.icon, money = UI.money, L = window.L, K = S.kit;
  var F = K.F, inp = K.inp, sel = K.sel, run = K.run, row = K.row, tag = K.tag, page = K.page, fail = K.fail;
  function notes(res) {
    var out = [];
    if (res.missing && res.missing.length) out.push(h('div', { class: 'note red small mt' }, [h('div', { class: 'b' }, L('Ye bata do', 'Still needed')), res.missing.map(function (x) { return h('div', null, '• ' + x); })]));
    if (res.warnings && res.warnings.length) out.push(h('div', { class: 'note small mt' }, [h('div', { class: 'b' }, L('Ek baar dekh lo', 'Please check')), res.warnings.map(function (x) { return h('div', null, '• ' + x); })]));
    return out;
  }
  function line(k, v) { return h('div', { class: 'dr-row' }, [h('div', { class: 'dr-k' }, k), h('div', { class: 'dr-v' }, v)]); }

  // ───────────────────────── hub ─────────────────────────
  S.auto = function () {
    var pg = page(L('Smart kaam', 'Smart tools', 'स्मार्ट काम'), L('kam likhna, zyada kaam', 'less typing, more done'), '#/more');
    var items = [], add = function (ok, href, ic, title, sub) { if (ok) items.push(row(title, sub, null, { href: href, avatar: icon(ic, 18) })); };
    add(API.on('scan') && API.on('smart') && API.can('sale'), '#/scan', 'scan', L('Scan se bill', 'Scan to bill', 'स्कैन से बिल'), L('dabbe ka barcode dikhao, bill taiyaar', 'show the box barcode, the bill is ready'));
    add(API.on('smart') && API.can('sale'), '#/smart', 'camera', L('Photo / chat se bill', 'Bill from a photo or chat', 'फ़ोटो / चैट से बिल'), L('photo, apne shabd, bol kar · Telegram', 'photo, your words, voice · Telegram'));
    add(API.on('ask'), '#/ask', 'chart', L('Poochho / likho', 'Ask / type', 'पूछो / लिखो'), L('"chai 120 cash" · "is mahine vivo kitne bike" · "bill cancel kaise"', '"tea 120 cash" · "vivo sold this month" · "how to cancel a bill"'));
    add(API.on('auto_buy') && API.can('purchase'), '#/buy', 'box', L('Smart Purchase', 'Smart Purchase', 'स्मार्ट ख़रीद'), L('supplier ke bill ki photo / PDF / QR se', 'from the supplier bill photo / PDF / QR'));
    add(API.on('stock_audit') && API.can('stock'), '#/audit', 'check', L('Stock ginti', 'Stock count', 'स्टॉक गिनती'), L('saare dabbe scan karo: kya kam, kya zyada', 'scan every box: what is short, what is extra'));
    add(API.on('auto_money') && API.can('accounts'), '#/bank', 'bank', L('Bank statement milao', 'Match bank statement', 'बैंक स्टेटमेंट मिलाओ'), L('Excel / CSV / PDF / photo', 'Excel / CSV / PDF / photo'));
    add(API.on('auto_money') && API.can('gst'), '#/twob', 'check', L('2B milao', 'Match 2B', '2B मिलाओ'), L('portal ki file daalo, tick apne aap', 'drop the portal file, bills get ticked'));
    add(API.on('uploads'), '#/upload', 'plus', L('Upload (kuch bhi)', 'Upload anything', 'अपलोड'), L('purani Excel · price list · scheme circular · GST certificate · IMEI list', 'old Excel · price list · scheme circular · GST certificate · IMEI list'));
    add(API.on('reminders'), '#/remind', 'clock', L('Yaad dilana', 'Reminders', 'याद दिलाना'), L('lena-dena · cash · har mahine ke expense · purana stock', 'dues · cash · monthly expenses · old stock'));
    add(API.on('memory'), '#/memory', 'check', L('Seekha hua', 'What it has learned', 'सीखा हुआ'), L('kya yaad hai · AI kitni baar lagi', 'what is remembered · how often AI was used'));
    pg.set([h('div', { class: 'list' }, items), h('div', { class: 'xs mute mt center' }, L('Jo yahan nahi dikh raha wo More ▸ Suvidha se chalu hota hai.', 'Anything missing here is switched on in More ▸ Features.'))]);
    return pg.wrap;
  };

  // ───────────────────────── Smart Purchase ─────────────────────────
  var buy = { res: null };
  S.buy = function () {
    var pg = page(L('Smart Purchase', 'Smart Purchase', 'स्मार्ट ख़रीद'), L('bill ki photo / PDF / QR → draft → Save', 'bill photo / PDF / QR → draft → Save'), '#/home');
    var body = h('div');
    function read(payload, btn) {
      if (buy.res && buy.res.draft) payload.draft = buy.res.draft;
      var p = API.call('auto.buyRead', payload).then(function (r) { buy.res = r; draw(); });
      if (btn) run(btn, p); else p.catch(function (e) { UI.toast(e.message, 'err', 7000); });
    }
    function check() { return API.call('auto.buyCheck', { draft: buy.res.draft }).then(function (r) { buy.res = r; draw(); }).catch(function (e) { UI.toast(e.message, 'err', 6000); }); }
    function scanQr() { Tools.scanner({ title: L('e-invoice QR', 'e-invoice QR'), hint: L('GST bill par chhapa bada QR dikhao', 'Show the large QR printed on the GST invoice'), want: 'qr', once: true, onClose: function (g) { var q = (g[0] || [])[0]; if (q) read({ qr: q }); } }); }
    function scanImei(l) {
      Tools.scanner({ title: (l.item_name || l.name) + ' · IMEI', hint: l.qty + L(' dabbe ek ek karke dikhao', ' boxes, one at a time'), want: 'imei',
        onGroup: function (codes) { var im = Tools.imeisIn(codes)[0]; if (!im) return false; if (l.imeis.indexOf(im) >= 0) return { text: im + L(' pehle aa chuka', ' already scanned'), bad: true }; l.imeis.push(im); return im + '  (' + l.imeis.length + '/' + l.qty + ')'; },
        onClose: function () { check(); } });
    }
    function headSheet() {
      var d = buy.res.draft, name = inp(d.supplier.name), gst = inp(d.supplier.gstin, { maxlength: 15, style: { textTransform: 'uppercase' } }), no = inp(d.bill_no), dt = K.dateInp(d.bill_date), type = sel([['GST', L('GST bill', 'GST bill')], ['NoGST', L('Bina GST', 'No GST')]], d.type);
      UI.sheet(L('Bill ki details', 'Bill details'), h('div', null, [F(L('Supplier', 'Supplier'), name), F('GSTIN', gst), h('div', { class: 'row' }, [F(L('Bill no.', 'Bill no.'), no), F(L('Bill date', 'Bill date'), dt)]), F(L('Kaisa bill', 'Bill type'), type),
        h('button', { class: 'btn gold mt', onClick: function () { d.supplier = { name: name.value.trim(), gstin: gst.value.trim().toUpperCase(), party_id: '' }; d.bill_no = no.value.trim(); d.bill_date = dt.value; d.type = type.value; UI.closeAllSheets(); check(); } }, L('Theek hai', 'OK'))]));
    }
    function lineSheet(l, isNew) {
      var d = buy.res.draft, vs = ((API.state.masters || {}).variants || []);
      var q = inp('', { placeholder: L('Item dhoondho: name likho', 'Find the item: type its name') }), pickId = l.variant_id || '', picked = h('div', { class: 'small b mt' }, l.item_name || ''), res = h('div', { class: 'list', style: { maxHeight: '180px', overflow: 'auto' } });
      q.addEventListener('input', function () { var k = q.value.toLowerCase().replace(/[^a-z0-9]/g, ''); res.innerHTML = ''; if (k.length < 2) return; vs.filter(function (v) { return v.full_name.toLowerCase().replace(/[^a-z0-9]/g, '').indexOf(k) >= 0; }).slice(0, 12).forEach(function (v) { res.appendChild(row(v.full_name, null, null, { onClick: function () { pickId = v.id; picked.textContent = '✓ ' + v.full_name; res.innerHTML = ''; q.value = ''; } })); }); });
      var qty = inp(l.qty || 1, { inputmode: 'numeric' }), rate = inp(l.rate || '', { inputmode: 'decimal' }), gst = inp(l.gst_rate === '' || l.gst_rate === undefined ? '' : l.gst_rate, { inputmode: 'decimal', placeholder: '18' }), nm = inp(l.name), ims = h('textarea', { rows: 3, placeholder: L('IMEI: ek line mein ek (ya Scan dabao)', 'IMEIs: one per line (or use Scan)') }, (l.imeis || []).join('\n'));
      UI.sheet(isNew ? L('Nayi line', 'New line') : L('Line badlo', 'Edit line'), h('div', null, [F(L('Bill par likha name', 'Name on the bill'), nm), F(L('Hamara item', 'Our item'), q), res, picked,
        h('div', { class: 'row' }, [F('Qty', qty), F(L('Rate (GST se pehle) ₹', 'Rate (before GST) ₹'), rate), F('GST %', gst)]), F('IMEI', ims),
        h('button', { class: 'btn gold mt', onClick: function () { l.name = nm.value.trim(); l.variant_id = pickId; l.picked = !!pickId; l.qty = UI.num(qty.value) || 1; l.rate = UI.num(rate.value); l.gst_rate = gst.value === '' ? '' : UI.num(gst.value); l.imeis = (ims.value.match(/\d{15}/g) || []); if (isNew) d.lines.push(l); UI.closeAllSheets(); check(); } }, L('Theek hai', 'OK')),
        isNew ? null : h('button', { class: 'chat-link', onClick: function () { d.lines.splice(d.lines.indexOf(l), 1); UI.closeAllSheets(); check(); } }, L('Ye line hatao', 'Remove this line'))]));
    }
    function draw() {
      body.innerHTML = '';
      var up = Tools.uploadBtn(L('Bill ki photo / PDF', 'Bill photo / PDF'), function (r, btn) { if (!r.images.length) { UI.toast(L('Photo ya PDF chunein', 'Choose a photo or PDF'), 'err'); return; } read({ images: r.images }, btn); }, { accept: 'image/*,.pdf' });
      var qr = Tools.canScan() ? h('button', { class: 'btn ghost', onClick: scanQr }, [icon('scan', 20), L('e-invoice QR scan', 'Scan e-invoice QR')]) : null;
      body.appendChild(h('div', { class: 'grid2 mb' }, [up, qr]));
      if (!buy.res) {
        body.appendChild(h('div', { class: 'card', style: { padding: '16px' } }, [h('div', { class: 'b' }, L('Aise chalta hai', 'How it works')),
          h('div', { class: 'small mute mt' }, L('1. Supplier ke bill ki photo lo ya PDF daalo. Supplier, bill no., item, rate apne aap bharenge.', '1. Take a photo of the supplier bill or drop the PDF. Supplier, bill no., items and rates fill in.')),
          h('div', { class: 'small mute' }, L('2. GST bill par bada QR ho to use scan karo: supplier ka GSTIN, bill no., date, total bina AI ke.', '2. If the GST bill has the large QR, scan it: supplier GSTIN, bill no., date and total without AI.')),
          h('div', { class: 'small mute' }, L('3. Har line ke saamne "IMEI scan" dabakar dabbe ek ek karke dikhao.', '3. Tap "Scan IMEIs" on each line and show the boxes one by one.')),
          h('div', { class: 'small mute' }, L('4. Sab sahi ho to Save. Agli baar isi supplier ke wahi name apne aap sahi item par lagenge.', '4. Save when it looks right. Next time the same names from this supplier map by themselves.')),
          h('button', { class: 'chat-link', onClick: function () { buy.res = { draft: { type: 'GST', supplier: {}, lines: [], bill_no: '', bill_date: UI.today(), via: 'rule' }, missing: [], warnings: [] }; headSheet(); } }, L('Haath se shuru karo', 'Start by hand'))]));
        return;
      }
      var r = buy.res, d = r.draft, kids = [h('div', { class: 'dr-h' }, [L('Purchase ka draft', 'Purchase draft'), ' ', Tools.viaTag(r.via)])];
      kids.push(h('div', { onClick: headSheet, style: { cursor: 'pointer' } }, [line(L('Supplier', 'Supplier'), [h('div', { class: 'b' }, d.supplier.name || '—'), d.supplier.gstin ? h('div', { class: 'xs mute' }, 'GSTIN ' + d.supplier.gstin) : null]), line(L('Bill', 'Bill'), (d.bill_no || '—') + ' · ' + UI.fdate(d.bill_date) + ' · ' + (d.type === 'GST' ? 'GST' : L('Bina GST', 'No GST')) + '  ✎')]));
      (d.lines || []).forEach(function (l) {
        var need = l.serial && l.imeis.length !== l.qty;
        kids.push(h('div', { class: 'dr-row', style: { alignItems: 'flex-start' } }, [h('div', { class: 'dr-v grow' }, [
          h('div', { class: 'b' }, l.item_name || L('item chunna hai', 'pick the item')), l.name && l.name !== l.item_name ? h('div', { class: 'xs mute' }, L('bill par: ', 'on bill: ') + l.name) : null,
          h('div', { class: 'small' }, l.qty + ' × ' + money(l.rate) + (l.gst_rate ? ' + ' + l.gst_rate + '% GST' : '')),
          l.serial ? h('div', { class: 'xs' }, [tag('IMEI ' + l.imeis.length + '/' + l.qty, need ? 'y' : 'g'), l.new_item ? [' ', tag(L('naya item', 'new item'), 'y')] : null]) : null,
          h('div', { class: 'row mt', style: { gap: '8px' } }, [l.serial && Tools.canScan() ? h('button', { class: 'pillbtn', onClick: function () { scanImei(l); } }, L('IMEI scan', 'Scan IMEIs')) : null, h('button', { class: 'pillbtn', onClick: function () { lineSheet(l); } }, L('Badlo', 'Edit'))])])]));
      });
      kids.push(h('button', { class: 'chat-link', onClick: function () { lineSheet({ name: '', qty: 1, rate: 0, gst_rate: '', imeis: [], item: {} }, true); } }, L('+ line jodo', '+ add a line')));
      kids.push(line(L('Total', 'Total'), [h('span', { style: { fontSize: '20px', fontWeight: 800 } }, money(d.total, true)), d.tax ? h('span', { class: 'xs mute' }, ' · GST ' + money(d.tax)) : null]));
      kids = kids.concat(notes(r));
      var save = h('button', { class: 'btn gold mt', disabled: !r.ready, onClick: function () { run(save, API.call('auto.buySave', { draft: d }), null, function (o) { buy.res = null; API.invalidateMasters(); body.innerHTML = ''; body.appendChild(h('div', { class: 'card dr' }, [h('div', { class: 'b', style: { fontSize: '17px' } }, '✓ ' + o.purchase.pur_no + L(' chadh gayi', ' saved')), h('div', { class: 'small mute' }, o.units + L(' phone stock mein', ' phones in stock') + ' · ' + money(o.purchase.total, true) + (o.adopted ? ' · ' + o.adopted + L(' pehle bike phone ki purchase jud gayi', ' already-sold phones matched') : '')), h('div', { class: 'grid2 mt' }, [h('button', { class: 'btn black', onClick: function () { draw(); } }, L('Agla bill', 'Next bill')), h('a', { class: 'btn ghost', href: '#/purchases' }, L('Purchases list', 'Purchases'))])])); }); } }, [icon('check', 20), L('Save · purchase chadhao', 'Save · record the purchase')]);
      kids.push(save, h('button', { class: 'chat-link', onClick: function () { buy.res = null; draw(); } }, L('Ye draft chhodo', 'Drop this draft')));
      body.appendChild(h('div', { class: 'card dr' }, kids));
    }
    pg.set([body]); draw();
    return pg.wrap;
  };

  // ───────────────────────── Stock ginti ─────────────────────────
  var aud = { imeis: [] };
  S.audit = function () {
    var pg = page(L('Stock ginti', 'Stock count', 'स्टॉक गिनती'), L('saare dabbe scan karo', 'scan every box'), '#/auto'), body = h('div');
    function start() { Tools.scanner({ title: L('Stock ginti', 'Stock count'), hint: L('Ek ek dabba dikhate jao. Beep = gin liya.', 'Show the boxes one by one. Beep = counted.'), want: 'imei', onGroup: function (codes) { var im = Tools.imeisIn(codes); if (!im.length) return false; im.forEach(function (x) { if (aud.imeis.indexOf(x) < 0) aud.imeis.push(x); }); return im[0] + '  ·  ' + aud.imeis.length; }, onClose: function () { compare(); } }); }
    function compare(save, btn) {
      var p = API.call('auto.audit', { imeis: aud.imeis, save: !!save }).then(function (r) { draw(r); if (save) { UI.toast(L('Ginti save ho gayi', 'Count saved'), 'ok'); aud.imeis = []; } });
      if (btn) run(btn, p); else p.catch(fail(pg));
    }
    function draw(r) {
      body.innerHTML = '';
      var paste = h('textarea', { rows: 2, placeholder: L('Ya IMEI yahan paste karo (scanner gun / list)', 'Or paste IMEIs here (scanner gun / list)') });
      body.appendChild(h('div', { class: 'grid2 mb' }, [Tools.canScan() ? h('button', { class: 'btn gold', onClick: start }, [icon('scan', 20), aud.imeis.length ? L('Aur scan karo', 'Scan more') : L('Scan shuru', 'Start scanning')]) : null, h('button', { class: 'btn ghost', onClick: function () { (paste.value.match(/\d{15}/g) || []).forEach(function (x) { if (aud.imeis.indexOf(x) < 0) aud.imeis.push(x); }); paste.value = ''; compare(); } }, L('Milao', 'Compare'))]));
      body.appendChild(paste);
      if (!r) { body.appendChild(h('div', { class: 'note small mt' }, L('Shop ke saare phone ke dabbe scan karo. Software batayega kaunsa phone software mein hai par shop mein nahi mila (kam), aur kaunsa shop mein hai par software mein nahi (zyada).', 'Scan every phone box in the shop. The software shows which phones are in the books but not found (short), and which are in the shop but not in the books (extra).'))); return; }
      body.appendChild(h('div', { class: 'grid2 mt' }, [K.stat(L('Software mein', 'In the books'), r.expected + ' pcs'), K.stat(L('Scan hue', 'Scanned'), r.scanned + ' pcs', null, r.scanned === r.expected ? 'green' : '')]));
      body.appendChild(h('div', { class: 'sec' }, [h('span', null, L('Kam (mile nahi)', 'Short (not found)') + ' · ' + r.missing.length), r.missing_value && API.can('reports') ? h('span', { class: 'redc' }, money(r.missing_value)) : null]));
      body.appendChild(h('div', { class: 'list' }, r.missing.length ? r.missing.map(function (m) { return row(m.name, 'IMEI ' + m.imei, m.days + L(' din', ' d')); }) : [h('div', { class: 'empty small' }, aud.imeis.length ? L('Sab mil gaye ✓', 'All found ✓') : L('Abhi kuch scan nahi hua', 'Nothing scanned yet'))]));
      if (r.extra.length) { body.appendChild(h('div', { class: 'sec' }, [h('span', null, L('Zyada (software mein nahi)', 'Extra (not in the books)') + ' · ' + r.extra.length)])); body.appendChild(h('div', { class: 'list' }, r.extra.map(function (m) { return row(m.name || 'IMEI ' + m.imei, (m.name ? 'IMEI ' + m.imei + ' · ' : '') + m.why); }))); }
      if (aud.imeis.length && API.can('stock')) { var sv = h('button', { class: 'btn black mt', onClick: function () { UI.confirm(L('Ginti poori ho gayi? Save karne par owner ko fark ka message jayega.', 'Finished counting? Saving sends the difference to the owner.')).then(function (ok) { if (ok) compare(true, sv); }); } }, L('Ginti poori · Save', 'Finish count · Save')); body.appendChild(sv); body.appendChild(h('button', { class: 'chat-link', onClick: function () { aud.imeis = []; draw(); } }, L('Dobara shuru se', 'Start over'))); }
    }
    pg.set([body]); if (aud.imeis.length) compare(); else draw();
    return pg.wrap;
  };

  // ───────────────────────── Poochho / likho ─────────────────────────
  var chat = { msgs: [], draft: null, busy: false };
  S.ask = function (params) {
    var wrap = h('div'); wrap.appendChild(UI.topbar(L('Poochho / likho', 'Ask / type', 'पूछो / लिखो'), L('expense · sawaal · madad', 'expenses · questions · help'), { back: '#/home' }));
    var thread = h('div', { class: 'chat' }); wrap.appendChild(h('div', { class: 'content', style: { paddingBottom: '150px' } }, [thread]));
    var ta = h('textarea', { rows: 1, class: 'chat-ta', placeholder: L('chai 120 cash · is mahine vivo kitne bike…', 'tea 120 cash · vivo sold this month…') }), picked = [], thumbs = h('div', { class: 'chat-thumbs' });
    var sendBtn = h('button', { class: 'chat-send', 'aria-label': 'Send', onClick: function () { send(); } }, icon('chev', 22));
    var cam = Tools.uploadBtn('', function (r) { r.images.slice(0, 2).forEach(function (im, i) { picked.push({ image: im, thumb: r.thumbs[i] }); }); drawThumbs(); }, { accept: 'image/*,.pdf', cls: '' }); cam.className = 'chat-cam'; cam.innerHTML = ''; cam.appendChild(icon('plus', 22)); cam.title = L('Expense ke bill ki photo', 'Photo of an expense bill');
    var mic = Tools.micBtn(ta);
    ta.addEventListener('input', function () { ta.style.height = 'auto'; ta.style.height = Math.min(120, ta.scrollHeight) + 'px'; });
    ta.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && window.innerWidth > 800) { e.preventDefault(); send(); } });
    function drawThumbs() { thumbs.innerHTML = ''; picked.forEach(function (p, i) { thumbs.appendChild(h('div', { class: 'chat-thumb' }, [p.thumb ? h('img', { src: p.thumb }) : h('div', { class: 'xs center', style: { padding: '14px 4px' } }, 'PDF'), h('button', { onClick: function () { picked.splice(i, 1); drawThumbs(); } }, '×')])); }); }
    wrap.appendChild(h('div', { class: 'footbar col chat-bar' }, [thumbs, h('div', { class: 'row', style: { alignItems: 'flex-end', gap: '8px' } }, [cam, ta, mic, sendBtn])]));
    function eg(t) { return h('button', { class: 'chat-eg', style: { display: 'block', width: '100%', textAlign: 'left', border: 0 }, onClick: function () { ta.value = t; send(); } }, t); }
    function draw() {
      thread.innerHTML = '';
      if (!chat.msgs.length) { thread.appendChild(h('div', { class: 'card', style: { padding: '16px' } }, [h('div', { class: 'b' }, L('Ek hi dabba, teen kaam', 'One box, three jobs')), h('div', { class: 'small mute mt' }, L('Expense likho', 'Record an expense')), eg('chai 120 cash'), eg('bijli 3400 bank'), h('div', { class: 'small mute mt' }, L('Sawaal poochho', 'Ask a question')), eg(L('is mahine vivo kitne bike', 'how many vivo sold this month')), eg(L('sabse zyada udhar kiska hai', 'who owes the most')), eg(L('60 din se pada stock', 'stock older than 60 days')), h('div', { class: 'small mute mt' }, L('Madad lo', 'Get help')), eg(L('bill cancel kaise karu', 'how do I cancel a bill')), h('div', { class: 'xs mute mt' }, L('＋ se expense ke bill ki photo bhi bhej sakte ho. Mic se bol kar bhi.', 'Use ＋ to send a photo of an expense bill. Or speak with the mic.'))])); return; }
      var last = -1; chat.msgs.forEach(function (m, i) { if (m.res && m.res.kind === 'expense') last = i; });
      chat.msgs.forEach(function (m, i) {
        if (m.who === 'me') thread.appendChild(h('div', { class: 'bub me' }, m.text || '📎'));
        else if (m.typing) thread.appendChild(h('div', { class: 'bub bot' }, [h('span', { class: 'spin' })]));
        else if (m.res && m.res.kind === 'expense') thread.appendChild(expCard(m.res, i === last && !!chat.draft));
        else if (m.res && m.res.kind === 'answer') thread.appendChild(ansCard(m.res));
        else thread.appendChild(h('div', { class: 'bub bot' + (m.err ? ' err' : '') }, [h('div', null, m.text), m.link ? h('a', { class: 'pillbtn', style: { display: 'inline-block', marginTop: '8px' }, href: m.link }, L('Wahan le chalo →', 'Take me there →')) : null, m.learn ? thumbsUp(m) : null]));
      });
      setTimeout(function () { window.scrollTo(0, document.body.scrollHeight); }, 30);
    }
    function thumbsUp(m) { if (!m.ask_key || !m.learn) return null; var b = h('button', { class: 'chat-link', onClick: function () { API.call('auto.askLearn', { ask_key: m.ask_key, learn: m.learn }).then(function () { b.textContent = L('✓ yaad kar liya, agli baar bina AI', '✓ remembered, no AI next time'); b.disabled = true; }); } }, L('👍 Sahi jawab (yaad rakho)', '👍 Right answer (remember it)')); return b; }
    function ansCard(r) {
      return h('div', { class: 'card dr' }, [h('div', { class: 'dr-h' }, [r.title, ' ', Tools.viaTag(r.via)]), h('div', { style: { fontSize: '24px', fontWeight: 800 } }, r.big), r.sub ? h('div', { class: 'small mute' }, r.sub) : null,
        r.rows && r.rows.length ? h('div', { class: 'list mt' }, r.rows.map(function (x) { return row(x.k, x.s || null, x.v); })) : null,
        r.link ? h('a', { class: 'chat-link', href: r.link }, L('Poori report →', 'Full report →')) : null, thumbsUp(r)]);
    }
    function expCard(r, live) {
      var d = r.draft, kids = [h('div', { class: 'dr-h' }, [L('Expense ka draft', 'Expense draft'), ' ', Tools.viaTag(r.via)]), line(L('Kis cheez ka', 'Head'), [h('span', { class: 'b' }, d.head || '—'), d.new_head ? [' ', tag(L('naya head', 'new head'), 'y')] : null]), line(L('Kitna', 'Amount'), h('span', { style: { fontSize: '20px', fontWeight: 800 } }, money(d.amount, true))), line(L('Kahan se', 'Paid from'), d.from || '—'), d.notes ? line(L('Note', 'Note'), d.notes) : null].concat(notes(r));
      if (live) { var sv = h('button', { class: 'btn gold mt', disabled: !r.ready, onClick: function () { run(sv, API.call('auto.saySave', { draft: chat.draft }), null, function (o) { chat.draft = null; chat.msgs.push({ who: 'bot', text: o.text }); draw(); }); } }, [icon('check', 20), 'Save']); kids.push(sv, h('div', { class: 'xs mute mt' }, L('Galat ho to seedha likho: "bank se", "150 karo", "head courier".', 'To fix, just type: "from bank", "make it 150", "head courier".')), h('button', { class: 'chat-link', onClick: function () { chat.draft = null; chat.msgs.push({ who: 'bot', text: L('Chhod diya.', 'Dropped.') }); draw(); } }, L('Chhodo', 'Drop'))); }
      return h('div', { class: 'card dr' + (live ? '' : ' old') }, kids);
    }
    function send() {
      var text = ta.value.trim(), imgs = picked.map(function (p) { return p.image; });
      if (chat.busy || (!text && !imgs.length)) return;
      chat.busy = true; chat.msgs.push({ who: 'me', text: text }); chat.msgs.push({ who: 'bot', typing: true });
      ta.value = ''; ta.style.height = 'auto'; picked = []; drawThumbs(); draw();
      API.call('auto.say', { text: text, images: imgs, draft: chat.draft }).then(function (r) {
        chat.busy = false; chat.msgs = chat.msgs.filter(function (m) { return !m.typing; });
        if (r.kind === 'expense') { chat.draft = r.draft; chat.msgs.push({ who: 'bot', res: r }); }
        else if (r.kind === 'answer') { chat.draft = null; chat.msgs.push({ who: 'bot', res: r }); }
        else { chat.msgs.push({ who: 'bot', text: r.text, link: r.link, ask_key: r.ask_key, learn: r.learn }); }
        draw();
      }).catch(function (e) { chat.busy = false; chat.msgs = chat.msgs.filter(function (m) { return !m.typing; }); chat.msgs.push({ who: 'bot', err: true, text: e.message }); draw(); });
    }
    draw();
    if (params && params.q) { ta.value = params.q; send(); }
    return wrap;
  };

  // ───────────────────────── Seekha hua ─────────────────────────
  S.memory = function () {
    var pg = page(L('Seekha hua', 'What it has learned', 'सीखा हुआ'), L('AI ek baar, phir software khud', 'AI once, then the software itself'), '#/auto');
    function draw(d) {
      var u = d.usage, tot = u.rule + u.memory + u.ai, pct = tot ? Math.round((u.rule + u.memory) * 100 / tot) : 0, kinds = {}, kids = [];
      kids.push(h('div', { class: 'card', style: { padding: '14px' } }, [h('div', { class: 'xs mute' }, L('Is mahine photo / chat / scan se bani entry', 'Entries made from photo / chat / scan this month')), h('div', { style: { fontSize: '22px', fontWeight: 800 } }, tot + ''),
        h('div', { class: 'small mt' }, [tag(L('seedha ', 'direct ') + u.rule, 'g'), ' ', tag(L('yaad se ', 'memory ') + u.memory, 'g'), ' ', tag('AI ' + u.ai, 'y')]),
        h('div', { class: 'xs mute mt' }, tot ? pct + L('% kaam bina AI ke hua', '% of the work needed no AI') + ' · ' + L('AI ko kul ', 'AI calls in all: ') + u.ai_calls : L('Abhi shuruaat hai. Jaise jaise bill banenge, software seekhta jayega.', 'Just getting started. The software learns as bills are made.'))]));
      if (!d.on) kids.push(h('div', { class: 'note red small mt' }, L('"Seekha hua" suvidha band hai (More ▸ Suvidha). Band rahegi to har baar AI lagegi.', 'The memory feature is off (More ▸ Features). While off, AI is used every time.')));
      kids.push(h('div', { class: 'note small mt' }, d.shared_on ? L('Product ki details (dabbe ka barcode → model, IMEI ke 8 ank → model) sab dukaanon mein saanjhi hai, taaki naya model ek baar seekhne par sabko mil jaaye. Aapke customer, rate, supplier, shabd, bank ki line: ye sirf aapki shop mein rehte hain, kisi aur ko kabhi nahi dikhte.', 'Product facts (box barcode → model, first 8 IMEI digits → model) are shared across shops, so a new model learned once helps everyone. Your customers, prices, suppliers, words and bank lines stay only in your shop and are never shown to anyone else.') : L('Saanjhi product yaad band hai: aapki shop sirf apna seekha hua use karti hai.', 'Shared product memory is off: your shop uses only what it learned itself.')));
      d.rows.forEach(function (r) { (kinds[r.kind] = kinds[r.kind] || []).push(r); });
      Object.keys(d.kinds).forEach(function (k) {
        var list = kinds[k]; if (!list) return;
        kids.push(h('div', { class: 'sec' }, [h('span', null, d.kinds[k] + ' · ' + list.length), list[0].shared ? h('span', { class: 'xs mute' }, L('saanjhi', 'shared')) : h('span', { class: 'xs mute' }, L('sirf aapki', 'yours only'))]));
        kids.push(h('div', { class: 'list' }, list.slice(0, 60).map(function (r) {
          var del = API.can('settings') ? h('button', { class: 'pillbtn', onClick: function (e) { e.stopPropagation(); UI.confirm(L('Ye yaad hata dein? Agli baar ye cheez dobara seekhni padegi.', 'Forget this? It will have to be learned again.')).then(function (ok) { if (ok) API.call('memory.remove', { id: r.id }).then(draw).catch(fail(pg)); }); } }, '×') : null;
          return row(r.key + '  →  ' + r.text, r.hits + L(' baar kaam aaya', ' uses') + (r.source === 'ai' ? ' · ' + L('AI se seekha', 'learned from AI') : ''), del);
        })));
      });
      if (!d.rows.length) kids.push(h('div', { class: 'empty small' }, L('Abhi kuch nahi seekha. Pehla bill photo / scan se banao.', 'Nothing learned yet. Make the first bill from a photo or scan.')));
      pg.set(kids);
    }
    API.call('memory.list', {}).then(draw).catch(fail(pg));
    return pg.wrap;
  };
})(window.Screens);
