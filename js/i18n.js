/* UI strings — Hinglish (default) and English. Bills, reports and exports are ALWAYS English (see bill.js). */
window.I18N = {
  hinglish: {
    login: 'Login karo', welcome: 'Wapas aaye', password: 'Password', username: 'Username', remember: 'Is device par yaad rakho', forgot: 'Password bhool gaye?', change_user: 'Badlo', session_note: 'Session 24 ghante · phir sirf password',
    home: 'Home', search: 'Khojo', parties: 'Parties', more: 'More', today_sale: 'Aaj ki sale', bills: 'bills', cash_in_hand: 'Cash in hand', receivable: 'Aana baaki', new_bill: 'Naya Bill', new_bill_s: 'Sale · Repair · Exchange',
    purchase: 'Maal Aaya', purchase_s: 'Purchase entry', stock: 'Stock', expense: 'Kharcha', expense_s: 'Paisa gaya / aaya', reports: 'Reports', reports_s: 'Sale · Profit · Udhar', todays_bills: 'Aaj ke bills', phones: 'phones',
    step_item: '1 Item', step_pay: '2 Payment', step_print: '3 Print', search_item_ph: 'IMEI, last 4 digit, ya naam type karo…', in_bill: 'Bill mein', customer_opt: 'Customer (optional)', walkin: 'Walk-in customer', add_exchange: '+ Exchange (purana phone)', add_extra: '+ Extra line',
    total: 'Total', payment_next: 'Payment →', price_incl: 'Price (GST sahit)', margin: 'Margin', remove: 'Hatao', qty: 'Qty', min_price: 'Min price', new_item_create: 'Naya item banao', no_match: 'Kuch nahi mila', create_hint: '20 second · yahin se, screen nahi chhodni',
    brand: 'Brand', model: 'Model', ram_storage: 'RAM / Storage (jo hain tick karo)', colour: 'Colour (optional)', sale_price: 'Sale price', create_add: 'Banao & bill mein daalo', category: 'Type', phone: 'Phone (IMEI wala)', accessory: 'Accessory (qty)', service: 'Service',
    new_party: 'Naya customer / party', name: 'Naam', mobile: 'Mobile', gstin: 'GSTIN (optional)', address: 'Address (optional)', save: 'Save karo', cancel: 'Cancel',
    pay_title: 'Payment', to_collect: 'Total lena hai', balance: 'Baaki', how_paid: 'Paisa kaise aaya (tap karo)', ref_no: 'Ref / Loan no. (optional)', finance_pending: 'Aana baaki', save_print: 'Save & Print bill', whatsapp: 'Bill WhatsApp par bhejo', template: 'Template', udhar_note: 'Baaki ₹{n} udhar mein jayega — customer ka naam/mobile zaroori',
    saved: 'Bill ban gaya!', print: 'Print', share: 'WhatsApp', new_sale: 'Naya bill', view_bill: 'Bill dekho', pdf: 'PDF', exchange_title: 'Purana phone (exchange)', ex_value: 'Exchange value (₹)', ex_condition: 'Condition / problems', ex_imei: 'IMEI (15 digit)', grade: 'Grade',
    stock_value: 'Stock value', exp_margin: 'Expected margin', aged: '90+ din', only_original: 'sirf asli maal', brandwise: 'Brand-wise · tap karke andar', models: 'models', pcs: 'pcs', new_old: 'New/Old', age: 'Age', price: 'Price', all: 'Sab', old: 'Purane', new: 'Naye', dead: 'phones 90+ din se pade hain', imei_list: 'IMEI list', landing: 'Landing', came: 'Aaya', supplier: 'Supplier', bill_item: 'bill item', sell_this: 'Is model ka bill banao',
    pur_title: 'Maal Aaya', gst_bill: 'GST bill', no_gst: 'Bina GST', old_from_cust: 'Purana phone (customer se)', supplier_bill_no: 'Supplier bill no.', bill_date: 'Bill date', bill_says: '1 · Bill par kya likha hai', tax_tally: 'Tax / Tally', actual: '2 · Asal mein kya aaya', for_stock: 'Stock', add_bill_line: '+ bill ki aur line', add_item: '+ Item', imei_paste: 'IMEI paste / scan', match: 'match', mismatch: 'match nahi', bill_total: 'Bill total', payment: 'Payment', udhar_days: 'Udhar', rate: 'Rate', hsn: 'HSN', gst: 'GST %', item_name_on_bill: 'Bill par item ka naam', paid_now: 'Abhi diya',
    pending_title: 'Aana baaki', mark_received: 'Aa gaya ✓', days: 'din', bills_title: 'Bills', cancel_bill: 'Bill cancel karo', reason: 'Reason', locked_msg: 'GSTR-1 filed – accountant se baat karein',
    settings: 'Settings', users: 'Users & permissions', locks: 'GST & Locks', review: 'Review', audit: 'Audit log', logout: 'Logout', change_pw: 'Password badlo', language: 'Language', profile: 'Shop profile', phase2: 'Yeh Phase 2 mein aayega', coming: 'Jald aa raha hai',
    err_generic: 'Kuch galat hua', offline: 'Internet nahi hai', update_available: 'Naya update aaya hai — tap karke refresh karo', loading: 'Load ho raha hai…', demo_banner: 'DEMO mode — data sirf is browser mein hai. config.js mein API_URL daalo.'
  },
  english: {
    login: 'Log in', welcome: 'Welcome back', password: 'Password', username: 'Username', remember: 'Remember me on this device', forgot: 'Forgot password?', change_user: 'Change', session_note: 'Session lasts 24 hours · then password only',
    home: 'Home', search: 'Search', parties: 'Parties', more: 'More', today_sale: "Today's sales", bills: 'bills', cash_in_hand: 'Cash in hand', receivable: 'To receive', new_bill: 'New Bill', new_bill_s: 'Sale · Repair · Exchange',
    purchase: 'Purchase', purchase_s: 'Goods received', stock: 'Stock', expense: 'Expenses', expense_s: 'Money in / out', reports: 'Reports', reports_s: 'Sales · Profit · Credit', todays_bills: "Today's bills", phones: 'phones',
    step_item: '1 Items', step_pay: '2 Payment', step_print: '3 Print', search_item_ph: 'Type IMEI, last 4 digits or name…', in_bill: 'In this bill', customer_opt: 'Customer (optional)', walkin: 'Walk-in customer', add_exchange: '+ Exchange (old phone)', add_extra: '+ Extra line',
    total: 'Total', payment_next: 'Payment →', price_incl: 'Price (incl. GST)', margin: 'Margin', remove: 'Remove', qty: 'Qty', min_price: 'Min price', new_item_create: 'Create new item', no_match: 'Nothing found', create_hint: '20 seconds · right here, no screen change',
    brand: 'Brand', model: 'Model', ram_storage: 'RAM / Storage (tick what exists)', colour: 'Colour (optional)', sale_price: 'Sale price', create_add: 'Create & add to bill', category: 'Type', phone: 'Phone (with IMEI)', accessory: 'Accessory (qty)', service: 'Service',
    new_party: 'New customer / party', name: 'Name', mobile: 'Mobile', gstin: 'GSTIN (optional)', address: 'Address (optional)', save: 'Save', cancel: 'Cancel',
    pay_title: 'Payment', to_collect: 'Total to collect', balance: 'Balance', how_paid: 'How was it paid (tap)', ref_no: 'Ref / Loan no. (optional)', finance_pending: 'Receivable', save_print: 'Save & Print bill', whatsapp: 'Send bill on WhatsApp', template: 'Template', udhar_note: 'Balance ₹{n} will go to credit — customer name/mobile needed',
    saved: 'Bill saved!', print: 'Print', share: 'WhatsApp', new_sale: 'New bill', view_bill: 'View bill', pdf: 'PDF', exchange_title: 'Old phone (exchange)', ex_value: 'Exchange value (₹)', ex_condition: 'Condition / problems', ex_imei: 'IMEI (15 digits)', grade: 'Grade',
    stock_value: 'Stock value', exp_margin: 'Expected margin', aged: '90+ days', only_original: 'original items only', brandwise: 'By brand · tap to drill down', models: 'models', pcs: 'pcs', new_old: 'New/Old', age: 'Age', price: 'Price', all: 'All', old: 'Pre-owned', new: 'New', dead: 'phones in stock for 90+ days', imei_list: 'IMEI list', landing: 'Landing', came: 'Age', supplier: 'Supplier', bill_item: 'bill item', sell_this: 'Bill this model',
    pur_title: 'Purchase', gst_bill: 'GST bill', no_gst: 'No GST', old_from_cust: 'Old phone (from customer)', supplier_bill_no: 'Supplier bill no.', bill_date: 'Bill date', bill_says: '1 · What the bill says', tax_tally: 'Tax / Tally', actual: '2 · What actually arrived', for_stock: 'Stock', add_bill_line: '+ another bill line', add_item: '+ Item', imei_paste: 'Paste / scan IMEIs', match: 'match', mismatch: 'mismatch', bill_total: 'Bill total', payment: 'Payment', udhar_days: 'Credit', rate: 'Rate', hsn: 'HSN', gst: 'GST %', item_name_on_bill: 'Item name on bill', paid_now: 'Paid now',
    pending_title: 'Receivables', mark_received: 'Received ✓', days: 'days', bills_title: 'Bills', cancel_bill: 'Cancel bill', reason: 'Reason', locked_msg: 'GSTR-1 filed – contact accountant',
    settings: 'Settings', users: 'Users & permissions', locks: 'GST & Locks', review: 'Review', audit: 'Audit log', logout: 'Log out', change_pw: 'Change password', language: 'Language', profile: 'Shop profile', phase2: 'Coming in Phase 2', coming: 'Coming soon',
    err_generic: 'Something went wrong', offline: 'No internet', update_available: 'Update available — tap to refresh', loading: 'Loading…', demo_banner: 'DEMO mode — data lives only in this browser. Set API_URL in config.js.'
  }
};

/* Hindi: main words. Anything not listed here shows in Hinglish. */
window.I18N.hindi = {
  login: 'लॉगिन करें', welcome: 'वापस आए', password: 'पासवर्ड', username: 'यूज़रनेम', remember: 'इस फ़ोन पर याद रखें', forgot: 'पासवर्ड भूल गए?', change_user: 'बदलें', session_note: 'सेशन 24 घंटे · फिर सिर्फ़ पासवर्ड',
  home: 'होम', search: 'खोजें', parties: 'पार्टी', more: 'और', today_sale: 'आज की सेल', bills: 'बिल', cash_in_hand: 'हाथ में कैश', receivable: 'आना बाकी', new_bill: 'नया बिल', new_bill_s: 'सेल · रिपेयर · एक्सचेंज',
  purchase: 'माल आया', purchase_s: 'ख़रीद की एंट्री', stock: 'स्टॉक', expense: 'ख़र्चा', expense_s: 'पैसा गया / आया', reports: 'रिपोर्ट', reports_s: 'सेल · मुनाफ़ा · उधार', todays_bills: 'आज के बिल', phones: 'फ़ोन',
  step_item: '1 आइटम', step_pay: '2 पेमेंट', step_print: '3 प्रिंट', search_item_ph: 'IMEI, आख़िरी 4 अंक, या नाम लिखें…', in_bill: 'बिल में', customer_opt: 'ग्राहक (ज़रूरी नहीं)', walkin: 'काउंटर ग्राहक', add_exchange: '+ एक्सचेंज (पुराना फ़ोन)', add_extra: '+ और लाइन',
  total: 'कुल', payment_next: 'पेमेंट →', price_incl: 'दाम (GST सहित)', margin: 'मार्जिन', remove: 'हटाएँ', qty: 'नग', min_price: 'कम से कम दाम', new_item_create: 'नया आइटम बनाएँ', no_match: 'कुछ नहीं मिला', create_hint: '20 सेकंड · यहीं से',
  brand: 'ब्रांड', model: 'मॉडल', ram_storage: 'RAM / स्टोरेज (जो हैं टिक करें)', colour: 'रंग (ज़रूरी नहीं)', sale_price: 'बेचने का दाम', create_add: 'बनाएँ और बिल में डालें', category: 'प्रकार', phone: 'फ़ोन (IMEI वाला)', accessory: 'एक्सेसरी (नग)', service: 'सर्विस',
  new_party: 'नया ग्राहक / पार्टी', name: 'नाम', mobile: 'मोबाइल', gstin: 'GSTIN (ज़रूरी नहीं)', address: 'पता (ज़रूरी नहीं)', save: 'सेव करें', cancel: 'रद्द',
  pay_title: 'पेमेंट', to_collect: 'कुल लेना है', balance: 'बाकी', how_paid: 'पैसा कैसे आया (दबाएँ)', ref_no: 'रेफ़ / लोन नं.', finance_pending: 'आना बाकी', save_print: 'सेव और प्रिंट', whatsapp: 'बिल WhatsApp पर भेजें', template: 'टेम्पलेट', udhar_note: 'बाकी ₹{n} उधार में जाएगा — ग्राहक का नाम/मोबाइल ज़रूरी',
  saved: 'बिल बन गया!', print: 'प्रिंट', share: 'WhatsApp', new_sale: 'नया बिल', view_bill: 'बिल देखें', pdf: 'PDF', exchange_title: 'पुराना फ़ोन (एक्सचेंज)', ex_value: 'एक्सचेंज की कीमत (₹)', ex_condition: 'हालत / ख़राबी', ex_imei: 'IMEI (15 अंक)', grade: 'ग्रेड',
  stock_value: 'स्टॉक की कीमत', exp_margin: 'अंदाज़न मार्जिन', aged: '90+ दिन', only_original: 'सिर्फ़ असली माल', brandwise: 'ब्रांड के हिसाब से · दबाकर अंदर', models: 'मॉडल', pcs: 'नग', new_old: 'नया/पुराना', age: 'कितने दिन', price: 'दाम', all: 'सब', old: 'पुराने', new: 'नए', dead: 'फ़ोन 90+ दिन से पड़े हैं', imei_list: 'IMEI सूची', landing: 'लागत', came: 'आया', supplier: 'सप्लायर', bill_item: 'बिल आइटम', sell_this: 'इस मॉडल का बिल बनाएँ',
  pur_title: 'माल आया', gst_bill: 'GST बिल', no_gst: 'बिना GST', old_from_cust: 'पुराना फ़ोन (ग्राहक से)', supplier_bill_no: 'सप्लायर बिल नं.', bill_date: 'बिल की तारीख़', bill_says: '1 · बिल पर क्या लिखा है', actual: '2 · असल में क्या आया', for_stock: 'स्टॉक', add_bill_line: '+ बिल की और लाइन', add_item: '+ आइटम', imei_paste: 'IMEI पेस्ट / स्कैन', match: 'मिला', mismatch: 'नहीं मिला', bill_total: 'बिल का कुल', payment: 'पेमेंट', udhar_days: 'उधार', rate: 'रेट', item_name_on_bill: 'बिल पर आइटम का नाम', paid_now: 'अभी दिया',
  pending_title: 'आना बाकी', mark_received: 'आ गया ✓', days: 'दिन', bills_title: 'बिल', cancel_bill: 'बिल रद्द करें', reason: 'कारण', locked_msg: 'GSTR-1 भरा जा चुका – अकाउंटेंट से बात करें',
  settings: 'सेटिंग', users: 'यूज़र और अनुमति', locks: 'GST और लॉक', review: 'जाँच', audit: 'बदलाव का रिकॉर्ड', logout: 'लॉगआउट', change_pw: 'पासवर्ड बदलें', language: 'भाषा', profile: 'दुकान की जानकारी',
  err_generic: 'कुछ गड़बड़ हुई', offline: 'इंटरनेट नहीं है', update_available: 'नया अपडेट आया है — दबाकर रीफ़्रेश करें', loading: 'खुल रहा है…'
};
window.LANG = (function () { var l = localStorage.getItem('gs_lang') || 'hinglish'; window.HINDI = l === 'hindi'; return l === 'english' ? 'english' : 'hinglish'; })();
window.LANG3 = function () { return HINDI ? 'hindi' : LANG; };
window.t = function (k, vars) {
  var s = (HINDI && I18N.hindi[k]) || (I18N[LANG] && I18N[LANG][k]) || I18N.hinglish[k] || k;
  s = window.Words ? Words.apply(s) : s;
  if (vars) Object.keys(vars).forEach(function (v) { s = s.replace('{' + v + '}', vars[v]); });
  return s;
};
/* LANG stays 'hinglish' | 'english' for old screens; Hindi rides on top of Hinglish. */
window.setLang = function (l) { window.HINDI = l === 'hindi'; LANG = l === 'english' ? 'english' : 'hinglish'; localStorage.setItem('gs_lang', l); };
window.nextLang = function () { var c = LANG3(); return c === 'hinglish' ? 'english' : (c === 'english' ? 'hindi' : 'hinglish'); };
window.langName = function (l) { return { hinglish: 'Hinglish', english: 'English', hindi: 'हिंदी' }[l || LANG3()]; };
/* L(hinglish, english, hindi) — hindi is optional. */
window.L0 = function (hi, en, dev) { return LANG === 'english' ? (en === undefined ? hi : en) : (HINDI && dev ? dev : hi); };
window.L = function (hi, en, dev) { var s = L0(hi, en, dev); return window.Words ? Words.apply(s) : s; };
