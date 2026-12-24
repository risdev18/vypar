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
    nav: { login: string; newShop: string };
    heroTitle: string;
    heroSub: string;
    ctaPrimary: string;
    ctaSecondary: string;
    previewLabel: string;
    featuresTitle: string;
    featuresSub: string;
    features: { id: 'billing' | 'voice' | 'khata' | 'stock' | 'offline'; title: string; desc: string }[];
    stepsTitle: string;
    steps: { num: string; title: string; desc: string }[];
    shopsTitle: string;
    shopsSub?: string;
    shops: { id: 'kirana' | 'medical' | 'general' | 'electronics' | 'garments'; label: string }[];
    benefitsTitle: string;
    benefits: string[];
    faqTitle: string;
    faqs: { q: string; a: string }[];
    finalCtaTitle: string;
    finalCtaSub: string;
    footerNote: string;
  }
> = {
  en: {
    nav: { login: 'Login', newShop: 'Register Shop' },
    heroTitle: 'Your Shop. Now Simpler.',
    heroSub:
      'Create bills, track stock and manage customer udhaar — everything in one place. Even without internet.',
    ctaPrimary: 'Start Your Shop',
    ctaSecondary: 'Login',
    previewLabel: 'Vyapro Billing Counter',
    featuresTitle: 'Everything a shop needs daily',
    featuresSub: 'Simple tools built for fast counter billing and daily accounts.',
    features: [
      { id: 'billing', title: 'Fast Billing', desc: 'Pick items or scan with your phone camera and finish bills in seconds.' },
      { id: 'voice', title: 'Voice Billing', desc: 'Speak items in Hindi, Marathi or Hinglish and add straight to the bill.' },
      { id: 'khata', title: 'Udhaar Khata', desc: 'Track who owes how much and send WhatsApp payment reminders.' },
      { id: 'stock', title: 'Stock Tracking', desc: 'See available stock and get alerts before items run out.' },
      { id: 'offline', title: 'Offline Ready', desc: 'Keep billing even when the internet stops. Syncs automatically later.' },
    ],
    stepsTitle: 'Start in 3 simple steps',
    steps: [
      { num: '1', title: 'Register', desc: 'Enter your shop name, phone number and shop type.' },
      { num: '2', title: 'Add Products', desc: 'Scan barcodes or load common items in one tap.' },
      { num: '3', title: 'Start Billing', desc: 'Create GST or simple bills and track daily profit.' },
    ],
    shopsTitle: 'Built for every Indian retail shop',
    shops: [
      { id: 'kirana', label: 'Kirana Stores' },
      { id: 'medical', label: 'Medical Shops' },
      { id: 'general', label: 'General Stores' },
      { id: 'electronics', label: 'Electronics' },
      { id: 'garments', label: 'Garments' },
    ],
    benefitsTitle: 'Why shopkeepers trust Vyapro',
    benefits: [
      'Separate Owner and Cashier access — full control over profit and discounts.',
      'Supports both GST Tax Invoices and simple Non-GST bills with UPI QR.',
      'Designed for Android phones so anyone can use it without training.',
    ],
    faqTitle: 'Frequently Asked Questions',
    faqs: [
      { q: 'Do I need to buy a barcode scanner?', a: 'No. Your phone camera scans product barcodes right inside Vyapro.' },
      { q: 'Does it work for Medical or Electronics shops?', a: 'Yes. Choose Kirana, Medical, General, Electronics or Garments in Settings.' },
      { q: 'What happens if internet goes down?', a: 'Billing continues offline and syncs safely once your connection returns.' },
    ],
    finalCtaTitle: 'Ready to simplify your daily shop work?',
    finalCtaSub: 'Register your shop in under 2 minutes and start billing.',
    footerNote: 'Vyapro — Built for Indian Retail',
  },
  hi: {
    nav: { login: 'लॉगिन करें', newShop: 'नई दुकान' },
    heroTitle: 'आपकी दुकान। अब और आसान।',
    heroSub:
      'बिल बनाएं, सामान का हिसाब रखें और उधार संभालें — सब कुछ एक ही जगह। इंटरनेट न हो तब भी।',
    ctaPrimary: 'अपनी दुकान शुरू करें',
    ctaSecondary: 'लॉगिन करें',
    previewLabel: 'Vyapro बिलिंग काउंटर',
    featuresTitle: 'दुकान के रोज़मर्रा के हर काम के लिए',
    featuresSub: 'तेज़ बिलिंग और साफ हिसाब के लिए बेहद आसान टूल्स।',
    features: [
      { id: 'billing', title: 'तेज़ बिलिंग', desc: 'सामान चुनें या फोन कैमरे से स्कैन करके तुरंत बिल बनाएं।' },
      { id: 'voice', title: 'आवाज़ से बिलिंग', desc: 'बोलें और सामान अपने आप बिल में जुड़ जाएगा।' },
      { id: 'khata', title: 'उधार का हिसाब', desc: 'किसने कितना उधार लिया, सब याद रहेगा और व्हाट्सएप रिमाइंडर भेजें।' },
      { id: 'stock', title: 'सामान का हिसाब', desc: 'कितना स्टॉक बचा है, आसानी से देखें और कम होने पर अलर्ट पाएं।' },
      { id: 'offline', title: 'ऑफलाइन बिलिंग', desc: 'इंटरनेट न होने पर भी बिलिंग जारी रखें, बाद में अपने आप सिंक होगा।' },
    ],
    stepsTitle: 'सिर्फ 3 आसान कदमों में शुरू करें',
    steps: [
      { num: '1', title: 'रजिस्टर करें', desc: 'अपनी दुकान का नाम, फोन नंबर और दुकान का प्रकार डालें।' },
      { num: '2', title: 'सामान जोड़ें', desc: 'बारकोड स्कैन करें या आम सामान एक क्लिक में लोड करें।' },
      { num: '3', title: 'बिलिंग शुरू करें', desc: 'GST या सादा बिल बनाएं और रोज़ का मुनाफा देखें।' },
    ],
    shopsTitle: 'हर तरह की भारतीय दुकान के लिए',
    shops: [
      { id: 'kirana', label: 'किराना स्टोर' },
      { id: 'medical', label: 'मेडिकल शॉप' },
      { id: 'general', label: 'जनरल स्टोर' },
      { id: 'electronics', label: 'इलेक्ट्रॉनिक्स' },
      { id: 'garments', label: 'कपड़े की दुकान' },
    ],
    benefitsTitle: 'दुकानदार Vyapro पर भरोसा क्यों करते हैं',
    benefits: [
      'मालिक और कैशियर के लिए अलग लॉगिन — मुनाफे और छूट पर पूरा नियंत्रण।',
      'GST बिल और सादा बिल दोनों की सुविधा, साथ में UPI QR और प्रिंट।',
      'Android फोन के लिए डिज़ाइन किया गया — बिना किसी ट्रेनिंग के चलाएं।',
    ],
    faqTitle: 'अक्सर पूछे जाने वाले सवाल',
    faqs: [
      { q: 'क्या अलग से बारकोड स्कैनर खरीदना पड़ेगा?', a: 'नहीं। आपके फोन का कैमरा ही बारकोड स्कैन कर लेगा।' },
      { q: 'क्या मेडिकल या इलेक्ट्रॉनिक्स दुकान में चलेगा?', a: 'हाँ। सेटिंग्स में किराना, मेडिकल, जनरल, इलेक्ट्रॉनिक्स या कपड़े चुनें।' },
      { q: 'इंटरनेट बंद होने पर क्या होगा?', a: 'बिलिंग बिना रुके चलती रहेगी और नेटवर्क आते ही डेटा सेव हो जाएगा।' },
    ],
    finalCtaTitle: 'अपनी दुकान का काम आसान बनाने के लिए तैयार हैं?',
    finalCtaSub: '2 मिनट में अपनी दुकान रजिस्टर करें और बिलिंग शुरू करें।',
    footerNote: 'Vyapro — भारतीय दुकानदारों का भरोसेमंद ऐप',
  },
  mr: {
    nav: { login: 'लॉगिन करा', newShop: 'नवीन दुकान' },
    heroTitle: 'तुमचे दुकान. आता अधिक सोपे.',
    heroSub:
      'बिले बनवा, मालाचा हिशोब ठेवा आणि उधार व्यवस्थापित करा — सर्व काही एकाच ठिकाणी. इंटरनेट नसतानाही.',
    ctaPrimary: 'तुमचे दुकान सुरू करा',
    ctaSecondary: 'लॉगिन करा',
    previewLabel: 'Vyapro बिलिंग काउंटर',
    featuresTitle: 'दुकानाच्या रोजच्या कामासाठी सर्वकाही',
    featuresSub: 'जलद बिलिंग आणि अचूक हिशोबासाठी अत्यंत सोपी साधने.',
    features: [
      { id: 'billing', title: 'जलद बिलिंग', desc: 'वस्तू निवडा किंवा फोन कॅमेऱ्याने स्कॅन करून काही सेकंदात बिल बनवा.' },
      { id: 'voice', title: 'बोलून बिलिंग', desc: 'मराठी, हिंदी किंवा हिंग्लिशमध्ये बोला आणि वस्तू बिलात जोडा.' },
      { id: 'khata', title: 'उधार खाते', desc: 'कोणाकडे किती उधार बाकी आहे ते लक्षात राहील आणि व्हाट्सअॅप रिमाइंडर पाठवा.' },
      { id: 'stock', title: 'सामानाचा हिशोब', desc: 'किती स्टॉक शिल्लक आहे ते सहज पहा आणि कमी झाल्यावर अलर्ट मिळवा.' },
      { id: 'offline', title: 'ऑफलाइन बिलिंग', desc: 'इंटरनेट नसतानाही बिलिंग सुरू ठेवा, नंतर आपोआप सिंक होईल.' },
    ],
    stepsTitle: 'फक्त ३ सोप्या टप्प्यांत सुरू करा',
    steps: [
      { num: '1', title: 'नोंदणी करा', desc: 'दुकानाचे नाव, मोबाईल नंबर आणि दुकानाचा प्रकार टाका.' },
      { num: '2', title: 'सामान जोडा', desc: 'बारकोड स्कॅन करा किंवा नेहमीच्या वस्तू एका क्लिकवर लोड करा.' },
      { num: '3', title: 'बिलिंग सुरू करा', desc: 'GST किंवा साधे बिल बनवा आणि रोजचा नफा पहा.' },
    ],
    shopsTitle: 'प्रत्येक भारतीय दुकानासाठी उपयुक्त',
    shops: [
      { id: 'kirana', label: 'किराणा दुकान' },
      { id: 'medical', label: 'मेडिकल शॉप' },
      { id: 'general', label: 'जनरल स्टोअर' },
      { id: 'electronics', label: 'इलेक्ट्रॉनिक्स' },
      { id: 'garments', label: 'कपड्यांचे दुकान' },
    ],
    benefitsTitle: 'दुकानदार Vyapro वर विश्वास का ठेवतात',
    benefits: [
      'दुकान मालक आणि कॅशियरसाठी वेगळा प्रवेश — नफा आणि सवलतीवर पूर्ण नियंत्रण.',
      'GST आणि साधे बिल दोन्ही पर्याय, सोबत UPI QR आणि थर्मल प्रिंट.',
      'Android फोनसाठी खास बनवलेले — कोणत्याही प्रशिक्षणाशिवाय वापरता येते.',
    ],
    faqTitle: 'नेहमी विचारले जाणारे प्रश्न',
    faqs: [
      { q: 'वेगळे बारकोड स्कॅनर घ्यावे लागेल का?', a: 'नाही. तुमच्या फोनचा कॅमेराच बारकोड स्कॅन करतो.' },
      { q: 'मेडिकल किंवा इलेक्ट्रॉनिक्स दुकानासाठी चालेल का?', a: 'होय. सेटिंग्जमध्ये किराणा, मेडिकल, जनरल, इलेक्ट्रॉनिक्स किंवा कपडे निवडा.' },
      { q: 'इंटरनेट बंद पडल्यास काय होईल?', a: 'बिलिंग थांबणार नाही आणि इंटरनेट आल्यावर डेटा सुरक्षित सिंक होईल.' },
    ],
    finalCtaTitle: 'तुमच्या दुकानाचे काम सोपे करण्यासाठी तयार आहात का?',
    finalCtaSub: '२ मिनिटांत दुकान नोंदवा आणि बिलिंग सुरू करा.',
    footerNote: 'Vyapro — भारतीय व्यापाऱ्यांसाठी बनवलेले',
  },
  hinglish: {
    nav: { login: 'Login Karein', newShop: 'New Shop' },
    heroTitle: 'Apni Dukaan. Ab Aur Aasaan.',
    heroSub:
      'Kirana, Medical, General Store, Cloth Shop — har tarah ki dukaan ke liye. Bill, stock aur udhaar sab ek jagah. Internet na ho tab bhi.',
    ctaPrimary: 'Apni Dukaan Shuru Karein',
    ctaSecondary: 'Login Karein',
    previewLabel: 'Vyapro Billing Counter',
    featuresTitle: 'Dukaan ke rozana kaam ke liye sab kuch',
    featuresSub: 'Bina kisi jhanjhat ke tez billing aur pakka hisaab.',
    features: [
      { id: 'billing', title: 'Tez Billing', desc: 'Bas samaan chunein ya barcode scan karein. Scan karte hi beep aata hai — bilkul mall jaisa.' },
      { id: 'voice', title: 'Awaaz Se Billing', desc: 'Bolein aur samaan bill mein jud jaaye.' },
      { id: 'khata', title: 'Udhaar Ka Hisaab', desc: 'Kisne kitna udhaar liya, sab yaad rahega. WhatsApp reminder bhi bhejein.' },
      { id: 'stock', title: 'Samaan Ka Hisaab', desc: 'Kitna stock bacha hai, aasani se dekhein aur kam hone par alert paayein.' },
      { id: 'offline', title: 'Offline Billing', desc: 'Internet na ho tab bhi billing karein. Network aane par sync ho jayega.' },
    ],
    stepsTitle: 'Sirf 3 aasaan steps mein shuru karein',
    steps: [
      { num: '1', title: 'Register Karein', desc: 'Apni dukaan ka naam, phone number aur shop type dalein.' },
      { num: '2', title: 'Samaan Jodein', desc: 'Barcode scan karein ya common items 1 tap mein load karein.' },
      { num: '3', title: 'Billing Shuru Karein', desc: 'GST ya Non-GST bill banayein aur aaj ka munafa dekhein.' },
    ],
    shopsTitle: 'Har tarah ki Indian dukaan ke liye',
    shopsSub: 'Kirana • Medical • General Store • Garments • Electronics — Settings mein apni dukaan type select karein.',
    shops: [
      { id: 'kirana', label: 'Kirana Stores' },
      { id: 'medical', label: 'Medical Shops' },
      { id: 'general', label: 'General Stores' },
      { id: 'electronics', label: 'Electronics' },
      { id: 'garments', label: 'Garments' },
    ],
    benefitsTitle: 'Shopkeepers Vyapro par bharosa kyun karte hain',
    benefits: [
      'Shop Owner aur Cashier ke liye alag access — profit aur discount par poora control.',
      'GST Tax Invoice aur simple Non-GST bill dono chalti hai, UPI QR ke saath.',
      'Android phone par chalane ke liye banaya gaya — bina kisi training ke use karein.',
    ],
    faqTitle: 'Aam Sawal (FAQ)',
    faqs: [
      { q: 'Kya alag se barcode gun kharidni padegi?', a: 'Bilkul nahi. Aapke phone ka camera hi barcode scan kar leta hai.' },
      { q: 'Kya Medical ya Electronics shop mein chalega?', a: 'Haan. Settings mein Kirana, Medical, General, Electronics ya Garments select karein.' },
      { q: 'Internet band ho jaye toh kya hoga?', a: 'Billing rukegi nahi. Network aane par sab bills aur khata sync ho jayega.' },
    ],
    finalCtaTitle: 'Apni dukaan ka kaam aasaan banane ke liye taiyaar hain?',
    finalCtaSub: '2 minute mein apni dukaan register karein aur billing shuru karein.',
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
    suppliers: string;
    suppliersDesc: string;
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
      suppliers: 'Suppliers & Purchase',
      suppliersDesc: 'Wholesaler khata, maal kharid aur stock entry',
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
      suppliers: 'सप्लायर और खरीदारी',
      suppliersDesc: 'होलसेलर खाता, नया स्टॉक खरीद और बाकी हिसाब',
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
      suppliers: 'पुरवठादार आणि खरेदी',
      suppliersDesc: 'होलसेलर खाते, नवीन खरेदी आणि येणे-देणे',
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
      suppliers: 'Suppliers & Purchases',
      suppliersDesc: 'Manage wholesalers, purchase entries & balances',
      signOut: 'Lock / Sign Out',
    },
  },
};
