import { AppLanguage } from '../types';

export const LANGUAGES: { code: AppLanguage; label: string; native: string }[] = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
  { code: 'mr', label: 'Marathi', native: 'मराठी' }
];

export const COMPLAINT_CATEGORIES: { id: string; en: string; hi: string; mr: string }[] = [
  {
    id: 'decantation_delay',
    en: 'Gaadi khali nahi kar rahe (Decantation delay)',
    hi: 'गाड़ी खाली नहीं कर रहे (डिकैंटेशन में देरी)',
    mr: 'गाडी खाली करत नाही आहेत (डिकँटेशनला उशीर)'
  },
  {
    id: 'no_dc',
    en: 'DC nahi kar rahe (Delivery Confirmation delay)',
    hi: 'डीसी (DC) नहीं कर रहे हैं',
    mr: 'DC करत नाही आहेत'
  },
  {
    id: 'ro_staff_missing',
    en: 'TL load ho chuki hai par RO ka banda abhi tak nahi aaya',
    hi: 'टीएल लोड हो चुकी है पर आरओ का स्टाफ नहीं आया',
    mr: 'TL लोड झाली आहे पण RO चा कर्मचारी अद्याप आलेला नाही'
  },
  {
    id: 'night_unloading',
    en: 'Night unloading allow nahi kar rahe',
    hi: 'नाइट अनलोडिंग की अनुमति नहीं दे रहे हैं',
    mr: 'रात्री अनलोडिंग करू देत नाही आहेत'
  },
  {
    id: 'extra_waiting',
    en: 'Driver se extra waiting karne ko bol rahe hain',
    hi: 'ड्राइवर से अतिरिक्त इंतजार करने को बोल रहे हैं',
    mr: 'ड्रायव्हरला जास्त वेळ थांबायला सांगत आहेत'
  },
  {
    id: 'ullage_issue',
    en: 'Ullage ka issue bata rahe hain',
    hi: 'अलेज (Ullage) की समस्या बता रहे हैं',
    mr: 'अलेज (Ullage) ची अडचण सांगत आहेत'
  },
  {
    id: 'dip_shortage_delay',
    en: 'Dip mein shortage bolkar delay kar rahe hain',
    hi: 'डिप में शॉर्टेज बताकर देरी कर रहे हैं',
    mr: 'डिपमध्ये शॉर्टेज सांगून उशीर करत आहेत'
  },
  {
    id: 'dip_shortage_notopup',
    en: 'Dip shortage likh rahe hain bina top up kiye',
    hi: 'बिना टॉप-अप किए डिप शॉर्टेज लिख रहे हैं',
    mr: 'टॉप-अप न करता डिप शॉर्टेज लिहीत आहेत'
  },
  {
    id: 'ug_tank_shortage',
    en: 'Underground tank mein shortage bata rahe hain',
    hi: 'अंडरग्राउंड टैंक में शॉर्टेज बता रहे हैं',
    mr: 'अंडरग्राउंड टँकमध्ये शॉर्टेज सांगत आहेत'
  },
  {
    id: 'staff_behaviour',
    en: 'RO staff ka behaviour theek nahi hai',
    hi: 'आरओ स्टाफ का व्यवहार ठीक नहीं है',
    mr: 'RO स्टाफची वागणूक योग्य नाही'
  },
  {
    id: 'dealer_unavailable',
    en: 'RO par Manager / Dealer available nahi hai',
    hi: 'आरओ पर मैनेजर / डीलर उपलब्ध नहीं है',
    mr: 'RO वर मॅनेजर / डीलर उपलब्ध नाही'
  },
  {
    id: 'staff_shortage',
    en: 'Staff shortage ki wajah se delay kar rahe hain',
    hi: 'स्टाफ की कमी के कारण देरी कर रहे हैं',
    mr: 'स्टाफ नसल्यामुळे उशीर करत आहेत'
  },
  {
    id: 'call_no_response',
    en: 'Dealer call receive nahi kar raha',
    hi: 'डीलर कॉल रिसीव नहीं कर रहा है',
    mr: 'डीलर कॉल उचलत नाही'
  },
  {
    id: 'em_lock_issue',
    en: 'EM lock nahi laga rahe / khol rahe',
    hi: 'ईएम लॉक नहीं लगा रहे / खोल रहे',
    mr: 'EM लॉक लावत / उघडत नाही आहेत'
  },
  {
    id: 'calibration_issue',
    en: 'Weighment / calibration ka issue bata rahe hain',
    hi: 'वजन / कैलिब्रेशन की समस्या बता रहे हैं',
    mr: 'वजन / कॅलिब्रेशनची अडचण सांगत आहेत'
  },
  {
    id: 'no_parking_space',
    en: 'RO par space nahi hai gaadi khadi karne ke liye',
    hi: 'आरओ पर गाड़ी खड़ी करने के लिए जगह नहीं है',
    mr: 'RO वर गाडी उभी करण्यासाठी जागा नाही'
  },
  {
    id: 'quality_issue',
    en: 'Product quality issue bolkar unloading rok rahe hain',
    hi: 'प्रोडक्ट क्वालिटी बताकर अनलोडिंग रोक रहे हैं',
    mr: 'प्रॉडक्ट क्वालिटीचे कारण सांगून अनलोडिंग थांबवत आहेत'
  },
  {
    id: 'weather_delay',
    en: 'Weather (baarish) ka reason dekar delay kar rahe hain',
    hi: 'मौसम (बारिश) का कारण बताकर देरी कर रहे हैं',
    mr: 'हवामान (पाऊस) कारण देऊन उशीर करत आहेत'
  },
  {
    id: 'breakdown_safety',
    en: 'TL Breakdown / Tyre / Fuel Leakage / Safety Issue',
    hi: 'टीएल ब्रेकडाउन / टायर / फ्यूल लीकेज / सुरक्षा समस्या',
    mr: 'TL बिघाड / टायर / इंधन गळती / सुरक्षा समस्या'
  },
  {
    id: 'others',
    en: 'Others (Description mein detail likhein)',
    hi: 'अन्य (विवरण में लिखें)',
    mr: 'इतर (तपशीलात लिहा)'
  }
];

const DICT: Record<AppLanguage, Record<string, string>> = {
  en: {
    appName: 'Transport Sahayak',
    subtitle: 'Pakni Depot · Transport & Helpline System',
    dashboard: 'Home',
    fileComplaint: 'File Complaint',
    roDetails: 'RO Directory & Map',
    helpline: 'Helpline Desk',
    security: 'Gate Clearance',
    tracker: 'Complaints & Log',
    tremCard: 'TREM Card',
    feedback: 'Feedback',
    adminPanel: 'Admin Panel',
    installApp: 'Install App',
    welcomeTitle: 'Welcome to Transport Sahayak',
    welcomeSub: 'Unified portal for BPCL Pakni Depot Tank Lorries, Transporters, Retail Outlets & Depot Officers.',
    searchTlPlaceholder: 'Search Tank Lorry (e.g. MH13EP5002 or 5002)',
    searchRoPlaceholder: 'Search Retail Outlet by Name, Code, or City',
    transporterName: 'Transporter Name',
    yourName: 'Your Name / Driver Name',
    category: 'Issue / Complaint Category',
    description: 'Additional Details (Optional)',
    submitComplaint: 'Submit Complaint',
    sendWhatsapp: 'Send via WhatsApp',
    sendEmail: 'Open Pre-filled Email',
    navigateMaps: 'Navigate in Google Maps',
    call: 'Call',
    emergencyTitle: 'TREM CARD — Transport Emergency Card',
    hazchemCode: 'HAZCHEM CODE',
    ppeTitle: 'PPE Requirements',
    fireTitle: 'Fire Fighting & Spill Instructions',
    emergencyContacts: 'Emergency & Depot Contacts',
    submitFeedback: 'Submit Feedback',
    anonymousToggle: 'Post as Anonymous',
    officerUnlock: 'Unlock Officer / Admin Access',
    masterData: 'Master Data',
    analytics: 'Reports & Logs',
    settings: 'Settings & Sync'
  },
  hi: {
    appName: 'ट्रांसपोर्ट सहायक',
    subtitle: 'पाकणी डिपो · परिवहन एवं हेल्पलाइन सिस्टम',
    dashboard: 'होम',
    fileComplaint: 'शिकायत दर्ज करें',
    roDetails: 'आरओ विवरण व मैप',
    helpline: 'हेल्पलाइन डेस्क',
    security: 'गेट मंजूरी',
    tracker: 'शिकायत रजिस्टर',
    tremCard: 'ट्रेम कार्ड',
    feedback: 'प्रतिक्रिया',
    adminPanel: 'एडमिन पैनल',
    installApp: 'ऐप इंस्टॉल करें',
    welcomeTitle: 'ट्रांसपोर्ट सहायक में आपका स्वागत है',
    welcomeSub: 'बीपीसीएल पाकणी डिपो टैंक लॉरी, ट्रांसपोर्टर, आरओ और अधिकारियों के लिए एकीकृत पोर्टल।',
    searchTlPlaceholder: 'टैंक लॉरी खोजें (जैसे MH13EP5002 या 5002)',
    searchRoPlaceholder: 'नाम, कोड या शहर से आरओ खोजें',
    transporterName: 'ट्रांसपोर्टर का नाम',
    yourName: 'आपका / ड्राइवर का नाम',
    category: 'शिकायत की श्रेणी',
    description: 'अतिरिक्त विवरण (वैकल्पिक)',
    submitComplaint: 'शिकायत जमा करें',
    sendWhatsapp: 'व्हाट्सएप पर भेजें',
    sendEmail: 'ईमेल भेजें',
    navigateMaps: 'गूगल मैप्स में रास्ता देखें',
    call: 'कॉल करें',
    emergencyTitle: 'ट्रेम कार्ड — परिवहन आपातकालीन कार्ड',
    hazchemCode: 'हजकेम कोड (HAZCHEM)',
    ppeTitle: 'सुरक्षा उपकरण (PPE)',
    fireTitle: 'आग बुझाने और सुरक्षा निर्देश',
    emergencyContacts: 'आपातकालीन और डिपो संपर्क',
    submitFeedback: 'प्रतिक्रिया जमा करें',
    anonymousToggle: 'गुमनाम (Anonymous) रूप से भेजें',
    officerUnlock: 'अधिकारी / एडमिन लॉगिन',
    masterData: 'मास्टर डेटा',
    analytics: 'रिपोर्ट और लॉग',
    settings: 'सेटिंग्स और सिंक'
  },
  mr: {
    appName: 'ट्रान्सपोर्ट सहाय्यक',
    subtitle: 'पाकणी डेपो · वाहतूक व हेल्पलाइन प्रणाली',
    dashboard: 'मुख्य पृष्ठ',
    fileComplaint: 'तक्रार नोंदवा',
    roDetails: 'आरओ तपशील व नकाशा',
    helpline: 'हेल्पलाइन डेस्क',
    security: 'गेट मंजुरी',
    tracker: 'तक्रार नोंदवही',
    tremCard: 'ट्रेम कार्ड',
    feedback: 'अभिप्राय',
    adminPanel: 'अ‍ॅडमिन पॅनेल',
    installApp: 'अ‍ॅप इन्स्टॉल करा',
    welcomeTitle: 'ट्रान्सपोर्ट सहाय्यक मध्ये आपले स्वागत आहे',
    welcomeSub: 'बीपीसीएल पाकणी डेपो टँक लॉरी, ट्रान्सपोर्टर, आरओ आणि अधिकाऱ्यांसाठी एकच पोर्टल.',
    searchTlPlaceholder: 'टँक लॉरी शोधा (उदा. MH13EP5002 किंवा 5002)',
    searchRoPlaceholder: 'नाव, कोड किंवा शहरावरून आरओ शोधा',
    transporterName: 'ट्रान्सपोर्टरचे नाव',
    yourName: 'तुमचे / ड्रायव्हरचे नाव',
    category: 'तक्रारीचा प्रकार',
    description: 'अधिक माहिती (ऐच्छिक)',
    submitComplaint: 'तक्रार सबमिट करा',
    sendWhatsapp: 'व्हॉट्सअ‍ॅपवर पाठवा',
    sendEmail: 'ईमेल पाठवा',
    navigateMaps: 'गुगल मॅप्सवर मार्ग पहा',
    call: 'कॉल करा',
    emergencyTitle: 'ट्रेम कार्ड — वाहतूक आपत्कालीन कार्ड',
    hazchemCode: 'हॅझकेम कोड (HAZCHEM)',
    ppeTitle: 'सुरक्षा साधने (PPE)',
    fireTitle: 'अग्निशमन व सुरक्षा सूचना',
    emergencyContacts: 'आपत्कालीन व डेपो संपर्क',
    submitFeedback: 'अभिप्राय सबमिट करा',
    anonymousToggle: 'निनावी (Anonymous) पाठवा',
    officerUnlock: 'अधिकारी / अ‍ॅडमिन लॉगिन',
    masterData: 'मास्टर डेटा',
    analytics: 'अहवाल आणि नोंदी',
    settings: 'सेटिंग्ज आणि सिंक'
  }
};

export function t(lang: AppLanguage, key: string): string {
  return DICT[lang]?.[key] ?? DICT.en[key] ?? key;
}
