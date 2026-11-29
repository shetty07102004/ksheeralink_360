'use client'

import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

export const LANGUAGES = [
  { code: 'en', label: 'English', speech: 'en-IN' },
  { code: 'kn', label: 'ಕನ್ನಡ — Kannada', speech: 'kn-IN' },
  { code: 'hi', label: 'हिन्दी — Hindi', speech: 'hi-IN' },
  { code: 'ta', label: 'தமிழ் — Tamil', speech: 'ta-IN' },
  { code: 'te', label: 'తెలుగు — Telugu', speech: 'te-IN' },
] as const

export type LanguageCode = (typeof LANGUAGES)[number]['code']
const translations: Record<LanguageCode, Record<string, string>> = {
  en: { assistant: 'KsheeraLink Assistant', howCanHelp: 'How can I help you today?', send: 'Send', typeMessage: 'Type your message…', clear: 'Clear conversation', listening: 'Listening…', unavailable: 'Voice input is unavailable in this browser.', speak: 'Read aloud', platform: 'Platform', features: 'Features', impact: 'Impact', stories: 'Stories', news: 'News', contact: 'Contact', farmerLogin: 'Farmer Login', superAdmin: 'Super Admin' },
  kn: { assistant: 'KsheeraLink ಸಹಾಯಕ', howCanHelp: 'ಇಂದು ನಾನು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಬಹುದು?', send: 'ಕಳುಹಿಸಿ', typeMessage: 'ನಿಮ್ಮ ಸಂದೇಶವನ್ನು ಟೈಪ್ ಮಾಡಿ…', clear: 'ಸಂಭಾಷಣೆಯನ್ನು ತೆರವುಗೊಳಿಸಿ', listening: 'ಕೇಳಲಾಗುತ್ತಿದೆ…', unavailable: 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಇನ್‌ಪುಟ್ ಲಭ್ಯವಿಲ್ಲ.', speak: 'ಓದಿ ಕೇಳಿಸಿ', platform: 'ವೇದಿಕೆ', features: 'ವೈಶಿಷ್ಟ್ಯಗಳು', impact: 'ಪರಿಣಾಮ', stories: 'ಕಥೆಗಳು', news: 'ಸುದ್ದಿ', contact: 'ಸಂಪರ್ಕಿಸಿ', farmerLogin: 'ರೈತ ಲಾಗಿನ್', superAdmin: 'ಸೂಪರ್ ನಿರ್ವಾಹಕ' },
  hi: { assistant: 'KsheeraLink सहायक', howCanHelp: 'आज मैं आपकी कैसे सहायता कर सकता हूँ?', send: 'भेजें', typeMessage: 'अपना संदेश लिखें…', clear: 'बातचीत साफ़ करें', listening: 'सुन रहा हूँ…', unavailable: 'इस ब्राउज़र में वॉइस इनपुट उपलब्ध नहीं है।', speak: 'ज़ोर से पढ़ें', platform: 'प्लेटफ़ॉर्म', features: 'सुविधाएँ', impact: 'प्रभाव', stories: 'कहानियाँ', news: 'समाचार', contact: 'संपर्क', farmerLogin: 'किसान लॉगिन', superAdmin: 'सुपर एडमिन' },
  ta: { assistant: 'KsheeraLink உதவியாளர்', howCanHelp: 'இன்று நான் உங்களுக்கு எப்படி உதவலாம்?', send: 'அனுப்புக', typeMessage: 'உங்கள் செய்தியை தட்டச்சு செய்யவும்…', clear: 'உரையாடலை அழிக்கவும்', listening: 'கேட்கிறது…', unavailable: 'இந்த உலாவியில் குரல் உள்ளீடு கிடைக்கவில்லை.', speak: 'சத்தமாகப் படிக்கவும்', platform: 'தளம்', features: 'அம்சங்கள்', impact: 'தாக்கம்', stories: 'கதைகள்', news: 'செய்திகள்', contact: 'தொடர்பு', farmerLogin: 'விவசாயி உள்நுழைவு', superAdmin: 'சூப்பர் நிர்வாகி' },
  te: { assistant: 'KsheeraLink సహాయకుడు', howCanHelp: 'ఈ రోజు నేను మీకు ఎలా సహాయం చేయగలను?', send: 'పంపండి', typeMessage: 'మీ సందేశాన్ని టైప్ చేయండి…', clear: 'సంభాషణను తొలగించండి', listening: 'వింటున్నాను…', unavailable: 'ఈ బ్రౌజర్‌లో వాయిస్ ఇన్‌పుట్ అందుబాటులో లేదు.', speak: 'చదివి వినిపించండి', platform: 'ప్లాట్‌ఫారమ్', features: 'ఫీచర్లు', impact: 'ప్రభావం', stories: 'కథలు', news: 'వార్తలు', contact: 'సంప్రదించండి', farmerLogin: 'రైతు లాగిన్', superAdmin: 'సూపర్ అడ్మిన్' },
}

type LanguageContextValue = { language: LanguageCode; setLanguage: (language: LanguageCode) => void; t: (key: string) => string; languageInfo: typeof LANGUAGES[number] }
const LanguageContext = createContext<LanguageContextValue | null>(null)

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>(() => {
    if (typeof document === 'undefined') return 'en'
    const saved = document.cookie.match(/(?:^|; )kl_language=([^;]+)/)?.[1]
    return LANGUAGES.some((item) => item.code === saved) ? saved as LanguageCode : 'en'
  })
  useEffect(() => { document.documentElement.lang = LANGUAGES.find((item) => item.code === language)?.speech.slice(0, 2) ?? 'en' }, [language])
  const setLanguage = (next: LanguageCode) => { setLanguageState(next); document.cookie = `kl_language=${next}; path=/; max-age=31536000; samesite=lax` }

  const value = useMemo(() => ({ language, setLanguage, t: (key: string) => translations[language][key] ?? translations.en[key] ?? key, languageInfo: LANGUAGES.find((item) => item.code === language)! }), [language])
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage() { const value = useContext(LanguageContext); if (!value) throw new Error('useLanguage must be used inside LanguageProvider'); return value }
