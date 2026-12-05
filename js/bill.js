/* Client-side bill renderer (always English) — for instant print from the browser. Mirrors backend/Invoice.html. */
window.Bill = (function () {
  var esc = UI.esc;
  function fmt(n) { n = Math.round((Number(n) || 0) * 100) / 100; var neg = n < 0; n = Math.abs(n); var p = n.toFixed(2).split('.'); var x = p[0], l3 = x.slice(-3), rest = x.slice(0, -3); if (rest) l3 = ',' + l3; return (neg ? '-' : '') + rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + l3 + '.' + p[1]; }
  function words(n) {
    n = Math.round(n); if (!n) return 'Indian Rupees Zero Only';
    var a = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'], b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    function two(x) { return x < 20 ? a[x] : b[Math.floor(x / 10)] + (x % 10 ? '-' + a[x % 10] : ''); }
    function three(x) { return (x >= 100 ? a[Math.floor(x / 100)] + ' Hundred' + (x % 100 ? ' ' : '') : '') + (x % 100 ? two(x % 100) : ''); }
    var out = [], cr = Math.floor(n / 1e7); n %= 1e7; var lk = Math.floor(n / 1e5); n %= 1e5; var th = Math.floor(n / 1e3); n %= 1e3;
    if (cr) out.push(three(cr) + ' Crore'); if (lk) out.push(two(lk) + ' Lakh'); if (th) out.push(two(th) + ' Thousand'); if (n) out.push(three(n));
    return 'Indian Rupees ' + out.join(' ') + ' Only';
  }
  function customRows(sale) {
    var extra = {}; try { extra = JSON.parse(sale.extra_json || '{}'); } catch (e) { extra = {}; }
    var fields = ((window.API && API.state.masters && API.state.masters.customFields) || []).filter(function (f) { return f.screen === 'Sale' && (f.print === true || f.print === 'true'); });
    return fields.map(function (f) { var v = extra[f.id] !== undefined ? extra[f.id] : extra[f.label]; return v !== undefined && v !== '' ? '<tr><td class="k">' + esc(f.label) + '</td><td class="r">' + esc(v) + '</td></tr>' : ''; }).join('');
  }
  /* Layout mirrors backend/Invoice.html: header band, Billed To / Payment, items, DEVICE IDENTIFICATION DETAILS, words + totals, terms. */
  var CSS = '.bl,.bl *{-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}.bl{font-family:Inter,Arial,sans-serif;color:#141414;font-size:10pt;max-width:800px;min-width:700px;margin:0 auto;background:#fff}.bl table{border-collapse:collapse}.bl .w{width:100%}.bl .hdr{background:__DARK__;color:#fff}.bl .hdr td{padding:12px 14px;vertical-align:middle}.bl .gold{color:__PRIMARY__}.bl .bar{height:6px;background:__PRIMARY__}.bl .ttl{font-size:20pt;font-weight:900;letter-spacing:3px}.bl .sub{font-size:7.5pt;color:#555;letter-spacing:1.6px}.bl .box{border:1px solid #ddd}.bl .box th{background:__DARK__;color:__PRIMARY__;font-size:7.5pt;letter-spacing:1.5px;text-align:left;padding:6px 12px}.bl .box.y th{background:__PRIMARY__;color:__ONPRIMARY__}.bl .box td{padding:4px 12px;font-size:9pt}.bl .k{color:#555}.bl .items th{background:__DARK__;color:#fff;font-size:7.5pt;letter-spacing:1.3px;text-transform:uppercase;padding:8px 10px;text-align:left}.bl .items td{padding:9px 10px;border-bottom:1px solid #e2e2e2;vertical-align:top;font-size:9.5pt}.bl .items td.first{border-left:4px solid __PRIMARY__}.bl .r{text-align:right}.bl .c{text-align:center}.bl .pname{font-weight:800;font-size:11pt}.bl .pdesc{font-size:7.8pt;color:#555;margin-top:2px}.bl .dev{background:__PRIMARYT__;border:1px dashed __PRIMARYD__}.bl .dev th{text-align:left;font-size:7.5pt;letter-spacing:1.5px;color:__PRIMARYD__;padding:8px 12px 2px}.bl .dev td{padding:4px 12px 6px;vertical-align:top}.bl .dl{font-size:6.8pt;letter-spacing:1px;color:#666;font-weight:700}.bl .dv{font-size:9.5pt;font-weight:800}.bl .mono{font-family:"DejaVu Sans Mono","Courier New",Courier,monospace;font-weight:700}.bl .tot td{padding:6px 12px;border-bottom:1px solid #e6e6e6;font-size:9.5pt}.bl .grand td{background:__PRIMARY__;color:__ONPRIMARY__;font-weight:900;padding:10px 12px}.bl .paid td{background:#e4f5e9;color:#1f8a43;font-weight:700}.bl .pend td{background:#fbeae8;color:#c0392b;font-weight:700}.bl .words{border-left:4px solid __PRIMARY__;background:#f4f3f0;padding:9px 12px}.bl .tax th{background:__PRIMARYT__;color:__PRIMARYD__;font-size:7pt;letter-spacing:1px;padding:4px 6px;text-align:right;border:1px solid #e6dcc0}.bl .tax td{padding:4px 6px;text-align:right;border:1px solid #e2e2e2;font-size:8.5pt}.bl .terms{font-size:7.6pt;color:#333}.bl .terms ol{margin:4px 0 0 14px;padding:0}.bl .sig{border-top:1px solid #333;font-size:7.5pt;color:#555;text-align:center;padding-top:4px}.bl .foot{background:__DARK__;color:#fff;font-size:7.6pt;text-align:center;padding:8px}.bl .tag{display:inline-block;background:#e4f5e9;color:#1f8a43;font-weight:800;font-size:7.5pt;letter-spacing:1px;padding:2px 10px;border-radius:10px;border:1px solid #b9e2c6}@page{size:A4;margin:9mm}';

  function design(s) {
    var th = (window.Theme && Theme.hex) ? Theme : { hex: function (x) { return x; }, mix: function (x) { return x; }, onColor: function () { return '#111'; } };
    var primary = th.hex(s.pdf_primary) || th.hex(s.theme_primary) || '#C9A227', dark = th.hex(s.pdf_dark) || th.hex(s.theme_dark) || '#0B2A5B';
    var terms = String(s.pdf_terms || '').split(/\r?\n/).map(function (x) { return x.trim().replace(/^\s*(?:\d{1,2}[.)]|[-•*])\s+/, ''); }).filter(Boolean);
    if (!terms.length) terms = ['Goods once sold will not be taken back or exchanged.', "Warranty as per manufacturer's terms, at authorised service centres only.", 'No warranty for physical, liquid, burnt or tampered devices. Keep this bill for warranty claims.', 'Subject to ' + (s.shop_city || 'local') + ' jurisdiction only. E. & O.E.'];
    return { primary: primary, dark: dark, primaryD: th.mix(primary, '#000000', 0.28), primaryT: th.mix(primary, '#FFFFFF', 0.86), onPrimary: th.onColor(primary), terms: terms, footer: s.pdf_footer || '', thankyou: s.pdf_thankyou || ('Thank you for shopping with ' + (s.shop_name || '') + '!'), signature: s.pdf_signature || 'Authorised Signatory', showLogo: s.pdf_show_logo !== 'false', showBank: !!(s.bank_name || s.bank_account || s.upi_id), showQr: String(s.pdf_show_qr) === 'true', bank: { name: s.bank_name || '', account: s.bank_account || '', ifsc: s.bank_ifsc || '', branch: s.bank_branch || '', upi: s.upi_id || '' } };
  }
  var STATES = { '01': 'Jammu & Kashmir', '02': 'Himachal Pradesh', '03': 'Punjab', '04': 'Chandigarh', '05': 'Uttarakhand', '06': 'Haryana', '07': 'Delhi', '08': 'Rajasthan', '09': 'Uttar Pradesh', '10': 'Bihar', '11': 'Sikkim', '12': 'Arunachal Pradesh', '13': 'Nagaland', '14': 'Manipur', '15': 'Mizoram', '16': 'Tripura', '17': 'Meghalaya', '18': 'Assam', '19': 'West Bengal', '20': 'Jharkhand', '21': 'Odisha', '22': 'Chhattisgarh', '23': 'Madhya Pradesh', '24': 'Gujarat', '26': 'Dadra & Nagar Haveli and Daman & Diu', '27': 'Maharashtra', '29': 'Karnataka', '30': 'Goa', '31': 'Lakshadweep', '32': 'Kerala', '33': 'Tamil Nadu', '34': 'Puducherry', '35': 'Andaman & Nicobar', '36': 'Telangana', '37': 'Andhra Pradesh', '38': 'Ladakh' };
  function num(v) { var x = Number(v); return isNaN(x) ? 0 : x; }
  function r2(x) { return Math.round((Number(x) || 0) * 100) / 100; }
  function gbText(x) { var n = Number(String(x || '').replace(/[^\d.]/g, '')); if (!n) return ''; return n >= 1024 && n % 1024 === 0 ? (n / 1024) + 'TB' : n + 'GB'; }
  /** Same working-out as Pdf.view_ in the backend (keep the two in step). */
  function view(sale, lines, pays, s, simple, inter) {
    var nm = String(s.shop_name || '').trim().toUpperCase().split(/\s+/), st = String(sale.cust_state || s.shop_state_code || '07');
    while (st.length < 2) st = '0' + st;
    var contacts = [s.shop_phone1, s.shop_phone2].filter(Boolean).map(function (c) { var m = /^(.*?)\s*(\+?\d[\d\s-]{8,}\d)\s*$/.exec(String(c)); return m && m[1] ? { label: m[1].trim(), phone: m[2].trim() } : { label: '', phone: String(c) }; });
    var rates = {}; lines.forEach(function (l) { if (num(l.amount)) rates[num(l.gst_rate)] = 1; });
    var rk = Object.keys(rates), pct = rk.length === 1 && Number(rk[0]) > 0 ? Number(rk[0]) : 0, marginScheme = s.margin_scheme_old_phones !== 'false';
    var devices = [];
    var rows = lines.map(function (l, i) {
      var dv = l.device, title = l.description, sub = [], q = num(l.qty) || 1;
      if (dv && (dv.brand || dv.model)) {
        var spec = [gbText(dv.ram) ? gbText(dv.ram) + ' RAM' : '', gbText(dv.storage)].filter(Boolean).join(' / ');
        title = [dv.brand, dv.model].filter(Boolean).join(' ') + (spec ? ' (' + spec + ')' : '');
        var kind = !dv.category || dv.category === 'Phone' ? 'Smartphone' : dv.category;
        sub.push([(dv.condition === 'Old' ? 'Pre-owned ' : 'Brand New ') + kind, dv.colour ? 'Colour: ' + dv.colour : '', dv.model_no ? 'Model: ' + dv.model_no : ''].filter(Boolean).join(' · '));
        devices.push({ no: i + 1, imei1: dv.imei1, imei2: dv.imei2, serial: dv.serial, model_no: dv.model_no, colour: dv.colour, spec: [gbText(dv.ram).replace('GB', ' GB').replace('TB', ' TB'), gbText(dv.storage).replace('GB', ' GB').replace('TB', ' TB')].filter(Boolean).join(' / ') });
      } else if (l.imei) sub.push('IMEI: ' + l.imei);
      if (l.line_type === 'OldPhone' && marginScheme && !simple) sub.push('Second-hand goods · Margin scheme u/r 32(5)');
      return { title: title, sub: sub, hsn: l.hsn, qty: l.qty, rate: simple ? num(l.rate_incl) : r2(num(l.taxable) / q), amount: simple ? num(l.amount) : num(l.taxable) };
    });
    var tax = r2(num(sale.cgst) + num(sale.sgst) + num(sale.igst)), rup = Math.floor(tax + 0.0001), paise = Math.round((tax - rup) * 100);
    var taxWords = (!simple && tax > 0) ? 'GST (' + (inter ? 'IGST' : 'CGST + SGST') + '): ' + words(rup).replace(/^Indian /, '').replace(/ Only$/, '') + (paise ? ' and ' + words(paise).replace(/^Indian Rupees /, '').replace(/ Only$/, '') + ' Paise' : '') + ' Only' : '';
    var mob = String(sale.cust_mobile || '');
    return { nameA: nm[0] || '', nameB: nm.slice(1).join(' '), contacts: contacts, place: (STATES[st] || 'State').toUpperCase() + ' (' + st + ')', pct: pct, rows: rows, devices: devices, taxWords: taxWords, mobile: mob.length === 10 ? mob.slice(0, 5) + ' ' + mob.slice(5) : mob, paid: pays.filter(function (p) { return p.status !== 'Pending' && num(p.amount) > 0; }) };
  }
  function render(data) {
    var s = data.settings || {}, sale = data.sale, lines = data.lines || [], pays = (data.payments || []).filter(function (p) { return p.status !== 'Void'; });
    var simple = sale.template === 'RetailPlain';
    var home = String(s.shop_state_code || '07'), inter = String(sale.cust_state || home) !== home;   // dukaan ka rajya na bhara ho to wahi maano jo hisaab maanta hai (07)
    var D = design(s), logo = (window.API && API.brand && API.brand.logo) || 'icons/product.png';
    var css = CSS.replace(/__DARK__/g, D.dark).replace(/__PRIMARYD__/g, D.primaryD).replace(/__PRIMARYT__/g, D.primaryT).replace(/__ONPRIMARY__/g, D.onPrimary).replace(/__PRIMARY__/g, D.primary);
    var title = sale.doc_type === 'CreditNote' ? 'CREDIT NOTE' : sale.template === 'Repair' ? (s.pdf_title_repair || 'REPAIR BILL') : ((simple || sale.template === 'Retail') ? (s.pdf_title_retail || 'INVOICE') : (s.pdf_title_gst || 'TAX INVOICE'));
    var subtitle = sale.doc_type === 'CreditNote' ? 'CREDIT NOTE' : (simple || sale.template === 'Retail') ? 'RETAIL BILL · CUSTOMER COPY' : 'ORIGINAL FOR RECIPIENT';
    var V = view(sale, lines, pays, s, simple, inter);
    var hsn = {};
    lines.forEach(function (l) { var hh = hsn[l.hsn || '-'] = hsn[l.hsn || '-'] || { hsn: l.hsn || '-', taxable: 0, cgst: 0, sgst: 0, igst: 0 }; hh.taxable += +l.taxable || 0; hh.cgst += +l.cgst || 0; hh.sgst += +l.sgst || 0; hh.igst += +l.igst || 0; });
    var hk = Object.keys(hsn), due = +sale.pending > 0;
    var devHtml = '';
    if (V.devices.length === 1) {
      var dv = V.devices[0], cell = function (lbl, val, mono, wd) { return '<td' + (wd ? ' style="width:' + wd + '"' : '') + '><div class="dl">' + lbl + '</div><div class="dv' + (mono ? ' mono' : '') + '">' + esc(val || '-') + '</div></td>'; };
      devHtml = '<table class="w dev" style="margin-top:12px"><tr><th colspan="3">DEVICE IDENTIFICATION DETAILS</th></tr><tr>' + cell('IMEI 1', dv.imei1, 1, '34%') + cell('IMEI 2', dv.imei2, 1, '33%') + cell('SERIAL NO.', dv.serial, 1, '33%') + '</tr><tr>' + cell('MODEL NO.', dv.model_no, 1) + cell('RAM / STORAGE', dv.spec) + cell('COLOUR', dv.colour) + '</tr><tr><td colspan="3" style="height:3px;padding:0"></td></tr></table>';
    } else if (V.devices.length > 1) {
      devHtml = '<table class="w dev" style="margin-top:12px"><tr><th colspan="7">DEVICE IDENTIFICATION DETAILS</th></tr><tr><td class="dl" style="width:5%">#</td><td class="dl">IMEI 1</td><td class="dl">IMEI 2</td><td class="dl">SERIAL NO.</td><td class="dl">MODEL NO.</td><td class="dl">RAM / STORAGE</td><td class="dl">COLOUR</td></tr>' +
        V.devices.map(function (x) { var c = function (v, mono) { return '<td class="dv' + (mono ? ' mono' : '') + '" style="font-size:8.5pt">' + esc(v || '-') + '</td>'; }; return '<tr>' + c(x.no) + c(x.imei1, 1) + c(x.imei2, 1) + c(x.serial, 1) + c(x.model_no, 1) + c(x.spec) + c(x.colour) + '</tr>'; }).join('') + '</table>';
    }
    var html = '<style>' + css + '</style><div class="bl">' +
      '<table class="w hdr"><tr><td style="width:92px">' + (D.showLogo ? '<img src="' + logo + '" width="80" height="80" style="border-radius:40px;border:3px solid ' + D.primary + ';background:#fff;object-fit:cover">' : '') + '</td>' +
      '<td><div style="font-size:24pt;font-weight:900;font-style:italic;letter-spacing:.5px">' + esc(V.nameA) + (V.nameB ? ' <span class="gold">' + esc(V.nameB) + '</span>' : '') + '</div>' + (s.shop_tagline ? '<div class="gold" style="font-size:8.5pt;font-weight:700;letter-spacing:2.2px;text-transform:uppercase;margin-top:3px">' + esc(s.shop_tagline) + '</div>' : '') + '<div style="font-size:8.8pt;color:#ddd;margin-top:5px">' + esc(s.shop_address) + '</div>' + (s.shop_gstin && !simple ? '<div style="font-size:8.8pt;margin-top:3px;letter-spacing:.4px">GSTIN: <b class="gold">' + esc(s.shop_gstin) + '</b></div>' : '') + '</td>' +
      '<td class="r" style="font-size:8pt;line-height:1.35;border-left:1px solid #444;width:150px">' + V.contacts.map(function (c) { return (c.label ? '<div style="color:#ccc">' + esc(c.label) + '</div>' : '') + '<div style="font-size:10.5pt;font-weight:700;margin-bottom:5px">' + esc(c.phone) + '</div>'; }).join('') + (s.shop_instagram ? '<div class="gold" style="font-weight:700;font-size:8.5pt">' + esc(s.shop_instagram) + '</div>' : '') + '</td></tr></table><div class="bar"></div>' +
      '<table class="w" style="margin-top:14px"><tr><td><div class="ttl">' + title + '</div><div class="sub">' + subtitle + (!simple ? ' · PLACE OF SUPPLY: ' + esc(V.place) : '') + '</div></td><td class="r"><table style="float:right"><tr>' +
      '<td style="background:' + D.dark + ';color:#fff;padding:7px 16px;border-radius:6px"><div class="gold" style="font-size:6.5pt;letter-spacing:1.5px;font-weight:700">BILL NO.</div><div style="font-weight:800;font-size:13pt">' + esc(sale.bill_no) + '</div></td><td style="width:8px"></td>' +
      '<td style="background:#f4f3f0;border:1px solid #e4e2dc;padding:7px 16px;border-radius:6px"><div class="k" style="font-size:6.5pt;letter-spacing:1.5px;font-weight:700">DATE</div><div style="font-weight:800;font-size:13pt;white-space:nowrap">' + UI.fdate(sale.date) + '</div></td></tr></table></td></tr></table>' +
      '<table class="w" style="margin-top:12px"><tr><td style="width:50%;padding-right:8px;vertical-align:top"><table class="w box y"><tr><th colspan="2">BILLED TO</th></tr><tr><td colspan="2" style="font-weight:800;font-size:12.5pt;padding-top:9px">' + esc(sale.cust_name) + '</td></tr>' +
      (sale.cust_contact ? '<tr><td class="k">Proprietor</td><td class="r" style="font-weight:700">' + esc(sale.cust_contact) + '</td></tr>' : '') +
      (sale.cust_mobile ? '<tr><td class="k">Mobile</td><td class="r" style="font-weight:700">+91 ' + esc(V.mobile) + '</td></tr>' : '') +
      (!simple ? (sale.cust_gstin ? '<tr><td class="k">GSTIN</td><td class="r" style="font-weight:700">' + esc(sale.cust_gstin) + '</td></tr>' : '<tr><td class="k">Customer Type</td><td class="r" style="font-weight:700">Unregistered (B2C)</td></tr>') : '') +
      (sale.cust_address ? '<tr><td colspan="2" class="k" style="line-height:1.4">' + esc(sale.cust_address) + '</td></tr>' : '') + customRows(sale) + '<tr><td colspan="2" style="height:4px;padding:0"></td></tr></table></td>' +
      '<td style="width:50%;padding-left:8px;vertical-align:top"><table class="w box"><tr><th colspan="2">PAYMENT DETAILS</th></tr>' + pays.map(function (p, i) { var pt = i ? '' : 'padding-top:9px'; return '<tr><td class="k" style="' + pt + '">' + (pays.length === 1 ? 'Mode' : 'Mode ' + (i + 1)) + '</td><td class="r" style="font-weight:700;' + pt + '">' + esc(p.mode_name) + (p.ref_no ? ' · ' + esc(p.ref_no) : '') + (pays.length > 1 ? ' · ₹ ' + fmt(p.amount) : '') + (p.status === 'Pending' ? ' <span style="color:#c0392b;font-size:8pt">(due)</span>' : '') + '</td></tr>'; }).join('') +
      '<tr><td class="k">Amount</td><td class="r" style="font-weight:700">₹ ' + fmt(+sale.net_payable || sale.total) + '</td></tr><tr><td class="k">Status</td><td class="r"><span class="tag" style="' + (due ? 'background:#fbeae8;color:#c0392b;border-color:#f1c5bf' : '') + '">' + (due ? 'BALANCE DUE' : 'PAID') + '</span></td></tr><tr><td class="k">Sold by</td><td class="r">' + esc(sale.salesperson) + '</td></tr><tr><td colspan="2" style="height:4px;padding:0"></td></tr></table></td></tr></table>' +
      '<table class="w items" style="margin-top:14px"><tr><th class="c" style="width:7%">S.No.</th><th>Item Description</th>' + (!simple ? '<th class="c" style="width:10%">HSN</th>' : '') + '<th class="c" style="width:7%">Qty</th><th class="r" style="width:16%">Rate (₹)</th><th class="r" style="width:17%">Amount (₹)</th></tr>' +
      V.rows.map(function (l, i) { return '<tr><td class="c first">' + (i + 1) + '</td><td><div class="pname">' + esc(l.title) + '</div>' + l.sub.map(function (x) { return '<div class="pdesc">' + esc(x) + '</div>'; }).join('') + '</td>' + (!simple ? '<td class="c">' + esc(l.hsn) + '</td>' : '') + '<td class="c">' + l.qty + '</td><td class="r">' + fmt(l.rate) + '</td><td class="r" style="font-weight:800">' + fmt(l.amount) + '</td></tr>'; }).join('') + '</table>' + devHtml +
      '<table class="w" style="margin-top:12px"><tr><td style="width:54%;padding-right:12px;vertical-align:top"><div class="words"><div class="k" style="font-size:7pt;letter-spacing:1.5px;font-weight:700">AMOUNT IN WORDS</div><div style="font-weight:700;font-size:9.5pt;margin-top:3px;line-height:1.4">' + words(+sale.total) + '</div>' + (V.taxWords ? '<div style="font-size:7.5pt;color:#555;margin-top:5px">' + V.taxWords + '</div>' : '') + '</div>' +
      (!simple && hk.length > 1 ? '<table class="w tax" style="margin-top:8px"><tr><th style="text-align:left">HSN/SAC</th><th>Taxable</th>' + (inter ? '<th>IGST</th>' : '<th>CGST</th><th>SGST</th>') + '<th>Total Tax</th></tr>' + hk.map(function (k) { var hh = hsn[k]; return '<tr><td style="text-align:left">' + esc(hh.hsn) + '</td><td>' + fmt(hh.taxable) + '</td>' + (inter ? '<td>' + fmt(hh.igst) + '</td>' : '<td>' + fmt(hh.cgst) + '</td><td>' + fmt(hh.sgst) + '</td>') + '<td>' + fmt(hh.cgst + hh.sgst + hh.igst) + '</td></tr>'; }).join('') + '</table>' : '') +
      (data.exchange ? '<div style="margin-top:8px;font-size:8.5pt;background:' + D.primaryT + ';border:1px dashed ' + D.primaryD + ';padding:6px 10px"><b>Exchange taken:</b> ' + esc(data.exchange.description) + ' — value ₹ ' + fmt(data.exchange.value) + ' adjusted in payment.</div>' : '') + '</td>' +
      '<td style="width:46%;vertical-align:top"><table class="w tot box">' + (!simple ? '<tr><td class="k">Taxable Value</td><td class="r" style="font-weight:700">₹ ' + fmt(sale.taxable) + '</td></tr>' + (inter ? '<tr><td class="k">IGST' + (V.pct ? ' @ ' + V.pct + '%' : '') + '</td><td class="r" style="font-weight:700">₹ ' + fmt(sale.igst) + '</td></tr>' : '<tr><td class="k">CGST' + (V.pct ? ' @ ' + V.pct / 2 + '%' : '') + '</td><td class="r" style="font-weight:700">₹ ' + fmt(sale.cgst) + '</td></tr><tr><td class="k">SGST' + (V.pct ? ' @ ' + V.pct / 2 + '%' : '') + '</td><td class="r" style="font-weight:700">₹ ' + fmt(sale.sgst) + '</td></tr>') : '<tr><td class="k">Sub Total</td><td class="r" style="font-weight:700">₹ ' + fmt((+sale.total || 0) - (+sale.round_off || 0)) + '</td></tr>') + (+sale.round_off ? '<tr><td class="k">Round Off</td><td class="r">₹ ' + fmt(sale.round_off) + '</td></tr>' : '') +
      '<tr class="grand"><td style="font-size:9.5pt;letter-spacing:1px">GRAND TOTAL</td><td class="r" style="font-size:15pt">₹ ' + fmt(sale.total) + '</td></tr>' + (+sale.exchange_value ? '<tr><td class="k">Less: Exchange</td><td class="r">– ₹ ' + fmt(sale.exchange_value) + '</td></tr><tr><td style="font-weight:700">Net Payable</td><td class="r" style="font-weight:700">₹ ' + fmt(sale.net_payable) + '</td></tr>' : '') +
      V.paid.map(function (p) { return '<tr class="paid"><td>Paid via ' + esc(p.mode_name) + '</td><td class="r">₹ ' + fmt(p.amount) + '</td></tr>'; }).join('') + '<tr class="' + (due ? 'pend' : '') + '"><td' + (due ? '' : ' class="k"') + ' style="border-bottom:0">Balance Due</td><td class="r" style="font-weight:700;border-bottom:0">₹ ' + fmt(sale.pending) + '</td></tr></table></td></tr></table>' +
      '<table class="w" style="margin-top:18px"><tr><td style="width:56%;vertical-align:bottom" class="terms">' + (D.showBank ? (function () {
        var rows = [], link = D.showQr && /^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(D.bank.upi) ? 'upi://pay?pa=' + encodeURIComponent(D.bank.upi) + '&pn=' + encodeURIComponent(s.shop_name || '') + (due ? '&am=' + (+sale.pending) : '') + '&cu=INR&tn=' + encodeURIComponent('Bill ' + sale.bill_no) : '';
        if (D.bank.name) rows.push(['Bank', esc(D.bank.name) + (D.bank.branch ? ', ' + esc(D.bank.branch) : '')]);
        if (D.bank.account) rows.push(['A/c No.', '<b>' + esc(D.bank.account) + '</b>']);
        if (D.bank.ifsc) rows.push(['IFSC', '<b>' + esc(D.bank.ifsc) + '</b>']);
        if (D.bank.upi) rows.push(['UPI', '<b>' + esc(D.bank.upi) + '</b>']);
        return '<table class="w box y" style="margin-bottom:8px"><tr><th colspan="' + (link ? 3 : 2) + '">' + (link ? 'BANK DETAILS · SCAN TO PAY' : 'BANK DETAILS') + '</th></tr>' + rows.map(function (r, i) { return '<tr><td class="k" style="width:70px">' + r[0] + '</td><td>' + r[1] + '</td>' + (link && i === 0 ? '<td rowspan="' + rows.length + '" style="width:96px;text-align:center;vertical-align:middle;padding:4px"><span class="upi-qr" data-upi="' + esc(link) + '" data-cap="' + (due ? 'PAY ₹ ' + fmt(sale.pending) : 'SCAN TO PAY') + '"></span></td>' : '') + '</tr>'; }).join('') + '</table>';
      })() : '') + '<b style="font-size:7.5pt;letter-spacing:1.5px">TERMS &amp; CONDITIONS</b><ol>' + D.terms.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol></td><td style="width:21%;vertical-align:bottom;padding:0 10px"><div class="sig">Customer\'s Signature</div></td><td style="width:23%;vertical-align:bottom"><div style="text-align:center;font-weight:700;font-size:8.5pt;margin-bottom:34px">For ' + esc(String(s.shop_name || '').toUpperCase()) + '</div><div class="sig">' + esc(D.signature) + '</div></td></tr></table>' +
      '<div style="text-align:center;font-weight:700;margin-top:14px;font-size:10.5pt;color:#141414">' + esc(D.thankyou) + '</div><div class="bar" style="margin-top:10px"></div>' + (D.footer ? '<div class="foot">' + esc(D.footer) + '</div>' : '') + '</div>';
    return html;
  }
  function print(data) {
    var root = document.getElementById('print-root');
    root.innerHTML = render(data);
    fillQr(root).then(function () { fitOnePage(root); setTimeout(function () { window.print(); setTimeout(function () { root.innerHTML = ''; }, 500); }, 100); });
  }
  /** Bill hamesha ek hi panne par: A4 ki chaudai par naap kar, lamba ho to poora bill chhota kar dete hain. */
  function fitOnePage(root) {
    var bl = root.querySelector('.bl'); if (!bl) return;
    var W = 748, H = 1000;                                // A4 (96 dpi) mein se 6mm ka haashiya
    var box = document.createElement('div'); box.style.cssText = 'position:absolute;left:-9999px;top:0;width:' + W + 'px;visibility:hidden';
    var copy = bl.cloneNode(true); copy.style.zoom = ''; box.appendChild(copy); document.body.appendChild(box);
    var h = copy.scrollHeight; box.remove();
    bl.style.zoom = h > H ? String(Math.max(0.28, Math.floor(H / h * 100) / 100)) : '';
  }
  /** Bill par UPI ka QR (baaki rakam bhari hui). QR banane wali file tabhi aati hai jab bill par UPI ID ho. Kabhi atakta nahi: 1.5 second mein na bane to bina QR ke chhapta hai. */
  function fillQr(root) {
    var els = root ? root.querySelectorAll('[data-upi]') : [];
    if (!els.length || !window.App || !App.tools) return Promise.resolve();
    var work = App.tools().then(function () { return Promise.all(Array.prototype.map.call(els, function (el) { return Tools.qrSvg(el.getAttribute('data-upi'), 100).then(function (svg) { el.innerHTML = svg + '<div style="font-size:6.5pt;font-weight:bold;text-align:center;margin-top:2px">' + (el.getAttribute('data-cap') || 'SCAN TO PAY') + '</div>'; var g = el.querySelector('svg'); if (g) { g.style.width = '84px'; g.style.height = '84px'; g.style.display = 'block'; g.style.margin = '0 auto'; } }); })); }).catch(function () { });
    return Promise.race([work, new Promise(function (ok) { setTimeout(ok, 1500); })]);
  }
  function whatsappText(data) {
    var s = data.settings || {}, sale = data.sale;
    var lines = (data.lines || []).map(function (l) { return '• ' + l.description + (l.imei ? ' (IMEI ' + l.imei + ')' : '') + ' – ₹' + fmt(l.amount); }).join('\n');
    return '*' + (s.shop_name || '') + '*\nBill ' + sale.bill_no + ' · ' + UI.fdate(sale.date) + '\n' + lines + '\n*Total ₹' + fmt(sale.total) + '*' + (+sale.pending > 0 ? '\nBalance due ₹' + fmt(sale.pending) : '') + (sale.pdf_url ? '\nPDF: ' + sale.pdf_url : '') + '\nThank you!';
  }
  return { render: render, print: print, whatsappText: whatsappText, fmt: fmt, fillQr: fillQr, _fit: fitOnePage };
})();
