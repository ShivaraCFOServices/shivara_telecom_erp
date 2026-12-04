/* Screens part 11 (zaroorat par load): Bank statement · 2B · Upload (kuch bhi) · Yaad dilana */
(function (S) {
  var h = UI.h, icon = UI.icon, money = UI.money, L = window.L, K = S.kit;
  var F = K.F, inp = K.inp, sel = K.sel, run = K.run, row = K.row, tag = K.tag, page = K.page, fail = K.fail;
  function filesNote() { return h('div', { class: 'xs mute center mt' }, L('Chalti hain: Excel (.xlsx), CSV, PDF, photo. Excel / CSV phone mein hi khulti hai (AI nahi lagti); PDF aur photo AI padhti hai.', 'Accepted: Excel (.xlsx), CSV, PDF, photos. Excel / CSV are read on the phone (no AI); PDFs and photos are read by AI.')); }
  function payload(r, sheetHint) {
    if (r.sheets && sheetHint) { var n = Object.keys(r.sheets).filter(function (k) { return sheetHint.test(k) && r.sheets[k].length; })[0]; if (n) return { table: r.sheets[n] }; }
    if (r.table && r.table.length) return { table: r.table.slice(0, 3000) };
    if (r.json) return { json: r.json };
    if (r.images.length) return { images: r.images };
    return null;
  }

  // ───────────────────────── Bank statement ─────────────────────────
  S.bank = function () {
    var pg = page(L('Bank statement milao', 'Match bank statement', 'बैंक स्टेटमेंट मिलाओ'), L('jo entry hai wo tick, jo nahi wo yahin se', 'tick what exists, enter the rest here'), '#/auto'), body = h('div'), last = null, bankId = '';
    var heads = [], parties = K.parties();
    function load(pl, btn) { last = pl; pl.ledger_id = bankId || undefined; run(btn || h('button'), API.call('auto.bankRead', pl), null, draw); }
    function start() {
      body.innerHTML = '';
      body.appendChild(Tools.uploadBtn(L('Statement ki file daalo', 'Add the statement file'), function (r, btn) { var pl = payload(r); if (!pl || pl.json) { UI.toast(L('Statement ki Excel / CSV / PDF / photo chunein', 'Choose the statement as Excel / CSV / PDF / photo'), 'err'); return; } load(pl, btn); }));
      body.appendChild(filesNote());
      body.appendChild(h('div', { class: 'note small mt' }, L('Net banking se statement Excel ya CSV mein download karo, wahi sabse saaf padhi jaati hai. Jo line hamari kisi entry se mil jaaye wo apne aap tick. Jo na mile uske liye batao kya hai (expense / party / cash); agli baar wahi name aaye to software khud bata dega.', 'Download the statement as Excel or CSV from net banking: it reads best. Lines that match an existing entry are ticked. For the rest say what it is (expense / party / cash); next time the same name comes, the software suggests it.')));
    }
    function draw(d) {
      body.innerHTML = ''; heads = d.heads; bankId = d.ledger_id;
      if (d.banks.length > 1) { var bs = sel(d.banks.map(function (b) { return [b.id, b.name]; }), d.ledger_id); bs.addEventListener('change', function () { bankId = bs.value; load(last); }); body.appendChild(F(L('Kaunsa bank account', 'Which bank account'), bs)); }
      body.appendChild(h('div', { class: 'grid2' }, [K.stat(L('Mil gayi', 'Matched'), d.counts.matched + ' / ' + d.counts.all, d.counts.done ? d.counts.done + L(' pehle ho chuki', ' done earlier') : null, 'green'), K.stat(L('Nayi (entry nahi hai)', 'New (no entry)'), d.counts.fresh + '', null, d.counts.fresh ? 'redc' : '')]));
      body.appendChild(h('div', { class: 'xs mute mt' }, [d.ledger, ' ', Tools.viaTag(d.via)]));
      var fresh = d.lines.filter(function (l) { return l.status === 'new'; }), matched = d.lines.filter(function (l) { return l.status === 'matched'; });
      if (fresh.length) body.appendChild(h('div', { class: 'sec' }, [h('span', null, L('Ye kya hai? batao', 'What are these?'))]));
      fresh.forEach(function (l) {
        var sg = l.suggest || {}, out = l.amount < 0;
        l.action = sg.action || 'ignore'; l.ledger_id = sg.ledger_id || ''; l.party_id = sg.party_id || '';
        var opts = [['ignore', L('Abhi chhodo', 'Skip for now')]]; if (out) opts.push(['expense', L('Expense', 'Expense')]); opts.push(['party', out ? L('Party ko diya', 'Paid to a party') : L('Party se aaya', 'Received from a party')], ['cash', out ? L('Cash nikala', 'Cash withdrawn') : L('Cash jama kiya', 'Cash deposited')]);
        var act = sel(opts, l.action), extra = h('div', { style: { marginTop: '6px' } });
        function drawExtra() {
          extra.innerHTML = '';
          if (l.action === 'expense') { var hs = sel([['', L('Head chunein', 'Choose a head')]].concat(heads.map(function (x) { return [x.id, x.name]; })).concat([['__new', L('+ naya head', '+ new head')]]), l.ledger_id), nw = inp('', { placeholder: L('Naye head ka name', 'New head name'), class: 'hide' }); hs.addEventListener('change', function () { l.ledger_id = hs.value === '__new' ? '' : hs.value; nw.classList.toggle('hide', hs.value !== '__new'); }); nw.addEventListener('input', function () { l.head = nw.value.trim(); }); extra.appendChild(hs); extra.appendChild(nw); }
          else if (l.action === 'party') { var ps = sel([['', L('Party chunein', 'Choose a party')]].concat(parties.map(function (p) { return [p.id, p.name]; })), l.party_id); ps.addEventListener('change', function () { l.party_id = ps.value; }); extra.appendChild(ps); }
        }
        act.addEventListener('change', function () { l.action = act.value; drawExtra(); }); drawExtra();
        body.appendChild(h('div', { class: 'card', style: { padding: '12px', marginBottom: '8px' } }, [h('div', { style: { display: 'flex', gap: '8px' } }, [h('div', { class: 'grow' }, [h('div', { class: 'small b' }, l.narration), h('div', { class: 'xs mute' }, UI.fdate(l.date) + (sg.name ? ' · ' + L('sujhaav: ', 'suggested: ') + sg.name : ''))]), h('div', { class: 'b ' + (out ? 'redc' : 'green') }, (out ? '− ' : '+ ') + money(Math.abs(l.amount), true))]), h('div', { style: { marginTop: '8px' } }, act), extra]));
      });
      if (matched.length) { body.appendChild(h('div', { class: 'sec' }, [h('span', null, L('Mil gayi (tick lagegi)', 'Matched (will be ticked)') + ' · ' + matched.length)])); body.appendChild(h('div', { class: 'list' }, matched.slice(0, 80).map(function (l) { return row(l.narration, UI.fdate(l.date) + ' · ' + l.match, (l.amount < 0 ? '− ' : '+ ') + money(Math.abs(l.amount), true)); }))); }
      if (!fresh.length && !matched.length) body.appendChild(h('div', { class: 'empty small' }, L('Is statement ki saari line pehle ho chuki hain ✓', 'Every line of this statement was already done ✓')));
      else {
        var go = h('button', { class: 'btn gold mt', onClick: function () {
          var lines = matched.map(function (l) { return Object.assign({}, l, { action: 'match' }); }).concat(fresh.filter(function (l) { return l.action !== 'ignore'; }));
          var bad = fresh.filter(function (l) { return (l.action === 'expense' && !l.ledger_id && !l.head) || (l.action === 'party' && !l.party_id); }).length;
          if (bad) { UI.toast(bad + L(' line mein head / party chunna baaki hai', ' lines still need a head / party'), 'err'); return; }
          run(go, API.call('auto.bankApply', { ledger_id: d.ledger_id, sig: d.sig, cols: d.cols, via: d.via, lines: lines }), null, function (r) { API.invalidateMasters(); if (r.errors.length) UI.sheet(L('Kuch line nahi ho payi', 'Some lines failed'), h('div', null, r.errors.map(function (e) { return h('div', { class: 'small' }, '• ' + e); }))); else UI.toast(r.ok + L(' line ho gayi', ' lines done'), 'ok'); load(last); });
        } }, [icon('check', 20), L('Pakka karo', 'Apply')]);
        body.appendChild(go);
      }
      body.appendChild(h('button', { class: 'chat-link', onClick: start }, L('Doosri file', 'Another file')));
    }
    pg.set([body]); start();
    return pg.wrap;
  };

  // ───────────────────────── 2B ─────────────────────────
  S.twob = function () {
    var pg = page(L('2B milao', 'Match 2B', '2B मिलाओ'), L('portal ki file → purchase par tick', 'portal file → tick on purchases'), '#/auto'), body = h('div'), last = null;
    function start() {
      body.innerHTML = '';
      body.appendChild(Tools.uploadBtn(L('2B ki file daalo (JSON / Excel)', 'Add the 2B file (JSON / Excel)'), function (r, btn) { var pl = payload(r, /b2b/i); if (!pl || pl.images) { UI.toast(L('GST portal se 2B ki JSON ya Excel file daalein', 'Use the 2B JSON or Excel file from the GST portal'), 'err'); return; } last = pl; run(btn, API.call('auto.twoB', pl), null, draw); }, { accept: '.json,.xlsx,.csv' }));
      body.appendChild(h('div', { class: 'note small mt' }, L('GST portal ▸ Returns ▸ GSTR-2B ▸ Download ▸ JSON (ya Excel). Wahi file yahan daalo. Supplier ka GSTIN + bill number + amount mila kar tick lagta hai.', 'GST portal ▸ Returns ▸ GSTR-2B ▸ Download ▸ JSON (or Excel). Drop that file here. Bills are ticked by supplier GSTIN + bill number + amount.')));
    }
    function sec(title, rows, fmt, cls) { if (!rows.length) return; body.appendChild(h('div', { class: 'sec' }, [h('span', { class: cls || '' }, title + ' · ' + rows.length)])); body.appendChild(h('div', { class: 'list' }, rows.slice(0, 100).map(fmt))); }
    function draw(d) {
      body.innerHTML = '';
      body.appendChild(h('div', { class: 'grid2' }, [K.stat(L('2B mein bill', 'Bills in 2B'), d.in_file + ''), K.stat(L('Mil gaye', 'Matched'), d.ok.length + '', d.to_tick ? d.to_tick + L(' par tick lagna hai', ' to tick') : L('sab par tick hai', 'all ticked'), 'green')]));
      if (d.to_tick) { var b = h('button', { class: 'btn gold mt', onClick: function () { run(b, API.call('auto.twoB', Object.assign({ apply: true }, last)), function (r) { return r.applied + L(' bill par tick lag gaya', ' bills ticked'); }, draw); } }, [icon('check', 20), d.to_tick + L(' bill par tick lagao', ' bills: tick them')]); body.appendChild(b); }
      sec(L('Amount alag hai (dekho)', 'Amount differs (check)'), d.diff, function (r) { return row(r.supplier + ' · ' + r.no, r.pur_no + ' · 2B ' + money(r.total_2b, true) + L(' · hamare paas ', ' · ours ') + money(r.total, true)); }, 'redc');
      sec(L('2B mein hai, hamare paas chadha nahi', 'In 2B, not entered by us'), d.only_2b, function (r) { return row((r.name || r.gstin) + ' · ' + r.no, r.gstin + ' · ' + UI.fdate(r.date), money(r.total, true)); }, 'redc');
      sec(L('Hamare paas hai, 2B mein nahi aaya (supplier ne file nahi kiya)', 'Entered by us, missing from 2B (supplier has not filed)'), d.only_books, function (r) { return row(r.supplier + ' · ' + r.no, r.pur_no + ' · ' + UI.fdate(r.date), money(r.total, true)); });
      sec(L('Mil gaye', 'Matched'), d.ok, function (r) { return row(r.supplier + ' · ' + r.no, r.pur_no, r.already ? '✓' : ''); });
      body.appendChild(h('button', { class: 'chat-link', onClick: start }, L('Doosri file', 'Another file')));
    }
    pg.set([body]); start();
    return pg.wrap;
  };

  // ───────────────────────── Upload (kuch bhi) ─────────────────────────
  S.upload = function (params) {
    var pg = page(L('Upload', 'Upload', 'अपलोड'), L('Excel · CSV · PDF · photo', 'Excel · CSV · PDF · photo'), '#/auto'), body = h('div');
    var KINDS = [
      ['import', 'box', L('Purana data (party, item, stock)', 'Old data (parties, items, stock)'), L('kisi bhi software ki Excel / CSV; ya register / list ki photo, PDF', 'Excel / CSV from any software; or a photo / PDF of a register'), API.can('settings')],
      ['pricelist', 'chart', L('Price list / price drop', 'Price list / price drop'), L('naya rate → kis model ka gira, claim taiyaar', 'new rates → which models dropped, claim ready'), API.can('schemes') && API.on('price_drop')],
      ['scheme', 'chart', L('Scheme ka circular', 'Scheme circular'), L('photo / PDF → slab, date, model', 'photo / PDF → slabs, dates, models'), API.can('schemes') && API.on('schemes')],
      ['finance_statement', 'bank', L('Finance company ka statement', 'Finance company statement'), L('kis file ka paisa aaya', 'which deals were paid'), API.on('finance') && API.can('sale')],
      ['imei_list', 'scan', L('IMEI ki list', 'IMEI list'), L('dealer ki bheji photo / Excel / message → bill', 'photo / Excel / message from a dealer → bill'), API.can('sale')],
      ['gst_cert', 'check', L('GST certificate', 'GST certificate'), L('shop ka name, GSTIN, pata apne aap', 'shop name, GSTIN and address fill in'), API.can('settings')]
    ];
    function menu() {
      body.innerHTML = '';
      body.appendChild(h('div', { class: 'list' }, KINDS.filter(function (k) { return k[4]; }).map(function (k) { return row(k[2], k[3], null, { avatar: icon(k[1], 18), onClick: function () { open(k[0]); } }); })));
      body.appendChild(filesNote());
    }
    function back() { return h('button', { class: 'chat-link', onClick: menu }, L('← Wapas', '← Back')); }
    function open(kind) {
      body.innerHTML = '';
      var k = KINDS.filter(function (x) { return x[0] === kind; })[0], out = h('div', { class: 'mt' });
      body.appendChild(h('div', { class: 'b mb' }, k[2]));
      if (kind === 'import') return importUi(out);
      var textBox = kind === 'imei_list' ? h('textarea', { rows: 3, placeholder: L('Ya IMEI wala message yahan paste karo', 'Or paste the message with IMEIs here') }) : null;
      var field = kind === 'pricelist' ? sel([['dealer_price', L('Ye list Dealer Price (DP) ki hai', 'This list is Dealer Price (DP)')], ['sale_price', L('Ye list MOP / sale price ki hai', 'This list is MOP / sale price')]], 'dealer_price') : null;
      var send = function (pl, btn) { pl.kind = kind; if (field) pl.field = field.value; run(btn, API.call('auto.doc', pl), null, function (d) { show(kind, d, out); }); };
      if (field) body.appendChild(field);
      body.appendChild(Tools.uploadBtn(L('File / photo daalo', 'Add a file / photo'), function (r, btn) { var pl = payload(r); if (!pl || pl.json) { UI.toast(L('Excel, CSV, PDF ya photo chunein', 'Choose Excel, CSV, PDF or a photo'), 'err'); return; } send(pl, btn); }, kind === 'gst_cert' || kind === 'scheme' ? { accept: 'image/*,.pdf' } : null));
      if (textBox) { body.appendChild(textBox); var tb = h('button', { class: 'btn ghost mt', onClick: function () { if (textBox.value.trim()) send({ text: textBox.value }, tb); } }, L('Is message se nikaalo', 'Extract from this text')); body.appendChild(tb); }
      body.appendChild(out); body.appendChild(back());
    }
    function show(kind, d, out) {
      out.innerHTML = '';
      var card = function (kids) { out.appendChild(h('div', { class: 'card dr' }, kids)); }, ln = function (k, v) { return h('div', { class: 'dr-row' }, [h('div', { class: 'dr-k' }, k), h('div', { class: 'dr-v' }, v)]); };
      var apply = function (label, draft, done) { var b = h('button', { class: 'btn gold mt', onClick: function () { run(b, API.call('auto.docApply', { kind: kind, draft: typeof draft === 'function' ? draft() : draft }), function (r) { return r.text || 'OK'; }, function (r) { API.invalidateMasters(); if (done) done(r); }); } }, [icon('check', 20), label]); return b; };
      if (kind === 'gst_cert') {
        var un = h('input', { type: 'checkbox', checked: true }), ua = h('input', { type: 'checkbox', checked: true }), g = inp(d.gstin, { maxlength: 15 });
        card([h('div', { class: 'dr-h' }, [L('Certificate se mila', 'Read from the certificate'), ' ', Tools.viaTag(d.via)]), ln('GSTIN', g), d.gstin_ok ? null : h('div', { class: 'note red small' }, L('GSTIN ka check ank mel nahi khata. Certificate se mila kar theek karein.', 'The GSTIN check digit does not match. Correct it from the certificate.')),
          ln(L('Name', 'Name'), [h('label', { class: 'small' }, [un, ' ', d.trade_name]), d.now.shop_name ? h('div', { class: 'xs mute' }, L('abhi: ', 'now: ') + d.now.shop_name) : null]), ln(L('Pata', 'Address'), [h('label', { class: 'small' }, [ua, ' ', d.address])]),
          apply(L('Shop ki details mein bharo', 'Fill into shop details'), function () { return { gstin: g.value.trim().toUpperCase(), trade_name: d.trade_name, address: d.address, use_name: un.checked, use_address: ua.checked }; }, function () { API.state.settings = null; location.hash = '#/settings'; })]);
      } else if (kind === 'scheme') {
        card([h('div', { class: 'dr-h' }, [L('Scheme ka draft', 'Scheme draft'), ' ', Tools.viaTag(d.via)]), ln(L('Name', 'Name'), h('span', { class: 'b' }, d.name)), ln(L('Kaun de raha', 'Given by'), d.party + (d.brand ? ' · ' + d.brand : '')), ln(L('Kab se kab tak', 'Period'), UI.fdate(d.from_date) + ' → ' + (UI.fdate(d.to_date) || '—')), ln(L('Kis par', 'On'), { sellout: L('customer ko bikne par', 'sell-out'), sellin: L('purchase par', 'sell-in'), activation: L('activation par', 'activation') }[d.type]),
          ln(L('Payout', 'Payout'), d.slabs.length ? d.slabs.map(function (s) { return s.min + '+ pcs: ' + money(s.amount) + L(' / phone', ' / phone'); }).join(' · ') : money(d.per_unit) + L(' / phone', ' / phone')), ln(L('Model', 'Models'), d.models.length ? d.models.join(', ') : L('sab', 'all')),
          d.unknown_models.length ? h('div', { class: 'note small mt' }, L('Ye model hamare item mein nahi mile, scheme khol kar jod lena: ', 'These models are not in our items; add them in the scheme: ') + d.unknown_models.join(', ')) : null, d.notes ? h('div', { class: 'xs mute mt' }, '💬 ' + d.notes) : null,
          apply(L('Scheme banao', 'Create the scheme'), d, function (r) { location.hash = r.link; })]);
      } else if (kind === 'pricelist') {
        var sup = K.partySel('Supplier', ''), upd = h('input', { type: 'checkbox', checked: true }), drops = d.rows.filter(function (x) { return x.drop > 0; });
        card([h('div', { class: 'dr-h' }, [L('Price list', 'Price list'), ' ', Tools.viaTag(d.via)]), h('div', { class: 'small' }, d.rows.length + L(' variant mile · ', ' variants found · ') + d.drops + L(' ka rate gira', ' dropped')), d.claim_units ? h('div', { class: 'b green mt' }, L('Claim: ', 'Claim: ') + d.claim_units + ' pcs · ' + money(d.claim_value, true)) : h('div', { class: 'small mute mt' }, L('Gire hue model ka koi phone stock mein nahi hai, claim nahi banega.', 'No stock of the dropped models, so no claim.')),
          h('div', { class: 'list mt' }, d.rows.filter(function (x) { return x.drop > 0 || x.up > 0; }).slice(0, 60).map(function (x) { return row(x.name, money(x.old) + ' → ' + money(x.price) + (x.in_stock ? ' · ' + x.in_stock + L(' stock mein', ' in stock') : ''), h('span', { class: x.drop ? 'redc b' : 'green b' }, (x.drop ? '− ' + money(x.drop) : '+ ' + money(x.up)))); })),
          d.not_found.length ? h('div', { class: 'xs mute mt' }, L('Hamare item mein nahi mile: ', 'Not in our items: ') + d.not_found.slice(0, 12).join(', ')) : null,
          drops.length ? [F(L('Claim kisse (brand / distributor)', 'Claim from (brand / distributor)'), sup), h('label', { class: 'small' }, [upd, ' ', L('Item ke rate bhi naye kar do', 'Also update item prices')]), apply(L('Price drop claim banao', 'Create the price drop claim'), function () { return { rows: drops, party_id: sup.value, date: d.date, update_price: upd.checked, via: d.via }; }, function (r) { if (r.claim) location.hash = '#/claim/' + r.claim.id; })] : null]);
      } else if (kind === 'imei_list') {
        card([h('div', { class: 'dr-h' }, [d.imeis.length + ' IMEI', ' ', Tools.viaTag(d.via)]), h('div', { class: 'small' }, d.in_stock + L(' stock mein hain', ' are in stock') + (d.bad.length ? ' · ' + d.bad.length + L(' ka aakhri ank galat', ' fail the check digit') : '')),
          h('div', { class: 'list mt' }, d.items.slice(0, 80).map(function (x) { return row(x.name || 'IMEI ' + x.imei1, x.name ? 'IMEI ' + x.imei1 : null, x.in_stock ? tag(L('stock mein', 'in stock'), 'g') : tag(x.status || L('stock mein nahi', 'not in stock'), 'y')); })),
          API.on('smart') ? h('button', { class: 'btn gold mt', onClick: function () { var b = this; run(b, API.call('smart.read', { text: '', codes: d.imeis.map(function (x) { return [x]; }) }), null, function (r) { if (r.draft) { S.smartLoad(r); location.hash = '#/smart'; } }); } }, L('In sab ka bill banao', 'Make a bill for these')) : null,
          h('button', { class: 'btn ghost mt', onClick: function () { try { navigator.clipboard.writeText(d.imeis.join('\n')); UI.toast(L('Copy ho gaye. Dealer bill (B2B) ke IMEI box mein paste karo.', 'Copied. Paste into the IMEI box of a dealer (B2B) bill.'), 'ok', 5000); } catch (e) { } } }, L('IMEI copy karo', 'Copy the IMEIs'))]);
      } else if (kind === 'finance_statement') {
        var m = d.match, found = m ? m.rows.filter(function (x) { return x.found; }) : [];
        card([h('div', { class: 'dr-h' }, [d.rows.length + L(' line', ' lines'), ' ', Tools.viaTag(d.via)]), m ? h('div', { class: 'small' }, m.found + ' / ' + m.rows.length + L(' file mili · kul ', ' deals matched · total ') + money(m.total, true)) : null,
          h('div', { class: 'list mt' }, (m ? m.rows : d.rows).slice(0, 80).map(function (x) { return row(x.do_no + (x.bill_no ? ' · ' + x.bill_no : ''), x.found === false ? L('Is DO number ki koi file nahi', 'No deal with this DO number') : (x.cust_name || ''), money(x.amount, true)); })),
          found.length && API.can('accounts') ? (function () { var b = h('button', { class: 'btn gold mt', onClick: function () { run(b, API.call('finance.settle', { items: found.map(function (x) { return { id: x.id, amount: x.amount, utr: x.utr, date: x.date }; }) }), function (r) { return r.settled.length + L(' file band hui', ' deals settled'); }, function () { location.hash = '#/finance'; }); } }, [icon('check', 20), found.length + L(' file ka paisa aa gaya', ' deals: mark received')]); return b; })() : null]);
      }
    }
    // ---- purana data: kisi bhi format ki file ----
    function importUi(out) {
      var state = null;
      body.appendChild(Tools.uploadBtn(L('File / photo daalo', 'Add a file / photo'), function (r, btn) {
        if (r.table && r.table.length) { state = { table: r.table.slice(0, 5000) }; run(btn, API.call('auto.importMap', { table: state.table.slice(0, 60) }), null, mapUi); }
        else if (r.images.length) run(btn, API.call('auto.doc', { kind: 'old_list', images: r.images }), null, listUi);
      }));
      body.appendChild(out); body.appendChild(back());
      function mapUi(m) {
        out.innerHTML = '';
        var names = { Parties: L('Party (customer / supplier)', 'Parties'), Items: L('Item (model, rate)', 'Items'), OpeningStock: L('Stock (IMEI ke saath)', 'Stock (with IMEIs)'), OpeningBalances: L('Opening balance', 'Opening balances') };
        var sh = sel(m.sheets.map(function (s) { return [s, names[s] || s]; }), m.sheet); sh.addEventListener('change', function () { API.call('auto.importMap', { table: state.table.slice(0, 60), sheet: sh.value }).then(mapUi).catch(function (e) { UI.toast(e.message, 'err'); }); });
        var opts = [['-1', '—']].concat(m.headers.map(function (x, i) { return [String(i), x || ('Column ' + (i + 1))]; })), sels = m.columns.map(function (c, i) { return sel(opts, String(m.map[i])); });
        var kids = [h('div', { class: 'dr-h' }, [L('Column ka mel', 'Column mapping'), ' ', Tools.viaTag(m.via)]), F(L('Is file mein kya hai', 'What this file holds'), sh), h('div', { class: 'xs mute mb' }, m.rows + L(' line · baayein hamara column, daayein file ka', ' rows · left: our column, right: the file\'s'))];
        m.columns.forEach(function (c, i) { kids.push(h('div', { class: 'row', style: { alignItems: 'center', marginBottom: '6px' } }, [h('div', { class: 'small', style: { flex: '1 1 45%' } }, c.replace(/\s*\(.*\)/, '')), sels[i]])); });
        if (m.preview.length) kids.push(h('div', { class: 'xs mute mt' }, L('Pehli line aise jayegi: ', 'First row becomes: ') + m.preview[0].filter(Boolean).join(' · ')));
        var res = h('div');
        var go = function (dry, btn) { run(btn, API.call('auto.importRun', { sheet: sh.value, table: state.table, header_row: m.header_row, map: sels.map(function (s) { return Number(s.value); }), dry_run: dry, via: m.via }), null, function (r) { btn.disabled = false; btn.textContent = dry ? L('Jaanch karo', 'Check') : L('Import karo', 'Import'); res.innerHTML = ''; var errs = r.errors || []; res.appendChild(h('div', { class: 'note small mt ' + (errs.length ? 'red' : '') }, [h('div', { class: 'b' }, (dry ? L('Jaanch: ', 'Check: ') : L('Import: ', 'Imported: ')) + (r.ok !== undefined ? r.ok : r.rows) + ' / ' + r.rows + L(' line sahi', ' rows OK')), errs.slice(0, 12).map(function (e) { return h('div', null, '• ' + (e.row ? 'Line ' + e.row + ': ' : '') + (e.error || e.message || e)); })])); if (!dry) API.invalidateMasters(); }); };
        var chk = h('button', { class: 'btn ghost mt', onClick: function () { go(true, chk); } }, L('Jaanch karo', 'Check')), imp = h('button', { class: 'btn gold mt', onClick: function () { UI.confirm(L('Import pakka? Ye data software mein chadh jayega.', 'Import for real? This adds the data to the software.')).then(function (ok) { if (ok) go(false, imp); }); } }, L('Import karo', 'Import'));
        kids.push(h('div', { class: 'grid2' }, [chk, imp]), res);
        out.appendChild(h('div', { class: 'card dr' }, kids));
      }
      function listUi(d) {
        out.innerHTML = '';
        var errs = (d.check && d.check.errors) || [];
        var b = h('button', { class: 'btn gold mt', onClick: function () { UI.confirm(L('Import pakka?', 'Import for real?')).then(function (ok) { if (ok) run(b, API.call('auto.docApply', { kind: 'old_list', draft: { sheet: d.sheet, rows: d.rows } }), L('Import ho gaya', 'Imported'), function () { API.invalidateMasters(); menu(); }); }); } }, [icon('check', 20), d.rows.length + L(' line import karo', ' rows: import')]);
        out.appendChild(h('div', { class: 'card dr' }, [h('div', { class: 'dr-h' }, [d.sheet + ' · ' + d.rows.length + L(' line', ' rows'), ' ', Tools.viaTag(d.via)]), h('div', { class: 'list' }, d.rows.slice(0, 40).map(function (r) { return row(r.filter(Boolean).slice(0, 4).join(' · '), r.filter(Boolean).slice(4).join(' · ') || null); })), errs.length ? h('div', { class: 'note red small mt' }, errs.slice(0, 10).map(function (e) { return h('div', null, '• ' + (e.row ? 'Line ' + e.row + ': ' : '') + (e.error || e)); })) : null, h('div', { class: 'xs mute mt' }, L('Photo se padha hua data ek baar dhyan se dekh lein (khaas kar IMEI aur amount).', 'Please check data read from a photo carefully (IMEIs and amounts especially).')), b]));
      }
    }
    pg.set([body]); if (params && params.k) open(params.k); else menu();
    return pg.wrap;
  };

  // ───────────────────────── Yaad dilana ─────────────────────────
  S.remind = function () {
    var pg = page(L('Yaad dilana', 'Reminders', 'याद दिलाना'), L('roz subah ek nazar', 'a quick look every morning'), '#/auto');
    function draw(d) {
      var kids = [], shop = (API.state.settings || {}).shop_name || '';
      // lena baaki
      var band = 0, list = h('div', { class: 'list' });
      function dues() { list.innerHTML = ''; var rows = d.dues.filter(function (x) { return x.days >= band; }); if (!rows.length) list.appendChild(h('div', { class: 'empty small' }, L('Koi nahi ✓', 'None ✓'))); rows.slice(0, 40).forEach(function (x) { var msg = L('Namaste ' + x.name + ' ji, ' + shop + ' se. Aapka ₹' + Math.round(x.pending) + ' baaki hai (bill ' + x.bills.slice(0, 3).join(', ') + '). Kripya jaldi bhej dein. Dhanyavaad.', 'Hello ' + x.name + ', this is ' + shop + '. ₹' + Math.round(x.pending) + ' is pending (bill ' + x.bills.slice(0, 3).join(', ') + '). Kindly pay at the earliest. Thank you.'); list.appendChild(row(x.name, x.days + L(' din · bill ', ' days · bill ') + x.bills.slice(0, 3).join(', '), h('div', { class: 'right' }, [h('div', { class: 'amt' }, money(x.pending, true)), x.mobile && API.on('whatsapp') ? h('button', { class: 'pillbtn', onClick: function () { K.wa(msg, x.mobile); } }, 'WhatsApp') : null]))); }); }
      kids.push(h('div', { class: 'sec' }, [h('span', null, L('Lena baaki', 'To collect') + ' · ' + money(d.dues_total, true)), h('a', { href: '#/pending', class: 'goldc' }, L('poora →', 'all →'))]));
      kids.push(K.chips([[0, L('Sab', 'All')], [7, '7+'], [15, '15+'], [30, '30+ ' + L('din', 'days')]], 0, function (v) { band = v; dues(); })); kids.push(list); dues();
      // cash
      var cnt = inp('', { inputmode: 'decimal', placeholder: L('gin kar likho', 'counted amount') }), cres = h('div', { class: 'small mt' });
      kids.push(h('div', { class: 'sec' }, [h('span', null, L('Shaam ka cash', 'Evening cash'))]));
      kids.push(h('div', { class: 'card', style: { padding: '12px' } }, [h('div', { class: 'small' }, [L('Aaj galle mein hona chahiye: ', 'Cash that should be in the drawer: '), h('span', { class: 'b' }, money(d.cash.expected, true))]), d.cash.can_close ? h('div', { class: 'row mt' }, [cnt, (function () { var b = h('button', { class: 'btn ghost', style: { flex: '0 0 auto', width: 'auto' }, onClick: function () { if (cnt.value === '') return; run(b, API.call('accounts.cashClose', { counted: UI.num(cnt.value) }), null, function (r) { b.disabled = false; b.textContent = L('Milao', 'Compare'); cres.innerHTML = ''; cres.appendChild(h('span', { class: Math.abs(r.difference) < 1 ? 'green b' : 'redc b' }, Math.abs(r.difference) < 1 ? L('Barabar ✓', 'Tallies ✓') : (r.difference > 0 ? L('Zyada: ', 'Over: ') : L('Kam: ', 'Short: ')) + money(Math.abs(r.difference), true))); }); } }, L('Milao', 'Compare')); return b; })()]) : null, cres]));
      // har mahine
      kids.push(h('div', { class: 'sec' }, [h('span', null, L('Har mahine ke expense', 'Monthly expenses')), API.can('expense') ? h('button', { class: 'pillbtn', onClick: function () { recSheet(); } }, '+') : null]));
      kids.push(h('div', { class: 'list' }, d.recurring.length ? d.recurring.map(function (r) { return row(r.name, (r.amount ? money(r.amount, true) + ' · ' : '') + L('har mahine ', 'every month on the ') + r.day + L(' date', ''), r.done ? tag(L('ho gaya', 'done'), 'g') : (API.can('expense') ? h('button', { class: 'pillbtn', onClick: function () { doneSheet(r); } }, r.due ? L('Dena hai', 'Due') : L('De diya', 'Paid')) : null)); }) : [h('div', { class: 'empty small' }, L('Kiraya, salary, bijli jaise har mahine wale expense yahan jodo. Date par yaad dilayenge.', 'Add monthly expenses like rent, salaries, electricity. You get a reminder on the day.'))]));
      // purana stock
      if (d.dead.length) { kids.push(h('div', { class: 'sec' }, [h('span', null, d.dead_days + L('+ din se pada stock', '+ days in stock') + ' · ' + d.dead.length)])); kids.push(h('div', { class: 'list' }, d.dead.slice(0, 25).map(function (x) { return row(x.name, 'IMEI ' + x.imei + (x.no_loss ? ' · ' + L('bina loss ka rate ', 'no-loss price ') + money(x.no_loss) : ''), x.days + L(' din', ' d')); }))); }
      if (d.gst.on && d.gst.due && !d.gst.filed) kids.push(h('a', { class: 'note small mt', href: '#/gst', style: { display: 'block' } }, d.gst.period + L(' ka GSTR-1 11 date tak bharna hai. File yahan se nikaalo →', ': GSTR-1 is due by the 11th. Get the file here →')));
      // settings
      if (API.can('settings')) {
        var tr = sel([['off', L('Yaad mat dilao (jab chahiye khud download karunga)', 'No reminder (I download when I need it)')], ['weekly', L('Har hafte (shanivaar)', 'Weekly (Saturday)')], ['monthly', L('Har mahine (1 date)', 'Monthly (the 1st)')]], d.settings.tally_remind), dd = sel([['45', '45'], ['60', '60'], ['90', '90'], ['120', '120']], String(d.settings.dead_days)), wa = h('input', { type: 'checkbox', checked: d.settings.wa_after_save });
        var sv = h('button', { class: 'btn ghost mt', onClick: function () { run(sv, API.call('settings.save', { tally_remind: tr.value, dead_days: dd.value, auto_wa_after_save: wa.checked ? 'true' : 'false' }), L('Save ho gaya', 'Saved'), function (s) { API.state.settings = s; sv.disabled = false; sv.textContent = 'Save'; }); } }, 'Save');
        kids.push(h('div', { class: 'sec' }, [h('span', null, L('Setting', 'Settings'))]));
        kids.push(h('div', { class: 'card', style: { padding: '12px' } }, [d.tally.on ? F(L('Tally XML ki yaad', 'Tally XML reminder'), tr, L('XML kahin save nahi hota. More ▸ Tally se jab chaho download karo.', 'The XML is not stored anywhere. Download it from More ▸ Tally whenever you want.')) : null, F(L('Kitne din baad stock "purana"', 'Days before stock counts as old'), dd), h('label', { class: 'small', style: { display: 'block', margin: '8px 0' } }, [wa, ' ', L('Photo / scan wala bill Save hote hi customer ka WhatsApp khule', 'Open the customer\'s WhatsApp as soon as a photo / scan bill is saved')]), h('div', { class: 'xs mute' }, L('Shaam ka saar Telegram par: More ▸ Suvidha mein chalu / band. Telegram par /saar likh kar kabhi bhi mangwa sakte ho.', 'Evening summary on Telegram: switch it in More ▸ Features. Send /saar on Telegram to get it any time.')), sv]));
      }
      pg.set(kids);
    }
    function recSheet() {
      var name = inp('', { placeholder: L('Kiraya, Salary…', 'Rent, Salary…') }), amt = inp('', { inputmode: 'decimal' }), day = inp('1', { inputmode: 'numeric' });
      var b = h('button', { class: 'btn gold mt', onClick: function () { run(b, API.call('auto.recurringSave', { name: name.value, amount: UI.num(amt.value), day: UI.num(day.value) }), null, function (d) { UI.closeAllSheets(); draw(d); }); } }, L('Jodo', 'Add'));
      UI.sheet(L('Har mahine wala expense', 'Monthly expense'), h('div', null, [F(L('Name', 'Name'), name), h('div', { class: 'row' }, [F(L('Amount (pata ho to)', 'Amount (if fixed)'), amt), F(L('Mahine ki date', 'Day of month'), day)]), b]));
    }
    function doneSheet(r) {
      var amt = inp(r.amount || '', { inputmode: 'decimal' }), from = sel([['', 'Cash']].concat(((API.state.masters || {}).ledgers || []).filter(function (l) { return l.kind === 'Bank'; }).map(function (l) { return [l.id, l.name]; })), r.paid_from_ledger_id || '');
      var b = h('button', { class: 'btn gold mt', onClick: function () { if (!(UI.num(amt.value) > 0)) { UI.toast(L('Amount likho', 'Enter the amount'), 'err'); return; } run(b, API.call('auto.recurringDone', { id: r.id, amount: UI.num(amt.value), paid_from_ledger_id: from.value }), L('Expense chadh gaya', 'Expense recorded'), function (d) { UI.closeAllSheets(); draw(d); }); } }, L('De diya · expense chadhao', 'Paid · record the expense'));
      UI.sheet(r.name, h('div', null, [h('div', { class: 'row' }, [F(L('Kitna diya', 'Amount paid'), amt), F(L('Kahan se', 'Paid from'), from)]), b, h('button', { class: 'chat-link', onClick: function () { API.call('auto.recurringDone', { id: r.id, skip: true }).then(function (d) { UI.closeAllSheets(); draw(d); }); } }, L('Is mahine nahi dena (chhodo)', 'Not this month (skip)'))]));
    }
    API.call('auto.reminders', {}).then(draw).catch(fail(pg));
    return pg.wrap;
  };
})(window.Screens);
