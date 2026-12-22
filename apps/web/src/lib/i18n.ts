export type UiLang = 'en' | 'hi' | 'mr' | 'hinglish';

export const LANG_LABELS: { id: UiLang; label: string; short: string }[] = [
  { id: 'hinglish', label: 'Hinglish', short: 'HING' },
  { id: 'en', label: 'English', short: 'EN' },
  { id: 'hi', label: 'हिन्दी', short: 'हिन्दी' },
  { id: 'mr', label: 'मराठी', short: 'मराठी' },
];

export const LANDING_COPY: Record<
  UiLang,
  {
    nav: { home: string; features: string; benefits: string; faq: string; login: string; newShop: string };
    heroBadge: string;
    heroLine1: string;
    heroLine2: string;
    heroLine3: string;
    heroPill: string;
    heroSub: string;
    ctaPrimary: string;
    ctaSecondary: string;
    featuresTitle: string;
    features: { emoji: string; title: string; desc: string }[];
    benefitsTitle: string;
    benefits: string[];
    faqTitle: string;
    faqs: { q: string; a: string }[];
    footerNote: string;
  }
> = {
  en: {
    nav: {
      home: 'Home',
      features: 'Features',
      benefits: 'Benefits',
      faq: 'FAQ',
      login: 'Login',
      newShop: 'New Shop',
    },
    heroBadge: 'Easy Selling',
    heroLine1: 'Manage Your',
    heroLine2: 'Store',
    heroLine3: 'Efficiently',
    heroPill: 'Fast Billing · Offline Ready',
    heroSub:
      'Built for Kirana, Medical, Electronics, Garments & every retail shop. Create GST or Non-GST bills in 10 seconds — even without internet.',
    ctaPrimary: 'Start Free Trial',
    ctaSecondary: 'Login to Shop',
    featuresTitle: 'Everything Your Shop Needs',
    features: [
      { emoji: '📷', title: 'Mobile Camera Scan', desc: 'Scan barcodes with your phone camera — no extra scanner needed.' },
      { emoji: '📶', title: 'Works Without Internet', desc: 'Create bills, update stock & khata offline. Syncs automatically.' },
      { emoji: '📒', title: 'Udhaar 2.0 & WhatsApp', desc: 'Track due dates, payment reliability & send 1-tap UPI reminders.' },
      { emoji: '🎙️', title: 'Voice Billing', desc: 'Speak items in Hindi, Marathi or Hinglish and add straight to bill.' },
    ],
    benefitsTitle: 'Why Shop Owners Love Vyapro',
    benefits: [
      'Separate portals for Shop Owner & Cashier — full control over profit, expiry & coupons.',
      'Custom brand colors, GST Tax Invoice or Non-GST Bill of Supply, and live UPI QR.',
      'Simple Mode designed so anyone can bill effortlessly in seconds.',
    ],
    faqTitle: 'Frequently Asked Questions',
    faqs: [
      { q: 'Do I need to buy a barcode gun?', a: 'No! Use your phone camera right inside Vyapro for free.' },
      { q: 'Can Medical or Electronics shops use it?', a: 'Yes! Switch your shop type in Settings for Medical, Electronics, Garments, Kirana or General Retail.' },
      { q: 'What happens if the internet goes down?', a: 'Billing continues offline without stopping and syncs safely once back online.' },
    ],
    footerNote: 'Vyapro — Built for Indian Retail',
  },
  hi: {
    nav: {
      home: 'होम',
      features: 'फीचर्स',
      benefits: 'फायदे',
      faq: 'सवाल-जवाब',
      login: 'लॉगिन',
      newShop: 'नई दुकान',
    },
    heroBadge: 'आसान बिक्री',
    heroLine1: 'अपनी दुकान को',
    heroLine2: 'स्मार्ट',
    heroLine3: 'तरीके से चलाएं',
    heroPill: 'तेज़ बिलिंग · बिना इंटरनेट भी चले',
    heroSub:
      'किराना, मेडिकल, इलेक्ट्रॉनिक्स, कपड़े और हर दुकान के लिए। 10 सेकंड में GST या सादा बिल बनाएं — इंटरनेट न होने पर भी।',
    ctaPrimary: 'नई दुकान जोड़ें',
    ctaSecondary: 'लॉगिन करें',
    featuresTitle: 'आपकी दुकान की हर ज़रूरत',
    features: [
      { emoji: '📷', title: 'मोबाइल कैमरा स्कैन', desc: 'बिना स्कैनर मशीन खरीदे अपने फोन के कैमरे से बारकोड स्कैन करें।' },
      { emoji: '📶', title: 'ऑफलाइन भी चले', desc: 'इंटरनेट न होने पर भी बिल और खाता चलता रहेगा, बाद में अपने आप सिंक होगा।' },
      { emoji: '📒', title: 'उधार 2.0 व व्हाट्सएप', desc: 'तारीख के साथ उधार लिखें और एक क्लिक में UPI रिमाइंडर भेजें।' },
      { emoji: '🎙️', title: 'बोलकर बिल बनाएं', desc: 'हिन्दी, मराठी या हिंग्लिश में बोलें और सामान तुरंत बिल में जुड़ जाएगा।' },
    ],
    benefitsTitle: 'दुकानदार Vyapro क्यों पसंद करते हैं',
    benefits: [
      'मालिक (Shop Owner) और कैशियर के लिए अलग स्क्रीन — मुनाफा, एक्सपायरी और कूपन का पूरा कंट्रोल।',
      'अपने हिसाब से बिल, रंग और GST / Non-GST चुनने की आज़ादी।',
      'सिंपल मोड ताकि हर कोई बिना किसी ट्रेनिंग के आसानी से चला सके।',
    ],
    faqTitle: 'अक्सर पूछे जाने वाले सवाल',
    faqs: [
      { q: 'क्या अलग से बारकोड गन खरीदनी पड़ेगी?', a: 'नहीं! आपके मोबाइल का कैमरा ही बारकोड स्कैन कर लेगा।' },
      { q: 'क्या मेडिकल या मोबाइल की दुकान में चलेगा?', a: 'हाँ! सेटिंग्स में अपनी दुकान का प्रकार चुनें — मेडिकल, इलेक्ट्रॉनिक्स, कपड़े या किराना।' },
      { q: 'इंटरनेट बंद होने पर क्या होगा?', a: 'बिलिंग बिल्कुल नहीं रुकेगी, इंटरनेट आते ही सारा डेटा सेव हो जाएगा।' },
    ],
    footerNote: 'Vyapro — भारतीय दुकानदारों का भरोसेमंद ऐप',
  },
  mr: {
    nav: {
      home: 'मुख्यपृष्ठ',
      features: 'वैशिष्ट्ये',
      benefits: 'फायदे',
      faq: 'प्रश्नोत्तरे',
      login: 'लॉगिन',
      newShop: 'नवीन दुकान',
    },
    heroBadge: 'सोपी विक्री',
    heroLine1: 'तुमचे दुकान',
    heroLine2: 'स्मार्टपणे',
    heroLine3: 'व्यवस्थित करा',
    heroPill: 'जलद बिलिंग · ऑफलाइनही चालते',
    heroSub:
      'किराणा, मेडिकल, इलेक्ट्रॉनिक्स, कपडे आणि सर्व दुकानांसाठी. इंटरनेट नसतानाही १० सेकंदात GST किंवा साधे बिल बनवा.',
    ctaPrimary: 'नवीन दुकान सुरू करा',
    ctaSecondary: 'लॉगिन करा',
    featuresTitle: 'तुमच्या दुकानासाठी सर्व काही',
    features: [
      { emoji: '📷', title: 'मोबाईल कॅमेरा स्कॅन', desc: 'वेगळे स्कॅनर न घेता मोबाईल कॅमेऱ्याने बारकोड स्कॅन करा.' },
      { emoji: '📶', title: 'इंटरनेटशिवाय चालते', desc: 'इंटरनेट नसतानाही बिल आणि खाते सुरू राहते, नंतर आपोआप सिंक होते.' },
      { emoji: '📒', title: 'उधार २.० आणि व्हाट्सअॅप', desc: 'उधारीची तारीख ठेवा आणि एका क्लिकवर UPI रिमाइंडर पाठवा.' },
      { emoji: '🎙️', title: 'बोलून बिल बनवा', desc: 'मराठी, हिंदी किंवा हिंग्लिशमध्ये बोला आणि वस्तू बिलात जोडा.' },
    ],
    benefitsTitle: 'दुकानदार Vyapro का निवडतात',
    benefits: [
      'दुकान मालक आणि कॅशियरसाठी वेगळे डॅशबोर्ड — नफा, एक्सपायरी आणि कूपन्सवर पूर्ण नियंत्रण.',
      'तुमच्या आवडीनुसार रंग, GST किंवा Non-GST बिल आणि लाइव्ह UPI QR.',
      'सोपा सिंपल मोड जेणेकरून कोणीही सहज वापरू शकेल.',
    ],
    faqTitle: 'नेहमी विचारले जाणारे प्रश्न',
    faqs: [
      { q: 'वेगळी बारकोड मशीन घ्यावी लागेल का?', a: 'नाही! तुमच्या फोनचा कॅमेराच बारकोड स्कॅन करतो.' },
      { q: 'मेडिकल किंवा इलेक्ट्रॉनिक्स दुकानासाठी चालेल का?', a: 'होय! सेटिंग्जमध्ये तुमच्या दुकानाचा प्रकार निवडा.' },
      { q: 'इंटरनेट बंद पडल्यास काय होईल?', a: 'बिलिंग सुरूच राहते आणि इंटरनेट आल्यावर डेटा सिंक होतो.' },
    ],
    footerNote: 'Vyapro — भारतीय व्यापाऱ्यांसाठी बनवलेले',
  },
  hinglish: {
    nav: {
      home: 'Home',
      features: 'Features',
      benefits: 'Fayde',
      faq: 'FAQ',
      login: 'Login',
      newShop: 'New Shop',
    },
    heroBadge: 'Easy Selling',
    heroLine1: 'Apni Dukaan',
    heroLine2: 'Smartly',
    heroLine3: 'Manage Karein',
    heroPill: 'Fast Billing · Offline Ready',
    heroSub:
      'Kirana, Medical, Electronics, Garments ya koi bhi dukaan — 10 second mein GST ya Non-GST bill banayein, bina internet ke bhi.',
    ctaPrimary: 'New Shop Register',
    ctaSecondary: 'Login Karein',
    featuresTitle: 'Aapki Dukaan Ki Har Zaroorat',
    features: [
      { emoji: '📷', title: 'Phone Camera Scan', desc: 'Alag barcode gun ki zaroorat nahi — phone camera se seedha scan karein.' },
      { emoji: '📶', title: 'Bina Internet Bhi Chale', desc: 'Network na ho tab bhi bill aur khata chalta rahega, baad mein sync hoga.' },
      { emoji: '📒', title: 'Udhaar 2.0 & WhatsApp', desc: 'Due date set karein aur 1 tap mein UPI QR reminder bhejein.' },
      { emoji: '🎙️', title: 'Voice Billing', desc: 'Hindi, Marathi ya Hinglish mein bolein aur item bill mein add ho jayega.' },
    ],
    benefitsTitle: 'Shop Owners Vyapro Kyun Pasand Karte Hain',
    benefits: [
      'Shop Owner aur Cashier ke liye alag screen — profit, expiry aur coupons ka poora control.',
      'Apne hisaab se color, GST / Non-GST bill aur live UPI QR customize karein.',
      'Simple Mode taaki koi bhi dukandar bina training aasani se chala sake.',
    ],
    faqTitle: 'Aam Sawal (FAQ)',
    faqs: [
      { q: 'Kya barcode gun kharidni padegi?', a: 'Bilkul nahi! Aapke mobile camera se hi scan ho jayega.' },
      { q: 'Kya Medical ya Electronics shop mein chalega?', a: 'Haan! Settings mein apni shop ka type select karein.' },
      { q: 'Internet band ho jaye toh?', a: 'Billing rukegi nahi, network aate hi sab data sync ho jayega.' },
    ],
    footerNote: 'Vyapro — Har Indian Dukaan Ka Smart Partner',
  },
};

export interface AppCopy {
  nav: {
    home: string;
    billing: string;
    stock: string;
    khata: string;
    more: string;
  };
  home: {
    startNewBill: string;
    startNewBillSub: string;
    todaySales: string;
    todayProfit: string;
    pendingPayments: string;
    lowStock: string;
    lowStockItems: string;
    allStockOk: string;
    recentBills: string;
    viewAll: string;
    noBillsYet: string;
    quickActions: string;
    addProduct: string;
    collectUdhaar: string;
    language: string;
  };
  pos: {
    newBill: string;
    searchPlaceholder: string;
    scan: string;
    voice: string;
    add: string;
    nextPerson: string;
    person: string;
    clear: string;
    total: string;
    completeBill: string;
    printBill: string;
    whatsappNext: string;
    paymentMethod: string;
    customerPhone: string;
    emptyCart: string;
    viewBill: string;
    billNo: string;
  };
  stock: {
    title: string;
    subtitle: string;
    addProduct: string;
    loadCommon: string;
    searchPlaceholder: string;
    lowStockOnly: string;
    allItems: string;
  };
  khata: {
    title: string;
    subtitle: string;
    pendingTotal: string;
    receivePayment: string;
    sendReminder: string;
    settled: string;
    due: string;
  };
  more: {
    title: string;
    subtitle: string;
    billsHistory: string;
    billsHistoryDesc: string;
    insights: string;
    insightsDesc: string;
    dayEnd: string;
    dayEndDesc: string;
    coupons: string;
    couponsDesc: string;
    community: string;
    communityDesc: string;
    storefront: string;
    storefrontDesc: string;
    audit: string;
    auditDesc: string;
    settings: string;
    settingsDesc: string;
    photoStock: string;
    photoStockDesc: string;
    signOut: string;
  };
}

export const APP_COPY: Record<UiLang, AppCopy> = {
  hinglish: {
    nav: { home: 'Home', billing: 'Billing', stock: 'Samaan', khata: 'Khata', more: 'More' },
    home: {
      startNewBill: 'Naya Bill Banayein',
      startNewBillSub: 'Scan karein, bolein ya item chunein',
      todaySales: 'Aaj ki Bikri',
      todayProfit: 'Aaj ka Munafa',
      pendingPayments: 'Baaki Udhaar',
      lowStock: 'Kam Samaan Alert',
      lowStockItems: 'items khatam hone wale hain',
      allStockOk: 'Sab samaan poora hai',
      recentBills: 'Haal ke Bills',
      viewAll: 'Sab Dekhein',
      noBillsYet: 'Abhi koi bill nahi bana hai',
      quickActions: 'Zaroori Kaam',
      addProduct: 'Samaan Jodein',
      collectUdhaar: 'Udhaar Vasooli',
      language: 'Bhasha',
    },
    pos: {
      newBill: 'Naya Bill',
      searchPlaceholder: 'Samaan ka naam ya barcode likhein...',
      scan: 'Scan',
      voice: 'Bolkar',
      add: 'Jodein',
      nextPerson: 'Agla Grahak',
      person: 'Grahak',
      clear: 'Khali Karein',
      total: 'Kul Bill',
      completeBill: 'Bill Poora Karein',
      printBill: 'Print',
      whatsappNext: 'WhatsApp',
      paymentMethod: 'Payment Kaise Hua?',
      customerPhone: 'Grahak ka WhatsApp number (optional)',
      emptyCart: 'Bill khali hai. Samaan scan karein ya jodein.',
      viewBill: 'Bill Dekhein',
      billNo: 'Bill #',
    },
    stock: {
      title: 'Samaan (Stock)',
      subtitle: 'Apni dukaan ka samaan aur rate dekhein',
      addProduct: 'Naya Samaan Jodein',
      loadCommon: 'Aam Samaan Load Karein',
      searchPlaceholder: 'Samaan ya barcode khojein...',
      lowStockOnly: 'Kam Stock',
      allItems: 'Sab Samaan',
    },
    khata: {
      title: 'Udhaar Khata',
      subtitle: 'Grahakon ka baaki hisaab aur WhatsApp reminder',
      pendingTotal: 'Kul Baaki Udhaar',
      receivePayment: 'Paise Jama Karein',
      sendReminder: 'WhatsApp Reminder',
      settled: 'Hisaab Clear',
      due: 'Baaki',
    },
    more: {
      title: 'Aur Options',
      subtitle: 'Reports, settings aur dukaan ke baaki tools',
      billsHistory: 'Purane Bills',
      billsHistoryDesc: 'Sab bills dekhein aur dobara print karein',
      insights: 'Bikri aur Munafa Report',
      insightsDesc: 'Sabse zyada aur kam bikne wala samaan',
      dayEnd: 'Din Band Hisaab (Cash Shift)',
      dayEndDesc: 'Galla aur UPI / Cash ka poora hisaab',
      coupons: 'Discount Coupons',
      couponsDesc: 'Grahakon ke liye offer code banayein',
      community: 'Dukaan Circle',
      communityDesc: 'Baaki dukandaron se baat aur rate jaanein',
      storefront: 'Online Shop Link',
      storefrontDesc: 'WhatsApp par order lene ke liye shop page',
      audit: 'Suraksha Log',
      auditDesc: 'Staff bills, discount aur stock badlav dekhein',
      settings: 'Shop Settings aur Password',
      settingsDesc: 'GST / Non-GST, UPI ID, theme aur lock',
      photoStock: 'Parchi Photo se Stock',
      photoStockDesc: 'Distributor bill ki photo se stock badhayein',
      signOut: 'Account Lock / Bahar Niklein',
    },
  },
  hi: {
    nav: { home: 'होम', billing: 'बिलिंग', stock: 'सामान', khata: 'खाता', more: 'और' },
    home: {
      startNewBill: 'नया बिल बनाएं',
      startNewBillSub: 'स्कैन करें, बोलें या सामान चुनें',
      todaySales: 'आज की बिक्री',
      todayProfit: 'आज का मुनाफा',
      pendingPayments: 'बाकी उधार',
      lowStock: 'कम सामान अलर्ट',
      lowStockItems: 'सामान खत्म होने वाले हैं',
      allStockOk: 'सभी सामान पूरा है',
      recentBills: 'हाल के बिल',
      viewAll: 'सभी देखें',
      noBillsYet: 'अभी कोई बिल नहीं बना है',
      quickActions: 'ज़रूरी काम',
      addProduct: 'सामान जोड़ें',
      collectUdhaar: 'उधार वसूली',
      language: 'भाषा',
    },
    pos: {
      newBill: 'नया बिल',
      searchPlaceholder: 'सामान का नाम या बारकोड लिखें...',
      scan: 'स्कैन',
      voice: 'बोलकर',
      add: 'जोड़ें',
      nextPerson: 'अगला ग्राहक',
      person: 'ग्राहक',
      clear: 'खाली करें',
      total: 'कुल राशि',
      completeBill: 'बिल पूरा करें',
      printBill: 'प्रिंट',
      whatsappNext: 'व्हाट्सएप',
      paymentMethod: 'पेमेंट का तरीका',
      customerPhone: 'ग्राहक का व्हाट्सएप नंबर (वैकल्पिक)',
      emptyCart: 'बिल खाली है। सामान स्कैन करें या जोड़ें।',
      viewBill: 'बिल देखें',
      billNo: 'बिल #',
    },
    stock: {
      title: 'सामान (स्टॉक)',
      subtitle: 'अपनी दुकान का सामान और रेट देखें',
      addProduct: 'नया सामान जोड़ें',
      loadCommon: 'आम सामान लोड करें',
      searchPlaceholder: 'सामान या बारकोड खोजें...',
      lowStockOnly: 'कम स्टॉक',
      allItems: 'सभी सामान',
    },
    khata: {
      title: 'उधार खाता',
      subtitle: 'ग्राहकों का बाकी हिसाब और व्हाट्सएप रिमाइंडर',
      pendingTotal: 'कुल बाकी उधार',
      receivePayment: 'पैसे जमा करें',
      sendReminder: 'व्हाट्सएप रिमाइंडर',
      settled: 'हिसाब पूरा',
      due: 'बाकी',
    },
    more: {
      title: 'अन्य विकल्प',
      subtitle: 'रिपोर्ट, सेटिंग्स और दुकान के बाकी टूल्स',
      billsHistory: 'पुराने बिल',
      billsHistoryDesc: 'सभी बिल देखें और दोबारा प्रिंट करें',
      insights: 'बिक्री और मुनाफा रिपोर्ट',
      insightsDesc: 'सबसे ज़्यादा और कम बिकने वाला सामान',
      dayEnd: 'दिन का हिसाब (कैश शिफ्ट)',
      dayEndDesc: 'गल्ला और UPI / नकद का पूरा हिसाब',
      coupons: 'डिस्काउंट कूपन',
      couponsDesc: 'ग्राहकों के लिए ऑफर कोड बनाएं',
      community: 'दुकान सर्कल',
      communityDesc: 'बाकी दुकानदारों से जुड़ें और भाव जानें',
      storefront: 'ऑनलाइन शॉप लिंक',
      storefrontDesc: 'व्हाट्सएप पर ऑर्डर लेने के लिए शॉप पेज',
      audit: 'सुरक्षा लॉग',
      auditDesc: 'स्टाफ बिल, छूट और स्टॉक बदलाव देखें',
      settings: 'दुकान सेटिंग्स और पासवर्ड',
      settingsDesc: 'GST / सादा बिल, UPI ID और लॉक',
      photoStock: 'पर्ची फोटो से स्टॉक',
      photoStockDesc: 'बिल की फोटो से स्टॉक अपडेट करें',
      signOut: 'अकाउंट लॉक / लॉगआउट',
    },
  },
  mr: {
    nav: { home: 'होम', billing: 'बिलिंग', stock: 'सामान', khata: 'खाते', more: 'इतर' },
    home: {
      startNewBill: 'नवीन बिल बनवा',
      startNewBillSub: 'स्कॅन करा, बोला किंवा वस्तू निवडा',
      todaySales: 'आजची विक्री',
      todayProfit: 'आजचा नफा',
      pendingPayments: 'येणे बाकी (उधार)',
      lowStock: 'कमी स्टॉक अलर्ट',
      lowStockItems: 'वस्तू संपत आल्या आहेत',
      allStockOk: 'सर्व सामान उपलब्ध आहे',
      recentBills: 'अलीकडील बिले',
      viewAll: 'सर्व पहा',
      noBillsYet: 'अद्याप कोणतेही बिल नाही',
      quickActions: 'महत्त्वाची कामे',
      addProduct: 'सामान जोडा',
      collectUdhaar: 'उधार वसुली',
      language: 'भाषा',
    },
    pos: {
      newBill: 'नवीन बिल',
      searchPlaceholder: 'वस्तूचे नाव किंवा बारकोड शोधा...',
      scan: 'स्कॅन',
      voice: 'बोलून',
      add: 'जोडा',
      nextPerson: 'पुढचा ग्राहक',
      person: 'ग्राहक',
      clear: 'रिकामे करा',
      total: 'एकूण रक्कम',
      completeBill: 'बिल पूर्ण करा',
      printBill: 'प्रिंट',
      whatsappNext: 'व्हाट्सअॅप',
      paymentMethod: 'पेमेंट प्रकार',
      customerPhone: 'ग्राहकाचा व्हाट्सअॅप नंबर (ऐच्छिक)',
      emptyCart: 'बिल रिकामे आहे. वस्तू स्कॅन करा किंवा जोडा.',
      viewBill: 'बिल पहा',
      billNo: 'बिल #',
    },
    stock: {
      title: 'सामान (स्टॉक)',
      subtitle: 'दुकानातील वस्तू आणि दर पहा',
      addProduct: 'नवीन सामान जोडा',
      loadCommon: 'नेहमीचे सामान लोड करा',
      searchPlaceholder: 'वस्तू किंवा बारकोड शोधा...',
      lowStockOnly: 'कमी स्टॉक',
      allItems: 'सर्व वस्तू',
    },
    khata: {
      title: 'उधार खाते',
      subtitle: 'ग्राहकांची उधारी आणि व्हाट्सअॅप रिमाइंडर',
      pendingTotal: 'एकूण येणे बाकी',
      receivePayment: 'पैसे जमा करा',
      sendReminder: 'व्हाट्सअॅप रिमाइंडर',
      settled: 'हिशोब पूर्ण',
      due: 'बाकी',
    },
    more: {
      title: 'इतर पर्याय',
      subtitle: 'रिपोर्ट्स, सेटिंग्ज आणि दुकानाची साधने',
      billsHistory: 'जुनी बिले',
      billsHistoryDesc: 'सर्व बिले पहा आणि पुन्हा प्रिंट करा',
      insights: 'विक्री आणि नफा रिपोर्ट',
      insightsDesc: 'सर्वाधिक आणि कमी विकल्या जाणाऱ्या वस्तू',
      dayEnd: 'दिवसाचा हिशोब (कॅश शिफ्ट)',
      dayEndDesc: 'गल्ला आणि UPI / रोख हिशोब',
      coupons: 'सवलत कूपन',
      couponsDesc: 'ग्राहकांसाठी ऑफर कोड तयार करा',
      community: 'दुकान सर्कल',
      communityDesc: 'इतर दुकानदारांशी संवाद साधा',
      storefront: 'ऑनलाइन शॉप लिंक',
      storefrontDesc: 'व्हाट्सअॅपवर ऑर्डर घेण्यासाठी शॉप पेज',
      audit: 'सुरक्षा लॉग',
      auditDesc: 'स्टाफ बिले आणि स्टॉक बदल पहा',
      settings: 'दुकान सेटिंग्ज आणि पासवर्ड',
      settingsDesc: 'GST / साधे बिल, UPI ID आणि लॉक',
      photoStock: 'पावती फोटोवरून स्टॉक',
      photoStockDesc: 'बिलाच्या फोटोवरून स्टॉक अपडेट करा',
      signOut: 'अकाउंट लॉक / बाहेर पडा',
    },
  },
  en: {
    nav: { home: 'Home', billing: 'Billing', stock: 'Stock', khata: 'Khata', more: 'More' },
    home: {
      startNewBill: 'Start New Bill',
      startNewBillSub: 'Scan barcode, speak or tap items',
      todaySales: "Today's Sales",
      todayProfit: "Today's Profit",
      pendingPayments: 'Pending Payments',
      lowStock: 'Low Stock Alert',
      lowStockItems: 'items running low',
      allStockOk: 'All stock levels healthy',
      recentBills: 'Recent Bills',
      viewAll: 'View All',
      noBillsYet: 'No bills created yet',
      quickActions: 'Quick Actions',
      addProduct: 'Add Product',
      collectUdhaar: 'Collect Udhaar',
      language: 'Language',
    },
    pos: {
      newBill: 'New Bill',
      searchPlaceholder: 'Search product name or barcode...',
      scan: 'Scan',
      voice: 'Voice',
      add: 'Add',
      nextPerson: 'Next Customer',
      person: 'Customer',
      clear: 'Clear',
      total: 'Total',
      completeBill: 'Complete Bill',
      printBill: 'Print',
      whatsappNext: 'WhatsApp',
      paymentMethod: 'Payment Method',
      customerPhone: 'Customer WhatsApp no. (optional)',
      emptyCart: 'Bill is empty. Scan a barcode or tap any item.',
      viewBill: 'View Bill',
      billNo: 'Bill #',
    },
    stock: {
      title: 'Stock & Products',
      subtitle: 'Manage your shop inventory and prices',
      addProduct: 'Add Product',
      loadCommon: 'Load Common Items',
      searchPlaceholder: 'Search product or barcode...',
      lowStockOnly: 'Low Stock',
      allItems: 'All Items',
    },
    khata: {
      title: 'Customer Khata',
      subtitle: 'Track pending udhaar and send WhatsApp reminders',
      pendingTotal: 'Total Pending',
      receivePayment: 'Receive Payment',
      sendReminder: 'WhatsApp Reminder',
      settled: 'Settled',
      due: 'Due',
    },
    more: {
      title: 'More Tools',
      subtitle: 'Reports, shop tools, community & settings',
      billsHistory: 'Past Bills',
      billsHistoryDesc: 'View and reprint previous bills',
      insights: 'Sales & Profit Insights',
      insightsDesc: 'Best-selling, slow-moving & revenue reports',
      dayEnd: 'Day-End Cash Shift',
      dayEndDesc: 'Reconcile cash drawer & UPI totals',
      coupons: 'Discount Coupons',
      couponsDesc: 'Create and manage customer offers',
      community: 'Dukaan Circle',
      communityDesc: 'Verified shopkeeper community & updates',
      storefront: 'Online Shop Link',
      storefrontDesc: 'Share catalog link for WhatsApp orders',
      audit: 'Audit Log',
      auditDesc: 'Track staff bills, discounts & stock edits',
      settings: 'Shop Settings & Lock',
      settingsDesc: 'GST / Non-GST, UPI ID, language & PINs',
      photoStock: 'Photo-to-Stock',
      photoStockDesc: 'Update stock from a supplier bill photo',
      signOut: 'Lock / Sign Out',
    },
  },
};
