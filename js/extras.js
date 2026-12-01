/* extras.js — (1) Apne shabd: dukaan ke apne naam poore app mein   (2) Shortcut key: Tally wali + aasaan wali, side ki patti, F1 list, print */
(function () {
  var h = UI.h, L = window.L, K = window.Screens.kit;
  function T(x) { return x; }     // labels yahan L(hinglish, english) se aate hain
  function lang3() { return window.HINDI ? 'hi' : (LANG === 'english' ? 'en' : 'hinglish'); }

  // =====================================================================================
  // 1) APNE SHABD
  // The list of words comes from the server (API.state.words). What the shop typed is in settings (words_json).
  // Every sentence the app shows goes through t() or L() (see i18n.js); they call Words.apply() to swap the base word for the shop's word.
  // Names, codes and numbers are data — they never pass through t() / L(), so they are never touched.
  // =====================================================================================
  var eng = { settings: null, lang: '', rx: null, map: null };
  function customWords() {
    var st = API.state, s = st.settings || {}, c = {}, j = {};
    try { j = JSON.parse(s.words_json || '{}') || {}; } catch (e) { j = {}; }
    (st.words || []).forEach(function (w) { var v = String(j[w.key] || '').trim(); if (v && v.toLowerCase() !== w.base.toLowerCase()) c[w.key] = v; });
    return c;
  }
  function build(lang) {
    var c = customWords(), map = {}, forms = [];
    (API.state.words || []).forEach(function (w) { if (!c[w.key]) return; (w.f[lang] || []).concat(lang === 'en' ? [] : w.f.hinglish).forEach(function (x) {   // Hindi mein jo vaakya abhi Hinglish mein hain, unme bhi
      var k = x.toLowerCase(); if (!map[k]) { map[k] = c[w.key]; forms.push(x); } }); });
    forms.sort(function (a, b) { return b.length - a.length; });
    eng.map = map; eng.rx = null;
    if (forms.length) { try { eng.rx = new RegExp('(?<![\\p{L}\\p{M}\\p{N}])(' + forms.map(function (x) { return x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|') + ')(?![\\p{L}\\p{M}\\p{N}]|-\\d)', 'giu'); } catch (e) { eng.rx = null; } }
  }
  function shape(m, c) { if (m.length > 1 && m === m.toUpperCase() && m !== m.toLowerCase()) return c.toUpperCase(); if (/^[a-z]/.test(m) && /^[A-Z][a-z]+$/.test(c)) return c.toLowerCase(); return c; }
  function applyWords(s, lang) {
    if (!s || typeof s !== 'string' || !window.API || !API.state || !API.state.words) return s;
    lang = lang || lang3();
    if (eng.settings !== API.state.settings || eng.lang !== lang) { eng.settings = API.state.settings; eng.lang = lang; build(lang); }
    if (!eng.rx) return s;
    eng.rx.lastIndex = 0;
    return s.replace(eng.rx, function (m) { var c = eng.map[m.toLowerCase()]; return c ? shape(m, c) : m; });
  }
  window.Words = { apply: applyWords, custom: customWords, refresh: function () { eng.settings = null; } };
  var L0 = window.L0;

  Screens.words = function () {
    var pg = K.page(L0('Apne shabd', 'Your own words', 'अपने शब्द'), L0('jo naam aap bolte hain wahi software mein dikhe', 'the software uses the names you use'), '#/more');
    var cur = customWords(), ins = {}, open = API.on('custom_words') && API.can('settings'), lg = lang3();
    var send = function (btn, words) { K.run(btn, API.call('words.save', { words: words }), L0('Save ho gaya', 'Saved'), function (s2) { API.state.settings = s2; App.render(); }); };
    var save = h('button', { class: 'btn gold mt', onClick: function () { var d = {}; Object.keys(ins).forEach(function (k) { d[k] = ins[k].value; }); send(save, d); } }, L0('Save', 'Save'));
    var reset = h('button', { class: 'btn ghost mt', onClick: function () { var d = {}; Object.keys(ins).forEach(function (k) { d[k] = ''; }); send(reset, d); } }, L0('Sab wapas pehle jaisa', 'Reset all to the usual names'));
    pg.set([
      h('div', { class: 'note mb' }, L0('Har shabd ke aage wo naam likhiye jo aapke yahan chalta hai. Khaali chhodenge to pehle wala naam rahega. Badla hua naam menu, button, report aur sandesh sab jagah dikhega.', 'Next to each word, type the name used in your business. Leave it blank to keep the usual name. The new name shows in menus, buttons, reports and messages.')),
      open ? null : h('div', { class: 'note red mb' }, L0('Ye suvidha abhi band hai. Shabd badalne ke liye apne software wale se baat karein.', 'This feature is switched off. Please talk to your software provider to change words.')),
      h('div', { class: 'card' }, (API.state.words || []).map(function (w) {
        var label = lg === 'hinglish' ? w.base : ((w.f[lg] || [])[0] || w.base); label = label.charAt(0).toUpperCase() + label.slice(1);
        ins[w.key] = K.inp(cur[w.key] || '', { placeholder: w.base, disabled: !open });
        return h('div', { class: 'row', style: { alignItems: 'center', marginBottom: '8px' } }, [h('div', { style: { flex: '0 0 38%', fontWeight: 600 } }, label), h('div', { style: { flex: 1 } }, ins[w.key])]);
      })),
      open ? save : null, open ? reset : null,
      h('div', { class: 'xs mute mt' }, L0('Chhape hue bill ke title (TAX INVOICE wagairah) More > Look & Bill design se badalte hain.', 'Titles on the printed bill (TAX INVOICE etc.) are changed in More > Look & Bill design.'))
    ]);
    return pg.wrap;
  };

  // ---- Bill number ki series: har tarah ke bill / voucher ka aage-peeche ka hissa aur shuru ka number ----
  Screens.series = function () {
    var pg = K.page(L0('Bill number ki series', 'Bill number series', 'बिल नंबर की सीरीज़'), L0('har tarah ke bill ka number apne hisaab se', 'set the numbering for each kind of bill'), '#/more');
    var can = API.can('settings');
    var draw = function (d) {
      var tog = h('input', { type: 'checkbox', checked: d.retail_separate, disabled: !can, onChange: function () { K.run(tog, API.call('series.save', { retail_separate: tog.checked }), L0('Save ho gaya', 'Saved'), draw); } });
      pg.set([
        h('div', { class: 'note mb' }, L0('Aage ka hissa (prefix), peeche ka hissa (suffix), kitne ank aur agla number yahan se tay hota hai. {FY} likhne par saal apne aap aata hai, abhi ' + d.fy + '. GST ke niyam se bill number 16 akshar tak ka aur sirf A-Z, 0-9, / aur - wala hona chahiye.', 'Set the front part (prefix), end part (suffix), number of digits and the next number here. Type {FY} to put the year in automatically, now ' + d.fy + '. Under GST rules a bill number can be up to 16 characters and use only A-Z, 0-9, / and -.')),
        h('label', { class: 'card', style: { display: 'flex', gap: '10px', alignItems: 'center' } }, [tog, h('div', null, [h('b', null, L0('Retail bill ki alag series', 'Separate series for retail bills')), h('div', { class: 'xs mute' }, L0('Chalu: retail bill (upar INVOICE) apni series se banega, tax invoice apni se. Band: dono ek hi series mein.', 'On: retail bills (titled INVOICE) get their own series and tax invoices their own. Off: both share one series.'))])]),
        h('div', null, d.rows.filter(function (r) { return r.series !== 'RET' || d.retail_separate; }).map(function (r) {
          var pre = K.inp(r.prefix, { disabled: !can }), suf = K.inp(r.suffix, { disabled: !can }), pad = K.inp(r.pad, { inputmode: 'numeric', disabled: !can }), nxt = K.inp(r.next_no, { inputmode: 'numeric', disabled: !can });
          var sample = h('b', null, r.sample), fy = d.fy;
          var show = function () { var n = String(Math.max(1, Math.round(Number(nxt.value) || 1))), w = Math.round(Number(pad.value) || 3); while (n.length < w) n = '0' + n; sample.textContent = pre.value.split('{FY}').join(fy) + n + suf.value.split('{FY}').join(fy); };
          [pre, suf, pad, nxt].forEach(function (i) { i.addEventListener('input', show); });
          var btn = h('button', { class: 'btn gold sm', onClick: function () { K.run(btn, API.call('series.save', { series: r.series, prefix: pre.value, suffix: suf.value, pad: pad.value, next_no: nxt.value }), L0('Save ho gaya', 'Saved'), draw); } }, L0('Save', 'Save'));
          return h('div', { class: 'card' }, [
            h('div', { style: { display: 'flex', justifyContent: 'space-between', gap: '8px', marginBottom: '6px' } }, [h('b', null, lang3() === 'en' ? r.label_en : r.label), h('span', { class: 'xs mute' }, [L0('Agla number: ', 'Next number: '), sample])]),
            h('div', { class: 'row' }, [K.F(L0('Aage (prefix)', 'Prefix'), pre), K.F(L0('Peeche (suffix)', 'Suffix'), suf)]),
            h('div', { class: 'row' }, [K.F(L0('Kitne ank', 'Digits'), pad), K.F(L0('Agla number', 'Next number'), nxt)]),
            can ? btn : null
          ]);
        }))
      ]);
    };
    API.call('series.list', {}).then(draw).catch(K.fail(pg));
    return pg.wrap;
  };

  // ---- Bane hue bill / voucher par EDIT · CANCEL · DELETE (sirf jise Super Admin ne ijaazat di ho) ----
  var Doc = window.DocActions = {
    has: function (k) { return API.can(k) && (API.on(k) || API.state.user.role === 'super_admin'); },
    any: function () { return ['doc_edit', 'doc_cancel', 'doc_delete'].some(Doc.has); },
    typeOfRef: function (rt) { return { Sale: 'sale', SaleRcpt: 'sale', Purchase: 'purchase', PurPay: 'purchase', Expense: 'expense', Receipt: 'payment', PartyPayment: 'payment', Journal: 'journal', Contra: 'journal' }[rt] || ''; },
    open: function (type, id, done) {
      done = done || function () { App.render(); };
      API.call('docs.get', { type: type, id: id }).then(function (g) {
        var sh, btns = [];
        if (g.can.edit) btns.push(h('button', { class: 'btn gold', onClick: function () { sh.close(); Doc.edit[type](g, done); } }, L0('Edit karo (number wahi rahega)', 'Edit (keeps the same number)', 'एडिट करो (नंबर वही रहेगा)')));
        else if (g.no_payload && Doc.has('doc_edit')) btns.push(h('div', { class: 'note mb small' }, L0('Ye tab bana tha jab edit is dukaan ke liye chalu nahi tha, isliye seedha edit nahi hoga. Cancel karke naya bana lein.', 'This was made while editing was not switched on for this shop, so it cannot be edited directly. Cancel it and make a new one.')));
        if (g.can.cancel) btns.push(h('button', { class: 'btn ghost mt', onClick: function () { UI.prompt(L0('Cancel karna hai', 'Cancel this', 'कैंसल करना है') + ' · ' + g.no, L0('Kaaran', 'Reason', 'कारण')).then(function (why) { if (why === null) return; API.call('docs.cancel', { type: type, id: id, reason: why }).then(function () { UI.toast(g.no + ' cancel', 'ok'); sh.close(); done(); }).catch(function (e) { UI.toast(e.message, 'err', 6000); }); }); } }, L0('Cancel karo (number wapas nahi milega)', 'Cancel (the number is not reused)', 'कैंसल करो (नंबर वापस नहीं मिलेगा)')));
        if (g.can.remove) btns.push(h('button', { class: 'btn red mt', onClick: function () { UI.confirm(g.no + ': ' + L0('ye poori tarah hat jaayega aur ye number agle kaagaz ko mil jaayega. Delete karein?', 'this will be removed completely and its number will go to the next one. Delete?', 'ये पूरी तरह हट जाएगा और ये नंबर अगले काग़ज़ को मिल जाएगा। डिलीट करें?')).then(function (ok) { if (!ok) return; API.call('docs.remove', { type: type, id: id }).then(function () { UI.toast(g.no + ' delete', 'ok'); sh.close(); done(); }).catch(function (e) { UI.toast(e.message, 'err', 6000); }); }); } }, L0('Delete karo (number wapas milega)', 'Delete (the number is reused)', 'डिलीट करो (नंबर वापस मिलेगा)')));
        else if (!g.last && Doc.has('doc_delete')) btns.push(h('div', { class: 'xs mute mt' }, L0('Delete sirf series ke sabse aakhri number ka hota hai. Is ke baad aur number ban chuke hain.', 'Only the last number of a series can be deleted. Later numbers exist after this one.')));
        if (!btns.length) return UI.toast(L0('Is kaagaz par abhi kuch nahi badla ja sakta', 'Nothing can be changed on this right now'), 'err');
        sh = UI.sheet(g.no, h('div', null, btns));
      }).catch(function (e) { UI.toast(e.message, 'err', 5000); });
    },
    save: function (btn, g, data, done, sh) { K.run(btn, API.call('docs.edit', { type: g.type, id: g.id, data: data }), g.no + ' ✔', function () { if (sh) sh.close(); API.invalidateMasters(); done(); }); },
    edit: {
      sale: function (g) {
        var d = g.payload._draft; if (!d) return UI.toast(L0('Ye bill is screen se nahi bana tha, isliye yahan nahi khulega. Cancel karke naya banayein.', 'This bill was not made from this screen, so it cannot open here. Cancel it and make a new one.'), 'err', 6000);
        d.step = 1; d.result = null; d.edit_id = g.id; d.edit_no = g.no; sessionStorage.setItem('gs_sale_draft', JSON.stringify(d)); location.hash = '#/sale'; App.render();
        UI.toast(g.no + ': ' + L0('badlaav karke Save dabayein', 'make your changes and press Save'), 'ok', 5000);
      },
      purchase: function (g) {
        var d = g.payload._draft; if (!d) return UI.toast(L0('Ye kharid is screen se nahi bani thi, isliye yahan nahi khulegi. Cancel karke nayi banayein.', 'This purchase was not made from this screen, so it cannot open here. Cancel it and make a new one.'), 'err', 6000);
        d.edit_id = g.id; d.edit_no = g.no; sessionStorage.setItem('gs_pur_draft', JSON.stringify(d)); location.hash = '#/purchase'; App.render();
        UI.toast(g.no + ': ' + L0('badlaav karke Save dabayein', 'make your changes and press Save'), 'ok', 5000);
      },
      expense: function (g, done) {
        var p = g.payload;
        API.call('ledgers.list', {}).then(function (ls) {
          var heads = ls.filter(function (l) { return l.kind === 'Expense'; }), from = ls.filter(function (l) { return l.kind === 'Cash' || l.kind === 'Bank' || l.kind === 'Capital'; });
          var dt = K.dateInp(p.date || ''), head = Quick.canLedger(['Expense']) ? Quick.attach(K.sel(heads.map(function (l) { return [l.id, l.name]; }), p.ledger_id), Quick.label.ledger(), Quick.ledger(['Expense'], heads)) : K.sel(heads.map(function (l) { return [l.id, l.name]; }), p.ledger_id), amt = K.inp(p.amount, { inputmode: 'decimal' }), pf = K.sel(from.map(function (l) { return [l.id, l.name]; }), p.paid_from_ledger_id), nt = K.inp(p.notes || '');
          var btn = h('button', { class: 'btn gold mt', onClick: function () { Doc.save(btn, g, { date: dt.value, ledger_id: head.value, amount: UI.num(amt.value), paid_from_ledger_id: pf.value, notes: nt.value, bill_url: p.bill_url || '' }, done, sh); } }, L0('Save', 'Save'));
          var sh = UI.sheet(g.no + ' · ' + L0('Kharcha edit', 'Edit expense'), h('div', null, [K.F(L0('Tareekh', 'Date'), dt), K.F(L0('Kis cheez ka', 'Head'), head), K.F(L0('Rakam', 'Amount'), amt), K.F(L0('Kahan se diya', 'Paid from'), pf), K.F(L0('Note', 'Note'), nt), btn]));
        }).catch(function (e) { UI.toast(e.message, 'err'); });
      },
      payment: function (g, done) {
        var p = g.payload, modes = (API.state.masters.paymentModes || []).filter(function (m) { return m.kind !== 'Credit' && m.kind !== 'Finance' && m.kind !== 'Exchange'; });
        var dt = K.dateInp(p.date || ''), amt = K.inp(p.amount, { inputmode: 'decimal' }), md = K.sel(modes.map(function (m) { return [m.id, m.name]; }), p.mode_id), rf = K.inp(p.ref_no || ''), nt = K.inp(p.notes || '');
        var btn = h('button', { class: 'btn gold mt', onClick: function () { Doc.save(btn, g, { side: p.side, party_id: p.party_id, amount: UI.num(amt.value), mode_id: md.value, date: dt.value, ref_no: rf.value, notes: nt.value }, done, sh); } }, L0('Save', 'Save'));
        var sh = UI.sheet(g.no + ' · ' + (p.side === 'Payable' ? L0('Payment edit', 'Edit payment') : L0('Receipt edit', 'Edit receipt')), h('div', null, [h('div', { class: 'note mb small' }, L0('Save karne par ye rakam party ke sabse purane baaki bill par apne aap lag jaayegi.', 'On save the amount is adjusted against the party\'s oldest pending bills.')), K.F(L0('Tareekh', 'Date'), dt), K.F(L0('Rakam', 'Amount'), amt), K.F(L0('Kaise', 'Mode'), md), K.F(L0('Ref no.', 'Ref no.'), rf), K.F(L0('Note', 'Note'), nt), btn]));
      },
      journal: function (g, done) {
        var p = g.payload;
        API.call('ledgers.list', {}).then(function (ls) {
          var opts = ls.map(function (l) { return [l.id, l.name]; }), dt = K.dateInp(p.date || ''), btn, sh;
          if (p.from_ledger_id !== undefined) {
            var fr = K.sel(opts, p.from_ledger_id), to = K.sel(opts, p.to_ledger_id), amt = K.inp(p.amount, { inputmode: 'decimal' }), nt = K.inp(p.notes || '');
            btn = h('button', { class: 'btn gold mt', onClick: function () { Doc.save(btn, g, { from_ledger_id: fr.value, to_ledger_id: to.value, amount: UI.num(amt.value), date: dt.value, notes: nt.value }, done, sh); } }, L0('Save', 'Save'));
            sh = UI.sheet(g.no + ' · ' + L0('Transfer edit', 'Edit transfer'), h('div', null, [K.F(L0('Tareekh', 'Date'), dt), K.F(L0('Kahan se', 'From'), fr), K.F(L0('Kahan', 'To'), to), K.F(L0('Rakam', 'Amount'), amt), K.F(L0('Note', 'Note'), nt), btn]));
            return;
          }
          var nar = K.inp(p.narration || ''), rows = p.lines.map(function (l) { return { led: Quick.canLedger([]) ? Quick.attach(K.sel(opts, l.ledger_id), Quick.label.ledger(), Quick.ledger(null, ls)) : K.sel(opts, l.ledger_id), dr: K.inp(l.dr || '', { inputmode: 'decimal', placeholder: 'Dr' }), cr: K.inp(l.cr || '', { inputmode: 'decimal', placeholder: 'Cr' }) }; });
          btn = h('button', { class: 'btn gold mt', onClick: function () { Doc.save(btn, g, { date: dt.value, narration: nar.value, lines: rows.map(function (r) { return { ledger_id: r.led.value, dr: UI.num(r.dr.value), cr: UI.num(r.cr.value) }; }) }, done, sh); } }, L0('Save', 'Save'));
          sh = UI.sheet(g.no + ' · ' + L0('Journal edit', 'Edit journal'), h('div', null, [K.F(L0('Tareekh', 'Date'), dt), K.F(L0('Narration', 'Narration'), nar)].concat(rows.map(function (r) { return h('div', { class: 'row', style: { marginBottom: '8px' } }, [h('div', { style: { flex: 2 } }, r.led), h('div', { style: { flex: 1 } }, r.dr), h('div', { style: { flex: 1 } }, r.cr)]); })).concat([btn])));
        }).catch(function (e) { UI.toast(e.message, 'err'); });
      }
    }
  };

  // =====================================================================================
  // 2) SHORTCUT KEY
  // =====================================================================================
  function visible(el) { return !!(el && el.offsetParent !== null && !el.disabled); }
  function topSheet() { var all = document.querySelectorAll('#sheet-root .sheet-bg'); return all.length ? all[all.length - 1] : null; }
  function doSave() {
    var sh = topSheet(), scope = sh || document.getElementById('app');
    var list = Array.prototype.filter.call(scope.querySelectorAll('.btn.gold'), visible);
    var foot = sh ? null : Array.prototype.filter.call(document.querySelectorAll('.footbar .btn.gold'), visible)[0];
    var b = foot || (sh ? list[list.length - 1] : list[0]);
    if (b) b.click(); else UI.toast(L('Is screen par save karne ko kuch nahi hai', 'Nothing to save on this screen'));
  }
  function doBack() { var sh = topSheet(); if (sh) { sh.dispatchEvent(new MouseEvent('click', { bubbles: false })); if (topSheet() === sh) { var x = sh.querySelector('.sheet .iconbtn, .sheet .x'); if (x) x.click(); } } else if (location.hash && location.hash !== '#/home' && location.hash !== '#/console') history.back(); }
  function doNew() {
    var p = Array.prototype.filter.call(document.querySelectorAll('#app .top .pillbtn, #app .top a.pillbtn'), function (b) { return visible(b) && /^\s*\+/.test(b.textContent); })[0];
    if (p) return p.click();
    var big = document.querySelector('#app .bigbtn'); if (visible(big)) return big.click();
    UI.toast(L('Is screen par naya banane ka button nahi hai', 'No create button on this screen'));
  }
  function doPrint() {
    var b = Array.prototype.filter.call((topSheet() || document.getElementById('app')).querySelectorAll('button, a.btn'), function (x) { return visible(x) && /print/i.test(x.textContent); })[0];
    if (b) b.click(); else window.print();
  }
  function doSearch() { var i = Array.prototype.filter.call(document.querySelectorAll('#app .search input, #app input[type=search]'), visible)[0]; if (i) { i.focus(); i.select(); } else UI.toast(L('Is screen par khojne ka khana nahi hai', 'No search box on this screen')); }
  function doDate() { var i = Array.prototype.filter.call((topSheet() || document.getElementById('app')).querySelectorAll('input[type=date]'), visible)[0]; if (i) { i.focus(); try { i.showPicker(); } catch (e) { } } }
  function go(hash) { return function () { UI.closeAllSheets(); if (location.hash === hash) App.render(); else location.hash = hash; }; }

  /** [key, label (Hinglish, goes through T), action, shown-when, group] */
  function list() {
    var master = API.brand.master && !API.state.demo, can = API.can, on = API.on;
    var G = [
      ['F1', L('Shortcut ki poori list', 'Full list of shortcuts'), help, true, 'gen'],
      ['Ctrl+A', L('Save / pakka karo', 'Save / accept'), doSave, true, 'gen'],
      ['Ctrl+S', L('Save (dusri key)', 'Save (alternate key)'), doSave, true, 'gen'],
      ['Esc', L('Peeche / band karo', 'Back / close'), doBack, true, 'gen'],
      ['Alt+C', L('Naya banao', 'Create new'), doNew, true, 'gen'],
      ['Ctrl+P', 'Print', doPrint, true, 'gen'],
      ['F2', L('Tareekh badlo', 'Change date'), doDate, true, 'gen'],
      ['/', L('Khojo', 'Search'), doSearch, true, 'gen']
    ];
    if (master) return G.concat([['Alt+H', L('Console (client ki list)', 'Console (client list)'), go('#/console'), true, 'go']]);
    return G.concat([
      ['F8', L('Naya bill (bikri)', 'New bill (sale)'), go('#/sale'), can('sale'), 'tally'],
      ['F9', L('Maal aaya', 'Purchase'), go('#/purchase'), can('purchase'), 'tally'],
      ['F5', L('Payment (paisa diya)', 'Payment (money paid)'), go('#/parties'), can('accounts') || can('parties'), 'tally'],
      ['F6', L('Receipt (paisa aaya)', 'Receipt (money received)'), go('#/pending'), can('sale'), 'tally'],
      ['F4', L('Contra (cash / bank)', 'Contra (cash / bank)'), go('#/accounts'), can('accounts') && on('accounts'), 'tally'],
      ['F7', L('Journal / kharcha', 'Journal / expense'), go(on('accounts') && can('accounts') ? '#/accounts' : '#/expense'), can('accounts') || can('expense'), 'tally'],
      ['Alt+H', 'Home', go('#/home'), true, 'go'],
      ['Alt+B', L('Bill ki list', 'Bills'), go('#/bills'), true, 'go'],
      ['Alt+S', 'Stock', go('#/stock'), can('stock'), 'go'],
      ['Alt+P', 'Parties', go('#/parties'), true, 'go'],
      ['Alt+K', L('Kamai aur hisaab', 'Earnings'), go('#/kamai'), true, 'go'],
      ['Alt+R', 'Reports', go('#/reports'), can('reports'), 'go'],
      ['Alt+M', L('More (sab menu)', 'More (all menus)'), go('#/more'), true, 'go']
    ]).filter(function (x) { return x[3]; });
  }
  function groups() { return [['tally', L('Tally wali key', 'Tally keys')], ['go', L('Seedha pahunchne ki key', 'Jump keys')], ['gen', L('Har screen par', 'On every screen')]]; }
  function keyOf(e) {
    var p = []; if (e.ctrlKey || e.metaKey) p.push('Ctrl'); if (e.altKey) p.push('Alt');
    var k = /^Key[A-Z]$/.test(e.code) ? e.code.slice(3) : (e.key === 'Escape' ? 'Esc' : e.key);
    if (k && k.length === 1) k = k.toUpperCase();
    p.push(k); return p.join('+');
  }
  function typing(e) { var t = e.target; return !!(t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)); }
  document.addEventListener('keydown', function (e) {
    if (!window.API || !API.state || !API.state.user || false) return;
    var k = keyOf(e), plain = !(e.ctrlKey || e.metaKey || e.altKey) && !/^(F\d+|Esc)$/.test(k);
    if (plain && typing(e)) return;
    if (k === '?' && !typing(e)) { e.preventDefault(); return help(); }
    var hit = list().filter(function (x) { return x[0] === k; })[0];
    if (!hit) return;
    if (k === 'Esc' && !topSheet() && typing(e)) { e.target.blur(); return; }
    e.preventDefault(); e.stopPropagation();
    try { hit[2](); } catch (err) { console.error(err); }
  }, true);

  function rowsHtml(esc) {
    var KL = list();
    return groups().map(function (g) {
      var r = KL.filter(function (x) { return x[4] === g[0]; }); if (!r.length) return '';
      return '<h3>' + esc(T(g[1])) + '</h3><table>' + r.map(function (x) { return '<tr><td class="k">' + esc(x[0]) + '</td><td>' + esc(T(x[1])) + '</td></tr>'; }).join('') + '</table>';
    }).join('');
  }
  function escH(s) { return String(s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
  function printList() {
    var f = document.createElement('iframe'); f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0'; document.body.appendChild(f);
    var d = f.contentWindow.document;
    d.open(); d.write('<!doctype html><meta charset="utf-8"><title>Shortcut</title><style>body{font-family:Arial,Helvetica,sans-serif;font-size:13px;margin:14mm}h1{font-size:19px;margin:0 0 2px}h3{font-size:14px;margin:16px 0 6px;border-bottom:1px solid #999;padding-bottom:3px}table{border-collapse:collapse;width:100%}td{padding:5px 8px;border-bottom:1px solid #ddd}.k{width:90px;font-weight:700;font-family:monospace;font-size:13px}p{color:#555;margin:0}</style><h1>' + escH(API.brand.name || API.brand.product) + '</h1><p>' + escH(L('Shortcut key ki list', 'List of shortcut keys')) + '</p>' + rowsHtml(escH) + '<p style="margin-top:14px">' + escH(L('Page refresh ke liye Ctrl+R dabayein (F5 yahan payment ki key hai).', 'Press Ctrl+R to refresh the page (F5 is the payment key here).')) + '</p>'); d.close();
    setTimeout(function () { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { } setTimeout(function () { f.remove(); }, 2000); }, 200);
  }
  var helpOpen = null;
  function help() {
    if (helpOpen) { helpOpen.close(); helpOpen = null; return; }
    var box = h('div'); box.innerHTML = '<style>.kl h3{font-size:13px;margin:14px 0 6px;color:var(--mute);text-transform:uppercase;letter-spacing:.4px}.kl table{width:100%;border-collapse:collapse}.kl td{padding:7px 4px;border-bottom:1px solid var(--line);font-size:14px}.kl .k{width:84px;font-weight:800;font-family:ui-monospace,monospace}</style><div class="kl">' + rowsHtml(escH) + '</div>';
    box.appendChild(h('div', { class: 'xs mute mt' }, L('Page refresh ke liye Ctrl+R dabayein (F5 yahan payment ki key hai).', 'Press Ctrl+R to refresh the page (F5 is the payment key here).')));
    box.appendChild(h('button', { class: 'btn ghost mt', onClick: printList }, L('Ye list print karo', 'Print this list')));
    helpOpen = UI.sheet(L('Shortcut key', 'Shortcut keys'), box, { onClose: function () { helpOpen = null; } });
  }
  window.Keys = { help: help, list: list, print: printList };

  // ---- side patti (sirf computer par) ----
  var panel = null;
  function drawPanel() {
    var want = window.matchMedia && window.matchMedia('(min-width:1100px) and (hover:hover)').matches && API.state && API.state.user && !false && localStorage.getItem('keys_panel') !== 'off';
    document.body.classList.toggle('haskeys', !!want);
    if (!panel) { panel = h('div', { id: 'keys-panel' }); document.body.appendChild(panel); }
    var tab = document.getElementById('keys-tab');
    if (!tab) { tab = h('button', { id: 'keys-tab', title: 'Shortcut (F1)', onClick: function () { localStorage.removeItem('keys_panel'); drawPanel(); } }, '⌨'); document.body.appendChild(tab); }
    var wide = window.matchMedia && window.matchMedia('(min-width:1100px) and (hover:hover)').matches && API.state && API.state.user && !false;
    tab.style.display = wide && !want ? 'block' : 'none';
    panel.style.display = want ? 'flex' : 'none';
    if (!want) return;
    var KL = list(); panel.innerHTML = '';
    panel.appendChild(h('div', { class: 'kp-h' }, [h('span', null, 'Shortcut'), h('button', { title: L('Chhupao', 'Hide'), onClick: function () { localStorage.setItem('keys_panel', 'off'); drawPanel(); } }, '×')]));
    groups().forEach(function (g) {
      var r = KL.filter(function (x) { return x[4] === g[0] && x[0] !== 'Ctrl+S'; }); if (!r.length) return;
      panel.appendChild(h('div', { class: 'kp-g' }, T(g[1])));
      r.forEach(function (x) { panel.appendChild(h('button', { class: 'kp-r', onClick: function () { x[2](); } }, [h('b', null, x[0]), h('span', null, T(x[1]))])); });
    });
  }
  window.addEventListener('hashchange', function () { setTimeout(drawPanel, 60); });
  window.addEventListener('resize', drawPanel);
  Keys.panel = drawPanel;
  setTimeout(drawPanel, 800);
})();
