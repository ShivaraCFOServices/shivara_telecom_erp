/* Screens part 7: Kamai hub, Schemes, Claims, Price drop, Asli margin, TDS, Activation dates */
(function (S) {
  var h = UI.h, icon = UI.icon, money = UI.money, L = window.L;

  // ---------- small building blocks (shared with screens8.js through S.kit) ----------
  function F(label, el, hint) { return h('div', { class: 'field' }, [h('label', { class: 'lbl' }, label), el, hint ? h('div', { class: 'xs mute', style: { marginTop: '4px' } }, hint) : null]); }
  function inp(v, o) { return h('input', Object.assign({ value: v === null || v === undefined ? '' : v }, o || {})); }
  function numInp(v, ph) { return inp(v, { inputmode: 'decimal', placeholder: ph || '' }); }
  function dateInp(v) { return h('input', { type: 'date', value: v === undefined ? UI.today() : (v || '') }); }
  function sel(opts, v) { return h('select', null, opts.map(function (o) { return h('option', { value: o[0], selected: String(o[0]) === String(v === undefined || v === null ? '' : v) }, o[1]); })); }
  function chips(opts, v, cb) {
    var el = h('div', { class: 'chips' });
    el.val = v;
    opts.forEach(function (o) { el.appendChild(h('button', { class: 'chip' + (o[0] === v ? ' on' : ''), onClick: function () { el.val = o[0]; Array.from(el.children).forEach(function (x) { x.classList.remove('on'); }); this.classList.add('on'); if (cb) cb(o[0]); } }, o[1])); });
    return el;
  }
  function stat(k, v, s, cls) { return h('div', { class: 'card', style: { padding: '12px' } }, [h('div', { class: 'xs mute' }, k), h('div', { class: cls || '', style: { fontSize: '19px', fontWeight: 800 } }, v), s ? h('div', { class: 'xs mute' }, s) : null]); }
  function row(title, sub, right, o) {
    o = o || {};
    return h(o.href ? 'a' : 'div', { class: 'item' + (o.href || o.onClick ? ' click' : ''), href: o.href, onClick: o.onClick }, [o.avatar ? h('div', { class: 'avatar', style: { background: o.bg || 'var(--soft)', color: o.fg || '#444' } }, o.avatar) : null, h('div', { class: 'grow' }, [h('div', { class: 't' }, title), sub ? h('div', { class: 's' }, sub) : null]), right !== undefined && right !== null ? h('div', { class: 'right' }, right) : null, o.href || o.chev ? icon('chev') : null]);
  }
  function tag(text, c) { return h('span', { class: 'tag ' + (c || 'y') }, text); }
  function page(title, sub, back, opts) {
    opts = opts || {};
    var wrap = h('div'); wrap.appendChild(UI.topbar(title, sub || '', { back: back, right: opts.right, extra: opts.extra }));
    var body = h('div', { class: 'content' }, UI.spinner()); wrap.appendChild(body);
    if (opts.foot) wrap.appendChild(opts.foot); else wrap.appendChild(UI.tabbar(''));
    return { wrap: wrap, body: body, set: function (kids) { body.innerHTML = ''; (function add(list) { (list || []).forEach(function (k) { if (Array.isArray(k)) add(k); else if (k) body.appendChild(k); }); })(kids); } };
  }
  function fail(pg) { return function (e) { if (pg && pg.body.querySelector('.spin')) pg.set([h('div', { class: 'note red' }, e.message)]); else UI.toast(e.message, 'err', 5000); }; }
  function run(btn, promise, okMsg, then) {
    var label = btn.textContent; btn.disabled = true; btn.innerHTML = '<span class="spin"></span>';
    return promise.then(function (r) { API.clearFast(); if (okMsg) UI.toast(typeof okMsg === 'function' ? okMsg(r) : okMsg, 'ok'); if (then) then(r); return r; })
      .catch(function (e) { btn.disabled = false; btn.textContent = label; UI.toast(e.message, 'err', 6000); });
  }
  function parties(kind) { var m = API.state.masters || { parties: [] }; return m.parties.filter(function (p) { return !kind || p.type === kind || p.type === 'Both'; }); }
  function partySel(kind, v, blank) { return Quick.attach(sel([['', blank || L('Chunein', 'Choose', 'चुनें')]].concat(parties(kind).map(function (p) { return [p.id, p.name]; })), v), kind === 'Customer' ? L('Naya dealer / grahak', 'New dealer / customer') : L('Naya supplier', 'New supplier'), Quick.party(kind || 'Supplier')); }
  function modeSel(kinds, v) { var m = (API.state.masters || {}).paymentModes || []; return sel(m.filter(function (x) { return !kinds || kinds.indexOf(x.kind) >= 0; }).map(function (x) { return [x.id, x.name]; }), v); }
  function monthStart() { return UI.today().slice(0, 8) + '01'; }
  function fyStart() { var t = UI.today(), y = Number(t.slice(0, 4)); return (Number(t.slice(5, 7)) >= 4 ? y : y - 1) + '-04-01'; }
  function range(from, to, cb) {
    var a = dateInp(from), b = dateInp(to); a.style.height = b.style.height = '40px';
    var go = function () { cb(a.value, b.value); }; a.addEventListener('change', go); b.addEventListener('change', go);
    return h('div', { class: 'row mb' }, [a, h('span', { class: 'mute', style: { flex: '0 0 auto' } }, L('se', 'to', 'से')), b]);
  }
  function csv(name, rows) {
    var text = rows.map(function (r) { return r.map(function (c) { c = String(c === null || c === undefined ? '' : c); return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(','); }).join('\n');
    var a = h('a', { href: URL.createObjectURL(new Blob(['﻿' + text], { type: 'text/csv' })), download: name }); document.body.appendChild(a); a.click(); a.remove();
  }
  function wa(text, mobile) { var m = String(mobile || '').replace(/\D/g, ''); if (m.length === 10) m = '91' + m; window.open('https://wa.me/' + m + '?text=' + encodeURIComponent(text), '_blank'); }
  S.kit = { F: F, inp: inp, numInp: numInp, dateInp: dateInp, sel: sel, chips: chips, stat: stat, row: row, tag: tag, page: page, fail: fail, run: run, parties: parties, partySel: partySel, modeSel: modeSel, monthStart: monthStart, fyStart: fyStart, range: range, csv: csv, wa: wa };

  // ---------- Kamai hub ----------
  S.kamai = function () {
    var pg = page(L('Kamai aur hisaab', 'Earnings and controls', 'कमाई और हिसाब'), L('scheme · finance · commission · dealer', 'schemes · finance · commission · dealers'), '#/home');
    function draw(x) {
      x = x || {};
      var items = [];
      var add = function (mod, perm, href, ic, title, sub, right) { if (API.on(mod) && (!perm || API.can(perm))) items.push(row(title, sub, right, { href: href, avatar: icon(ic, 18) })); };
      add('schemes', 'schemes', '#/schemes', 'chart', L('Scheme aur claim', 'Schemes and claims', 'स्कीम और क्लेम'), x.schemes ? L('Aana baaki ', 'Pending ') + UI.short(x.schemes.pending) + ' · ' + L('claim banana baaki ', 'to be claimed ') + UI.short(x.schemes.unclaimed) : L('brand ki scheme, slab, claim', 'brand schemes, slabs, claims'));
      add('price_drop', 'schemes', '#/pricedrop', 'box', L('Price drop claim', 'Price drop claim', 'प्राइस ड्रॉप क्लेम'), L('daam gira to stock ka claim, IMEI list ke saath', 'claim on stock when the price falls, with IMEI list'));
      add('schemes', 'reports', '#/margin', 'chart', L('Asli margin', 'True margin', 'असली मार्जिन'), L('bill ka margin + scheme', 'bill margin + scheme'));
      add('finance', 'sale', '#/finance', 'bank', L('Finance company ka hisaab', 'Finance company reconciliation', 'फ़ाइनेंस कंपनी का हिसाब'), x.finance ? x.finance.deals + L(' file · aana baaki ', ' files · pending ') + UI.short(x.finance.pending) : L('DO number se milaan', 'match by DO number'));
      add('income', 'sale', '#/income', 'wallet', L('Upar ki kamai', 'Other income', 'ऊपर की कमाई'), x.income ? L('Is mahine ', 'This month ') + UI.short(x.income.month) + ' · ' + L('aana baaki ', 'pending ') + UI.short(x.income.pending) : L('protection plan, SIM, recharge', 'protection plan, SIM, recharge'));
      add('incentive', 'reports', '#/incentive', 'users', L('Staff incentive', 'Staff incentives', 'स्टाफ़ इंसेंटिव'), L('kisne kitna becha, kitna banta hai', 'who sold what and what is due'));
      add('partner_share', 'accounts', '#/partners', 'users', L('Partner ka munafa batwara', 'Partner profit sharing', 'पार्टनर का मुनाफ़ा बँटवारा'), L('hissa %, poonji par byaaj, salary', 'share %, interest on capital, salary'));
      add('b2b', 'reports', '#/dealers', 'users', L('Dealer ka udhaar', 'Dealer credit', 'डीलर का उधार'), x.dealers ? L('Baaki ', 'Owed ') + UI.short(x.dealers.owed) + (x.dealers.overdue ? ' · ' + L('samay paar ', 'overdue ') + UI.short(x.dealers.overdue) : '') + (x.dealers.over_limit ? ' · ' + x.dealers.over_limit + L(' seema paar', ' over limit') : '') : L('seema, din, baaki', 'limit, days, balance'));
      add('used', 'stock', '#/used', 'phone', L('Purana phone register', 'Used phone register', 'पुराना फ़ोन रजिस्टर'), x.used ? (x.used.pending ? x.used.pending + L(' phone ka check baaki', ' phones to be checked') : L('sab phone ka check ho chuka', 'all phones checked')) : L('IMEI ka sarkari check aur ID', 'government IMEI check and ID'));
      add('schemes', 'reports', '#/tds', 'edit', L('Scheme par kata TDS', 'TDS cut on schemes', 'स्कीम पर कटा TDS'), L('26AS se milane ke liye', 'to match with 26AS'));
      pg.set([items.length ? h('div', { class: 'card pad0 list menu' }, items) : h('div', { class: 'empty' }, L('Abhi yahan kuch chalu nahi hai. More > Suvidha mein chalu karein.', 'Nothing is switched on here yet. Turn features on in More > Features.'))]);
    }
    API.fast('home.extras').then(function (x) { if (x.modules) API.setModules(x.modules); draw(x); }).catch(function () { draw({}); });
    return pg.wrap;
  };

  // ---------- Schemes ----------
  var TYPES = function () { return [['sellout', L('Bikne par (sell-out)', 'On sale (sell-out)')], ['sellin', L('Kharid par (sell-in)', 'On purchase (sell-in)')], ['activation', L('Activation par', 'On activation')], ['manual', L('Haath se (sirf rakam)', 'Manual (amount only)')]]; };
  function typeName(t) { return ({ sellout: L('Bikne par', 'Sell-out'), sellin: L('Kharid par', 'Sell-in'), activation: 'Activation', price_drop: 'Price drop', manual: L('Haath se', 'Manual') })[t] || t; }
  function nextLine(s) { var n = s.next; if (!n || !(n.need > 0)) return null; return L(n.need + ' aur bikein to ' + (n.extra_on_reach > 0 ? money(n.extra_on_reach, true) + ' aur banega' : 'agla slab lagega'), n.need + ' more to go' + (n.extra_on_reach > 0 ? ' for ' + money(n.extra_on_reach, true) + ' extra' : ' for the next slab')); }

  S.schemes = function (params) {
    var tab = (params && params.tab) || 'run';
    var pg = page(L('Scheme aur claim', 'Schemes and claims', 'स्कीम और क्लेम'), '', '#/kamai', { right: h('a', { href: '#/scheme/new', class: 'pillbtn' }, '+ ' + L('Nayi', 'New')) });
    var tabs = chips([['run', L('Chal rahi', 'Running')], ['claims', L('Claim', 'Claims')], ['closed', L('Band', 'Closed')]], tab, function (v) { location.hash = '#/schemes?tab=' + v; });
    if (tab === 'claims') {
      API.fast('schemes.claims', {}).then(function (d) {
        var a = d.ageing || {};
        pg.set([tabs, h('div', { class: 'grid2 mt' }, [stat(L('Aana baaki', 'Pending'), money(d.pending_total, true), null, 'red'), stat(L('60 din se zyada', 'Over 60 days'), money((a.d61_90 || 0) + (a.d90 || 0), true), '0-30: ' + UI.short(a.d0_30) + ' · 31-60: ' + UI.short(a.d31_60))]),
          h('button', { class: 'btn ghost mt', onClick: function () { manualClaimSheet(); } }, '+ ' + L('Bina scheme ka claim', 'Claim without a scheme')),
          h('div', { class: 'card pad0 list mt' }, d.rows.length ? d.rows.map(claimRow) : h('div', { class: 'empty' }, L('Abhi koi claim nahi', 'No claims yet')))]);
      }).catch(fail(pg));
    } else {
      API.fast('schemes.list', {}).then(function (rows) {
        var list = rows.filter(function (s) { return tab === 'run' ? s.status === 'Active' : s.status !== 'Active'; });
        pg.set([tabs, h('div', { class: 'mt' }), tab === 'run' && rows.some(function (x) { return x.type === 'activation' && x.status === 'Active'; }) ? h('a', { class: 'btn ghost mb', href: '#/activation' }, L('Activation ki tareekh daalo', 'Enter activation dates')) : null, list.length ? h('div', null, list.map(schemeCard)) : h('div', { class: 'empty' }, tab === 'run' ? L('Koi scheme nahi chal rahi. Upar "+ Nayi" se jodein.', 'No scheme is running. Add one with "+ New" above.') : L('Kuch nahi', 'Nothing here'))]);
      }).catch(fail(pg));
    }
    return pg.wrap;
  };
  function schemeCard(s) {
    var nl = nextLine(s);
    return h('a', { href: '#/scheme/' + s.id, class: 'card click', style: { display: 'block', marginBottom: '10px' } }, [
      h('div', { class: 'row', style: { alignItems: 'flex-start' } }, [h('div', { style: { flex: 1 } }, [h('div', { class: 'b' }, s.name), h('div', { class: 'small mute' }, (s.direction === 'give' ? L('Hum dete hain', 'We give') + ' · ' : '') + (s.party_name || L('sab dealer', 'all dealers')) + ' · ' + typeName(s.type))]), s.days_left !== '' && s.days_left >= 0 ? tag(s.days_left + ' ' + t('days'), s.days_left <= 5 ? 'r' : 'b') : null]),
      h('div', { class: 'row mt', style: { gap: '18px' } }, [h('div', null, [h('div', { class: 'xs mute' }, L('Abhi tak bana', 'Earned so far')), h('div', { class: 'b green' }, money(s.unclaimed_amount, true) + ' · ' + s.unclaimed_units + ' ' + t('pcs'))]), h('div', null, [h('div', { class: 'xs mute' }, L('Claim baaki', 'Claims pending')), h('div', { class: 'b' }, money(s.pending, true))]), h('div', null, [h('div', { class: 'xs mute' }, L('Aa chuka', 'Received')), h('div', { class: 'b' }, money(s.received, true))])]),
      nl ? h('div', { class: 'note mt small' }, nl) : null
    ]);
  }
  function claimStatus(c) { return c.status === 'Received' ? tag(L('Aa gaya', 'Received'), 'g') : c.status === 'Part' ? tag(L('Thoda aaya', 'Part'), 'y') : c.status === 'Rejected' ? tag(L('Mana', 'Rejected'), 'r') : tag(c.days + ' ' + t('days'), c.days > 60 ? 'r' : 'b'); }
  function claimRow(c) { return row(c.claim_no + ' · ' + c.scheme_name, (c.party_name || '') + ' · ' + UI.fdate(c.date) + (c.units ? ' · ' + c.units + ' ' + t('pcs') : ''), h('div', null, [h('div', { class: 'amt' }, money(c.pending || c.expected, true)), claimStatus(c)]), { href: '#/claim/' + c.id }); }

  S.scheme = function (id) {
    if (id === 'new') return schemeForm({});
    var pg = page('Scheme', '', '#/schemes');
    API.call('schemes.get', { id: id }).then(function (d) {
      var s = d.scheme, live = d.live, p = s.payout || {};
      pg.wrap.querySelector('.title').textContent = s.name;
      pg.wrap.querySelector('.grow').appendChild(h('div', { class: 'sub' }, (s.party_name || '') + ' · ' + typeName(s.type) + ' · ' + UI.fdate(s.from_date) + (s.to_date && s.to_date !== s.from_date ? ' → ' + UI.fdate(s.to_date) : '')));
      var rule = p.mode === 'slab' ? (p.slabs || []).map(function (x) { return x.min + '+ : ' + (x.pct ? x.pct + '%' : '₹' + x.amount); }).join('  ·  ') + (p.slab_apply === 'above' ? L('  (sirf slab ke baad wale par)', '  (only on units after the slab)') : L('  (sab phone par)', '  (on all units)')) : p.mode === 'pct' ? p.pct + '% ' + (p.pct_on === 'sale' ? L('bikri par', 'of sale value') : L('kharid par', 'of purchase value')) : p.mode === 'flat' ? L('Target ', 'Target ') + p.target + ' → ₹' + p.flat_amount : '₹' + (p.amount || 0) + L(' har phone', ' per unit');
      var nl = nextLine({ next: live.next });
      var claimBtn = h('button', { class: 'btn gold', disabled: !live.count, onClick: function () {
        if (s.direction === 'give' && !s.party_id) return dealerClaimSheet(s, d.by_party || []);
        UI.confirm(L(live.count + ' phone ka claim banega, rakam ' + money(live.expected, true) + '. Banayein?', 'A claim for ' + live.count + ' units worth ' + money(live.expected, true) + ' will be made. Continue?')).then(function (ok) { if (ok) run(claimBtn, API.call('schemes.claim', { scheme_id: s.id }), L('Claim ban gaya', 'Claim created'), function (r) { location.hash = '#/claim/' + r.claim.id; }); });
      } }, L('Claim banao', 'Create claim') + (live.count ? ' · ' + money(live.expected, true) : ''));
      pg.set([
        h('div', { class: 'grid2' }, [stat(L('Abhi tak bana', 'Earned so far'), money(live.expected, true), live.count + ' ' + t('pcs'), 'green'), stat(L('Niyam', 'Rule'), rule.length > 26 ? '' : rule, rule.length > 26 ? rule : null)]),
        nl ? h('div', { class: 'note mt' }, nl) : null,
        s.type !== 'manual' ? h('div', { class: 'row mt' }, [claimBtn, h('a', { class: 'btn ghost', href: '#/scheme/edit?id=' + s.id, style: { flex: '0 0 auto', width: 'auto', padding: '0 18px' } }, L('Badlo', 'Edit'))]) : h('a', { class: 'btn ghost mt', href: '#/scheme/edit?id=' + s.id }, L('Badlo', 'Edit')),
        d.by_party && d.by_party.length ? h('div', { class: 'sec' }, [h('span', null, L('Dealer ke hisaab se', 'By dealer'))]) : null,
        d.by_party && d.by_party.length ? h('div', { class: 'card pad0 list' }, d.by_party.map(function (b) { return row(b.party_name, b.units + ' ' + t('pcs'), h('div', { class: 'amt' }, money(b.amount, true))); })) : null,
        d.claims.length ? h('div', { class: 'sec' }, [h('span', null, L('Is scheme ke claim', 'Claims of this scheme'))]) : null,
        d.claims.length ? h('div', { class: 'card pad0 list' }, d.claims.filter(function (c) { return c.status !== 'Cancelled'; }).map(function (c) { c.days = 0; c.pending = 0; return row(c.claim_no, UI.fdate(c.date) + ' · ' + c.units + ' ' + t('pcs'), h('div', null, [h('div', { class: 'amt' }, money(c.expected, true)), tag(c.status, c.status === 'Received' ? 'g' : c.status === 'Rejected' ? 'r' : 'y')]), { href: '#/claim/' + c.id }); })) : null,
        live.events.length ? h('div', { class: 'sec' }, [h('span', null, L('Jin phone par bana (claim baaki)', 'Units counted (not yet claimed)') + ' · ' + live.events.length), h('button', { class: 'goldc', style: { textTransform: 'none', letterSpacing: 0 }, onClick: function () { csv(s.name + '.csv', [['IMEI', 'Model', 'Date', 'Bill', 'Amount']].concat(live.events.map(function (e) { return [e.imei, e.variant_name, e.date, e.ref_no, e.amount]; }))); } }, 'Excel ↓')]) : null,
        live.events.length ? h('div', { class: 'card pad0 list' }, live.events.slice(0, 60).map(function (e) { return row(e.variant_name, 'IMEI ' + e.imei + ' · ' + UI.fdate(e.date) + (e.ref_no ? ' · ' + e.ref_no : ''), h('div', { class: 'amt' }, money(e.amount, true))); })) : (s.type !== 'manual' ? h('div', { class: 'empty' }, L('Is scheme mein abhi koi phone nahi gina gaya', 'No units counted in this scheme yet')) : null)
      ]);
    }).catch(fail(pg));
    return pg.wrap;
  };
  function dealerClaimSheet(s, byParty) {
    var sh = UI.sheet(L('Kis dealer ka claim?', 'Claim for which dealer?'), h('div', { class: 'card pad0 list' }, byParty.length ? byParty.map(function (b) { return row(b.party_name, b.units + ' ' + t('pcs'), h('div', { class: 'amt' }, money(b.amount, true)), { chev: true, onClick: function () { sh.close(); API.call('schemes.claim', { scheme_id: s.id, party_id: b.party_id, force: true }).then(function (r) { API.clearFast(); location.hash = '#/claim/' + r.claim.id; }).catch(function (e) { UI.toast(e.message, 'err', 5000); }); } }); }) : h('div', { class: 'empty' }, t('no_match'))));
  }

  S.schemeEdit = function (params) {
    var pg = page('Scheme', '', '#/scheme/' + params.id);
    API.call('schemes.get', { id: params.id }).then(function (d) { var el = schemeForm(d.scheme); pg.wrap.innerHTML = ''; pg.wrap.appendChild(el); }).catch(fail(pg));
    return pg.wrap;
  };
  function schemeForm(s) {
    var m = API.state.masters || { brands: [], items: [] }, p = s.payout || {}, f = s.filter || {};
    var canGive = API.on('b2b');
    var dir = chips([['receive', L('Humein milti hai', 'We receive')], ['give', L('Hum dealer ko dete hain', 'We give to dealers')]], s.direction || 'receive', function () { partyBox.innerHTML = ''; partyBox.appendChild(partyField()); });
    var name = inp(s.name, { placeholder: L('jaise: Vivo July sell-out', 'e.g. Vivo July sell-out') });
    var party, partyNew = inp('', { placeholder: L('ya naya naam likhein', 'or type a new name') });
    function partyField() { var give = dir.val === 'give'; party = partySel(give ? 'Customer' : 'Supplier', s.party_id, give ? L('Sab dealer', 'All dealers') : undefined); return F(give ? L('Kis dealer ko', 'Which dealer') : L('Kaun deta hai (brand / distributor)', 'Who gives it (brand / distributor)'), h('div', null, [party, give ? null : h('div', { style: { marginTop: '6px' } }, partyNew)])); }
    var partyBox = h('div', null, partyField());
    var brand = Quick.attach(sel([['', L('Sab brand', 'All brands')]].concat(m.brands.map(function (b) { return [b.id, b.name]; })), s.brand_id), Quick.label.brand(), Quick.brand());
    var type = sel(TYPES(), s.type || 'sellout');
    var from = dateInp(s.from_date || monthStart()), to = dateInp(s.to_date === undefined ? '' : s.to_date);
    var modelBox = h('div');
    var picked = {}; (f.item_ids || []).forEach(function (x) { picked[x] = 1; });
    function drawModels() {
      modelBox.innerHTML = '';
      var items = m.items.filter(function (it) { return !brand.value || it.brand_id === brand.value; });
      if (!brand.value || !items.length) return;
      modelBox.appendChild(F(L('Sirf in model par (khaali = sab)', 'Only these models (blank = all)'), h('div', { class: 'chips' }, items.map(function (it) { return h('button', { class: 'chip' + (picked[it.id] ? ' on' : ''), onClick: function () { if (picked[it.id]) delete picked[it.id]; else picked[it.id] = 1; this.classList.toggle('on'); } }, it.model_name); }))));
    }
    brand.addEventListener('change', function () { picked = {}; drawModels(); }); drawModels();
    var minP = numInp(f.min_price, '0'), maxP = numInp(f.max_price, L('koi seema nahi', 'no limit'));
    // payout
    var amount = numInp(p.amount, '₹'), pct = numInp(p.pct, '%'), target = numInp(p.target), flat = numInp(p.flat_amount, '₹');
    var pctOn = sel([['purchase', L('Kharid ke daam par', 'On purchase value')], ['sale', L('Bikri ke daam par', 'On sale value')]], p.pct_on || 'purchase');
    var slabApply = sel([['all', L('Slab lagte hi sab phone par', 'On all units once the slab is reached')], ['above', L('Sirf slab ke baad wale phone par', 'Only on units after the slab')]], p.slab_apply || 'all');
    var slabs = (p.slabs && p.slabs.length ? p.slabs : [{}, {}, {}]).map(function (x) { return { min: numInp(x.min, L('kitne phone', 'units')), amount: numInp(x.amount, '₹ / phone'), pct: numInp(x.pct, '%') }; });
    var slabBox = h('div', null, slabs.map(function (x) { return h('div', { class: 'row', style: { marginBottom: '8px' } }, [x.min, x.amount, x.pct]); }));
    var payBody = h('div');
    var mode = chips([['per_unit', L('Har phone ₹', 'Per unit ₹')], ['slab', L('Slab', 'Slab')], ['pct', '%'], ['flat', L('Target par ek rakam', 'Lump sum on target')]], p.mode || 'per_unit', drawPay);
    function drawPay() {
      payBody.innerHTML = '';
      var v = mode.val;
      if (v === 'per_unit') payBody.appendChild(F(L('Har phone par kitna', 'Amount per unit'), amount));
      if (v === 'slab') { payBody.appendChild(F(L('Slab: kitne phone se · ₹ har phone · ya %', 'Slabs: from units · ₹ per unit · or %'), slabBox)); payBody.appendChild(F(L('Slab kaise lagega', 'How the slab applies'), slabApply)); }
      if (v === 'pct') { payBody.appendChild(F(L('Kitna %', 'Percent'), pct)); payBody.appendChild(F(L('Kis par', 'On what'), pctOn)); }
      if (v === 'flat') payBody.appendChild(h('div', { class: 'row' }, [F(L('Target (phone)', 'Target (units)'), target), F(L('Rakam ₹', 'Amount ₹'), flat)]));
    }
    drawPay();
    var settle = sel([['credit_note', L('Credit note (bill mein adjust)', 'Credit note (adjusted in account)')], ['bank', L('Seedha bank mein', 'Paid into bank')]], s.settle_as || 'credit_note');
    var tds = numInp(s.tds_pct === undefined ? (API.state.settings.scheme_tds_pct || '') : s.tds_pct, '%');
    var onlyParty = h('input', { type: 'checkbox', checked: String(s.only_party_stock) === 'true', style: { flex: '0 0 20px' } });
    var status = sel([['Active', L('Chal rahi', 'Running')], ['Closed', L('Band', 'Closed')]], s.status || 'Active');
    var notes = h('textarea', { value: s.notes || '', placeholder: L('scheme ka circular / shart', 'scheme circular / conditions') });
    var typeDeps = h('div');
    function drawType() { typeDeps.innerHTML = ''; if (type.value !== 'manual') { typeDeps.appendChild(h('div', { class: 'row' }, [F(L('Kab se', 'From'), from), F(L('Kab tak', 'Till'), to)])); typeDeps.appendChild(F('Brand', brand)); typeDeps.appendChild(modelBox); typeDeps.appendChild(h('div', { class: 'row' }, [F(L('Daam kam se kam', 'Price from'), minP), F(L('Daam zyada se zyada', 'Price up to'), maxP)])); typeDeps.appendChild(h('div', { class: 'sec' }, [h('span', null, L('Kitna milega', 'Payout'))])); typeDeps.appendChild(mode); typeDeps.appendChild(h('div', { class: 'mt' })); typeDeps.appendChild(payBody); } }
    type.addEventListener('change', drawType); drawType();
    var btn = h('button', { class: 'btn gold', onClick: function () {
      var payout = { mode: mode.val, amount: UI.num(amount.value), pct: UI.num(pct.value), pct_on: pctOn.value, target: UI.num(target.value), flat_amount: UI.num(flat.value), slab_apply: slabApply.value, slabs: slabs.map(function (x) { return { min: UI.num(x.min.value), amount: UI.num(x.amount.value), pct: UI.num(x.pct.value) }; }).filter(function (x) { return x.min > 0; }) };
      run(btn, API.call('schemes.save', { id: s.id, name: name.value, direction: dir.val, party_id: party.value, party_name: party.value ? '' : partyNew.value.trim(), brand_id: brand.value, type: type.value, from_date: from.value, to_date: to.value, filter: { item_ids: Object.keys(picked), min_price: UI.num(minP.value) || '', max_price: UI.num(maxP.value) || '' }, payout: payout, only_party_stock: onlyParty.checked, settle_as: settle.value, tds_pct: tds.value, status: status.value, notes: notes.value }), L('Scheme save ho gayi', 'Scheme saved'), function (r) { API.invalidateMasters(); API.masters(true); location.hash = '#/scheme/' + r.id; });
    } }, t('save'));
    var wrap = h('div');
    wrap.appendChild(UI.topbar(s.id ? s.name : L('Nayi scheme', 'New scheme', 'नई स्कीम'), '', { back: s.id ? '#/scheme/' + s.id : '#/schemes' }));
    wrap.appendChild(h('div', { class: 'content' }, [
      h('div', { class: 'card' }, [canGive ? F(L('Scheme kiski', 'Direction'), dir) : null, F(L('Scheme ka naam', 'Scheme name'), name), partyBox, F(L('Kis baat par', 'Based on'), type), typeDeps]),
      h('div', { class: 'card mt' }, [F(L('Paisa kaise aata hai', 'How it is settled'), settle), F('TDS %', tds, L('194R / 194H mein jo katta hai. Na katta ho to 0.', 'What is deducted under 194R / 194H. Put 0 if none.')), h('label', { class: 'row', style: { minHeight: '44px' } }, [onlyParty, h('span', null, L('Sirf isi party se aaya maal gino', 'Count only stock bought from this party'))]), s.id ? F('Status', status) : null, F(L('Note', 'Notes'), notes)])
    ]));
    wrap.appendChild(h('div', { class: 'footbar' }, [btn]));
    return wrap;
  }
  function manualClaimSheet() {
    var name = inp('', { placeholder: L('jaise: Display payout June', 'e.g. Display payout June') }), party = partySel('Supplier'), partyNew = inp('', { placeholder: L('ya naya naam', 'or a new name') }), amt = numInp('', '₹'), date = dateInp();
    var btn = h('button', { class: 'btn gold', onClick: function () { run(btn, API.call('schemes.manualClaim', { name: name.value, party_id: party.value, party_name: party.value ? '' : partyNew.value.trim(), amount: UI.num(amt.value), date: date.value }), L('Claim darj ho gaya', 'Claim recorded'), function (r) { sh.close(); location.hash = '#/claim/' + r.claim.id; }); } }, t('save'));
    var sh = UI.sheet(L('Bina scheme ka claim', 'Claim without a scheme'), h('div', null, [F(L('Kis baat ka', 'What for'), name), F(L('Kisse aana hai', 'Due from'), h('div', null, [party, h('div', { style: { marginTop: '6px' } }, partyNew)])), h('div', { class: 'row' }, [F(L('Rakam', 'Amount'), amt), F(L('Tareekh', 'Date'), date)]), btn]));
  }

  // ---------- one claim ----------
  S.claim = function (id) {
    var pg = page('Claim', '', '#/schemes?tab=claims');
    API.call('schemes.claimGet', { id: id }).then(function (d) {
      var c = d.claim, open = c.status === 'Claimed' || c.status === 'Part', left = Math.max(0, Math.round((Number(c.expected) - Number(c.received) - Number(c.tds)) * 100) / 100);
      pg.wrap.querySelector('.title').textContent = c.claim_no;
      pg.wrap.querySelector('.grow').appendChild(h('div', { class: 'sub' }, c.scheme_name + ' · ' + (c.party_name || '')));
      var text = function () { return (d.shop.name || '') + '\nClaim ' + c.claim_no + ' · ' + UI.fdate(c.date) + '\n' + c.scheme_name + '\n' + (c.units ? c.units + ' pcs · ' : '') + 'Rs ' + money(c.expected, true).replace('₹', '') + (d.units.length ? '\n\nIMEI:\n' + d.units.map(function (u) { return u.imei + '  ' + u.variant_name + '  Rs ' + u.amount; }).join('\n') : ''); };
      pg.set([
        h('div', { class: 'grid2' }, [stat(L('Claim ki rakam', 'Claim amount'), money(c.expected, true), UI.fdate(c.date) + (c.units ? ' · ' + c.units + ' ' + t('pcs') : '')), stat(open ? L('Aana baaki', 'Pending') : c.status, open ? money(left, true) : money(c.received, true), Number(c.tds) ? 'TDS ' + money(c.tds, true) : (c.cn_no ? 'CN ' + c.cn_no : null), open ? 'red' : (c.status === 'Rejected' ? 'red' : 'green'))]),
        c.reason ? h('div', { class: 'note mt small' }, c.reason) : null,
        h('div', { class: 'row mt' }, [API.on('whatsapp') ? h('button', { class: 'btn ghost', onClick: function () { var p = (API.state.masters.parties || []).filter(function (x) { return x.id === c.party_id; })[0] || {}; wa(text(), p.mobile); } }, 'WhatsApp') : null, d.units.length ? h('button', { class: 'btn ghost', onClick: function () { csv(c.claim_no + '.csv', [['Claim', c.claim_no, c.scheme_name], ['Party', c.party_name], [], ['IMEI', 'Model', 'Date', 'Bill / Purchase', 'Amount']].concat(d.units.map(function (u) { return [u.imei, u.variant_name, u.event_date, u.ref_no, u.amount]; }))); } }, 'Excel ↓') : null]),
        open ? h('button', { class: 'btn gold mt', onClick: function () { receiveSheet(c, left); } }, c.direction === 'give' ? L('Dealer ko de diya', 'Paid to dealer') : L('Paisa / credit note aa gaya', 'Money / credit note received')) : null,
        open ? h('div', { class: 'row mt' }, [h('button', { class: 'btn ghost', onClick: function () { UI.prompt(L('Mana kiya / band karo', 'Rejected / close'), L('Kaaran', 'Reason')).then(function (r) { if (r) API.call('schemes.reject', { claim_id: c.id, reason: r }).then(function () { API.clearFast(); App.render(); }).catch(function (e) { UI.toast(e.message, 'err'); }); }); } }, L('Mana ho gaya', 'Rejected')), !Number(c.received) ? h('button', { class: 'btn ghost', onClick: function () { UI.confirm(L('Ye claim galti se bana tha? Hata dein to phone dobara claim ho sakenge.', 'Was this claim made by mistake? Removing it frees the units to be claimed again.')).then(function (ok) { if (ok) API.call('schemes.cancelClaim', { claim_id: c.id }).then(function () { API.clearFast(); location.hash = '#/schemes?tab=claims'; }).catch(function (e) { UI.toast(e.message, 'err'); }); }); } }, L('Galti se bana', 'Made by mistake')) : null]) : null,
        d.units.length ? h('div', { class: 'sec' }, [h('span', null, 'IMEI · ' + d.units.length)]) : null,
        d.units.length ? h('div', { class: 'card pad0 list' }, d.units.map(function (u) { return row(u.variant_name, 'IMEI ' + u.imei + ' · ' + UI.fdate(u.event_date) + (u.ref_no ? ' · ' + u.ref_no : ''), h('div', { class: 'amt' }, money(u.amount, true))); })) : null
      ]);
    }).catch(fail(pg));
    return pg.wrap;
  };
  function receiveSheet(c, left) {
    var give = c.direction === 'give';
    var amt = numInp(left, '₹'), tdsPct = Number(API.state.settings.scheme_tds_pct || 0), tds = numInp('', '₹'), cn = inp('', { placeholder: L('credit note number', 'credit note number') }), date = dateInp();
    var gst = h('input', { type: 'checkbox', style: { flex: '0 0 20px' } }), rate = sel([['18', '18%'], ['12', '12%'], ['28', '28%'], ['5', '5%']], '18'), bank = modeSel(['Bank', 'Cash', 'UPI']);
    var close = h('input', { type: 'checkbox', style: { flex: '0 0 20px' } });
    var body = h('div');
    var mode = chips([['credit_note', 'Credit note'], ['bank', L('Bank / cash mein', 'Bank / cash')]], 'credit_note', draw);
    function draw() {
      body.innerHTML = '';
      if (mode.val === 'credit_note') {
        body.appendChild(h('div', { class: 'row' }, [F(L('Credit note no.', 'Credit note no.'), cn), F(L('Tareekh', 'Date'), date)]));
        body.appendChild(h('label', { class: 'row', style: { minHeight: '44px' } }, [gst, h('span', null, L('Credit note par GST laga hai', 'This credit note carries GST'))]));
        body.appendChild(h('div', { class: 'xs mute mb' }, L('GST na laga ho to ye seedhi aamdani hai, ITC wapas nahi karna padta. GST laga ho to kharid aur ITC dono kam honge.', 'Without GST it is plain income and no ITC is reversed. With GST, both purchase value and ITC come down.')));
        var rbox = F('GST %', rate); rbox.className = 'field' + (gst.checked ? '' : ' hide'); body.appendChild(rbox); gst.onchange = function () { rbox.classList.toggle('hide', !gst.checked); };
      } else { body.appendChild(h('div', { class: 'row' }, [F(L('Kis khaate mein', 'Into which account'), bank), F(L('Tareekh', 'Date'), date)])); }
    }
    draw();
    var tdsBtn = !give && tdsPct ? h('button', { class: 'goldc small b', onClick: function () { tds.value = Math.round(UI.num(amt.value) * tdsPct / 100); } }, tdsPct + '% ' + L('lagao', 'apply')) : null;
    var btn = h('button', { class: 'btn gold', onClick: function () { run(btn, API.call('schemes.receive', { claim_id: c.id, amount: UI.num(amt.value), tds: UI.num(tds.value), settle_mode: mode.val, cn_no: cn.value, cn_date: date.value, date: date.value, gst_applicable: mode.val === 'credit_note' && gst.checked, gst_rate: rate.value, mode_id: bank.value, close: close.checked }), function (r) { return r.left > 1 ? L('Darj. Abhi ' + money(r.left, true) + ' baaki', 'Recorded. ' + money(r.left, true) + ' still pending') : L('Claim poora ho gaya', 'Claim settled'); }, function () { sh.close(); App.render(); }); } }, t('save'));
    var sh = UI.sheet(c.claim_no + ' · ' + money(left, true), h('div', null, [mode, h('div', { class: 'mt' }), h('div', { class: 'row' }, [F(give ? L('Kitna diya', 'Amount paid') : L('Kitna aaya (TDS katne se pehle)', 'Amount (before TDS)'), amt), give ? null : F(h('span', null, ['TDS ₹ ', tdsBtn]), tds)]), body, h('label', { class: 'row', style: { minHeight: '44px' } }, [close, h('span', null, L('Baaki chhod do, claim band karo', 'Drop the balance and close the claim'))]), btn]));
  }

  // ---------- price drop ----------
  S.pricedrop = function () {
    var m = API.state.masters || { brands: [], items: [], variants: [] };
    var party = partySel('Supplier'), brand = Quick.attach(sel([['', L('Brand chunein', 'Choose brand')]].concat(m.brands.map(function (b) { return [b.id, b.name]; }))), Quick.label.brand(), Quick.brand()), date = dateInp(), q = inp('', { placeholder: L('model khojein', 'search model') });
    var upd = h('input', { type: 'checkbox', checked: true, style: { flex: '0 0 20px' } });
    var drops = {}, list = h('div', { class: 'card pad0 list' });
    function draw() {
      list.innerHTML = '';
      var items = {}; m.items.forEach(function (it) { items[it.id] = it; });
      var text = q.value.trim().toLowerCase();
      var vs = m.variants.filter(function (v) { var it = items[v.item_id]; if (!it || it.item_type === 'Quantity' || !(v.in_stock > 0)) return false; if (brand.value && it.brand_id !== brand.value) return false; return !text || (it.brand_name + ' ' + it.model_name + ' ' + v.variant_name).toLowerCase().indexOf(text) >= 0; });
      if (!vs.length) { list.appendChild(h('div', { class: 'empty' }, brand.value ? L('Is brand ka koi phone stock mein nahi', 'No stock of this brand') : L('Pehle brand chunein', 'Choose a brand first'))); return; }
      vs.slice(0, 80).forEach(function (v) { var it = items[v.item_id]; var d = numInp(drops[v.id] || '', '₹ ' + L('kitna gira', 'drop')); d.style.cssText = 'width:110px;height:40px;text-align:right'; d.addEventListener('input', function () { drops[v.id] = UI.num(d.value); }); list.appendChild(h('div', { class: 'item' }, [h('div', { class: 'grow' }, [h('div', { class: 't' }, it.brand_name + ' ' + it.model_name + ' ' + (v.variant_name || '')), h('div', { class: 's' }, v.in_stock + ' ' + L('stock mein', 'in stock') + ' · ' + money(v.sale_price, true))]), d])); });
    }
    brand.addEventListener('change', draw); q.addEventListener('input', draw); draw();
    var btn = h('button', { class: 'btn gold', onClick: function () {
      var lines = Object.keys(drops).filter(function (k) { return drops[k] > 0; }).map(function (k) { return { variant_id: k, drop: drops[k] }; });
      if (!party.value) return UI.toast(L('Claim kisse lena hai? Distributor chunein', 'Choose the distributor to claim from'), 'err');
      run(btn, API.call('pricedrop.create', { party_id: party.value, brand_id: brand.value, date: date.value, lines: lines, update_price: upd.checked }), function (r) { return r.claim ? L(r.claim.units + ' phone ka claim bana: ' + money(r.claim.expected, true), 'Claim for ' + r.claim.units + ' units: ' + money(r.claim.expected, true)) : r.message; }, function (r) { API.invalidateMasters(); API.masters(true); if (r.claim) location.hash = '#/claim/' + r.claim.id; else { btn.disabled = false; btn.textContent = L('Claim banao', 'Create claim'); } });
    } }, L('Claim banao', 'Create claim'));
    var wrap = h('div'); wrap.appendChild(UI.topbar(L('Price drop claim', 'Price drop claim', 'प्राइस ड्रॉप क्लेम'), L('us din jo phone stock mein the unka claim', 'claim for units in stock that day'), { back: '#/kamai' }));
    wrap.appendChild(h('div', { class: 'content' }, [h('div', { class: 'card' }, [F(L('Claim kisse', 'Claim from'), party), h('div', { class: 'row' }, [F('Brand', brand), F(L('Daam kab gira', 'Drop date'), date)]), h('label', { class: 'row', style: { minHeight: '44px' } }, [upd, h('span', null, L('Hamare daam bhi utne kam kar do', 'Reduce our prices by the same amount'))])]), h('div', { class: 'search mt', style: { height: '46px' } }, [icon('search'), q]), h('div', { class: 'mt' }), list]));
    wrap.appendChild(h('div', { class: 'footbar' }, [btn]));
    return wrap;
  };

  // ---------- asli margin ----------
  S.margin = function (params) {
    var from = (params && params.from) || monthStart(), to = (params && params.to) || UI.today();
    var pg = page(L('Asli margin', 'True margin', 'असली मार्जिन'), L('bill ka margin + scheme', 'bill margin + scheme'), '#/kamai');
    API.fast('schemes.margin', { from: from, to: to }).then(function (d) {
      var T = d.total;
      pg.set([range(from, to, function (a, b) { location.hash = '#/margin?from=' + a + '&to=' + b; }),
        h('div', { class: 'grid2' }, [stat(L('Bill ka margin', 'Bill margin'), money(T.front, true), T.front_pct + '% · ' + T.units + ' ' + t('pcs')), stat(L('Scheme se', 'From schemes'), money(T.scheme, true), null, 'green')]),
        h('div', { class: 'card mt', style: { background: 'var(--black)', color: '#fff' } }, [h('div', { class: 'xs', style: { color: '#bdbdbd' } }, L('Asli margin', 'True margin')), h('div', { style: { fontSize: '26px', fontWeight: 800, color: 'var(--gold)' } }, money(T.total, true)), h('div', { class: 'xs', style: { color: '#bdbdbd' } }, T.total_pct + '% ' + L('bikri par', 'of sales') + ' · ' + L('bikri ', 'sales ') + money(T.sale, true))]),
        h('div', { class: 'sec' }, [h('span', null, L('Brand ke hisaab se', 'By brand'))]),
        d.brands.length ? h('div', { class: 'card pad0', style: { overflowX: 'auto' } }, h('table', { class: 'tbl' }, [h('thead', null, h('tr', null, [h('th', null, 'Brand'), h('th', { class: 'r' }, t('pcs')), h('th', { class: 'r' }, 'Bill'), h('th', { class: 'r' }, 'Scheme'), h('th', { class: 'r' }, L('Asli', 'True')), h('th', { class: 'r' }, '%')])), h('tbody', null, d.brands.map(function (b) { return h('tr', null, [h('td', { class: 'b' }, b.brand), h('td', { class: 'r' }, b.units), h('td', { class: 'r' }, money(b.front, true)), h('td', { class: 'r green' }, money(b.scheme, true)), h('td', { class: 'r b' }, money(b.total, true)), h('td', { class: 'r' }, b.total_pct)]); }))])) : h('div', { class: 'empty' }, t('no_match')),
        h('button', { class: 'btn ghost mt', onClick: function () { var b = this; b.disabled = true; API.call('schemes.margin', { from: from, to: to, detail: true }).then(function (x) { b.disabled = false; csv('margin-' + from + '-' + to + '.csv', [['Date', 'Bill', 'Item', 'IMEI', 'Sale', 'Landing', 'Bill margin', 'Scheme', 'True margin']].concat(x.rows.map(function (r) { return [String(r.date).slice(0, 10), r.bill_no, r.item, r.imei, r.sale, r.landing, r.front, r.scheme, r.total]; }))); }).catch(function (e) { b.disabled = false; UI.toast(e.message, 'err'); }); } }, L('Har phone ka hisaab Excel mein ↓', 'Unit-wise detail to Excel ↓'))]);
    }).catch(fail(pg));
    return pg.wrap;
  };

  // ---------- TDS ----------
  S.tds = function (params) {
    var from = (params && params.from) || fyStart(), to = (params && params.to) || UI.today();
    var pg = page(L('Scheme par kata TDS', 'TDS cut on schemes', 'स्कीम पर कटा TDS'), L('26AS se milayein', 'match with 26AS'), '#/kamai');
    API.fast('schemes.tds', { from: from, to: to }).then(function (d) {
      pg.set([range(from, to, function (a, b) { location.hash = '#/tds?from=' + a + '&to=' + b; }), stat(L('Kul TDS kata', 'Total TDS cut'), money(d.total_tds, true)),
        h('div', { class: 'sec' }, [h('span', null, L('Party ke hisaab se', 'By party')), d.rows.length ? h('button', { class: 'goldc', style: { textTransform: 'none', letterSpacing: 0 }, onClick: function () { csv('scheme-tds.csv', [['Claim', 'Date', 'Party', 'GSTIN', 'Gross', 'TDS']].concat(d.rows.map(function (r) { return [r.claim_no, String(r.date).slice(0, 10), r.party, r.gstin, r.gross, r.tds]; }))); } }, 'Excel ↓') : null]),
        h('div', { class: 'card pad0 list' }, d.by_party.length ? d.by_party.map(function (r) { return row(r.party, L('Kul rakam ', 'Gross ') + money(r.gross, true), h('div', { class: 'amt' }, money(r.tds, true))); }) : h('div', { class: 'empty' }, L('Is dauraan koi TDS nahi kata', 'No TDS in this period')))]);
    }).catch(fail(pg));
    return pg.wrap;
  };

  // ---------- activation dates ----------
  S.activation = function () {
    var ta = h('textarea', { rows: 9, placeholder: '356789012345678, 12/07/2026\n356789012345679, 13/07/2026', style: { fontFamily: 'monospace', fontSize: '13px' } });
    var out = h('div');
    var btn = h('button', { class: 'btn gold', onClick: function () { run(btn, API.call('schemes.activation', { text: ta.value }), function (r) { return r.updated + L(' phone ki tareekh darj', ' units updated'); }, function (r) { btn.disabled = false; btn.textContent = t('save'); out.innerHTML = ''; if (r.not_found.length) out.appendChild(h('div', { class: 'note red mt small' }, L('Ye IMEI nahi mile: ', 'IMEI not found: ') + r.not_found.join(', '))); }); } }, t('save'));
    var wrap = h('div'); wrap.appendChild(UI.topbar(L('Activation ki tareekh', 'Activation dates'), L('activation wali scheme isi se ginti hai', 'activation schemes count from this'), { back: '#/schemes' }));
    wrap.appendChild(h('div', { class: 'content' }, [h('div', { class: 'card' }, [F(L('Har line mein: IMEI, tareekh (brand ki report se paste karein)', 'One per line: IMEI, date (paste from the brand report)'), ta), btn]), out]));
    wrap.appendChild(UI.tabbar(''));
    return wrap;
  };
})(window.Screens);
