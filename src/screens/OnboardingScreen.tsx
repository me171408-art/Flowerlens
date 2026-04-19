import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  ActivityIndicator, Alert, Dimensions, Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';
import { GoogleAuthProvider, signInWithCredential } from 'firebase/auth';
import { Language, languageList } from '../types';
import { auth, GOOGLE_WEB_CLIENT_ID } from '../services/firebase';
import { saveUserProfile } from '../services/storage';
import { requestNotificationPermission } from '../services/notificationService';
import { signInWithFacebook } from '../services/socialAuth';
import * as Location from 'expo-location';
import * as Haptics from 'expo-haptics';
import HapticButton from '../components/HapticButton';
import { purchasePremium, isConfigured } from '../services/purchasesService';

GoogleSignin.configure({ webClientId: GOOGLE_WEB_CLIENT_ID });

const { width } = Dimensions.get('window');
const TOTAL_STEPS = 16;
const ITEM_HEIGHT = 72;
const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: CURRENT_YEAR - 1949 }, (_, i) => CURRENT_YEAR - i);

interface Props {
  onComplete: () => void;
  onLanguageChange: (lang: Language) => void;
  initialLanguage: Language;
}

const L: Record<Language, Record<string, string>> = {
  tr: {
    langTitle: 'Dil Seçin',
    introTitle: "FlowerLens'e\nHoş Geldiniz",
    introDesc: 'Yapay zeka ile bitkilerinizi anında tanıyın, bakım rehberi alın ve toplulukla paylaşın.',
    f1: 'Fotoğraf çek, bitkini tanı', f2: 'Toplulukla paylaş', f3: 'Bakım rehberi al',
    goalTitle: 'FlowerLens ile ana\nhedefiniz nedir?',
    identTitle: 'Bitkilerinizi ve\nmantarlarınızı tanıyın',
    identDesc: 'Hangi bitki veya mantar olduğunu keşfet',
    challengeTitle: 'Bitki bakımındaki en\nbüyük zorluğunuz nedir?',
    expTitle: 'Bitki bakımında ne kadar\ndeneyiminiz var?',
    notifPrefTitle: 'Hangi bildirimleri\ntercih edersiniz?',
    communityTitle: 'FlowerLens Dünyasına\nKatılın ve bizimle\nbirlikte gelişin!',
    popTitle: 'Dünyaca Sevilen\nBitki Uygulaması',
    popDesc: 'Milyonlarca bitki sever FlowerLens\'i tercih ediyor.',
    ageTitle: 'Doğum yılınız nedir?',
    ageDesc: 'Deneyiminizi yaş grubunuza göre kişiselleştirmemize yardımcı olur.',
    genderTitle: 'Cinsiyetiniz nedir?',
    genderDesc: 'İçeriği size daha iyi uyarlayabiliriz.',
    notifTitle: 'Bildirimlere İzin Ver',
    notifDesc: 'Bitkilerinizin sulanma zamanı geldiğinde hatırlatayım. Hiçbir bitkiyi susuz bırakmayın.',
    notifAllow: 'İzin Ver', notifSkip: 'Şimdi Değil',
    locTitle: 'Konum Erişimi',
    locDesc: 'Bulunduğunuz yere göre hava durumu ve sulama önerileri alın.',
    locAllow: 'Konuma İzin Ver', locSkip: 'Şimdi Değil',
    premTitle: 'FlowerLens Premium',
    premDesc: 'Tüm özelliklerin kilidini aç, limit yok.',
    goPrem: "Premium'a Geç", contFree: 'Ücretsiz Devam Et',
    premLegal: 'Abonelik hesabınıza yansıtılır. Her dönem otomatik yenilenir.',
    loginTitle: "Hesabınızla\nGiriş Yapın",
    loginDesc: 'Koleksiyonunuzu kaydedin ve milyonlarca kullanıcıyla paylaşın.',
    next: 'Sonraki', skip: 'Atla', devam: 'Devam Et', signIn: 'Google ile Devam Et',
    male: 'Erkek', female: 'Kadın', other: 'Diğer', preferNot: 'Belirtmek İstemiyorum',
  },
  en: {
    langTitle: 'Select Language',
    introTitle: 'Welcome to\nFlowerLens',
    introDesc: 'Instantly identify plants with AI, get care guides and share with the community.',
    f1: 'Snap & identify plants', f2: 'Share with community', f3: 'Get care guides',
    goalTitle: 'What is your main\ngoal with FlowerLens?',
    identTitle: 'Identify your plants\n& mushrooms',
    identDesc: 'Discover what plant or mushroom it is',
    challengeTitle: 'What is your biggest\nchallenge in plant care?',
    expTitle: 'How much experience do\nyou have with plant care?',
    notifPrefTitle: 'Which notifications\ndo you prefer?',
    communityTitle: 'Join the FlowerLens\nWorld and grow\nwith us!',
    popTitle: 'Loved by Plant\nLovers Worldwide',
    popDesc: 'Millions of plant enthusiasts choose FlowerLens.',
    ageTitle: 'What is your birth year?',
    ageDesc: 'Helps us personalize your experience for your age group.',
    genderTitle: 'What is your gender?',
    genderDesc: 'We can better tailor content for you.',
    notifTitle: 'Allow Notifications',
    notifDesc: 'Get reminded when your plants need watering. Never miss a watering day.',
    notifAllow: 'Allow', notifSkip: 'Not Now',
    locTitle: 'Location Access',
    locDesc: 'Get weather and watering tips based on your location.',
    locAllow: 'Allow Location', locSkip: 'Not Now',
    premTitle: 'FlowerLens Premium',
    premDesc: 'Unlock all features, no limits.',
    goPrem: 'Go Premium', contFree: 'Continue for Free',
    premLegal: 'Subscription is charged to your account. Auto-renews each period.',
    loginTitle: 'Sign In to\nYour Account',
    loginDesc: 'Save your collection and share with millions.',
    next: 'Continue', skip: 'Skip', devam: 'Continue', signIn: 'Continue with Google',
    male: 'Male', female: 'Female', other: 'Other', preferNot: 'Prefer not to say',
  },
  fr: {
    langTitle: 'Choisir la langue',
    introTitle: 'Bienvenue sur\nFlowerLens',
    introDesc: "Identifiez les plantes à l'instant avec l'IA et partagez avec la communauté.",
    f1: 'Photo & identifier', f2: 'Partage communautaire', f3: "Guide d'entretien",
    goalTitle: 'Quel est votre\nobjectif principal?',
    identTitle: 'Identifiez vos plantes\net champignons',
    identDesc: 'Découvrez quelle plante ou quel champignon',
    challengeTitle: 'Quel est votre plus grand\ndéfi pour les plantes?',
    expTitle: 'Quelle est votre expérience\navec les plantes?',
    notifPrefTitle: 'Quelles notifications\npréférez-vous?',
    communityTitle: 'Rejoignez FlowerLens\net grandissez\navec nous!',
    popTitle: 'Aimée dans\nle monde entier',
    popDesc: "Des millions d'amateurs choisissent FlowerLens.",
    ageTitle: 'Quelle est votre année de naissance?',
    ageDesc: 'Pour personnaliser votre expérience.',
    genderTitle: 'Quel est votre genre?',
    genderDesc: 'Pour mieux adapter le contenu.',
    notifTitle: 'Activer les notifications',
    notifDesc: "Recevez des rappels quand vos plantes ont besoin d'eau.",
    notifAllow: 'Autoriser', notifSkip: 'Pas maintenant',
    locTitle: 'Accès localisation',
    locDesc: "Recevez des conseils d'arrosage selon la météo locale.",
    locAllow: 'Autoriser', locSkip: 'Pas maintenant',
    premTitle: 'FlowerLens Premium',
    premDesc: 'Débloquez toutes les fonctionnalités.',
    goPrem: 'Passer Premium', contFree: 'Continuer gratuitement',
    premLegal: "L'abonnement est facturé sur votre compte.",
    loginTitle: 'Connectez-vous',
    loginDesc: 'Sauvegardez et partagez avec la communauté.',
    next: 'Continuer', skip: 'Passer', devam: 'Continuer', signIn: 'Continuer avec Google',
    male: 'Homme', female: 'Femme', other: 'Autre', preferNot: 'Ne pas préciser',
  },
  es: {
    langTitle: 'Seleccionar idioma',
    introTitle: 'Bienvenido a\nFlowerLens',
    introDesc: 'Identifica plantas al instante con IA y comparte con la comunidad.',
    f1: 'Foto & identificar', f2: 'Compartir', f3: 'Guía de cuidado',
    goalTitle: '¿Cuál es tu objetivo\nprincipal con FlowerLens?',
    identTitle: 'Identifica tus plantas\ny hongos',
    identDesc: 'Descubre qué planta u hongo es',
    challengeTitle: '¿Cuál es tu mayor\ndesafío con las plantas?',
    expTitle: '¿Cuánta experiencia tienes\ncon el cuidado de plantas?',
    notifPrefTitle: '¿Qué notificaciones\nprefieres?',
    communityTitle: '¡Únete al mundo\nde FlowerLens y\ncrece con nosotros!',
    popTitle: 'Amada en\ntodo el mundo',
    popDesc: 'Millones de amantes de plantas eligen FlowerLens.',
    ageTitle: '¿Cuál es tu año de nacimiento?',
    ageDesc: 'Para personalizar tu experiencia.',
    genderTitle: '¿Cuál es tu género?',
    genderDesc: 'Para adaptar mejor el contenido.',
    notifTitle: 'Activar notificaciones',
    notifDesc: 'Recibe recordatorios cuando tus plantas necesiten agua.',
    notifAllow: 'Permitir', notifSkip: 'Ahora no',
    locTitle: 'Acceso a ubicación',
    locDesc: 'Recibe sugerencias de riego según el clima local.',
    locAllow: 'Permitir', locSkip: 'Ahora no',
    premTitle: 'FlowerLens Premium',
    premDesc: 'Desbloquea todo, sin límites.',
    goPrem: 'Ir a Premium', contFree: 'Continuar gratis',
    premLegal: 'La suscripción se cobra en tu cuenta.',
    loginTitle: 'Inicia sesión',
    loginDesc: 'Guarda tu colección y comparte.',
    next: 'Continuar', skip: 'Omitir', devam: 'Continuar', signIn: 'Continuar con Google',
    male: 'Hombre', female: 'Mujer', other: 'Otro', preferNot: 'Prefiero no decir',
  },
  de: {
    langTitle: 'Sprache wählen',
    introTitle: 'Willkommen bei\nFlowerLens',
    introDesc: 'Identifiziere Pflanzen sofort mit KI und teile sie mit der Community.',
    f1: 'Foto & identifizieren', f2: 'Community-Sharing', f3: 'Pflegeleitfaden',
    goalTitle: 'Was ist dein\nHauptziel mit FlowerLens?',
    identTitle: 'Bestimme deine Pflanzen\nund Pilze',
    identDesc: 'Entdecke, welche Pflanze oder welcher Pilz es ist',
    challengeTitle: 'Was ist deine größte\nHerausforderung bei Pflanzen?',
    expTitle: 'Wie viel Erfahrung hast du\nmit der Pflanzenpflege?',
    notifPrefTitle: 'Welche Benachrichtigungen\nbevorzugst du?',
    communityTitle: 'Tritt der FlowerLens-\nWelt bei und wachse\nmit uns!',
    popTitle: 'Weltweit beliebt\nbei Pflanzenliebhabern',
    popDesc: 'Millionen wählen FlowerLens.',
    ageTitle: 'Was ist dein Geburtsjahr?',
    ageDesc: 'Um deine Erfahrung zu personalisieren.',
    genderTitle: 'Was ist dein Geschlecht?',
    genderDesc: 'Um Inhalte besser anzupassen.',
    notifTitle: 'Benachrichtigungen',
    notifDesc: 'Erhalte Erinnerungen, wenn deine Pflanzen Wasser brauchen.',
    notifAllow: 'Erlauben', notifSkip: 'Nicht jetzt',
    locTitle: 'Standortzugriff',
    locDesc: 'Erhalte Gießtipps basierend auf dem lokalen Wetter.',
    locAllow: 'Erlauben', locSkip: 'Nicht jetzt',
    premTitle: 'FlowerLens Premium',
    premDesc: 'Schalte alle Funktionen frei.',
    goPrem: 'Premium werden', contFree: 'Kostenlos fortfahren',
    premLegal: 'Abonnement wird Ihrem Konto belastet.',
    loginTitle: 'Anmelden',
    loginDesc: 'Speichere deine Sammlung und teile sie.',
    next: 'Weiter', skip: 'Überspringen', devam: 'Weiter', signIn: 'Weiter mit Google',
    male: 'Mann', female: 'Frau', other: 'Andere', preferNot: 'Keine Angabe',
  },
  ru: {
    langTitle: 'Выбор языка',
    introTitle: 'Добро пожаловать\nв FlowerLens',
    introDesc: 'Мгновенно определяй растения с ИИ и делись с сообществом.',
    f1: 'Фото & определение', f2: 'Сообщество', f3: 'Гид по уходу',
    goalTitle: 'Какова ваша\nглавная цель с FlowerLens?',
    identTitle: 'Определяй растения\nи грибы',
    identDesc: 'Узнай, что это за растение или гриб',
    challengeTitle: 'Какова ваша самая большая\nтрудность с растениями?',
    expTitle: 'Какой у вас опыт\nухода за растениями?',
    notifPrefTitle: 'Какие уведомления\nвы предпочитаете?',
    communityTitle: 'Присоединяйтесь к\nмиру FlowerLens и\nрастите вместе с нами!',
    popTitle: 'Любима во\nвсём мире',
    popDesc: 'Миллионы выбирают FlowerLens.',
    ageTitle: 'Какой ваш год рождения?',
    ageDesc: 'Для персонализации вашего опыта.',
    genderTitle: 'Ваш пол?',
    genderDesc: 'Для лучшей адаптации контента.',
    notifTitle: 'Уведомления',
    notifDesc: 'Получай напоминания о поливе растений.',
    notifAllow: 'Разрешить', notifSkip: 'Не сейчас',
    locTitle: 'Доступ к геолокации',
    locDesc: 'Получай советы по поливу на основе погоды.',
    locAllow: 'Разрешить', locSkip: 'Не сейчас',
    premTitle: 'FlowerLens Premium',
    premDesc: 'Разблокируй всё без ограничений.',
    goPrem: 'Перейти на Premium', contFree: 'Продолжить бесплатно',
    premLegal: 'Подписка списывается с вашего счёта.',
    loginTitle: 'Войти в аккаунт',
    loginDesc: 'Сохрани коллекцию и делись.',
    next: 'Продолжить', skip: 'Пропустить', devam: 'Продолжить', signIn: 'Продолжить с Google',
    male: 'Мужчина', female: 'Женщина', other: 'Другое', preferNot: 'Не указывать',
  },
  ar: {
    langTitle: 'اختر اللغة',
    introTitle: 'مرحباً بك في\nFlowerLens',
    introDesc: 'تعرف على النباتات فوراً بالذكاء الاصطناعي وشارك مع المجتمع.',
    f1: 'صوّر وتعرف', f2: 'مشاركة المجتمع', f3: 'دليل العناية',
    goalTitle: 'ما هو هدفك\nالرئيسي مع FlowerLens؟',
    identTitle: 'تعرف على نباتاتك\nوفطرك',
    identDesc: 'اكتشف ما هو النبات أو الفطر',
    challengeTitle: 'ما هو أكبر تحدٍّ لك\nفي العناية بالنباتات؟',
    expTitle: 'ما مدى خبرتك\nفي العناية بالنباتات؟',
    notifPrefTitle: 'ما الإشعارات\nالتي تفضلها؟',
    communityTitle: 'انضم إلى عالم\nFlowerLens وانمُ\nمعنا!',
    popTitle: 'محبوبة حول\nالعالم',
    popDesc: 'الملايين يختارون FlowerLens.',
    ageTitle: 'ما هو عام ميلادك؟',
    ageDesc: 'لتخصيص تجربتك وفق فئتك العمرية.',
    genderTitle: 'ما جنسك؟',
    genderDesc: 'لتكييف المحتوى بشكل أفضل.',
    notifTitle: 'تفعيل الإشعارات',
    notifDesc: 'احصل على تذكيرات عند احتياج نباتاتك للماء.',
    notifAllow: 'السماح', notifSkip: 'ليس الآن',
    locTitle: 'الوصول للموقع',
    locDesc: 'احصل على نصائح الري بناءً على الطقس المحلي.',
    locAllow: 'السماح', locSkip: 'ليس الآن',
    premTitle: 'FlowerLens Premium',
    premDesc: 'افتح جميع الميزات بلا حدود.',
    goPrem: 'الترقية للبريميوم', contFree: 'الاستمرار مجاناً',
    premLegal: 'الاشتراك يُحسب من حسابك.',
    loginTitle: 'سجّل الدخول',
    loginDesc: 'احفظ مجموعتك وشاركها.',
    next: 'متابعة', skip: 'تخطي', devam: 'متابعة', signIn: 'المتابعة مع Google',
    male: 'ذكر', female: 'أنثى', other: 'آخر', preferNot: 'أفضل عدم الإفصاح',
  },
};

const STEP_LABELS: Record<Language, string[]> = {
  tr: ['DİL','HOŞ GELDİNİZ','HEDEFİNİZ','TANIMLAMA','ZORLUK','DENEYİM','BİLDİRİM TERCİHİ','TOPLULUK','İSTATİSTİK','YAŞINIZ','CİNSİYET','BİLDİRİMLER','KONUM','KİŞİSELLEŞTİRME','PREMİUM','GİRİŞ'],
  en: ['LANG','WELCOME','YOUR GOAL','IDENTIFY','CHALLENGE','EXPERIENCE','NOTIF PREF','COMMUNITY','STATS','AGE','GENDER','NOTIFICATIONS','LOCATION','PERSONALIZING','PREMIUM','SIGN IN'],
  fr: ['LANG','BIENVENUE','OBJECTIF','IDENTIFIER','DÉFI','EXPÉRIENCE','NOTIF PREF','COMMUNAUTÉ','STATS','ÂGE','GENRE','NOTIFICATIONS','LOCALISATION','PERSONNALISATION','PREMIUM','CONNEXION'],
  es: ['LANG','BIENVENIDO','OBJETIVO','IDENTIFICAR','DESAFÍO','EXPERIENCIA','NOTIF PREF','COMUNIDAD','STATS','EDAD','GÉNERO','NOTIFICACIONES','UBICACIÓN','PERSONALIZAR','PREMIUM','SESIÓN'],
  de: ['LANG','WILLKOMMEN','ZIEL','BESTIMMEN','HERAUSFORDERUNG','ERFAHRUNG','NOTIF PREF','COMMUNITY','STATS','ALTER','GESCHLECHT','BENACHR.','STANDORT','PERSONALISIERUNG','PREMIUM','ANMELDEN'],
  ru: ['ЯЗЫК','ДОБ. ПОЖАЛОВАТЬ','ЦЕЛЬ','ОПРЕДЕЛЕНИЕ','ТРУДНОСТЬ','ОПЫТ','NOTIF PREF','СООБЩЕСТВО','STATS','ВОЗРАСТ','ПОЛ','УВЕДОМЛЕНИЯ','ГЕОЛОКАЦИЯ','ПЕРСОНАЛИЗАЦИЯ','PREMIUM','ВОЙТИ'],
  ar: ['اللغة','أهلاً','هدفك','التعرف','التحدي','الخبرة','الإشعارات','المجتمع','الإحصاء','العمر','الجنس','الإشعارات','الموقع','التخصيص','PREMIUM','الدخول'],
};

function YearPicker({ selectedYear, onYearChange }: { selectedYear: number; onYearChange: (y: number) => void }) {
  const [displayYear, setDisplayYear] = useState(selectedYear);
  const initialIdx = YEARS.indexOf(selectedYear);
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      scrollRef.current?.scrollTo({ y: initialIdx * ITEM_HEIGHT, animated: false });
    }, 80);
    return () => clearTimeout(timer);
  }, []);

  const handleScrollEnd = (e: any) => {
    const idx = Math.round(e.nativeEvent.contentOffset.y / ITEM_HEIGHT);
    const year = YEARS[Math.max(0, Math.min(idx, YEARS.length - 1))];
    setDisplayYear(year);
    onYearChange(year);
  };

  return (
    <View style={pickerStyles.container}>
      <View style={pickerStyles.highlight} pointerEvents="none" />
      <ScrollView
        ref={scrollRef}
        snapToInterval={ITEM_HEIGHT}
        decelerationRate="fast"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingVertical: ITEM_HEIGHT * 2 }}
        onMomentumScrollEnd={handleScrollEnd}
        onScrollEndDrag={handleScrollEnd}
      >
        {YEARS.map((year) => {
          const isSel = year === displayYear;
          return (
            <View key={year} style={pickerStyles.item}>
              <Text style={[pickerStyles.itemText, isSel && pickerStyles.itemTextSel]}>
                {year}
              </Text>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const pickerStyles = StyleSheet.create({
  container: { height: ITEM_HEIGHT * 5, overflow: 'hidden', position: 'relative', width: '100%' },
  highlight: {
    position: 'absolute', top: ITEM_HEIGHT * 2, left: 48, right: 48,
    height: ITEM_HEIGHT, backgroundColor: '#E8F5EE', borderRadius: 18, zIndex: 0,
  },
  item: { height: ITEM_HEIGHT, justifyContent: 'center', alignItems: 'center' },
  itemText: { fontSize: 22, fontWeight: '400', color: '#CCC' },
  itemTextSel: { fontSize: 34, fontWeight: '700', color: '#1D9E75' },
});

function AnalysisStep({ language, goal, challenge, experience, onDone }: {
  language: Language; goal: string; challenge: string; experience: string; onDone: () => void;
}) {
  const progress = useRef(new Animated.Value(0)).current;
  const [pct, setPct] = useState(0);

  useEffect(() => {
    const anim = Animated.timing(progress, {
      toValue: 1, duration: 3200, useNativeDriver: false,
    });
    anim.start(() => { onDone(); });
    const listener = progress.addListener(({ value }) => setPct(Math.round(value * 100)));
    return () => { progress.removeListener(listener); anim.stop(); };
  }, []);

  const isTr = language === 'tr';
  const personalizedLine = goal
    ? (isTr ? `"${goal}" hedefiniz için` : `For your goal: "${goal}"`)
    : '';

  const mainText = isTr
    ? `FlowerLens, mükemmel bitki bakım yolculuğunu oluşturmak için cevaplarınızı analiz ediyor!`
    : `FlowerLens is analyzing your answers to create the perfect plant care journey!`;

  const barWidth = progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  return (
    <View style={analysisS.root}>
      {/* Leaf decorations */}
      <Text style={analysisS.leafTL}>🍃</Text>
      <Text style={analysisS.leafTR}>🌿</Text>
      <Text style={analysisS.leafBL}>🌱</Text>
      <Text style={analysisS.leafBR}>🍃</Text>
      <Text style={analysisS.leafML}>🌿</Text>
      <Text style={analysisS.leafMR}>🍃</Text>

      {/* Center white card */}
      <View style={analysisS.card}>
        <Text style={analysisS.pct}>{pct}%</Text>
        <View style={analysisS.barTrack}>
          <Animated.View style={[analysisS.barFill, { width: barWidth }]} />
        </View>
        {personalizedLine ? <Text style={analysisS.personalLine}>{personalizedLine}</Text> : null}
        <Text style={analysisS.mainText}>{mainText}</Text>
      </View>
    </View>
  );
}

export default function OnboardingScreen({ onComplete, onLanguageChange, initialLanguage }: Props) {
  const [step, setStep] = useState(0);
  const [language, setLanguage] = useState<Language>(initialLanguage);
  const [birthYear, setBirthYear] = useState(2000);
  const [gender, setGender] = useState('');
  const [selectedGoal, setSelectedGoal] = useState('');
  const [selectedChallenge, setSelectedChallenge] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('');
  const [notifPrefs, setNotifPrefs] = useState<string[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<'weekly' | 'yearly'>('weekly');
  const [loading, setLoading] = useState<'google' | 'facebook' | null>(null);

  const slideAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;

  const l = L[language];

  const navigateTo = (newStep: number, dir: 1 | -1) => {
    slideAnim.setValue(dir * width * 0.92);
    opacityAnim.setValue(0.2);
    setStep(newStep);
    Animated.parallel([
      Animated.spring(slideAnim, { toValue: 0, useNativeDriver: true, tension: 65, friction: 11 }),
      Animated.timing(opacityAnim, { toValue: 1, duration: 220, useNativeDriver: true }),
    ]).start();
  };

  const getValidationError = (): string | null => {
    const warn = (tr: string, en: string) => language === 'tr' ? tr : en;
    if (step === 2 && !selectedGoal)
      return warn('Lütfen bir hedef seçin.', 'Please select a goal.');
    if (step === 4 && !selectedChallenge)
      return warn('Lütfen bir zorluk seçin.', 'Please select a challenge.');
    if (step === 5 && !experienceLevel)
      return warn('Lütfen deneyim seviyenizi seçin.', 'Please select your experience level.');
    if (step === 6 && notifPrefs.length === 0)
      return warn('Lütfen en az bir bildirim tercihi seçin.', 'Please select at least one notification preference.');
    if (step === 10 && !gender)
      return warn('Lütfen cinsiyetinizi seçin.', 'Please select your gender.');
    return null;
  };

  const handleNext = () => {
    const err = getValidationError();
    if (err) { Alert.alert('', err); return; }
    navigateTo(step + 1, 1);
  };
  const handleBack = () => { if (step > 0) navigateTo(step - 1, -1); };

  const handleLanguageSelect = (lang: Language) => {
    setLanguage(lang);
    onLanguageChange(lang);
  };

  const tap = () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

  const toggleNotifPref = (pref: string) => {
    tap();
    setNotifPrefs(prev =>
      prev.includes(pref) ? prev.filter(p => p !== pref) : [...prev, pref]
    );
  };

  const handleGoogleSignIn = async () => {
    setLoading('google');
    try {
      const ageRange = birthYear >= 2007 ? '<18' : birthYear >= 2000 ? '18-24' : birthYear >= 1990 ? '25-34' : birthYear >= 1980 ? '35-44' : '45+';
      await saveUserProfile({ age: ageRange, gender });
      await GoogleSignin.hasPlayServices();
      const userInfo = await GoogleSignin.signIn();
      const idToken = userInfo.data?.idToken;
      if (!idToken) throw new Error('Token alınamadı.');
      const credential = GoogleAuthProvider.credential(idToken);
      await signInWithCredential(auth, credential);
      onComplete();
    } catch (err: any) {
      if (err.code !== statusCodes.SIGN_IN_CANCELLED) {
        Alert.alert('Hata', err.message || 'Tekrar deneyin.');
      }
    } finally { setLoading(null); }
  };

  const handleFacebookSignIn = async () => {
    setLoading('facebook');
    try {
      await signInWithFacebook();
      onComplete();
    } catch (err: any) {
      Alert.alert('Hata', err.message || 'Tekrar deneyin.');
    } finally { setLoading(null); }
  };

  const stepLabel = STEP_LABELS[language]?.[step] ?? '';
  const stepNum = String(step + 1).padStart(2, '0');
  const progress = step / (TOTAL_STEPS - 1);

  const getGoalOptions = () => language === 'tr' ? [
    { emoji: '📖', text: 'Bitki bakımı hakkında bilgi edinmek' },
    { emoji: '🔍', text: 'Bitkileri tanımak' },
    { emoji: '🍄', text: 'Mantarları tanımak' },
    { emoji: '🔔', text: 'Bakım hatırlatmaları almak' },
    { emoji: '🛡️', text: 'Bitkilerimin hastalıklarını teşhis etmek' },
    { emoji: '🌿', text: 'Bitki dünyasını keşfetmek' },
  ] : [
    { emoji: '📖', text: 'Learn about plant care' },
    { emoji: '🔍', text: 'Identify plants' },
    { emoji: '🍄', text: 'Identify mushrooms' },
    { emoji: '🔔', text: 'Receive care reminders' },
    { emoji: '🛡️', text: 'Diagnose plant diseases' },
    { emoji: '🌿', text: 'Explore the plant world' },
  ];

  const getChallengeOptions = () => language === 'tr' ? [
    { emoji: '🌱', text: 'Onları yaşatmak' },
    { emoji: '👆', text: 'Doğru bitkileri seçmek' },
    { emoji: '💧', text: 'Onları sulamayı hatırlamak' },
    { emoji: '🐛', text: 'Zararlılarla veya hastalıklarla başa çıkmak' },
    { emoji: '⏰', text: 'Her bitki için doğru bakım rutinini bulmak' },
  ] : [
    { emoji: '🌱', text: 'Keeping them alive' },
    { emoji: '👆', text: 'Choosing the right plants' },
    { emoji: '💧', text: 'Remembering to water them' },
    { emoji: '🐛', text: 'Dealing with pests or diseases' },
    { emoji: '⏰', text: 'Finding the right care routine for each plant' },
  ];

  const getExpOptions = () => language === 'tr' ? [
    { emoji: '🌱', text: 'Yeni: Bitkilere yeniyim.' },
    { emoji: '🌵', text: 'Orta seviye: Temel bilgileri biliyorum.' },
    { emoji: '🌸', text: 'İleri düzey: Bir bitki meraklısıyım.' },
  ] : [
    { emoji: '🌱', text: 'Beginner: I\'m new to plants.' },
    { emoji: '🌵', text: 'Intermediate: I know the basics.' },
    { emoji: '🌸', text: 'Advanced: I\'m a plant enthusiast.' },
  ];

  const getNotifPrefOptions = () => language === 'tr' ? [
    { emoji: '🔔', text: 'Bakım hatırlatmaları' },
    { emoji: '💡', text: 'İpuçları ve püf noktaları' },
    { emoji: '📋', text: 'Bitkilerle ilgili bilgiler' },
    { emoji: '🚀', text: 'Yeni özellikler ve güncellemeler' },
  ] : [
    { emoji: '🔔', text: 'Care reminders' },
    { emoji: '💡', text: 'Tips and tricks' },
    { emoji: '📋', text: 'Plant-related information' },
    { emoji: '🚀', text: 'New features and updates' },
  ];

  const renderSingleSelect = (
    options: { emoji: string; text: string }[],
    selected: string,
    onSelect: (t: string) => void,
  ) => (
    <View style={selS.list}>
      {options.map((opt) => {
        const isSelected = selected === opt.text;
        return (
          <HapticButton
            key={opt.text}
            style={[selS.row, isSelected && selS.rowActive]}
            onPress={() => { tap(); onSelect(opt.text); }}
            activeOpacity={0.7}
          >
            <Text style={selS.emoji}>{opt.emoji}</Text>
            <Text style={[selS.optText, isSelected && selS.optTextActive]}>{opt.text}</Text>
            <View style={[selS.radio, isSelected && selS.radioActive]}>
              {isSelected && <View style={selS.radioDot} />}
            </View>
          </HapticButton>
        );
      })}
    </View>
  );

  const renderMultiSelect = (
    options: { emoji: string; text: string }[],
    selected: string[],
    onToggle: (t: string) => void,
  ) => (
    <View style={selS.list}>
      {options.map((opt) => {
        const isSelected = selected.includes(opt.text);
        return (
          <HapticButton
            key={opt.text}
            style={[selS.row, isSelected && selS.rowActive]}
            onPress={() => onToggle(opt.text)}
            activeOpacity={0.7}
          >
            <Text style={selS.emoji}>{opt.emoji}</Text>
            <Text style={[selS.optText, isSelected && selS.optTextActive]}>{opt.text}</Text>
            <View style={[selS.checkbox, isSelected && selS.checkboxActive]}>
              {isSelected && <Ionicons name="checkmark" size={14} color="#fff" />}
            </View>
          </HapticButton>
        );
      })}
    </View>
  );

  const renderContent = () => {
    // Step 0: Language
    if (step === 0) {
      return (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.langGrid}>
          {languageList.map((lang) => (
            <HapticButton
              key={lang.code}
              style={[s.langCard, language === lang.code && s.langCardActive]}
              onPress={() => { tap(); handleLanguageSelect(lang.code); }}
              activeOpacity={0.7}
            >
              <Text style={s.langFlag}>{lang.flag}</Text>
              <Text style={[s.langName, language === lang.code && s.langNameActive]}>{lang.name}</Text>
              {language === lang.code && <Ionicons name="checkmark-circle" size={20} color="#1D9E75" />}
            </HapticButton>
          ))}
        </ScrollView>
      );
    }

    // Step 1: Welcome / Intro
    if (step === 1) {
      return (
        <View style={s.centerContent}>
          <View style={s.bigIconCircle}>
            <Ionicons name="flower" size={56} color="#1D9E75" />
          </View>
          <Text style={s.bigTitle}>{l.introTitle}</Text>
          <Text style={s.subtitle}>{l.introDesc}</Text>
          <View style={s.featureList}>
            {[
              { icon: 'camera-outline', text: l.f1 },
              { icon: 'people-outline', text: l.f2 },
              { icon: 'leaf-outline', text: l.f3 },
            ].map((f) => (
              <View key={f.text} style={s.featureRow}>
                <View style={s.featureIcon}>
                  <Ionicons name={f.icon as any} size={20} color="#1D9E75" />
                </View>
                <Text style={s.featureText}>{f.text}</Text>
              </View>
            ))}
          </View>
        </View>
      );
    }

    // Step 2: Goal Selection
    if (step === 2) {
      return (
        <View style={{ flex: 1 }}>
          <Text style={[s.bigTitle, { marginBottom: 24 }]}>{l.goalTitle}</Text>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 8 }}>
            {renderSingleSelect(getGoalOptions(), selectedGoal, setSelectedGoal)}
          </ScrollView>
        </View>
      );
    }

    // Step 3: Plant ID Mockup
    if (step === 3) {
      return (
        <View style={s.centerContent}>
          <Text style={[s.bigTitle, { textAlign: 'left', alignSelf: 'flex-start', marginBottom: 4 }]}>{l.identTitle}</Text>
          <Text style={[s.subtitle, { textAlign: 'left', alignSelf: 'flex-start', marginBottom: 20 }]}>{l.identDesc}</Text>
          {/* Phone mockup */}
          <View style={mockupS.phone}>
            <View style={mockupS.screen}>
              {/* Plants */}
              <View style={mockupS.plantArea}>
                <Text style={mockupS.plantEmoji}>🌿</Text>
                <Text style={mockupS.mushroomEmoji}>🍄</Text>
              </View>
              {/* Scan brackets */}
              <View style={mockupS.bracketTL} /><View style={mockupS.bracketTR} />
              <View style={mockupS.bracketBL} /><View style={mockupS.bracketBR} />
              {/* Floating card top-right */}
              <View style={mockupS.cardTopRight}>
                <Text style={mockupS.cardSub}>Tropical Plant</Text>
                <Text style={mockupS.cardName}>Philodendrons</Text>
              </View>
              {/* Floating card bottom-left */}
              <View style={mockupS.cardBottomLeft}>
                <Text style={mockupS.cardSub}>Basidiomycete fungus</Text>
                <Text style={mockupS.cardName}>Boletus edulis</Text>
              </View>
            </View>
            {/* Camera bar */}
            <View style={mockupS.cameraBar}>
              <Text style={mockupS.camIcon}>🖼</Text>
              <View style={mockupS.shutterBtn} />
              <Text style={mockupS.camIcon}>⚡</Text>
            </View>
          </View>
        </View>
      );
    }

    // Step 4: Challenge Selection
    if (step === 4) {
      return (
        <View style={{ flex: 1 }}>
          <Text style={[s.bigTitle, { marginBottom: 24 }]}>{l.challengeTitle}</Text>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 8 }}>
            {renderSingleSelect(getChallengeOptions(), selectedChallenge, setSelectedChallenge)}
          </ScrollView>
        </View>
      );
    }

    // Step 5: Experience Level
    if (step === 5) {
      return (
        <View style={{ flex: 1 }}>
          <Text style={[s.bigTitle, { marginBottom: 24 }]}>{l.expTitle}</Text>
          {renderSingleSelect(getExpOptions(), experienceLevel, setExperienceLevel)}
        </View>
      );
    }

    // Step 6: Notification Preferences (multi-select)
    if (step === 6) {
      return (
        <View style={{ flex: 1 }}>
          <Text style={[s.bigTitle, { marginBottom: 24 }]}>{l.notifPrefTitle}</Text>
          {renderMultiSelect(getNotifPrefOptions(), notifPrefs, toggleNotifPref)}
        </View>
      );
    }

    // Step 7: Community
    if (step === 7) {
      return (
        <ScrollView showsVerticalScrollIndicator={false}>
          <Text style={[s.bigTitle, { marginBottom: 20 }]}>{l.communityTitle}</Text>
          {/* Community illustration */}
          <View style={communityS.illustration}>
            {/* User avatars around plants */}
            <View style={communityS.avatarTL}><Text style={communityS.avatarEmoji}>👩</Text></View>
            <View style={communityS.avatarTR}><Text style={communityS.avatarEmoji}>👨</Text></View>
            <View style={communityS.avatarBL}><Text style={communityS.avatarEmoji}>🧑</Text></View>
            <View style={communityS.avatarBR}><Text style={communityS.avatarEmoji}>👩</Text></View>
            {/* Plants */}
            <View style={communityS.plantCircle1}><Text style={{ fontSize: 36 }}>🪴</Text></View>
            <View style={communityS.plantCircle2}><Text style={{ fontSize: 32 }}>🌿</Text></View>
            <View style={communityS.plantCircle3}><Text style={{ fontSize: 28 }}>🌱</Text></View>
          </View>
          {/* Review card */}
          <View style={communityS.reviewCard}>
            <Text style={communityS.stars}>★★★★★</Text>
            <Text style={communityS.reviewTitle}>
              {language === 'tr' ? 'Harika Uygulama' : 'Great App'}
            </Text>
            <Text style={communityS.reviewText}>
              {language === 'tr'
                ? 'Bu uygulama gerçekten bitkilerinizde neyi tanıyacağını biliyor ve bitkilerinizin karşılaştığı sorunları çözmek için çok etkili yöntemler ve öneriler veriyor.'
                : 'This app really knows how to identify your plants and gives very effective methods and suggestions for solving the problems your plants face.'}
            </Text>
          </View>
        </ScrollView>
      );
    }

    // Step 8: Popularity
    if (step === 8) {
      const stats = [
        { icon: 'leaf', value: '2M+', label: language === 'tr' ? 'Tanımlanan Bitki' : 'Plants Identified', color: '#1D9E75' },
        { icon: 'people', value: '180K+', label: language === 'tr' ? 'Mutlu Kullanıcı' : 'Happy Users', color: '#378ADD' },
        { icon: 'star', value: '4.8★', label: language === 'tr' ? 'Ortalama Puan' : 'Avg Rating', color: '#BA7517' },
        { icon: 'globe', value: '70+', label: language === 'tr' ? 'Ülkede Kullanım' : 'Countries', color: '#8E44AD' },
      ];
      const reviews = [
        { name: 'Sarah M.', text: language === 'tr' ? '"Bahçemi bu uygulama sayesinde tanıdım!"' : '"I identified my whole garden with this app!"', flag: '🇺🇸' },
        { name: 'Mehmet K.', text: language === 'tr' ? '"Mantarları bile tanımlıyor, inanılmaz!"' : '"Even identifies mushrooms, incredible!"', flag: '🇹🇷' },
        { name: 'Sophie L.', text: language === 'tr' ? '"Bakım önerileri gerçekten işe yarıyor."' : '"The care tips actually work."', flag: '🇫🇷' },
      ];
      return (
        <ScrollView showsVerticalScrollIndicator={false}>
          <Text style={s.bigTitle}>{l.popTitle}</Text>
          <Text style={[s.subtitle, { marginBottom: 20 }]}>{l.popDesc}</Text>
          <View style={s.statsGrid}>
            {stats.map((st) => (
              <View key={st.value} style={[s.statCard, { borderColor: st.color + '30' }]}>
                <View style={[s.statIcon, { backgroundColor: st.color + '18' }]}>
                  <Ionicons name={st.icon as any} size={22} color={st.color} />
                </View>
                <Text style={[s.statValue, { color: st.color }]}>{st.value}</Text>
                <Text style={s.statLabel}>{st.label}</Text>
              </View>
            ))}
          </View>
          <View style={s.reviewList}>
            {reviews.map((r) => (
              <View key={r.name} style={s.reviewCard}>
                <View style={s.reviewTop}>
                  <Text style={s.reviewFlag}>{r.flag}</Text>
                  <Text style={s.reviewName}>{r.name}</Text>
                  <Text style={s.reviewStars}>★★★★★</Text>
                </View>
                <Text style={s.reviewText}>{r.text}</Text>
              </View>
            ))}
          </View>
        </ScrollView>
      );
    }

    // Step 9: Birth year
    if (step === 9) {
      return (
        <View style={s.centerContent}>
          <Text style={s.bigTitle}>{l.ageTitle}</Text>
          <Text style={s.subtitle}>{l.ageDesc}</Text>
          <YearPicker selectedYear={birthYear} onYearChange={setBirthYear} />
        </View>
      );
    }

    // Step 10: Gender
    if (step === 10) {
      const opts = [
        { key: 'male', icon: 'male-outline', label: l.male },
        { key: 'female', icon: 'female-outline', label: l.female },
        { key: 'other', icon: 'person-outline', label: l.other },
        { key: 'prefer_not', icon: 'remove-circle-outline', label: l.preferNot },
      ];
      return (
        <View style={s.centerContent}>
          <Text style={s.bigTitle}>{l.genderTitle}</Text>
          <Text style={s.subtitle}>{l.genderDesc}</Text>
          <View style={s.genderGrid}>
            {opts.map((opt) => (
              <HapticButton
                key={opt.key}
                style={[s.genderCard, gender === opt.key && s.genderCardActive]}
                onPress={() => { tap(); setGender(opt.key); }}
                activeOpacity={0.7}
              >
                <Ionicons name={opt.icon as any} size={28} color={gender === opt.key ? '#1D9E75' : '#888'} />
                <Text style={[s.genderLabel, gender === opt.key && s.genderLabelActive]}>{opt.label}</Text>
              </HapticButton>
            ))}
          </View>
        </View>
      );
    }

    // Step 11: Notifications permission
    if (step === 11) {
      return (
        <View style={s.centerContent}>
          <View style={[s.bigIconCircle, { backgroundColor: '#FFF3E0' }]}>
            <Ionicons name="notifications" size={52} color="#BA7517" />
          </View>
          <Text style={s.bigTitle}>{l.notifTitle}</Text>
          <Text style={s.subtitle}>{l.notifDesc}</Text>
          <View style={[s.featureRow, s.featureHighlight]}>
            <View style={[s.featureIcon, { backgroundColor: '#FFE9BA' }]}>
              <Ionicons name="water-outline" size={20} color="#BA7517" />
            </View>
            <Text style={s.featureText}>{language === 'tr' ? 'Sulama hatırlatıcıları alın' : 'Receive watering reminders'}</Text>
          </View>
        </View>
      );
    }

    // Step 12: Location
    if (step === 12) {
      return (
        <View style={s.centerContent}>
          <View style={[s.bigIconCircle, { backgroundColor: '#E8F4FF' }]}>
            <Ionicons name="location" size={52} color="#378ADD" />
          </View>
          <Text style={s.bigTitle}>{l.locTitle}</Text>
          <Text style={s.subtitle}>{l.locDesc}</Text>
          <View style={[s.featureRow, s.featureHighlight, { backgroundColor: '#EEF5FF' }]}>
            <View style={[s.featureIcon, { backgroundColor: '#C9E0FF' }]}>
              <Ionicons name="partly-sunny-outline" size={20} color="#378ADD" />
            </View>
            <Text style={s.featureText}>{language === 'tr' ? 'Hava durumuna göre sulama önerisi' : 'Weather-based watering tips'}</Text>
          </View>
        </View>
      );
    }

    // Step 13: Analysis / Personalization (handled in main return)
    if (step === 13) return null;

    // Step 14: Premium
    if (step === 14) {
      const isTr = language === 'tr';
      const features = [
        { icon: 'search-outline', text: isTr ? 'Sınırsız Bitki Tanıma & Teşhis' : 'Unlimited Plant ID & Diagnosis' },
        { icon: 'leaf-outline', text: isTr ? '7/24 Yapay Zeka Botanikçi Desteği' : '24/7 AI Botanist Support' },
        { icon: 'notifications-outline', text: isTr ? 'Bitki Bakım Rutinleri İçin Hatırlatıcılar' : 'Plant Care Routine Reminders' },
      ];
      const startTrial = async () => {
        if (!isConfigured()) {
          Alert.alert(
            isTr ? 'Yakında' : 'Coming Soon',
            isTr ? 'Ödeme sistemi yakında aktif olacak.' : 'Payment system will be active soon.'
          );
          return;
        }
        try {
          const success = await purchasePremium();
          if (success) handleNext();
        } catch (err: any) {
          if (!err.userCancelled) Alert.alert('Hata', err.message);
        }
      };
      return (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 8 }}>
          {/* Before / After plant visual */}
          <View style={premS.heroWrap}>
            <View style={premS.beforeHalf}>
              <Text style={premS.beforeAfterLabel}>{isTr ? 'Öncesi' : 'Before'}</Text>
              <Text style={premS.beforeAfterSub}>FlowerLens</Text>
              <Text style={premS.plantEmojiDim}>🪴</Text>
            </View>
            <View style={premS.afterHalf}>
              <Text style={premS.afterLabel}>{isTr ? 'Sonrası' : 'After'}</Text>
              <Text style={premS.afterSub}>FlowerLens</Text>
              <Text style={premS.plantEmojiBright}>🌿</Text>
            </View>
            <View style={premS.divider} />
          </View>

          {/* Title */}
          <Text style={premS.title}>{isTr ? 'Sınırsız Erişim Edinin' : 'Get Unlimited Access'}</Text>
          <Text style={premS.subTitle}>{isTr ? 'Kişisel bitki bakım asistanınız' : 'Your personal plant care assistant'}</Text>

          {/* Features */}
          <View style={premS.featureList}>
            {features.map((f) => (
              <View key={f.text} style={premS.featureRow}>
                <Ionicons name={f.icon as any} size={22} color="#1D9E75" />
                <Text style={premS.featureText}>{f.text}</Text>
              </View>
            ))}
          </View>

          {/* No payment now badge */}
          <View style={premS.badgeRow}>
            <View style={premS.badge}>
              <Ionicons name="checkmark-circle" size={14} color="#fff" />
              <Text style={premS.badgeText}>{isTr ? 'Şimdi ödeme yok' : 'No payment now'}</Text>
            </View>
          </View>

          {/* Plan options */}
          <HapticButton
            style={[premS.planCard, selectedPlan === 'weekly' && premS.planCardActive]}
            onPress={() => { tap(); setSelectedPlan('weekly'); }}
            activeOpacity={0.8}
          >
            <View style={premS.planLeft}>
              <Text style={[premS.planName, selectedPlan === 'weekly' && premS.planNameActive]}>
                {isTr ? 'Haftalık' : 'Weekly'}
              </Text>
            </View>
            <View style={premS.planRight}>
              <Text style={[premS.planPrice, selectedPlan === 'weekly' && premS.planPriceActive]}>
                {isTr ? '₺299.99 / hafta' : '$4.99 / week'}
              </Text>
              <Text style={premS.planDesc}>{isTr ? '7 Gün Ücretsiz Deneme' : '7-Day Free Trial'}</Text>
            </View>
          </HapticButton>

          <HapticButton
            style={[premS.planCard, selectedPlan === 'yearly' && premS.planCardActive]}
            onPress={() => { tap(); setSelectedPlan('yearly'); }}
            activeOpacity={0.8}
          >
            <View style={premS.planLeft}>
              <Text style={[premS.planName, selectedPlan === 'yearly' && premS.planNameActive]}>
                {isTr ? 'Yıllık' : 'Annual'}
              </Text>
              <Text style={premS.planSub}>{isTr ? '₺1459.99 / yıl' : '$49.99 / year'}</Text>
            </View>
            <View style={premS.planRight}>
              <Text style={[premS.planPrice, selectedPlan === 'yearly' && premS.planPriceActive]}>
                {isTr ? '₺28.08 / hafta' : '$0.96 / week'}
              </Text>
              <Text style={premS.planDesc}>{isTr ? 'Yıllık Faturalandırılır' : 'Billed Annually'}</Text>
            </View>
            <View style={premS.bestBadge}>
              <Text style={premS.bestBadgeText}>{isTr ? 'EN İYİ TEKLİF' : 'BEST VALUE'}</Text>
            </View>
          </HapticButton>

          {/* CTA */}
          <HapticButton style={premS.cta} onPress={startTrial} activeOpacity={0.85}>
            <Text style={premS.ctaText}>{isTr ? 'Ücretsiz Denemeyi Başlat' : 'Start Free Trial'}</Text>
          </HapticButton>

          {/* Footer */}
          <View style={premS.footer}>
            <HapticButton><Text style={premS.footerLink}>{isTr ? 'Şartlar' : 'Terms'}</Text></HapticButton>
            <Text style={premS.footerCenter}>
              {isTr
                ? 'İlk 7 gün ücretsiz, ardından ₺299.99 her hafta.\nÜcretsiz deneme bitmeden iptal et'
                : 'First 7 days free, then $4.99/week.\nCancel before trial ends'}
            </Text>
            <HapticButton><Text style={premS.footerLink}>{isTr ? 'Gizlilik' : 'Privacy'}</Text></HapticButton>
          </View>

          <HapticButton style={{ alignItems: 'center', paddingVertical: 12 }} onPress={handleNext}>
            <Text style={{ fontSize: 14, color: '#AAA', fontWeight: '500' }}>{l.contFree}</Text>
          </HapticButton>
        </ScrollView>
      );
    }

    // Step 15: Sign In
    return (
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ alignItems: 'center' }}>
        <View style={s.bigIconCircle}>
          <Ionicons name="flower" size={56} color="#1D9E75" />
        </View>
        <Text style={[s.bigTitle, { textAlign: 'center' }]}>{l.loginTitle}</Text>
        <Text style={[s.subtitle, { textAlign: 'center', marginBottom: 28 }]}>{l.loginDesc}</Text>
        <HapticButton
          style={[s.socialBtn, !!loading && { opacity: 0.5 }]}
          onPress={handleGoogleSignIn}
          disabled={!!loading}
          activeOpacity={0.85}
        >
          {loading === 'google' ? <ActivityIndicator color="#444" size="small" /> : (
            <>
              <View style={s.googleLogo}><Text style={s.googleG}>G</Text></View>
              <Text style={s.socialBtnText}>{l.signIn}</Text>
            </>
          )}
        </HapticButton>
        <HapticButton
          style={[s.socialBtn, s.fbBtn, !!loading && { opacity: 0.5 }]}
          onPress={handleFacebookSignIn}
          disabled={!!loading}
          activeOpacity={0.85}
        >
          {loading === 'facebook' ? <ActivityIndicator color="#fff" size="small" /> : (
            <>
              <View style={s.fbLogo}><Text style={s.fbF}>f</Text></View>
              <Text style={[s.socialBtnText, { color: '#fff' }]}>
                {language === 'tr' ? 'Facebook ile Devam Et' : 'Continue with Facebook'}
              </Text>
            </>
          )}
        </HapticButton>
        <HapticButton
          style={[s.socialBtn, s.xBtn]}
          onPress={() => Alert.alert('X', language === 'tr' ? 'X girişi yakında eklenecek.' : 'X sign-in coming soon.')}
          activeOpacity={0.85}
        >
          <Text style={s.xLogo}>𝕏</Text>
          <Text style={[s.socialBtnText, { color: '#fff', flex: 1 }]}>
            {language === 'tr' ? 'X ile Devam Et' : 'Continue with X'}
          </Text>
          <View style={s.soonBadge}>
            <Text style={s.soonText}>{language === 'tr' ? 'Yakında' : 'Soon'}</Text>
          </View>
        </HapticButton>
        <Text style={s.terms}>
          {language === 'tr'
            ? 'Giriş yaparak Gizlilik Politikamızı kabul etmiş olursunuz.'
            : 'By signing in you agree to our Privacy Policy.'}
        </Text>
      </ScrollView>
    );
  };

  const renderBottomButton = () => {
    if (step === 13 || step === 14 || step === 15) return null;

    if (step === 11) {
      return (
        <View style={s.bottomArea}>
          <HapticButton
            style={[s.nextBtn, { backgroundColor: '#BA7517' }]}
            onPress={async () => { await requestNotificationPermission(); handleNext(); }}
          >
            <Ionicons name="notifications-outline" size={18} color="#fff" />
            <Text style={s.nextBtnText}>{l.notifAllow}</Text>
          </HapticButton>
          <HapticButton style={s.skipLink} onPress={handleNext}>
            <Text style={s.skipLinkText}>{l.notifSkip}</Text>
          </HapticButton>
        </View>
      );
    }

    if (step === 12) {
      return (
        <View style={s.bottomArea}>
          <HapticButton
            style={[s.nextBtn, { backgroundColor: '#378ADD' }]}
            onPress={async () => { await Location.requestForegroundPermissionsAsync(); handleNext(); }}
          >
            <Ionicons name="location-outline" size={18} color="#fff" />
            <Text style={s.nextBtnText}>{l.locAllow}</Text>
          </HapticButton>
          <HapticButton style={s.skipLink} onPress={handleNext}>
            <Text style={s.skipLinkText}>{l.locSkip}</Text>
          </HapticButton>
        </View>
      );
    }

    if (step === 10) {
      return (
        <View style={s.bottomArea}>
          <HapticButton style={s.nextBtn} onPress={handleNext}>
            <Text style={s.nextBtnText}>{l.next}</Text>
          </HapticButton>
          <HapticButton style={s.skipLink} onPress={handleNext}>
            <Text style={s.skipLinkText}>{l.skip}</Text>
          </HapticButton>
        </View>
      );
    }

    return (
      <View style={s.bottomArea}>
        <HapticButton style={[s.nextBtn, { backgroundColor: '#1D9E75' }]} onPress={handleNext}>
          <Text style={s.nextBtnText}>{l.devam}</Text>
        </HapticButton>
      </View>
    );
  };

  if (step === 13) {
    return (
      <AnalysisStep
        language={language}
        goal={selectedGoal}
        challenge={selectedChallenge}
        experience={experienceLevel}
        onDone={() => navigateTo(14, 1)}
      />
    );
  }

  return (
    <SafeAreaView style={s.container}>
      <View style={s.header}>
        <HapticButton style={s.backBtn} onPress={handleBack}>
          {step > 0 ? <Ionicons name="arrow-back" size={24} color="#111" /> : <View style={{ width: 24 }} />}
        </HapticButton>
        <View style={s.stepLabelWrap}>
          <Text style={s.stepLabel}>
            <Text style={s.stepNum}>{stepNum} </Text>
            {stepLabel}
          </Text>
        </View>
        <View style={{ width: 40 }} />
      </View>

      <View style={s.progressTrack}>
        <Animated.View style={[s.progressFill, { width: `${progress * 100}%` }]} />
      </View>

      <Animated.View
        style={[s.content, { transform: [{ translateX: slideAnim }], opacity: opacityAnim }]}
      >
        {renderContent()}
      </Animated.View>

      {renderBottomButton()}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12,
  },
  backBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  stepLabelWrap: { flex: 1, alignItems: 'center' },
  stepLabel: { fontSize: 12, fontWeight: '500', color: '#999', letterSpacing: 0.5 },
  stepNum: { color: '#1D9E75', fontWeight: '700', fontSize: 13 },
  progressTrack: { height: 4, backgroundColor: '#F0F0F0', marginHorizontal: 0 },
  progressFill: { height: 4, backgroundColor: '#1D9E75', borderRadius: 2 },
  content: { flex: 1, paddingHorizontal: 24, paddingTop: 24 },
  centerContent: { flex: 1, alignItems: 'center' },
  bigIconCircle: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: '#E8F5EE', alignItems: 'center', justifyContent: 'center', marginBottom: 24,
  },
  bigTitle: { fontSize: 28, fontWeight: '800', color: '#111', marginBottom: 10, lineHeight: 36 },
  subtitle: { fontSize: 15, color: '#777', lineHeight: 22, marginBottom: 28, textAlign: 'center' },
  featureList: { width: '100%', gap: 14 },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  featureHighlight: {
    alignSelf: 'stretch', backgroundColor: '#F0FBF5',
    borderRadius: 14, padding: 14, marginTop: 8,
  },
  featureIcon: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: '#E8F5EE', alignItems: 'center', justifyContent: 'center',
  },
  featureText: { fontSize: 15, color: '#333', fontWeight: '500', flex: 1 },
  langGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', paddingBottom: 16 },
  langCard: {
    width: (width - 60) / 2, flexDirection: 'row', alignItems: 'center',
    padding: 14, borderRadius: 14, borderWidth: 1.5, borderColor: '#E5E5E5',
    marginBottom: 12, backgroundColor: '#FAFAFA', gap: 8,
  },
  langCardActive: { borderColor: '#1D9E75', backgroundColor: '#E8F5EE' },
  langFlag: { fontSize: 22 },
  langName: { fontSize: 14, fontWeight: '500', color: '#444', flex: 1 },
  langNameActive: { color: '#1D9E75', fontWeight: '600' },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
  statCard: {
    width: (width - 60) / 2, backgroundColor: '#fff', borderRadius: 14,
    borderWidth: 1, padding: 14, alignItems: 'center', gap: 6,
  },
  statIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  statValue: { fontSize: 22, fontWeight: '800' },
  statLabel: { fontSize: 12, color: '#888', textAlign: 'center' },
  reviewList: { gap: 8, marginBottom: 16 },
  reviewCard: { backgroundColor: '#F9F9F9', borderRadius: 12, padding: 12 },
  reviewTop: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  reviewFlag: { fontSize: 18 },
  reviewName: { fontSize: 13, fontWeight: '700', color: '#111', flex: 1 },
  reviewStars: { fontSize: 12, color: '#BA7517' },
  reviewText: { fontSize: 13, color: '#555', fontStyle: 'italic', lineHeight: 18 },
  genderGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, width: '100%' },
  genderCard: {
    width: (width - 72) / 2, alignItems: 'center', paddingVertical: 20,
    borderRadius: 16, borderWidth: 1.5, borderColor: '#E5E5E5', backgroundColor: '#FAFAFA',
  },
  genderCardActive: { borderColor: '#1D9E75', backgroundColor: '#E8F5EE' },
  genderLabel: { marginTop: 8, fontSize: 13, fontWeight: '500', color: '#666', textAlign: 'center' },
  genderLabelActive: { color: '#1D9E75', fontWeight: '600' },
  premFeatures: { gap: 14, marginBottom: 24 },
  premFeatureRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  priceRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 6, marginBottom: 20, justifyContent: 'center' },
  priceAmount: { fontSize: 44, fontWeight: '800', color: '#111' },
  pricePer: { fontSize: 16, color: '#888', marginBottom: 8 },
  premBtn: {
    backgroundColor: '#BA7517', borderRadius: 16,
    paddingVertical: 16, alignItems: 'center', marginBottom: 12,
  },
  premBtnText: { fontSize: 17, fontWeight: '700', color: '#fff' },
  freeBtn: { paddingVertical: 12, alignItems: 'center', marginBottom: 8 },
  freeBtnText: { fontSize: 15, color: '#888', fontWeight: '500' },
  premLegal: { fontSize: 11, color: '#BBB', textAlign: 'center', lineHeight: 16, marginBottom: 16 },
  socialBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#fff', borderRadius: 14, paddingVertical: 14,
    paddingHorizontal: 20, gap: 12, width: '100%',
    borderWidth: 1, borderColor: '#E0E0E0', marginBottom: 10,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
  },
  socialBtnText: { fontSize: 15, fontWeight: '600', color: '#333', flex: 1, textAlign: 'center' },
  googleLogo: {
    width: 24, height: 24, borderRadius: 12,
    backgroundColor: '#4285F4', alignItems: 'center', justifyContent: 'center',
  },
  googleG: { color: '#fff', fontSize: 14, fontWeight: '800' },
  fbBtn: { backgroundColor: '#1877F2', borderColor: '#1877F2' },
  fbLogo: {
    width: 24, height: 24, borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center',
  },
  fbF: { color: '#fff', fontSize: 16, fontWeight: '900' },
  xBtn: { backgroundColor: '#000', borderColor: '#000' },
  xLogo: { fontSize: 18, color: '#fff', fontWeight: '800', width: 24, textAlign: 'center' },
  soonBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 8,
    paddingHorizontal: 6, paddingVertical: 2,
  },
  soonText: { fontSize: 10, color: '#fff', fontWeight: '600' },
  terms: { fontSize: 11, color: '#AAA', textAlign: 'center', marginTop: 4, lineHeight: 16, marginBottom: 8 },
  bottomArea: { paddingHorizontal: 24, paddingBottom: 24, gap: 4 },
  nextBtn: {
    backgroundColor: '#1D9E75', borderRadius: 18,
    paddingVertical: 18, alignItems: 'center', justifyContent: 'center',
    flexDirection: 'row', gap: 8,
  },
  nextBtnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  skipLink: { alignItems: 'center', paddingVertical: 10 },
  skipLinkText: { fontSize: 14, color: '#999', fontWeight: '500' },
});

const selS = StyleSheet.create({
  list: { gap: 12 },
  row: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    paddingVertical: 16, paddingHorizontal: 16,
    borderRadius: 14, borderWidth: 1.5,
    borderColor: '#E5E5E5', backgroundColor: '#fff',
  },
  rowActive: { borderColor: '#1D9E75', backgroundColor: '#F0FBF5' },
  emoji: { fontSize: 24, width: 30, textAlign: 'center' },
  optText: { flex: 1, fontSize: 15, fontWeight: '500', color: '#333', lineHeight: 20 },
  optTextActive: { color: '#1D9E75', fontWeight: '600' },
  radio: {
    width: 22, height: 22, borderRadius: 11,
    borderWidth: 2, borderColor: '#CCC',
    alignItems: 'center', justifyContent: 'center',
  },
  radioActive: { borderColor: '#1D9E75' },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#1D9E75' },
  checkbox: {
    width: 22, height: 22, borderRadius: 6,
    borderWidth: 2, borderColor: '#CCC',
    alignItems: 'center', justifyContent: 'center',
  },
  checkboxActive: { borderColor: '#1D9E75', backgroundColor: '#1D9E75' },
});

const mockupS = StyleSheet.create({
  phone: {
    width: 220, height: 360, borderRadius: 28,
    backgroundColor: '#1A1A1A', padding: 6,
    shadowColor: '#000', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3, shadowRadius: 16, elevation: 12,
  },
  screen: {
    flex: 1, borderRadius: 22, overflow: 'hidden',
    backgroundColor: '#F2F5F2', position: 'relative',
  },
  plantArea: {
    flex: 1, flexDirection: 'row', alignItems: 'flex-end',
    justifyContent: 'center', paddingBottom: 4,
  },
  plantEmoji: { fontSize: 72, marginRight: -10 },
  mushroomEmoji: { fontSize: 60, marginBottom: 4 },
  bracketTL: {
    position: 'absolute', top: 20, left: 20,
    width: 22, height: 22,
    borderTopWidth: 2, borderLeftWidth: 2, borderColor: '#1D9E75',
  },
  bracketTR: {
    position: 'absolute', top: 20, right: 20,
    width: 22, height: 22,
    borderTopWidth: 2, borderRightWidth: 2, borderColor: '#1D9E75',
  },
  bracketBL: {
    position: 'absolute', bottom: 0, left: 20,
    width: 22, height: 22,
    borderBottomWidth: 2, borderLeftWidth: 2, borderColor: '#1D9E75',
  },
  bracketBR: {
    position: 'absolute', bottom: 0, right: 20,
    width: 22, height: 22,
    borderBottomWidth: 2, borderRightWidth: 2, borderColor: '#1D9E75',
  },
  cardTopRight: {
    position: 'absolute', top: 30, right: 6,
    backgroundColor: '#fff', borderRadius: 10, padding: 8,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12, shadowRadius: 6, elevation: 4,
  },
  cardBottomLeft: {
    position: 'absolute', bottom: 8, left: 6,
    backgroundColor: '#fff', borderRadius: 10, padding: 8,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12, shadowRadius: 6, elevation: 4,
  },
  cardSub: { fontSize: 9, color: '#888', fontWeight: '400' },
  cardName: { fontSize: 12, fontWeight: '700', color: '#111' },
  cameraBar: {
    height: 48, backgroundColor: '#333',
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-around', paddingHorizontal: 16,
    borderBottomLeftRadius: 22, borderBottomRightRadius: 22,
  },
  camIcon: { fontSize: 18 },
  shutterBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: '#fff', borderWidth: 3, borderColor: '#555',
  },
});

const communityS = StyleSheet.create({
  illustration: {
    height: 200, backgroundColor: '#F5FAF7',
    borderRadius: 20, marginBottom: 20,
    position: 'relative', alignItems: 'center', justifyContent: 'center',
  },
  avatarTL: {
    position: 'absolute', top: 12, left: 16,
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: '#E0F0E8', alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: '#fff',
  },
  avatarTR: {
    position: 'absolute', top: 12, right: 16,
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: '#E0F0E8', alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: '#fff',
  },
  avatarBL: {
    position: 'absolute', bottom: 16, left: 24,
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: '#E0F0E8', alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: '#fff',
  },
  avatarBR: {
    position: 'absolute', bottom: 16, right: 24,
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: '#E0F0E8', alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: '#fff',
  },
  avatarEmoji: { fontSize: 24 },
  plantCircle1: {
    position: 'absolute',
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: '#C8E6D4',
    left: '28%', top: '20%',
    shadowColor: '#1D9E75', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 6, elevation: 3,
  },
  plantCircle2: {
    position: 'absolute',
    width: 64, height: 64, borderRadius: 32,
    backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: '#C8E6D4',
    right: '20%', top: '18%',
    shadowColor: '#1D9E75', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 6, elevation: 3,
  },
  plantCircle3: {
    position: 'absolute',
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: '#C8E6D4',
    left: '38%', bottom: '16%',
    shadowColor: '#1D9E75', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 6, elevation: 3,
  },
  reviewCard: {
    backgroundColor: '#fff', borderRadius: 16, padding: 16,
    borderWidth: 1, borderColor: '#EEE',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  stars: { fontSize: 20, color: '#F5A623', marginBottom: 6 },
  reviewTitle: { fontSize: 16, fontWeight: '700', color: '#111', marginBottom: 8 },
  reviewText: { fontSize: 13, color: '#555', lineHeight: 20, marginBottom: 12 },
  reviewFooter: { flexDirection: 'row', justifyContent: 'space-between' },
  reviewUser: { fontSize: 12, color: '#999', fontWeight: '500' },
  reviewDate: { fontSize: 12, color: '#999' },
});

const analysisS = StyleSheet.create({
  root: {
    flex: 1, backgroundColor: '#1D9E75',
    alignItems: 'center', justifyContent: 'center',
  },
  leafTL: { position: 'absolute', top: -10, left: -10, fontSize: 120, opacity: 0.85, transform: [{ rotate: '20deg' }] },
  leafTR: { position: 'absolute', top: 30, right: -20, fontSize: 110, opacity: 0.85, transform: [{ rotate: '-30deg' }] },
  leafBL: { position: 'absolute', bottom: 20, left: -15, fontSize: 100, opacity: 0.85, transform: [{ rotate: '-10deg' }] },
  leafBR: { position: 'absolute', bottom: -10, right: -10, fontSize: 120, opacity: 0.85, transform: [{ rotate: '15deg' }] },
  leafML: { position: 'absolute', top: '42%', left: -25, fontSize: 90, opacity: 0.7, transform: [{ rotate: '35deg' }] },
  leafMR: { position: 'absolute', top: '38%', right: -25, fontSize: 90, opacity: 0.7, transform: [{ rotate: '-35deg' }] },
  card: {
    backgroundColor: '#fff', borderRadius: 28,
    marginHorizontal: 32, paddingVertical: 40, paddingHorizontal: 32,
    alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15, shadowRadius: 20, elevation: 10,
  },
  pct: { fontSize: 52, fontWeight: '800', color: '#1D9E75', marginBottom: 14 },
  barTrack: {
    width: '100%', height: 6, backgroundColor: '#E5E5E5',
    borderRadius: 3, overflow: 'hidden', marginBottom: 28,
  },
  barFill: { height: 6, backgroundColor: '#1D9E75', borderRadius: 3 },
  personalLine: {
    fontSize: 13, color: '#1D9E75', fontWeight: '600',
    textAlign: 'center', marginBottom: 10,
  },
  mainText: {
    fontSize: 17, fontWeight: '700', color: '#111',
    textAlign: 'center', lineHeight: 26,
  },
});

const premS = StyleSheet.create({
  heroWrap: {
    height: 180, flexDirection: 'row', marginBottom: 20,
    borderRadius: 16, overflow: 'hidden',
  },
  beforeHalf: {
    flex: 1, backgroundColor: '#E8E8E8',
    alignItems: 'center', justifyContent: 'center',
    padding: 10,
  },
  afterHalf: {
    flex: 1, backgroundColor: '#E8F5EE',
    alignItems: 'center', justifyContent: 'center',
    padding: 10,
  },
  divider: {
    position: 'absolute', left: '50%', top: 0, bottom: 0,
    width: 2, backgroundColor: '#fff',
  },
  beforeAfterLabel: { fontSize: 11, color: '#999', fontWeight: '500' },
  beforeAfterSub: { fontSize: 13, fontWeight: '700', color: '#AAA', marginBottom: 6 },
  plantEmojiDim: { fontSize: 60, opacity: 0.4 },
  afterLabel: { fontSize: 11, color: '#1D9E75', fontWeight: '500' },
  afterSub: { fontSize: 13, fontWeight: '700', color: '#1D9E75', marginBottom: 6 },
  plantEmojiBright: { fontSize: 60 },
  title: { fontSize: 26, fontWeight: '800', color: '#111', textAlign: 'center', marginBottom: 6 },
  subTitle: { fontSize: 15, color: '#888', textAlign: 'center', marginBottom: 20 },
  featureList: { gap: 14, marginBottom: 20 },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  featureText: { fontSize: 15, color: '#333', fontWeight: '500', flex: 1 },
  badgeRow: { alignItems: 'flex-end', marginBottom: 10 },
  badge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#1D9E75', borderRadius: 20,
    paddingHorizontal: 12, paddingVertical: 6,
  },
  badgeText: { fontSize: 13, color: '#fff', fontWeight: '600' },
  planCard: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1.5, borderColor: '#E0E0E0',
    borderRadius: 14, padding: 14, marginBottom: 10,
    backgroundColor: '#fff', position: 'relative',
  },
  planCardActive: { borderColor: '#1D9E75', borderWidth: 2 },
  planLeft: { flex: 1 },
  planRight: { alignItems: 'flex-end' },
  planName: { fontSize: 15, fontWeight: '700', color: '#333' },
  planNameActive: { color: '#1D9E75' },
  planSub: { fontSize: 12, color: '#999', marginTop: 2 },
  planPrice: { fontSize: 14, fontWeight: '700', color: '#333' },
  planPriceActive: { color: '#1D9E75' },
  planDesc: { fontSize: 12, color: '#888', marginTop: 2, textAlign: 'right' },
  bestBadge: {
    position: 'absolute', top: -10, left: 80,
    backgroundColor: '#FF6B35', borderRadius: 8,
    paddingHorizontal: 8, paddingVertical: 3,
  },
  bestBadgeText: { fontSize: 10, fontWeight: '800', color: '#fff' },
  cta: {
    backgroundColor: '#1D9E75', borderRadius: 18,
    paddingVertical: 18, alignItems: 'center', marginTop: 8, marginBottom: 16,
  },
  ctaText: { fontSize: 17, fontWeight: '700', color: '#fff' },
  footer: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    gap: 8, marginBottom: 8,
  },
  footerLink: { fontSize: 12, color: '#888', fontWeight: '500' },
  footerCenter: { flex: 1, fontSize: 10, color: '#AAA', textAlign: 'center', lineHeight: 14 },
});
