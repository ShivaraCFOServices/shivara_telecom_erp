/* Tools — sirf zaroorat par load hota hai (App.need). Camera scan, photo mein barcode, Excel / CSV / PDF padhna, mic, QR banana.
   Bhaari cheezein (iPhone ka barcode reader 1 MB, QR generator) tabhi aati hain jab pehli baar unki zaroorat pade. */
window.Tools = (function () {
  var h = UI.h, L = window.L;
  var FORMATS = ['code_128', 'ean_13', 'ean_8', 'upc_a', 'code_39', 'itf', 'qr_code', 'data_matrix'];
  var loaded = {}, det = null, detKind = '';
  function script(src) {
    if (loaded[src]) return loaded[src];
    loaded[src] = new Promise(function (ok, bad) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function () { delete loaded[src]; bad(new Error(L('File load nahi hui (internet dekhein): ', 'Could not load: ') + src)); }; document.head.appendChild(s); });
    return loaded[src];
  }
  // ───────── barcode reader: Android / Chrome ka apna; iPhone par alag reader (suvidha chalu ho tabhi) ─────────
  function detector() {
    if (det) return Promise.resolve(det);
    if ('BarcodeDetector' in window) {
      return window.BarcodeDetector.getSupportedFormats().then(function (f) { var use = FORMATS.filter(function (x) { return f.indexOf(x) >= 0; }); if (!use.length) throw new Error('none'); det = new window.BarcodeDetector({ formats: use }); detKind = 'native'; return det; }).catch(function () { return extra(); });
    }
    return extra();
  }
  function extra() {
    if (!API.on('scan_ios')) return Promise.reject(new Error(L('Is phone ke browser mein camera scan nahi hai. More ▸ Suvidha mein "iPhone par bhi camera scan" chalu karein.', 'This browser has no camera scan. Turn on "Camera scan on iPhone too" in More ▸ Features.')));
    return script('vendor/barcode-ponyfill.js').then(function () {
      var A = window.BarcodeDetectionAPI;
      A.prepareZXingModule({ overrides: { locateFile: function (path, prefix) { return /\.wasm$/.test(path) ? 'vendor/zxing_reader.wasm' : prefix + path; } } });
      det = new A.BarcodeDetector({ formats: FORMATS }); detKind = 'extra'; return det;
    });
  }
  function canScan() { return API.on('scan') && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) && (('BarcodeDetector' in window) || API.on('scan_ios')); }
  function values(list) { var out = []; (list || []).forEach(function (b) { var v = String(b.rawValue || '').trim(); if (v && out.indexOf(v) < 0) out.push(v); }); return out; }
  /** Photo (dataURL / Blob / File) mein jitne barcode dikhen. Kabhi reject nahi karta: reader na ho to []. */
  function detectImage(src) {
    if (!API.on('scan')) return Promise.resolve([]);
    return detector().then(function (d) {
      var toBitmap = typeof src === 'string' ? fetch(src).then(function (r) { return r.blob(); }) : Promise.resolve(src);
      return toBitmap.then(function (blob) { return window.createImageBitmap ? createImageBitmap(blob) : blob; }).then(function (bmp) { return d.detect(bmp); }).then(values);
    }).catch(function () { return []; });
  }
  function isImei(c) { if (!/^\d{15}$/.test(c)) return false; var s = 0; for (var i = 0; i < 15; i++) { var d = Number(c.charAt(14 - i)); if (i % 2) { d *= 2; if (d > 9) d -= 9; } s += d; } return s % 10 === 0; }
  function imeisIn(codes) { var out = []; (codes || []).forEach(function (c) { (String(c).match(/\d{15}/g) || []).forEach(function (x) { if (isImei(x) && out.indexOf(x) < 0) out.push(x); }); }); return out; }
  var actx = null;
  function beep(bad) { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); var o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = bad ? 220 : 1100; g.gain.value = 0.08; o.connect(g); g.connect(actx.destination); o.start(); o.stop(actx.currentTime + (bad ? 0.25 : 0.09)); } catch (e) { } try { if (navigator.vibrate) navigator.vibrate(bad ? [60, 60, 60] : 40); } catch (e2) { } }

  /**
   * Camera scanner (poori screen).
   * o = { title, hint, once (pehla group milte hi band), want:'imei'|'qr'|'any', onGroup(codes[]) → dikhane layak line (string) ya Promise, onClose(allGroups) }
   * Ek dabbe ke saare barcode (IMEI 1, IMEI 2, serial, product code) 1.2 second ke andar jo dikhen wo ek "group" hain.
   */
  function scanner(o) {
    o = o || {};
    var video = h('video', { playsinline: true, autoplay: true, muted: true, class: 'scan-video' });
    var list = h('div', { class: 'scan-list' }), count = h('div', { class: 'scan-count' }, '0');
    var manual = h('input', { class: 'scan-manual', inputmode: 'numeric', placeholder: L('Scan na ho to yahan IMEI likho', 'Type the IMEI here if it will not scan') });
    var status = h('div', { class: 'scan-status' }, L('Camera khul raha hai…', 'Opening the camera…'));
    var torchBtn = h('button', { class: 'scan-btn hide', onClick: toggleTorch }, L('Torch', 'Torch'));
    var box = h('div', { class: 'scan-wrap' }, [
      h('div', { class: 'scan-top' }, [h('div', { class: 'grow' }, [h('div', { class: 'b' }, o.title || L('Scan', 'Scan')), h('div', { class: 'xs', style: { opacity: 0.8 } }, o.hint || L('Dabbe ka barcode camera ke saamne rakho', 'Hold the box barcode in front of the camera'))]), count]),
      h('div', { class: 'scan-view' }, [video, h('div', { class: 'scan-frame' }), status]),
      list,
      h('div', { class: 'scan-foot' }, [manual, h('button', { class: 'scan-btn', onClick: function () { var v = manual.value.replace(/\D/g, ''); if (o.want === 'qr') { if (manual.value.trim()) emit([manual.value.trim()]); } else if (isImei(v)) emit([v]); else { beep(true); UI.toast(L('15 ank ka sahi IMEI likho', 'Type a valid 15-digit IMEI'), 'err'); return; } manual.value = ''; } }, '＋'), torchBtn, h('button', { class: 'scan-btn gold', onClick: function () { close(true); } }, o.once ? L('Band', 'Close') : L('Ho gaya', 'Done'))])
    ]);
    if (o.want === 'qr') { manual.setAttribute('inputmode', 'text'); manual.placeholder = L('Ya QR ka text yahan paste karo', 'Or paste the QR text here'); }
    var stream = null, alive = true, seen = {}, cur = [], timer = null, groups = [], track = null, torch = false, busy = false, n = 0;
    function line(text, cls) { var el = h('div', { class: 'scan-line ' + (cls || '') }, text); list.insertBefore(el, list.firstChild); while (list.children.length > 40) list.removeChild(list.lastChild); return el; }
    function emit(codes) {
      groups.push(codes); n++; count.textContent = String(n);
      var el = line(codes.join(' · ')), r = null;
      try { r = o.onGroup ? o.onGroup(codes) : null; } catch (e) { r = null; }
      Promise.resolve(r).then(function (t) { if (t === false) { el.className = 'scan-line bad'; beep(true); } else if (typeof t === 'string' && t) el.textContent = t; else if (t && t.text) { el.textContent = t.text; if (t.bad) { el.className = 'scan-line bad'; beep(true); } } }).catch(function (e) { el.className = 'scan-line bad'; el.textContent = e.message; });
      if (o.once) close(true);
    }
    function flush() { timer = null; var g = cur; cur = []; if (g.length) emit(g); }
    function take(codes) {
      var fresh = [];
      codes.forEach(function (c) {
        if (seen[c]) return;
        if (o.want === 'imei' && !imeisIn([c]).length && !/^\d{12,14}$/.test(c)) return;      // IMEI scan mein baaki barcode chhodo (product code rakhte hain: yaad ke liye)
        if (o.want === 'qr' && c.length < 20) return;
        seen[c] = 1; fresh.push(c);
      });
      if (!fresh.length) return;
      if (fresh.some(function (c) { return imeisIn([c]).length || o.want !== 'imei'; })) beep();
      cur = cur.concat(fresh); clearTimeout(timer); timer = setTimeout(flush, o.want === 'qr' ? 50 : 1200);
    }
    function loop() {
      if (!alive) return;
      if (busy || video.readyState < 2) { setTimeout(loop, 120); return; }
      busy = true;
      det.detect(video).then(function (r) { take(values(r)); }).catch(function () { }).then(function () { busy = false; setTimeout(loop, detKind === 'native' ? 90 : 220); });
    }
    function toggleTorch() { if (!track) return; torch = !torch; track.applyConstraints({ advanced: [{ torch: torch }] }).catch(function () { }); }
    function close(done) {
      if (!alive) return; alive = false; clearTimeout(timer);
      if (cur.length) { var g = cur; cur = []; groups.push(g); if (o.onGroup && !o.once) try { o.onGroup(g); } catch (e) { } }
      try { if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e2) { }
      box.remove(); window.removeEventListener('hashchange', onHash);
      if (o.onClose) o.onClose(groups, done);
    }
    function onHash() { close(false); }
    document.body.appendChild(box); window.addEventListener('hashchange', onHash);
    detector().then(function () {
      return navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false });
    }).then(function (s) {
      if (!alive) { s.getTracks().forEach(function (t) { t.stop(); }); return; }
      stream = s; video.srcObject = s; track = s.getVideoTracks()[0];
      try { var caps = track.getCapabilities ? track.getCapabilities() : {}; if (caps.torch) torchBtn.classList.remove('hide'); if (caps.focusMode && caps.focusMode.indexOf('continuous') >= 0) track.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }).catch(function () { }); } catch (e) { }
      status.textContent = ''; var p = video.play(); if (p && p.catch) p.catch(function () { });
      loop();
    }).catch(function (e) {
      status.textContent = /Permission|NotAllowed/i.test(String(e && (e.name || e.message))) ? L('Camera ki permission nahi mili. Browser ki setting mein camera Allow karein. Tab tak neeche likh kar daal sakte hain.', 'Camera permission denied. Allow the camera in the browser settings. Meanwhile you can type below.') : (e.message || String(e));
    });
    return { close: close };
  }

  // ───────── files: Excel (.xlsx), CSV, JSON, PDF, photo ─────────
  function pick(accept, multiple) {
    return new Promise(function (ok) { var f = h('input', { type: 'file', accept: accept || '', multiple: !!multiple, style: { display: 'none' } }); f.addEventListener('change', function () { var list = Array.prototype.slice.call(f.files || []); f.remove(); ok(list); }); document.body.appendChild(f); f.click(); });
  }
  var ANY = '.xlsx,.csv,.tsv,.txt,.json,.pdf,image/*';
  function b64(buf) { var u = new Uint8Array(buf), s = '', i; for (i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); }
  function shrink(file, max) {
    return new Promise(function (ok) {
      var rd = new FileReader();
      rd.onload = function () { var img = new Image(); img.onload = function () { var k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', 0.85)); }; img.onerror = function () { ok(''); }; img.src = rd.result; };
      rd.onerror = function () { ok(''); }; rd.readAsDataURL(file);
    });
  }
  function csv(text) {
    var first = text.split(/\r?\n/)[0] || '', sep = (first.match(/\t/g) || []).length > (first.match(/,/g) || []).length ? '\t' : ((first.match(/;/g) || []).length > (first.match(/,/g) || []).length ? ';' : ',');
    var rows = [], row = [], cell = '', q = false, i, c;
    for (i = 0; i < text.length; i++) {
      c = text.charAt(i);
      if (q) { if (c === '"') { if (text.charAt(i + 1) === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
      else if (c === '"') q = true;
      else if (c === sep) { row.push(cell); cell = ''; }
      else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
      else if (c !== '\r') cell += c;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    return rows.filter(function (r) { return r.some(function (x) { return String(x).trim() !== ''; }); });
  }
  // .xlsx = zip. Browser ka apna DecompressionStream use hota hai, koi library nahi.
  function inflate(bytes) { return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer(); }
  function unzip(buf) {
    var dv = new DataView(buf), u8 = new Uint8Array(buf), i = buf.byteLength - 22, files = {};
    while (i >= 0 && dv.getUint32(i, true) !== 0x06054b50) i--;
    if (i < 0) return Promise.reject(new Error(L('Ye Excel (.xlsx) file nahi lag rahi', 'This does not look like an .xlsx file')));
    var count = dv.getUint16(i + 10, true), p = dv.getUint32(i + 16, true), jobs = [], td = new TextDecoder();
    for (var n = 0; n < count; n++) {
      var method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), el = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), lo = dv.getUint32(p + 42, true), name = td.decode(u8.subarray(p + 46, p + 46 + nl));
      p += 46 + nl + el + cl;
      if (!/^xl\/(workbook\.xml|sharedStrings\.xml|_rels\/workbook\.xml\.rels|worksheets\/[^\/]+\.xml)$/.test(name)) continue;
      (function (name, method, csize, lo) {
        var start = lo + 30 + dv.getUint16(lo + 26, true) + dv.getUint16(lo + 28, true), data = u8.subarray(start, start + csize);
        jobs.push((method === 0 ? Promise.resolve(data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength)) : inflate(data)).then(function (ab) { files[name] = td.decode(ab); }));
      })(name, method, csize, lo);
    }
    return Promise.all(jobs).then(function () { return files; });
  }
  function colIdx(ref) { var m = /^([A-Z]+)/.exec(ref || ''), n = 0; if (!m) return -1; for (var i = 0; i < m[1].length; i++) n = n * 26 + (m[1].charCodeAt(i) - 64); return n - 1; }
  function xlsx(buf) {
    if (!window.DecompressionStream) return Promise.reject(new Error(L('Is phone ka browser Excel nahi khol pata. File ko CSV mein save karke daalein, ya naye Chrome / Safari se kholein.', 'This browser cannot open Excel files. Save the file as CSV, or use a newer Chrome / Safari.')));
    return unzip(buf).then(function (f) {
      var xml = function (s) { return new DOMParser().parseFromString(s, 'application/xml'); };
      var strings = [];
      if (f['xl/sharedStrings.xml']) Array.prototype.forEach.call(xml(f['xl/sharedStrings.xml']).getElementsByTagName('si'), function (si) { var t = ''; Array.prototype.forEach.call(si.getElementsByTagName('t'), function (x) { t += x.textContent; }); strings.push(t); });
      var rels = {}; if (f['xl/_rels/workbook.xml.rels']) Array.prototype.forEach.call(xml(f['xl/_rels/workbook.xml.rels']).getElementsByTagName('Relationship'), function (r) { rels[r.getAttribute('Id')] = r.getAttribute('Target'); });
      var sheets = [], wb = f['xl/workbook.xml'] ? xml(f['xl/workbook.xml']) : null;
      if (wb) Array.prototype.forEach.call(wb.getElementsByTagName('sheet'), function (s) { var t = rels[s.getAttribute('r:id')] || ''; t = 'xl/' + t.replace(/^\/?xl\//, '').replace(/^\//, ''); if (f[t]) sheets.push({ name: s.getAttribute('name'), file: t }); });
      if (!sheets.length) Object.keys(f).filter(function (k) { return /worksheets\//.test(k); }).sort().forEach(function (k, i) { sheets.push({ name: 'Sheet' + (i + 1), file: k }); });
      var out = {};
      sheets.forEach(function (s) {
        var rows = [];
        Array.prototype.forEach.call(xml(f[s.file]).getElementsByTagName('row'), function (r) {
          var row = [];
          Array.prototype.forEach.call(r.getElementsByTagName('c'), function (c) {
            var i = colIdx(c.getAttribute('r')), t = c.getAttribute('t'), v = c.getElementsByTagName('v')[0], val = '';
            if (t === 's') val = strings[Number(v ? v.textContent : -1)] || '';
            else if (t === 'inlineStr') { var is = c.getElementsByTagName('t')[0]; val = is ? is.textContent : ''; }
            else if (v) { val = v.textContent; if (t !== 'str' && t !== 'b' && t !== 'e' && val !== '' && !isNaN(val) && !/^0\d/.test(val) && val.length < 15) val = Number(val); }
            if (i < 0) i = row.length; while (row.length < i) row.push(''); row[i] = val;
          });
          if (row.some(function (x) { return String(x).trim() !== ''; })) rows.push(row);
        });
        out[s.name] = rows;
      });
      return out;
    });
  }
  /** Ek file → { name, kind:'table'|'image'|'json', table, sheets, image:{mime,data}, json } */
  function read(file) {
    var name = file.name || '', ext = (/\.([a-z0-9]+)$/i.exec(name) || [])[1] || '', type = file.type || '';
    ext = ext.toLowerCase();
    if (ext === 'xls') return Promise.reject(new Error(L('Purani .xls file seedhi nahi khulti. Excel mein "Save As ▸ .xlsx" ya CSV karke daalein.', 'Old .xls files cannot be opened directly. Use "Save As ▸ .xlsx" or CSV.')));
    if (ext === 'xlsx' || /spreadsheetml/.test(type)) return file.arrayBuffer().then(xlsx).then(function (sheets) { var names = Object.keys(sheets), best = names.filter(function (n) { return sheets[n].length; })[0] || names[0]; return { name: name, kind: 'table', table: sheets[best] || [], sheets: sheets, sheet: best }; });
    if (ext === 'json') return file.text().then(function (t) { return { name: name, kind: 'json', json: t }; });
    if (ext === 'csv' || ext === 'tsv' || ext === 'txt' || /^text\//.test(type)) return file.text().then(function (t) { return { name: name, kind: 'table', table: csv(t), text: t }; });
    if (ext === 'pdf' || type === 'application/pdf') { if (file.size > 7 * 1024 * 1024) return Promise.reject(new Error(L('PDF 7 MB se badi hai. Sirf zaroori page ki PDF ya photo bhejein.', 'The PDF is over 7 MB. Send only the pages needed, or photos.'))); return file.arrayBuffer().then(function (ab) { return { name: name, kind: 'image', image: { mime: 'application/pdf', data: b64(ab) } }; }); }
    if (/^image\//.test(type) || /^(jpg|jpeg|png|webp|heic|heif)$/.test(ext)) return shrink(file, 1800).then(function (d) { if (!d) throw new Error(L('Ye photo nahi khuli', 'Could not open this photo')); return { name: name, kind: 'image', dataUrl: d, image: { mime: 'image/jpeg', data: d.split(',')[1] } }; });
    return Promise.reject(new Error(L('Ye file nahi chalti. Excel (.xlsx), CSV, PDF ya photo daalein.', 'Unsupported file. Use Excel (.xlsx), CSV, PDF or a photo.')));
  }
  /** Kai file ek saath: table wali pehli file ki table, baaki sab images. → { table, sheets, json, images:[], names } */
  function readAll(files) {
    return Promise.all((files || []).map(read)).then(function (list) {
      var out = { images: [], names: list.map(function (x) { return x.name; }), thumbs: [] };
      list.forEach(function (x) { if (x.kind === 'table' && !out.table) { out.table = x.table; out.sheets = x.sheets; out.sheet = x.sheet; out.text = x.text; } else if (x.kind === 'json' && !out.json) out.json = x.json; else if (x.kind === 'image') { out.images.push(x.image); out.thumbs.push(x.dataUrl || ''); } });
      return out;
    });
  }
  /** Upload ka button: har tarah ki file. cb({table|json|images}) */
  function uploadBtn(label, cb, opts) {
    opts = opts || {};
    var btn = h('button', { class: 'btn ' + (opts.cls || 'gold'), onClick: function () {
      pick(opts.accept || ANY, opts.multiple !== false).then(function (files) {
        if (!files.length) return;
        var old = btn.innerHTML; btn.disabled = true; btn.innerHTML = '<span class="spin"></span>';
        readAll(files).then(function (r) { btn.disabled = false; btn.innerHTML = old; cb(r, btn); }).catch(function (e) { btn.disabled = false; btn.innerHTML = old; UI.toast(e.message, 'err', 7000); });
      });
    } }, [UI.icon('plus', 20), label]);
    return btn;
  }

  // ───────── bol kar likhna ─────────
  function micOk() { return API.on('voice') && !!(window.SpeechRecognition || window.webkitSpeechRecognition); }
  /** Mic button: phone ka apna "bol kar likho". Muft hai, AI nahi lagti. Likha hua box mein jud jaata hai. */
  function micBtn(ta, onText) {
    if (!micOk()) return null;
    var R = window.SpeechRecognition || window.webkitSpeechRecognition, rec = null, on = false;
    var btn = h('button', { class: 'chat-cam mic', 'aria-label': 'Mic', title: L('Bol kar likho', 'Speak to type'), onClick: function () {
      if (on) { try { rec.stop(); } catch (e) { } return; }
      rec = new R(); rec.lang = window.HINDI ? 'hi-IN' : 'en-IN'; rec.interimResults = false; rec.maxAlternatives = 1;
      rec.onresult = function (ev) { var t = ''; for (var i = ev.resultIndex; i < ev.results.length; i++) t += ev.results[i][0].transcript; t = t.replace(/(\d)\s+(?=\d)/g, '$1'); ta.value = (ta.value ? ta.value.replace(/\s+$/, '') + ' ' : '') + t.trim(); ta.dispatchEvent(new Event('input')); if (onText) onText(t); };
      rec.onend = function () { on = false; btn.classList.remove('on'); };
      rec.onerror = function (ev) { on = false; btn.classList.remove('on'); if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') UI.toast(L('Mic ki permission nahi mili. Keyboard ka mic ya Wispr Flow jaisa keyboard bhi isi box mein chalta hai.', 'Microphone permission denied. The keyboard mic (or a dictation keyboard like Wispr Flow) also works in this box.'), 'err', 7000); };
      try { rec.start(); on = true; btn.classList.add('on'); } catch (e2) { }
    } }, h('span', { html: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>' }));
    return btn;
  }

  // ───────── UPI QR ─────────
  function upiLink(amount, note) {
    var s = API.state.settings || {}, id = String(s.upi_id || '').trim(); if (!/^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(id)) return '';
    return 'upi://pay?pa=' + encodeURIComponent(id) + '&pn=' + encodeURIComponent(s.shop_name || '') + (amount > 0 ? '&am=' + (Math.round(amount * 100) / 100) : '') + '&cu=INR' + (note ? '&tn=' + encodeURIComponent(String(note).slice(0, 40)) : '');
  }
  function qrSvg(text, size) { return script('vendor/qrcode.js').then(function () { var q = window.qrcode(0, 'M'); q.addData(text); q.make(); var n = q.getModuleCount(), cell = Math.max(2, Math.floor((size || 220) / (n + 4))); return q.createSvgTag({ cellSize: cell, margin: cell * 2, scalable: true }); }); }
  /** Screen par bada UPI QR (rakam bhari hui). */
  function upiSheet(amount, note) {
    var link = upiLink(amount, note);
    if (!link) { UI.toast(L('Pehle More ▸ Branding / Settings mein UPI ID bharein', 'First set the UPI ID in More ▸ Branding / Settings'), 'err', 6000); return; }
    var holder = h('div', { style: { width: '240px', height: '240px', margin: '0 auto' } }, UI.spinner());
    UI.sheet(L('UPI se lo', 'Collect by UPI'), h('div', { class: 'center' }, [holder, h('div', { style: { fontSize: '26px', fontWeight: 800, marginTop: '8px' } }, UI.money(amount, true)), h('div', { class: 'small mute' }, (API.state.settings || {}).upi_id), h('div', { class: 'xs mute mt' }, L('Customer kisi bhi UPI app se scan kare. Amount pehle se bhari hai.', 'The customer scans with any UPI app. The amount is pre-filled.'))]));
    qrSvg(link, 240).then(function (svg) { holder.innerHTML = svg; var s = holder.querySelector('svg'); if (s) { s.style.width = '100%'; s.style.height = '100%'; } }).catch(function (e) { holder.textContent = e.message; });
  }

  function download(name, text, type) { var a = h('a', { href: URL.createObjectURL(new Blob([text], { type: type || 'application/octet-stream' })), download: name }); document.body.appendChild(a); a.click(); a.remove(); }
  /** "seedha · yaad se · AI se" ka chhota tag */
  function viaTag(via) { var m = { rule: [L('seedha samjha', 'understood directly'), 'g'], memory: [L('yaad se · AI nahi', 'from memory · no AI'), 'g'], ai: [L('AI se', 'by AI'), 'y'] }[via]; return m ? h('span', { class: 'tag ' + m[1] }, m[0]) : null; }

  return { script: script, detector: detector, canScan: canScan, detectImage: detectImage, scanner: scanner, isImei: isImei, imeisIn: imeisIn, beep: beep, pick: pick, read: read, readAll: readAll, uploadBtn: uploadBtn, csv: csv, xlsx: xlsx, shrink: shrink, micOk: micOk, micBtn: micBtn, upiLink: upiLink, qrSvg: qrSvg, upiSheet: upiSheet, download: download, viaTag: viaTag, ANY: ANY };
})();
