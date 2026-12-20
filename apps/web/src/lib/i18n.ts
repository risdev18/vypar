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
