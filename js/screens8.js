/* Screens part 8: Finance reconciliation, Used phone register, Income, Incentive, Dealers, bulk IMEI sale,
   Suvidha (features), client lock, Inbox + notification, PDF on demand, camera scan */
(function (S) {
  var h = UI.h, icon = UI.icon, money = UI.money, L = window.L, K = S.kit;
  var F = K.F, inp = K.inp, numInp = K.numInp, dateInp = K.dateInp, sel = K.sel, chips = K.chips, stat = K.stat, row = K.row, tag = K.tag, page = K.page, fail = K.fail, run = K.run;

  // ---------- Finance company reconciliation ----------
  S.finance = function (params) {
    var tab = (params && params.tab) || 'open';
    var pg = page(L('Finance company ka hisaab', 'Finance reconciliation', 'फ़ाइनेंस कंपनी का हिसाब'), L('DO number se milaan', 'matched by DO number'), '#/kamai');
    var tabs = chips([['open', L('Aana baaki', 'Pending')], ['Received', L('Aa chuka', 'Received')]], tab, function (v) { location.hash = '#/finance?tab=' + v; });
    API.fast('finance.list', tab === 'open' ? { status: 'open' } : { status: 'Received' }).then(function (d) {
      var canAcc = API.can('accounts');
      pg.set([tabs,
        tab === 'open' ? h('div', { class: 'grid2 mt' }, [stat(L('Aana baaki', 'Pending'), money(d.pending_total, true), d.rows.length + L(' file', ' files'), 'red'), stat(L('Sabse purani', 'Oldest'), (d.rows[0] ? d.rows[0].days : 0) + ' ' + t('days'), d.rows[0] ? d.rows[0].financier : null)]) : null,
        tab === 'open' && d.by_financier.length ? h('div', { class: 'card pad0 list mt' }, d.by_financier.map(function (g) { return row(g.financier, g.deals + L(' file · sabse purani ', ' files · oldest ') + g.oldest_days + ' ' + t('days') + (g.short ? ' · ' + L('kam aaya ', 'short ') + money(g.short, true) : ''), h('div', { class: 'amt' }, money(g.pending, true))); })) : null,
        tab === 'open' && canAcc ? h('div', { class: 'row mt' }, [h('button', { class: 'btn gold', onClick: pasteSheet }, L('Statement paste karke milao', 'Paste statement to match')), h('button', { class: 'btn ghost', style: { flex: '0 0 auto', width: 'auto', padding: '0 16px' }, onClick: payoutSheet }, L('Payout aaya', 'Payout'))]) : null,
        h('div', { class: 'sec' }, [h('span', null, L('File', 'Files') + ' · ' + d.rows.length)]),
        h('div', { class: 'card pad0 list' }, d.rows.length ? d.rows.slice(0, 200).map(function (r) {
          return row((r.cust_name || L('Customer', 'Customer')) + ' · ' + r.bill_no, r.financier + (r.do_no ? ' · DO ' + r.do_no : ' · ' + L('DO number nahi', 'no DO number')) + ' · ' + UI.fdate(r.date), h('div', null, [h('div', { class: 'amt' }, money(tab === 'open' ? r.pending : r.received, true)), r.status === 'Short' ? tag(L('kam aaya', 'short'), 'r') : (tab === 'open' ? tag(r.days + ' ' + t('days'), r.days > 15 ? 'r' : 'b') : null)]), { chev: tab === 'open', onClick: tab === 'open' ? function () { dealSheet(r); } : null });
        }) : h('div', { class: 'empty' }, tab === 'open' ? L('Kisi finance company se kuch aana baaki nahi', 'Nothing pending from any finance company') : t('no_match')))]);
    }).catch(fail(pg));
    return pg.wrap;
  };
  function dealSheet(r) {
    var canAcc = API.can('accounts'), short = r.status === 'Short';
    var doNo = inp(r.do_no), dbd = numInp(r.dbd_amount), amt = numInp(short ? r.short_amount : r.expected_net), utr = inp('', { placeholder: 'UTR' }), date = dateInp();
    var saveBtn = h('button', { class: 'btn ghost', onClick: function () { run(saveBtn, API.call('finance.update', { id: r.id, do_no: doNo.value, dbd_amount: UI.num(dbd.value) }), L('Save ho gaya', 'Saved'), function () { sh.close(); App.render(); }); } }, L('DO / DBD save karo', 'Save DO / DBD'));
    var getBtn = h('button', { class: 'btn gold', onClick: function () { run(getBtn, API.call('finance.settle', { items: [{ id: r.id, amount: UI.num(amt.value), utr: utr.value, date: date.value }] }), function (x) { var s = x.settled[0]; return s && s.short > 1 ? L(money(s.short, true) + ' kam aaya, "kam aaya" mein rakha', money(s.short, true) + ' short, kept as short') : L('Aa gaya', 'Received'); }, function () { sh.close(); App.render(); }); } }, L('Paisa aa gaya', 'Money received'));
    var woBtn = short && canAcc ? h('button', { class: 'btn ghost mt', onClick: function () { UI.prompt(L('Kam aayi rakam chhod do', 'Write off the short amount'), L('Kaaran', 'Reason')).then(function (why) { if (why !== null) API.call('finance.writeOff', { id: r.id, reason: why }).then(function () { API.clearFast(); sh.close(); App.render(); }).catch(function (e) { UI.toast(e.message, 'err'); }); }); } }, L('Ye rakam ab nahi aayegi (kharche mein daalo)', 'This will not come (book as expense)')) : null;
    var sh = UI.sheet((r.cust_name || '') + ' · ' + r.bill_no, h('div', null, [
      h('div', { class: 'small mute mb' }, r.financier + ' · ' + UI.fdate(r.date) + ' · ' + L('finance ', 'financed ') + money(r.da_amount, true) + ' · ' + L('milna chahiye ', 'expected ') + money(r.expected_net, true)),
      short ? null : h('div', { class: 'row' }, [F('DO / Loan no.', doNo), F(L('DBD / charge ₹', 'DBD / charges ₹'), dbd)]),
      short ? null : saveBtn,
      canAcc ? h('div', { class: 'sec' }, [h('span', null, L('Paisa aaya', 'Money received'))]) : null,
      canAcc ? h('div', { class: 'row' }, [F(L('Kitna aaya', 'Amount'), amt), F(L('Tareekh', 'Date'), date)]) : null,
      canAcc ? F('UTR', utr) : null, canAcc ? getBtn : null, woBtn]));
  }
  function pasteSheet() {
    var ta = h('textarea', { rows: 7, placeholder: 'DO123456, 18500, 2026-07-12, UTR998877\nDO123457, 22150', style: { fontFamily: 'monospace', fontSize: '13px' } }), out = h('div');
    var rows = [];
    var check = h('button', { class: 'btn ghost', onClick: function () { run(check, API.call('finance.match', { text: ta.value }), null, function (d) {
      check.disabled = false; check.textContent = L('Milao', 'Match'); rows = d.rows.filter(function (x) { return x.found; }); out.innerHTML = '';
      out.appendChild(h('div', { class: 'note mt small' }, d.found + ' / ' + d.rows.length + L(' line mili · kul ', ' lines matched · total ') + money(d.total, true)));
      out.appendChild(h('div', { class: 'card pad0 list mt' }, d.rows.map(function (x) { return row(x.do_no + (x.found ? ' · ' + x.bill_no : ''), x.found ? (x.cust_name || '') + ' · ' + L('milna tha ', 'expected ') + money(x.expected, true) : L('Is DO number ki koi file nahi', 'No file with this DO number'), h('div', null, [h('div', { class: 'amt' }, money(x.amount, true)), x.found ? (Math.abs(x.diff) > 1 ? tag((x.diff > 0 ? '+' : '') + Math.round(x.diff), 'r') : tag('✔', 'g')) : tag('✗', 'r')])); })));
      if (rows.length) { var ok = h('button', { class: 'btn gold mt', onClick: function () { run(ok, API.call('finance.settle', { items: rows.map(function (x) { return { id: x.id, amount: x.amount, utr: x.utr, date: x.date }; }) }), function (r) { return r.settled.length + L(' file band hui', ' files settled'); }, function () { sh.close(); App.render(); }); } }, rows.length + L(' file ka paisa darj karo', ' files: record the money')); out.appendChild(ok); }
    }); } }, L('Milao', 'Match'));
    var sh = UI.sheet(L('Statement paste karo', 'Paste the statement'), h('div', null, [F(L('Har line mein: DO number, rakam, tareekh, UTR (aakhri do zaroori nahi)', 'One per line: DO number, amount, date, UTR (last two optional)'), ta), check, out]));
  }
  function payoutSheet() {
    var mode = K.modeSel(['Finance']), amt = numInp('', '₹'), tds = numInp('', '₹'), date = dateInp(), notes = inp('', { placeholder: L('jaise: June ka dealer payout', 'e.g. dealer payout for June') });
    var btn = h('button', { class: 'btn gold', onClick: function () { run(btn, API.call('finance.payout', { mode_id: mode.value, amount: UI.num(amt.value), tds: UI.num(tds.value), date: date.value, notes: notes.value }), L('Payout darj ho gaya', 'Payout recorded'), function () { sh.close(); }); } }, t('save'));
    var sh = UI.sheet(L('Finance company se payout / subvention aaya', 'Payout / subvention from a finance company'), h('div', null, [F(L('Kaun si company', 'Which company'), mode), h('div', { class: 'row' }, [F(L('Kul rakam', 'Gross amount'), amt), F('TDS ₹', tds)]), F(L('Tareekh', 'Date'), date), F(L('Note', 'Notes'), notes), btn]));
  }
  /** Extra boxes under a finance payment row on the sale screen. */
  S.financeFields = function (p, mode, save) {
    if (mode.kind !== 'Finance' || !API.on('finance')) return null;
    p.finance = p.finance || {};
    var f = p.finance, pct = Number(mode.charges_pct) || 0;
    var doNo = inp(f.do_no || p.ref_no || '', { placeholder: 'DO / Loan no.', style: { height: '40px', fontSize: '13px' }, onInput: function () { f.do_no = doNo.value; p.ref_no = doNo.value; save(); } });
    var dbd = inp(f.dbd === undefined ? '' : f.dbd, { inputmode: 'decimal', placeholder: 'DBD ₹' + (pct ? ' (' + pct + '%)' : ''), style: { height: '40px', fontSize: '13px' }, onInput: function () { if (dbd.value === '') delete f.dbd; else f.dbd = UI.num(dbd.value); save(); } });
    var loan = inp(f.loan_amount || '', { inputmode: 'decimal', placeholder: L('Loan ki rakam', 'Loan amount'), style: { height: '40px', fontSize: '13px' }, onInput: function () { f.loan_amount = UI.num(loan.value); save(); } });
    return h('div', { class: 'row', style: { margin: '-4px 0 10px', gap: '6px' } }, [doNo, loan, dbd]);
  };

  // ---------- Used phone register ----------
  S.used = function (params) {
    var tab = (params && params.tab) || 'pending';
    var pg = page(L('Purana phone register', 'Used phone register', 'पुराना फ़ोन रजिस्टर'), L('IMEI ka sarkari check aur bechne wale ki ID', 'government IMEI check and seller ID'), '#/kamai');
    var tabs = chips([['pending', L('Check baaki', 'To check')], ['all', L('Sab', 'All')]], tab, function (v) { location.hash = '#/used?tab=' + v; });
    API.fast('used.list', tab === 'pending' ? { pending: true } : {}).then(function (d) {
      pg.set([tabs, d.blocked ? h('div', { class: 'note red mt' }, d.blocked + L(' phone ka IMEI blocked nikla. Inhe mat bechein.', ' phones have a blocked IMEI. Do not sell them.')) : null,
        h('div', { class: 'note blue mt small' }, L('Purana phone lene / bechne se pehle IMEI sarkari database mein dekhna zaroori hai. SMS: KYM <IMEI> likhkar 14422 par bhejein, ya Sanchar Saathi app / portal par dekhein.', 'Before buying or selling a used phone the IMEI must be checked in the government database. SMS: send KYM <IMEI> to 14422, or use the Sanchar Saathi app / portal.')),
        tab === 'all' && d.rows.length ? h('button', { class: 'btn ghost mt', onClick: function () { K.csv('used-phone-register.csv', [['Date', 'Source', 'Model', 'IMEI', 'Seller', 'Mobile', 'ID type', 'ID no.', 'Declaration', 'IMEI check', 'Checked at', 'Checked by', 'Stock status', 'Sold on']].concat(d.rows.map(function (r) { return [String(r.date).slice(0, 10), r.source, r.model, r.imei, r.seller_name, r.seller_mobile, r.id_type, r.id_no, String(r.declaration) === 'true' ? 'Yes' : 'No', r.kym_status, r.kym_checked_at, r.kym_by, r.unit_status, String(r.sold_on || '').slice(0, 10)]; }))); } }, L('Register Excel mein ↓', 'Register to Excel ↓')) : null,
        h('div', { class: 'card pad0 list mt' }, d.rows.length ? d.rows.map(function (r) { return row(r.model, 'IMEI ' + r.imei + ' · ' + (r.seller_name || L('naam nahi', 'no name')) + ' · ' + UI.fdate(r.date), r.kym_status === 'Blocked' ? tag('BLOCKED', 'r') : r.complete ? tag('✔', 'g') : tag(r.kym_status === 'OK' ? L('ID baaki', 'ID missing') : L('check baaki', 'to check'), 'y'), { chev: true, onClick: function () { usedSheet(r); } }); }) : h('div', { class: 'empty' }, tab === 'pending' ? L('Sab phone ka check ho chuka hai', 'All phones are checked') : t('no_match')))]);
    }).catch(fail(pg));
    return pg.wrap;
  };
  function usedSheet(r) {
    var name = inp(r.seller_name), mob = inp(r.seller_mobile, { inputmode: 'numeric' }), idType = sel([['', L('ID chunein', 'Choose ID')], ['Aadhaar', 'Aadhaar'], ['PAN', 'PAN'], ['Driving licence', 'Driving licence'], ['Voter ID', 'Voter ID'], ['Other', 'Other']], r.id_type), idNo = inp(r.id_no, { placeholder: L('ID number (Aadhaar ke aakhri 4 ank kaafi hain)', 'ID number (last 4 digits of Aadhaar are enough)') });
    var decl = h('input', { type: 'checkbox', checked: String(r.declaration) === 'true', style: { flex: '0 0 20px' } });
    var kym = chips([['OK', L('Saaf hai', 'Clean')], ['Blocked', 'Blocked'], ['Not found', L('Nahi mila', 'Not found')]], r.kym_status || '');
    var photo = h('input', { type: 'file', accept: 'image/*', capture: 'environment' }), photoData = '';
    photo.addEventListener('change', function () { var f = photo.files[0]; if (!f) return; shrink(f, 1100, function (d) { photoData = d; UI.toast(L('Photo lag gayi', 'Photo attached'), 'ok'); }); });
    var btn = h('button', { class: 'btn gold', onClick: function () { run(btn, API.call('used.save', { id: r.id, seller_name: name.value, seller_mobile: mob.value, id_type: idType.value, id_no: idNo.value, declaration: decl.checked, kym_status: kym.val || '', id_photo: photoData || undefined }), L('Save ho gaya', 'Saved'), function () { sh.close(); App.render(); }); } }, t('save'));
    var sh = UI.sheet(r.model, h('div', null, [
      h('div', { class: 'card', style: { background: 'var(--soft)' } }, [h('div', { class: 'xs mute' }, 'IMEI'), h('div', { class: 'b', style: { fontSize: '17px', letterSpacing: '1px' } }, r.imei), h('div', { class: 'row mt' }, [h('a', { class: 'btn sm ghost', href: 'sms:14422?body=' + encodeURIComponent('KYM ' + r.imei) }, L('SMS se check', 'Check by SMS')), h('a', { class: 'btn sm ghost', href: 'https://www.sancharsaathi.gov.in/', target: '_blank', rel: 'noopener' }, 'Sanchar Saathi'), h('button', { class: 'btn sm ghost', onClick: function () { if (navigator.clipboard) navigator.clipboard.writeText(String(r.imei)); UI.toast(L('IMEI copy ho gaya', 'IMEI copied')); } }, 'Copy')])]),
      F(L('Check mein kya aaya', 'Result of the check'), kym, r.kym_checked_at ? L('Pichhla check: ', 'Last checked: ') + UI.fdt(r.kym_checked_at) + ' · ' + (r.kym_by || '') : null),
      h('div', { class: 'sec' }, [h('span', null, L('Bechne wala', 'Seller'))]),
      h('div', { class: 'row' }, [F(t('name'), name), F(t('mobile'), mob)]), h('div', { class: 'row' }, [F('ID', idType), F(L('ID number', 'ID number'), idNo)]),
      F(L('ID ki photo', 'Photo of the ID') + (r.id_file ? ' ✔' : ''), photo),
      h('label', { class: 'row', style: { minHeight: '44px' } }, [decl, h('span', null, L('Bechne wale ne likhkar diya ki phone uska apna hai', 'Seller signed a declaration that the phone is their own'))]), btn]));
  }
  function shrink(file, max, cb) {
    var img = new Image(), url = URL.createObjectURL(file);
    img.onload = function () { var sc = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); cb(c.toDataURL('image/jpeg', 0.7)); };
    img.src = url;
  }

  // ---------- Upar ki kamai ----------
  S.income = function (params) {
    var from = (params && params.from) || K.monthStart(), to = (params && params.to) || UI.today();
    var pg = page(L('Upar ki kamai', 'Other income', 'ऊपर की कमाई'), L('protection plan · SIM · recharge · payout', 'protection plan · SIM · recharge · payouts'), '#/kamai', { right: h('button', { class: 'pillbtn', onClick: function () { incomeSheet(pg.types); } }, '+ ' + L('Nayi', 'New')) });
    API.fast('income.list', { from: from, to: to }).then(function (d) {
      pg.types = d.types;
      var pend = d.rows.filter(function (r) { return r.status === 'Pending'; });
      pg.set([K.range(from, to, function (a, b) { location.hash = '#/income?from=' + a + '&to=' + b; }),
        h('div', { class: 'grid2' }, [stat(L('Is dauraan kamai', 'Earned in period'), money(d.total, true), null, 'green'), stat(L('Company se aana baaki', 'Pending from companies'), money(d.pending_total, true))]),
        d.by_type.length ? h('div', { class: 'card pad0 list mt' }, d.by_type.map(function (g) { return row(g.type, g.count + L(' entry', ' entries') + (g.pending ? ' · ' + L('baaki ', 'pending ') + money(g.pending, true) : ''), h('div', { class: 'amt' }, money(g.amount, true))); })) : null,
        pend.length && API.can('accounts') ? h('button', { class: 'btn gold mt', onClick: function () { incomeReceive(pend); } }, L('Company se paisa aa gaya', 'Money received from a company')) : null,
        h('div', { class: 'sec' }, [h('span', null, L('Entry', 'Entries') + ' · ' + d.rows.length)]),
        h('div', { class: 'card pad0 list' }, d.rows.length ? d.rows.map(function (r) { return row(r.type + ' · ' + r.provider, UI.fdate(r.date) + (r.customer ? ' · ' + r.customer : '') + (r.salesperson ? ' · ' + r.salesperson : '') + (r.ref_no ? ' · ' + r.ref_no : ''), h('div', null, [h('div', { class: 'amt' }, money(r.amount, true)), r.status === 'Pending' ? tag(L('baaki', 'pending'), 'y') : null])); }) : h('div', { class: 'empty' }, L('Abhi koi entry nahi. Upar "+ Nayi" se jodein.', 'No entries yet. Add one with "+ New" above.')))]);
    }).catch(fail(pg));
    return pg.wrap;
  };
  function incomeSheet(types) {
    types = types || ['Protection plan', 'SIM activation', 'Recharge / DTH', 'Insurance', 'Other'];
    var type = sel(types.filter(function (x) { return x !== 'Finance payout'; }).map(function (x) { return [x, x]; })), prov = inp('', { placeholder: L('jaise: Servify, Jio, OneAssist', 'e.g. Servify, Jio, OneAssist'), list: 'prov-list' }), amt = numInp('', '₹'), cust = inp('', { placeholder: L('customer / mobile (zaroori nahi)', 'customer / mobile (optional)') }), ref = inp('', { placeholder: L('plan / SIM number', 'plan / SIM number') }), date = dateInp(), sp = inp(API.state.user.name);
    var now = h('input', { type: 'checkbox', style: { flex: '0 0 20px' } });
    var btn = h('button', { class: 'btn gold', onClick: function () { run(btn, API.call('income.add', { type: type.value, provider: prov.value, amount: UI.num(amt.value), customer: cust.value, ref_no: ref.value, date: date.value, salesperson: sp.value, received_now: now.checked }), L('Kamai darj ho gayi', 'Income recorded'), function () { sh.close(); App.render(); }); } }, t('save'));
    var sh = UI.sheet(L('Nayi kamai', 'New income'), h('div', null, [F(L('Kis cheez ki', 'Type'), type), h('div', { class: 'row' }, [F(L('Kis company se', 'From which company'), prov), F(L('Kamai ₹', 'Earning ₹'), amt)]), h('div', { class: 'row' }, [F(L('Customer', 'Customer'), cust), F('Ref', ref)]), h('div', { class: 'row' }, [F(L('Tareekh', 'Date'), date), F(L('Kisne becha', 'Sold by'), sp)]), h('label', { class: 'row', style: { minHeight: '44px' } }, [now, h('span', null, L('Paisa abhi cash mein mil gaya', 'Money received in cash right now'))]), btn]));
  }
  function incomeReceive(pend) {
    var by = {}; pend.forEach(function (r) { (by[r.provider] = by[r.provider] || []).push(r); });
    var provs = Object.keys(by), prov = sel(provs.map(function (p) { return [p, p + ' · ' + money(by[p].reduce(function (a, r) { return a + Number(r.amount); }, 0), true)]; })), mode = K.modeSel(['Bank', 'Cash', 'UPI']), tds = numInp('', '₹'), date = dateInp();
    var btn = h('button', { class: 'btn gold', onClick: function () { run(btn, API.call('income.receive', { ids: by[prov.value].map(function (r) { return r.id; }), mode_id: mode.value, tds: UI.num(tds.value), date: date.value }), function (r) { return money(r.amount, true) + L(' darj ho gaya', ' recorded'); }, function () { sh.close(); App.render(); }); } }, t('save'));
    var sh = UI.sheet(L('Company se paisa aaya', 'Money received'), h('div', null, [F(L('Kis company ka (poora baaki ek saath)', 'Which company (the full pending amount)'), prov), h('div', { class: 'row' }, [F(L('Kis khaate mein', 'Into'), mode), F('TDS ₹', tds)]), F(L('Tareekh', 'Date'), date), btn]));
  }

  // ---------- Staff incentive ----------
  S.incentive = function (params) {
    var from = (params && params.from) || K.monthStart(), to = (params && params.to) || UI.today();
    var pg = page(L('Staff incentive', 'Staff incentives', 'स्टाफ़ इंसेंटिव'), '', '#/kamai', { right: API.can('settings') ? h('a', { href: '#/incentive/rules', class: 'pillbtn' }, L('Niyam', 'Rules')) : null });
    API.fast('earn.compute', { from: from, to: to }).then(function (d) {
      pg.set([K.range(from, to, function (a, b) { location.hash = '#/incentive?from=' + a + '&to=' + b; }),
        d.rules ? null : h('div', { class: 'note mb' }, L('Abhi koi niyam nahi bana. Upar "Niyam" se batayein ki kis bikri par kitna incentive dena hai.', 'No rules yet. Use "Rules" above to say how much incentive is paid on which sale.')),
        h('div', { class: 'grid2' }, [stat(L('Kul incentive bana', 'Total incentive'), money(d.total_incentive, true)), stat(L('Dena baaki', 'Still to pay'), money(d.total_due, true), null, 'red')]),
        h('div', { class: 'card pad0 list mt' }, d.rows.length ? d.rows.map(function (r) { return row(r.salesperson, r.units + ' ' + t('pcs') + ' · ' + r.bills + ' ' + t('bills') + ' · ' + L('bikri ', 'sales ') + UI.short(r.sale) + ' · ' + L('margin ', 'margin ') + UI.short(r.margin) + (r.addon ? ' · ' + L('upar ki kamai ', 'add-ons ') + UI.short(r.addon) : ''), h('div', null, [h('div', { class: 'amt' }, money(r.incentive, true)), r.due > 0 ? tag(L('baaki ', 'due ') + Math.round(r.due), 'y') : (r.incentive > 0 ? tag(L('de diya', 'paid'), 'g') : null)]), { chev: r.due > 0 && API.can('accounts'), onClick: r.due > 0 && API.can('accounts') ? function () { paySheet(r, from, to); } : null }); }) : h('div', { class: 'empty' }, t('no_match')))]);
    }).catch(fail(pg));
    return pg.wrap;
  };
  function paySheet(r, from, to) {
    var amt = numInp(r.due), mode = sel([['Cash', 'Cash'], ['Bank', 'Bank']], 'Cash'), date = dateInp();
    var btn = h('button', { class: 'btn gold', onClick: function () { run(btn, API.call('earn.pay', { salesperson: r.salesperson, amount: UI.num(amt.value), from: from, to: to, computed: r.incentive, paid_from: mode.value, date: date.value }), L('Incentive de diya, kharche mein darj', 'Incentive paid and booked as expense'), function () { sh.close(); App.render(); }); } }, L('De diya', 'Paid'));
    var sh = UI.sheet(r.salesperson + ' · ' + money(r.incentive, true), h('div', null, [h('div', { class: 'row' }, [F(L('Kitna de rahe hain', 'Amount'), amt), F(L('Kahan se', 'From'), mode)]), F(L('Tareekh', 'Date'), date), btn]));
  }
  S.incentiveRules = function () {
    var pg = page(L('Incentive ke niyam', 'Incentive rules'), L('jo niyam sabse zyada milta hai wahi lagta hai', 'the most specific matching rule applies'), '#/incentive', { right: h('button', { class: 'pillbtn', onClick: function () { ruleSheet({}); } }, '+ ' + L('Naya', 'New')) });
    API.call('earn.rules').then(function (rows) {
      var m = API.state.masters || { brands: [] }, bn = {}; m.brands.forEach(function (b) { bn[b.id] = b.name; });
      pg.set([h('div', { class: 'card pad0 list' }, rows.length ? rows.map(function (r) { return row(r.name, (r.salesperson || L('sab staff', 'all staff')) + ' · ' + (bn[r.brand_id] || L('sab brand', 'all brands')) + (r.min_price || r.max_price ? ' · ₹' + (r.min_price || 0) + '-' + (r.max_price || '∞') : ''), h('div', { class: 'amt' }, r.basis === 'per_unit' ? '₹' + r.amount : r.amount + '% ' + (r.basis === 'pct_sale' ? L('bikri', 'sale') : 'margin')), { chev: true, onClick: function () { ruleSheet(r); } }); }) : h('div', { class: 'empty' }, L('Koi niyam nahi. Upar "+ Naya" se banayein.', 'No rules. Add one with "+ New" above.')))]);
    }).catch(fail(pg));
    return pg.wrap;
  };
  function ruleSheet(r) {
    var m = API.state.masters || { brands: [] };
    var name = inp(r.name, { placeholder: L('jaise: Samsung 20 hazaar se upar', 'e.g. Samsung above 20k') }), basis = sel([['per_unit', L('₹ har phone', '₹ per unit')], ['pct_sale', L('% bikri par', '% of sale')], ['pct_margin', L('% margin par', '% of margin')]], r.basis || 'per_unit'), amt = numInp(r.amount), brand = sel([['', L('Sab brand', 'All brands')]].concat(m.brands.map(function (b) { return [b.id, b.name]; })), r.brand_id), minP = numInp(r.min_price), maxP = numInp(r.max_price), sp = inp(r.salesperson, { placeholder: L('khaali = sab staff', 'blank = all staff') });
    var save = function (active) { return API.call('earn.saveRule', { id: r.id, name: name.value, basis: basis.value, amount: UI.num(amt.value), brand_id: brand.value, min_price: UI.num(minP.value), max_price: UI.num(maxP.value), salesperson: sp.value, active: active }); };
    var btn = h('button', { class: 'btn gold', onClick: function () { run(btn, save(true), L('Niyam save ho gaya', 'Rule saved'), function () { sh.close(); App.render(); }); } }, t('save'));
    var del = r.id ? h('button', { class: 'btn ghost mt', onClick: function () { run(del, save(false), L('Niyam hata diya', 'Rule removed'), function () { sh.close(); App.render(); }); } }, L('Ye niyam hatao', 'Remove this rule')) : null;
    var sh = UI.sheet(r.id ? r.name : L('Naya niyam', 'New rule'), h('div', null, [F(L('Naam', 'Name'), name), h('div', { class: 'row' }, [F(L('Kaise', 'Basis'), basis), F(L('Kitna', 'How much'), amt)]), F('Brand', brand), h('div', { class: 'row' }, [F(L('Daam se', 'Price from'), minP), F(L('Daam tak', 'Price up to'), maxP)]), F(L('Sirf is salesman ke liye', 'Only for this salesperson'), sp), btn, del]));
  }

  // ---------- Dealers ----------
  S.dealers = function () {
    var pg = page(L('Dealer ka udhaar', 'Dealer credit', 'डीलर का उधार'), L('seema · din · baaki', 'limit · days · balance'), '#/kamai');
    API.fast('b2b.dealers', {}).then(function (d) {
      pg.set([h('div', { class: 'grid2' }, [stat(L('Kul baaki', 'Total owed'), money(d.total_owed, true)), stat(L('Samay paar', 'Overdue'), money(d.total_overdue, true), d.over_limit ? d.over_limit + L(' dealer seema ke paar', ' dealers over limit') : null, 'red')]),
        h('div', { class: 'card pad0 list mt' }, d.rows.length ? d.rows.map(function (r) {
          return row(r.name, (r.credit_limit ? L('seema ', 'limit ') + UI.short(r.credit_limit) + (r.credit_days ? ' · ' + r.credit_days + ' ' + t('days') : '') : L('seema tay nahi', 'no limit set')) + (r.bills ? ' · ' + r.bills + ' ' + t('bills') + ' · ' + L('sabse purana ', 'oldest ') + r.oldest_days + ' ' + t('days') : '') + ' · 90d ' + UI.short(r.sale_90d), h('div', null, [h('div', { class: 'amt' }, money(r.owed, true)), r.over_limit ? tag(L('seema paar', 'over limit'), 'r') : (r.overdue > 0 ? tag(L('samay paar', 'overdue'), 'y') : null)]), { chev: true, onClick: function () {
            var p = (API.state.masters.parties || []).filter(function (x) { return x.id === r.party_id; })[0] || { id: r.party_id, name: r.name, mobile: r.mobile, gstin: r.gstin, credit_limit: r.credit_limit, credit_days: r.credit_days, party_kind: 'Dealer' };
            var sh = UI.sheet(r.name, h('div', null, [h('div', { class: 'grid2' }, [stat(L('Baaki', 'Owed'), money(r.owed, true)), stat(L('Aur kitna de sakte hain', 'Room left'), r.room === '' ? '—' : money(r.room, true))]), h('div', { class: 'row mt' }, [h('button', { class: 'btn ghost', onClick: function () { sh.close(); S.partyForm(Object.assign({}, p, { party_kind: 'Dealer' }), function () { API.clearFast(); App.render(); }); } }, L('Seema / din badlo', 'Change limit / days')), r.owed > 0 && API.on('whatsapp') ? h('button', { class: 'btn ghost', onClick: function () { K.wa(L('Namaste ' + r.name + ', aapka ' + money(r.owed, true) + ' baaki hai' + (r.overdue > 0 ? ', jisme ' + money(r.overdue, true) + ' ka samay nikal chuka hai' : '') + '. Kripya bhugtaan karein. ' + (API.state.settings.shop_name || ''), 'Hello ' + r.name + ', ' + money(r.owed, true) + ' is outstanding' + (r.overdue > 0 ? ', of which ' + money(r.overdue, true) + ' is overdue' : '') + '. Kindly arrange payment. ' + (API.state.settings.shop_name || '')), r.mobile); } }, L('Yaad dilao', 'Remind')) : null]), h('a', { class: 'btn ghost mt', href: '#/pending' }, L('Bill dekho / paisa lo', 'See bills / take payment'))]));
          } });
        }) : h('div', { class: 'empty' }, L('Abhi koi dealer nahi. Party banate waqt "Ye dealer hai" tick karein.', 'No dealers yet. Tick "This is a dealer" when adding a party.')))]);
    }).catch(fail(pg));
    return pg.wrap;
  };

  // ---------- Sale screen: sale type + bulk IMEI ----------
  S.saleTop = function (d, redraw) {
    var retail = API.on('retail'), b2b = API.on('b2b');
    if (!d.sale_type) d.sale_type = !retail ? 'B2B' : (!b2b ? 'Retail' : (API.state.settings.default_sale_type || 'Retail'));
    if (!b2b) return null;
    var bulk = h('button', { class: 'pillbtn', style: { background: 'var(--soft)', color: '#222' }, onClick: function () { bulkSheet(d, redraw); } }, L('IMEI ki list daalo', 'Paste IMEI list'));
    var typeChips = retail ? chips([['Retail', L('Retail', 'Retail')], ['B2B', L('Dealer (B2B)', 'Dealer (B2B)')]], d.sale_type, function (v) { d.sale_type = v; redraw(); }) : h('div', { class: 'b small' }, L('Dealer bill (B2B)', 'Dealer bill (B2B)'));
    return h('div', { class: 'row mb', style: { alignItems: 'center' } }, [h('div', { style: { flex: 1 } }, typeChips), d.sale_type === 'B2B' ? h('div', { style: { flex: '0 0 auto' } }, bulk) : null]);
  };
  function bulkSheet(d, redraw) {
    var ta = h('textarea', { rows: 7, placeholder: L('IMEI paste karein ya scanner se ek ek scan karein. Aakhri 4-6 ank bhi chalenge.', 'Paste IMEIs or scan them one by one. The last 4-6 digits also work.'), style: { fontFamily: 'monospace', fontSize: '13px' } }), out = h('div');
    var btn = h('button', { class: 'btn gold', onClick: function () { run(btn, API.call('b2b.resolve', { text: ta.value, sale_type: d.sale_type }), null, function (r) {
      btn.disabled = false; btn.textContent = L('Khojo', 'Find'); out.innerHTML = '';
      var good = r.rows.filter(function (x) { return x.ok && !d.lines.some(function (l) { return l.unit_id === x.unit_id; }); }), bad = r.rows.filter(function (x) { return !x.ok; });
      if (bad.length) out.appendChild(h('div', { class: 'note red mt small' }, bad.map(function (x) { return x.imei + ': ' + x.error; }).join(' · ')));
      if (good.length) {
        var total = good.reduce(function (a, x) { return a + x.price; }, 0);
        out.appendChild(h('div', { class: 'card pad0 list mt' }, good.slice(0, 40).map(function (x) { return row(x.name, 'IMEI …' + String(x.imei).slice(-6), h('div', { class: 'amt' }, money(x.price, true))); })));
        out.appendChild(h('button', { class: 'btn gold mt', onClick: function () { good.forEach(function (x) { d.lines.push({ variant_id: x.variant_id, unit_id: x.unit_id, imei: x.imei, name: x.name + (x.condition === 'Old' ? ' (Pre-owned)' : ''), colour: '', age: x.days || 0, qty: 1, rate_incl: x.price || 0, min_price: x.min_price, cost: x.landing }); }); sh.close(); redraw(); } }, good.length + L(' phone bill mein daalo · ', ' units: add to bill · ') + money(total, true)));
      }
    }); } }, L('Khojo', 'Find'));
    var sh = UI.sheet(L('IMEI ki list', 'IMEI list'), h('div', null, [ta, h('div', { class: 'mt' }), btn, out]));
    setTimeout(function () { ta.focus(); }, 60);
  }

  // ---------- PDF on demand ----------
  S.pdfBtn = function (sale) {
    if (!API.on('bill_pdf')) return null;
    if (!sale || !sale.id || API.state.demo) return null;
    var label = L('PDF kholo (download / print)', 'Open PDF (download / print)', 'PDF खोलें (डाउनलोड / प्रिंट)');
    // The tab is opened at the tap itself (a tab opened later, after the server answers, gets blocked on phones) and pointed at the PDF once it is ready.
    var open = h('button', { class: 'btn gold', onClick: function () {
      var w = window.open('', '_blank');
      if (w) { try { w.document.write('<p style="font-family:sans-serif;padding:24px">PDF ban raha hai…</p>'); } catch (e) { } }
      open.disabled = true; open.innerHTML = '<span class="spin"></span>';
      API.call('pdf.link', { id: sale.id }).then(function (r) {
        open.disabled = false; open.textContent = label; sale.pdf_url = r.download;
        if (w) w.location.href = r.url; else location.href = r.url;
      }).catch(function (e) { if (w) w.close(); open.disabled = false; open.textContent = label; UI.toast(e.message, 'err', 6000); });
    } }, label);
    var mail = h('button', { class: 'btn ghost', style: { flex: '0 0 auto', width: 'auto', padding: '0 16px' }, onClick: function () {
      var to = K.inp(API.state.settings.owner_email || '', { type: 'email', placeholder: 'name@gmail.com' });
      var go = h('button', { class: 'btn gold', onClick: function () { run(go, API.call('pdf.email', { id: sale.id, to: to.value }), function (r) { return L('Bill ' + r.to + ' par bhej diya', 'Bill sent to ' + r.to); }, function () { sh.close(); }); } }, L('Bhejo', 'Send'));
      var sh = UI.sheet(L('Bill email par bhejo', 'Email the bill'), h('div', null, [F(L('Kis email par (PDF saath mein jaayega)', 'Send to (the PDF is attached)'), to), go]));
    } }, 'Email');
    return h('div', { class: 'row mt' }, [open, mail]);
  };

  // ---------- Suvidha (features) ----------
  var GROUPS = function () { return { sale: L('Bikri', 'Selling', 'बिक्री'), earn: L('Kamai', 'Earnings', 'कमाई'), stock: L('Stock', 'Stock', 'स्टॉक'), books: L('Hisaab-kitaab', 'Books', 'हिसाब-किताब'), setup: L('Aur', 'More', 'और') }; };
  function modName(x) { return L(x.name, x.name_en, x.name_hi); }
  function featureList(list, opts) {
    var G = GROUPS(), out = [], state = {};
    Object.keys(G).forEach(function (g) {
      var rows = list.filter(function (x) { return x.group === g && (opts.admin || !x.admin); }); if (!rows.length) return;
      out.push(h('div', { class: 'sec' }, [h('span', null, G[g])]));
      out.push(h('div', { class: 'card' }, rows.map(function (x) {
        var en = h('input', { type: 'checkbox', checked: x.enabled, disabled: x.locked && !opts.admin, style: { flex: '0 0 20px' }, onChange: function () { state[x.module] = state[x.module] || {}; state[x.module].enabled = en.checked; } });
        var lk = opts.admin ? h('label', { class: 'xs mute', style: { display: 'flex', alignItems: 'center', gap: '4px', flex: '0 0 auto' } }, [h('input', { type: 'checkbox', checked: x.locked, style: { width: '16px', height: '16px' }, onChange: function () { state[x.module] = state[x.module] || {}; state[x.module].locked = this.checked; } }), 'lock']) : (x.locked ? tag('lock', 'r') : null);
        return h('div', { class: 'row', style: { minHeight: '46px' } }, [h('label', { class: 'row', style: { flex: 1 } }, [en, h('span', null, modName(x))]), lk]);
      })));
    });
    return { els: out, state: state };
  }
  S.suvidha = function () {
    var pg = page(L('Suvidha', 'Features', 'सुविधा'), L('jo kaam ka ho wahi chalu rakhein', 'keep on only what you use'), '#/more');
    API.call('profile.get').then(function (d) {
      var can = API.can('settings'), fl = featureList(d.list, { admin: false });
      var type = sel(d.types.map(function (x) { return [x.code, x.name]; }), d.shop_type);
      var typeBtn = h('button', { class: 'btn ghost', style: { flex: '0 0 auto', width: 'auto', padding: '0 16px' }, onClick: function () { UI.confirm(L('Dukaan ka prakar badalne se suvidha us hisaab se chalu / band ho jaayengi. Data kuch nahi hatega.', 'Changing the shop type switches features on / off to suit it. No data is removed.')).then(function (ok) { if (ok) run(typeBtn, API.call('profile.type', { type: type.value }), L('Badal gaya', 'Changed'), function (r) { API.setModules(r.modules); App.render(); }); }); } }, L('Lagao', 'Apply'));
      var btn = h('button', { class: 'btn gold mt', onClick: function () { var mods = {}; Object.keys(fl.state).forEach(function (k) { if ('enabled' in fl.state[k]) mods[k] = fl.state[k].enabled; }); run(btn, API.call('profile.set', { modules: mods }), L('Save ho gaya', 'Saved'), function (r) { API.setModules(r.modules); App.render(); }); } }, t('save'));
      pg.set([can ? h('div', { class: 'card' }, [F(L('Dukaan kaisi hai', 'Kind of shop'), h('div', { class: 'row' }, [type, typeBtn]))]) : null].concat(fl.els).concat([can ? btn : null, h('div', { class: 'note blue mt small' }, L('Koi naya kaam jodna ho, jaise apna alag workflow, report ya bill ka design, to bata dein. Software aapke kaam ke hisaab se badla ja sakta hai.', 'If you need something added, such as your own workflow, a report or a bill design, tell us. The software can be shaped around how you work.'))]));
    }).catch(fail(pg));
    return pg.wrap;
  };
  /** Console: features of one client (super admin). */
  S.clientLock = function (c) {
    var body = h('div', null, UI.spinner());
    var sh = UI.sheet(c.name + ' · ' + L('Suvidha', 'Features'), body, { sticky: true });
    API.call('clients.profile', { code: c.code }).then(function (d) {
      var type = sel([['', L('Prakar mat badlo', 'Leave type as is') + ' (' + d.shop_type + ')']].concat(d.types.map(function (x) { return [x.code, x.name]; })), '');
      var locks = {}, list = h('div');
      d.list.forEach(function (x) { var lk = h('input', { type: 'checkbox', checked: x.locked, style: { flex: '0 0 20px' }, onChange: function () { locks[x.module] = lk.checked; } }); list.appendChild(h('label', { class: 'row', style: { minHeight: '42px' } }, [lk, h('span', { style: { flex: 1 } }, x.name_en), x.enabled && !x.locked ? tag('on', 'g') : tag(x.locked ? 'locked' : 'off', x.locked ? 'r' : 'y')])); });
      var btn = h('button', { class: 'btn gold mt', onClick: function () { run(btn, API.call('clients.lock', { code: c.code, lock: locks, shop_type: type.value }), L('Save ho gaya', 'Saved'), function () { sh.close(); }); } }, t('save'));
      body.innerHTML = ''; body.appendChild(h('div', null, [F(L('Dukaan ka prakar', 'Shop type'), type), h('div', { class: 'xs mute mb' }, L('Tick = lock. Lock ki hui suvidha client khud chalu nahi kar sakta. Edit / cancel / delete har naye client mein lock se shuru hoti hain: dena ho to tick hatao, phir us dukaan mein login karke Users mein us aadmi ko ye ijaazat do.', 'Tick = locked. A locked feature cannot be switched on by the client. Edit / cancel / delete start locked for every client: to give them, untick, then log in to that shop and give the right to the user in Users.')), h('div', { class: 'card' }, list), btn]));
    }).catch(function (e) { body.innerHTML = ''; body.appendChild(h('div', { class: 'note red' }, e.message)); });
  };

  // ---------- Inbox + notification ----------
  var unread = 0;
  S.bell = function () {
    var dot = h('span', { style: { position: 'absolute', top: '-3px', right: '-3px', minWidth: '16px', height: '16px', borderRadius: '8px', background: 'var(--red)', color: '#fff', fontSize: '10px', fontWeight: 800, display: unread ? 'flex' : 'none', alignItems: 'center', justifyContent: 'center', padding: '0 3px' } }, unread || '');
    var a = h('a', { href: '#/inbox', class: 'pillbtn', 'aria-label': 'Inbox', style: { position: 'relative', padding: '0 10px' } }, ['🔔', dot]);
    a.setCount = function (n) { unread = n || 0; dot.textContent = unread || ''; dot.style.display = unread ? 'flex' : 'none'; };
    return a;
  };
  S.inbox = function () {
    var pg = page(L('Sandesh', 'Inbox', 'संदेश'), '', '#/home');
    var pushBox = h('div');
    function drawPush() {
      pushBox.innerHTML = '';
      if (!API.on('push')) return;
      API.pushState().then(function (st) {
        if (st === 'demo' || st === 'unsupported') return;
        if (st === 'denied') { pushBox.appendChild(h('div', { class: 'note small mb' }, L('Is phone par notification band hai. Phone ki setting mein is site ke liye chalu karein.', 'Notifications are blocked on this phone. Turn them on for this site in phone settings.'))); return; }
        var b = h('button', { class: 'btn ' + (st === 'on' ? 'ghost' : 'gold') + ' mb', onClick: function () { b.disabled = true; (st === 'on' ? API.pushOff() : API.pushOn()).then(function () { UI.toast(st === 'on' ? L('Notification band', 'Notifications off') : L('Notification chalu', 'Notifications on'), 'ok'); drawPush(); }).catch(function (e) { b.disabled = false; UI.toast(e.message, 'err', 6000); }); } }, st === 'on' ? L('Is phone par notification band karo', 'Turn off notifications on this phone') : L('Is phone par notification chalu karo', 'Turn on notifications on this phone'));
        pushBox.appendChild(b);
        if (st !== 'on' && /iPhone|iPad/.test(navigator.userAgent) && !window.navigator.standalone) pushBox.appendChild(h('div', { class: 'xs mute mb' }, L('iPhone par pehle Share > Add to Home Screen karein, phir wahan se app kholkar chalu karein.', 'On iPhone first use Share > Add to Home Screen, then open the app from there and turn this on.')));
      });
    }
    drawPush();
    API.call('inbox.list', { limit: 60 }).then(function (d) {
      pg.set([pushBox, h('div', { class: 'card pad0 list' }, d.rows.length ? d.rows.map(function (n) { return h('a', { href: n.link || '#/inbox', class: 'item click', style: n.read ? null : { background: 'var(--gold-t)' } }, [h('div', { class: 'grow' }, [h('div', { class: 't' }, n.title), n.body ? h('div', { class: 's', style: { whiteSpace: 'normal' } }, n.body) : null, h('div', { class: 'xs mute' }, UI.fdt(n.ts))])]); }) : h('div', { class: 'empty' }, L('Abhi koi sandesh nahi', 'No messages yet')))]);
      if (d.unread) API.call('inbox.read', {}).then(function () { unread = 0; }).catch(function () { });
    }).catch(fail(pg));
    return pg.wrap;
  };

  // ---------- Home: one extra tile + bell count ----------
  S.homeExtras = function (wrap) {
    API.fast('home.extras').then(function (x) {
      if (x.modules) API.setModules(x.modules);
      var bell = wrap.querySelector('a[href="#/inbox"]'); if (bell && bell.setCount) bell.setCount(x.inbox_unread);
      var el = wrap.querySelector('[data-tile=kamai] .s'); if (!el) return;
      var bits = [];
      if (x.schemes) bits.push('Scheme ' + UI.short(x.schemes.pending + x.schemes.unclaimed));
      if (x.finance && x.finance.pending) bits.push('Finance ' + UI.short(x.finance.pending));
      if (x.used && x.used.pending) bits.push(x.used.pending + L(' IMEI check', ' IMEI checks'));
      if (x.dealers && x.dealers.overdue) bits.push(L('Dealer ', 'Dealers ') + UI.short(x.dealers.overdue));
      el.textContent = bits.length ? bits.join(' · ') : L('scheme · finance · commission', 'schemes · finance · commission');
      var old = wrap.querySelector('.kamai-alert'); if (old) old.remove();
      if (x.schemes && x.schemes.ending && x.schemes.ending.length) { var e = x.schemes.ending[0]; var c = wrap.querySelector('.content'); c.insertBefore(h('a', { href: '#/scheme/' + e.id, class: 'note mb kamai-alert', style: { display: 'block' } }, L(e.name + ': ' + e.days_left + ' din bache, ' + e.need + ' aur bikein to agla slab', e.name + ': ' + e.days_left + ' days left, ' + e.need + ' more for the next slab')), c.firstChild); }
    }).catch(function () { });
  };

  // ---------- Partner: munafe ka batwara ----------
  S.partners = function (params) {
    var from = (params && params.from) || K.monthStart(), to = (params && params.to) || UI.today();
    var pg = page(L('Partner ka munafa batwara', 'Partner profit sharing', 'पार्टनर का मुनाफ़ा बँटवारा'), L('hissa · poonji par byaaj · salary', 'share · interest on capital · salary'), '#/kamai');
    Promise.all([API.call('partners.config'), API.call('partners.preview', { from: from, to: to }), API.call('partners.list')]).then(function (res) {
      var cfg = res[0], v = res[1], hist = res[2];
      // --- setup ---
      var intOn = h('input', { type: 'checkbox', checked: cfg.interest_on, style: { flex: '0 0 20px' } }), salOn = h('input', { type: 'checkbox', checked: cfg.salary_on, style: { flex: '0 0 20px' } }), pct = numInp(cfg.interest_pct, '%');
      pct.style.cssText = 'width:80px;height:40px;text-align:right;flex:0 0 auto';
      var ins = cfg.partners.map(function (p) { return { p: p, share: numInp(p.share_pct || '', '%'), sal: numInp(p.salary_monthly || '', '₹') }; });
      var totEl = h('div', { class: 'xs mute' });
      function showTot() { var s = ins.reduce(function (a, x) { return a + UI.num(x.share.value); }, 0); totEl.textContent = L('Kul hissa: ', 'Total share: ') + s + '%' + (Math.abs(s - 100) > 0.01 ? L(' (100 hona chahiye)', ' (must be 100)') : ' ✔'); totEl.className = 'xs ' + (Math.abs(s - 100) > 0.01 ? 'red' : 'green'); }
      ins.forEach(function (x) { x.share.addEventListener('input', showTot); }); showTot();
      var saveBtn = h('button', { class: 'btn ghost mt', onClick: function () { run(saveBtn, API.call('partners.saveConfig', { partners: ins.map(function (x) { return { ledger_id: x.p.ledger_id, share_pct: UI.num(x.share.value), salary_monthly: UI.num(x.sal.value) }; }), interest_on: intOn.checked, salary_on: salOn.checked, interest_pct: UI.num(pct.value) }), L('Save ho gaya', 'Saved'), function () { App.render(); }); } }, L('Ye tareeka save karo', 'Save this setup'));
      var setup = h('div', { class: 'card' }, [
        cfg.partners.length ? h('div', { class: 'row xs mute', style: { marginBottom: '6px' } }, [h('div', { style: { flex: 2 } }, 'Partner'), h('div', { style: { flex: 1 } }, L('Hissa %', 'Share %')), h('div', { style: { flex: 1 } }, L('Salary / mahina', 'Salary / month'))]) : null,
        ins.map(function (x) { return h('div', { class: 'row', style: { marginBottom: '8px', alignItems: 'center' } }, [h('div', { style: { flex: 2 } }, [h('div', { class: 'b' }, x.p.name), h('div', { class: 'xs mute' }, L('Poonji ', 'Capital ') + money(x.p.capital, true))]), h('div', { style: { flex: 1 } }, x.share), h('div', { style: { flex: 1 } }, x.sal)]); }),
        cfg.partners.length ? totEl : h('div', { class: 'empty' }, L('Abhi koi partner ka khaata nahi hai. Accounts > Naya account > Partner capital se banayein.', 'No partner accounts yet. Add them from Accounts > New account > Partner capital.')),
        h('label', { class: 'row mt', style: { minHeight: '44px' } }, [intOn, h('span', { style: { flex: 1 } }, L('Poonji par byaaj do (saal ka %)', 'Give interest on capital (% a year)')), pct]),
        h('label', { class: 'row', style: { minHeight: '44px' } }, [salOn, h('span', null, L('Partner ko salary do (upar bhari rakam)', 'Give partners a salary (amounts above)'))]),
        h('div', { class: 'xs mute' }, L('Dono band hon to poora munafa sirf hissa % se batega. Salary aur byaaj dukaan ka kharcha nahi ginte, ye munafe ka hi batwara hai.', 'With both off, the whole profit is split by share % only. Salary and interest are not counted as shop expenses, they are part of the split.')),
        cfg.partners.length ? saveBtn : null]);
      // --- working for the period ---
      var canDo = !v.warnings.some(function (w) { return /100%|khaata nahi/.test(w); }) && !v.already && v.rows.length;
      var doBtn = h('button', { class: 'btn gold mt', disabled: !canDo, onClick: function () { UI.confirm(L(UI.fdate(v.from) + ' se ' + UI.fdate(v.to) + ' ka munafa ' + money(v.net_profit, true) + ' partner ki poonji mein jodein?', 'Add the profit of ' + money(v.net_profit, true) + ' for ' + UI.fdate(v.from) + ' to ' + UI.fdate(v.to) + ' to the partners\' capital?')).then(function (ok) { if (ok) run(doBtn, API.call('partners.distribute', { from: v.from, to: v.to }), L('Batwara ho gaya, poonji mein jud gaya', 'Split done and added to capital'), function () { App.render(); }); }); } }, L('Batwara pakka karo', 'Confirm the split'));
      var cols = [['Partner', null]].concat(v.salary_on ? [[L('Salary', 'Salary'), 'salary']] : []).concat(v.interest_on ? [[L('Byaaj', 'Interest'), 'interest']] : []).concat([[L('Hissa', 'Share'), 'share'], [L('Kul', 'Total'), 'total']]);
      var table = h('div', { class: 'card pad0', style: { overflowX: 'auto' } }, h('table', { class: 'tbl' }, [h('thead', null, h('tr', null, cols.map(function (c, i) { return h('th', { class: i ? 'r' : '' }, c[0]); }))), h('tbody', null, v.rows.map(function (r) { return h('tr', null, cols.map(function (c, i) { return h('td', { class: i ? 'r' + (c[1] === 'total' ? ' b' : '') + (r[c[1]] < 0 ? ' red' : '') : 'b' }, i ? money(r[c[1]], true) : r.name + ' (' + r.share_pct + '%)'); })); }))]));
      pg.set([
        h('div', { class: 'sec', style: { marginTop: 0 } }, [h('span', null, L('1 · Tareeka', '1 · Setup'))]), setup,
        h('div', { class: 'sec' }, [h('span', null, L('2 · Kis dauraan ka munafa', '2 · Profit for which period'))]),
        K.range(from, to, function (a, b) { location.hash = '#/partners?from=' + a + '&to=' + b; }),
        h('div', { class: 'grid2' }, [stat(L('Munafa (P&L wala)', 'Net profit (as in P&L)'), money(v.net_profit, true), v.days + ' ' + t('days'), v.net_profit < 0 ? 'red' : 'green'), stat(L('Hissa se batne wala', 'To be split by share'), money(v.divisible, true), (v.salary_on ? L('salary ', 'salary ') + UI.short(v.salary_total) + ' ' : '') + (v.interest_on ? L('byaaj ', 'interest ') + UI.short(v.interest_total) : '') || null)]),
        v.warnings.map(function (w) { return h('div', { class: 'note mt small' }, w); }),
        v.already ? h('div', { class: 'note blue mt small' }, L('Is dauraan ka batwara ho chuka hai (' + UI.fdate(v.already.from) + ' se ' + UI.fdate(v.already.to) + '). Neeche list mein hai.', 'This period is already shared (' + UI.fdate(v.already.from) + ' to ' + UI.fdate(v.already.to) + '). See the list below.')) : null,
        v.rows.length ? h('div', { class: 'mt' }) : null, v.rows.length ? table : null, v.rows.length ? doBtn : null,
        hist.length ? h('div', { class: 'sec' }, [h('span', null, L('Ho chuke batware', 'Past splits'))]) : null,
        hist.length ? h('div', { class: 'card pad0 list' }, hist.map(function (x) { return row(UI.fdate(x.from_date) + ' → ' + UI.fdate(x.to_date), x.rows.map(function (r) { return r.name + ' ' + money(r.total, true); }).join(' · '), h('div', { class: 'amt' }, money(x.net_profit, true)), { chev: true, onClick: function () { UI.prompt(L('Ye batwara hatao', 'Remove this split'), L('Kaaran (poonji pehle jaisi ho jaayegi)', 'Reason (capital goes back to what it was)')).then(function (why) { if (why !== null) API.call('partners.cancel', { id: x.id, reason: why }).then(function () { UI.toast(L('Batwara hata diya', 'Split removed'), 'ok'); App.render(); }).catch(function (e) { UI.toast(e.message, 'err'); }); }); } }); })) : null
      ]);
    }).catch(fail(pg));
    return pg.wrap;
  };

  // ---------- Camera scan (IMEI barcode) ----------
  S.scan = function (done) {
    if (!('BarcodeDetector' in window) || !navigator.mediaDevices) return UI.toast(L('Is phone ka browser camera scan nahi chalata. IMEI type ya paste karein, ya bluetooth scanner lagayein.', 'This browser cannot scan with the camera. Type or paste the IMEI, or use a bluetooth scanner.'), '', 5000);
    var video = h('video', { autoplay: true, playsinline: true, muted: true, style: { width: '100%', borderRadius: '12px', background: '#000', maxHeight: '50vh' } }), stream = null, stop = false;
    var sh = UI.sheet(L('Barcode par camera rakhein', 'Point the camera at the barcode'), h('div', null, [video, h('div', { class: 'xs mute mt center' }, L('Dabbe par IMEI wala barcode', 'The IMEI barcode on the box'))]), { onClose: function () { stop = true; if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); } });
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }).then(function (st) {
      stream = st; video.srcObject = st;
      var det = new window.BarcodeDetector({ formats: ['code_128', 'code_39', 'ean_13', 'qr_code'] });
      (function tick() {
        if (stop) return;
        det.detect(video).then(function (codes) {
          var hit = codes.map(function (c) { return String(c.rawValue).replace(/\D/g, ''); }).filter(function (v) { return v.length >= 14 && v.length <= 16; })[0];
          if (hit) { stop = true; sh.close(); done(hit.slice(0, 15)); } else setTimeout(tick, 250);
        }).catch(function () { setTimeout(tick, 400); });
      })();
    }).catch(function () { sh.close(); UI.toast(L('Camera ki ijaazat nahi mili', 'Camera permission was not given'), 'err'); });
  };
})(window.Screens);
