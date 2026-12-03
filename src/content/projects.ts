export type ProjectId = 'juhbuz' | 'capsule' | 'aqar'
export type Project = {
  id: ProjectId; name: string; badge: { en: string; ar: string }; summary: { en: string; ar: string }
  stack: string[]; context: { en: string; ar: string }; decision: { en: string; ar: string }
  outcome: { en: string; ar: string }; store?: { google?: string; apple?: string }
  metric?: string; monogram: string
}
export const projects: Project[] = [
  {
    id: 'juhbuz', name: 'Juhbuz', monogram: 'J', badge: { en: 'Live on Stores', ar: 'متاح على المتاجر' },
    summary: { en: 'A live educational app with 100+ active users — AI assistant, quizzes, live leaderboard, and a parent dashboard.', ar: 'تطبيق تعليمي شغال وبيخدم أكتر من 100 مستخدم نشط، فيه مساعد ذكي واختبارات ولوحة ترتيب مباشرة ولوحة متابعة لأولياء الأمور.' },
    stack: ['Flutter', 'Dart', 'BLoC/Cubit', 'Clean Architecture'],
    context: { en: 'A live commercial app built by a 2-developer team under senior code review. It needed rich student-engagement features while staying stable for 100+ active users.', ar: 'تطبيق تعليمي تجاري شغال، اتبنى بفريق من مطورين وتحت مراجعة كود من Senior. التحدي كان إضافة مميزات تفاعلية للطلاب مع الحفاظ على استقرار التطبيق لأكتر من 100 مستخدم نشط.' },
    decision: { en: 'Clean Architecture and BLoC/Cubit isolate business logic from UI. The product includes an AI RAG assistant, interactive quizzes, challenges, a live leaderboard, and parent monitoring. Sentry reports crashes; Firebase Remote Config enables safer rollouts.', ar: 'استخدمت Clean Architecture وBLoC/Cubit لفصل منطق التطبيق عن الواجهة. التطبيق بيضم مساعد AI مبني على RAG، واختبارات وتحديات ولوحة ترتيب مباشرة ومتابعة لأولياء الأمور. Sentry لمراقبة الأعطال وFirebase Remote Config للتحكم الآمن في إطلاق التحديثات.' },
    outcome: { en: 'Shipped and maintained on Google Play and the App Store with real daily users.', ar: 'اتنشر على Google Play وApp Store، وبيتم تشغيله وصيانته لمستخدمين حقيقيين.' },
    store: { google: 'https://play.google.com/store/apps/details?id=com.CrewCode.gahbaz', apple: 'https://apps.apple.com/eg/app/juhbuz/id6814811285' }, metric: '100+ active users',
  },
  {
    id: 'capsule', name: 'Capsule', monogram: 'C', badge: { en: 'Live on Stores', ar: 'متاح على المتاجر' },
    summary: { en: 'Structured learning content in a fast, responsive app — taken from concept to both stores as a live MVP.', ar: 'محتوى تعليمي منظم في تطبيق سريع ومتجاوب، من الفكرة لحد إطلاق MVP على المتجرين.' },
    stack: ['Flutter', 'Dart', 'BLoC/Cubit', 'Clean Architecture'],
    context: { en: 'Take a structured educational product from concept to a store-ready MVP without piling up technical debt.', ar: 'تحويل منتج تعليمي من مجرد فكرة لنسخة MVP جاهزة للنشر، من غير ما نراكم مشاكل تقنية تعطل التطوير بعدين.' },
    decision: { en: 'Flutter + Dart with Clean Architecture and BLoC/Cubit, a responsive UI across device sizes, and modular feature boundaries.', ar: 'استخدمت Flutter وDart مع Clean Architecture وBLoC/Cubit، وواجهة Responsive تناسب أحجام الشاشات المختلفة، وتقسيم المميزات بشكل Modular.' },
    outcome: { en: 'Launched on Google Play and the App Store with a scalable codebase ready for new features.', ar: 'اتنشر على Google Play وApp Store بكود منظم وقابل للتوسع وإضافة مميزات جديدة.' },
    store: { google: 'https://play.google.com/store/apps/details?id=com.CrewCode.doublem', apple: 'https://apps.apple.com/us/app/capsulle/id6816128909' },
  },
  {
    id: 'aqar', name: 'AQAR', monogram: 'A', badge: { en: 'Graduation Project', ar: 'مشروع تخرج' },
    summary: { en: 'A C2C property marketplace to list, chat, pay, rent or buy — with real-time chat, an in-app wallet, and automated commission.', ar: 'منصة عقارات C2C للإعلان والتواصل والدفع والإيجار أو الشراء، مع شات لحظي ومحفظة داخل التطبيق وعمولة تلقائية.' },
    stack: ['Flutter', 'Dart', 'BLoC/Cubit', 'REST APIs'],
    context: { en: 'A multi-sided marketplace needing real-time buyer–seller chat, wallet balances, payment flows, and commission logic.', ar: 'منصة بتخدم أكتر من طرف، وبتحتاج شات لحظي بين المشتري والبائع، وأرصدة محفظة، وعمليات دفع، وحساب عمولات.' },
    decision: { en: 'Clean Architecture and BLoC/Cubit over RESTful APIs, with real-time C2C chat, an in-app wallet, payment gateway integration, and automated commission handling.', ar: 'اعتمدت على Clean Architecture وBLoC/Cubit مع REST APIs، وشات لحظي بين المستخدمين، ومحفظة داخل التطبيق، وربط بوابة دفع، وإدارة آلية للعمولات.' },
    outcome: { en: 'A complete transactional marketplace demonstrating complex state management and API integration end to end.', ar: 'منصة معاملات متكاملة بتوضح إدارة حالات معقدة وربط APIs من أول العملية لآخرها.' },
  },
]


export const toolNames = ['Flutter','Dart','Firebase','Sentry','ASP.NET Core','Node.js','SQL Server','Git']
export const snapshotCards = [
  { id: 'live-apps', value: '2', label: { en: 'Live apps', ar: 'تطبيقات منشورة' }, source: 'Google Play · App Store', visible: true },
  { id: 'active-users', value: '100+', label: { en: 'Active users', ar: 'مستخدم نشط' }, source: 'Juhbuz, in production', visible: true },
  { id: 'crash-free', value: null, label: { en: 'Crash-free sessions', ar: 'جلسات بدون أعطال' }, source: 'Sentry', visible: false },
  { id: 'rating', value: null, label: { en: 'Store rating', ar: 'تقييم المتجر' }, source: 'Google Play / App Store', visible: false },
  { id: 'releases', value: null, label: { en: 'Releases shipped', ar: 'إصدارات منشورة' }, source: 'Store release history', visible: false },
] as const


export const screenPreviews = [
  { projectId: 'juhbuz', label: { en: 'Juhbuz — Leaderboard', ar: 'Juhbuz — لوحة الترتيب' } },
  { projectId: 'juhbuz', label: { en: 'Juhbuz — Quiz', ar: 'Juhbuz — الاختبارات' } },
  { projectId: 'juhbuz', label: { en: 'Juhbuz — AI Assistant', ar: 'Juhbuz — المساعد الذكي' } },
  { projectId: 'juhbuz', label: { en: 'Juhbuz — Parent Dashboard', ar: 'Juhbuz — متابعة ولي الأمر' } },
  { projectId: 'capsule', label: { en: 'Capsule — Learning Library', ar: 'Capsule — مكتبة المحتوى' } },
  { projectId: 'capsule', label: { en: 'Capsule — Course Preview', ar: 'Capsule — معاينة المحتوى' } },
  { projectId: 'capsule', label: { en: 'Capsule — Learning Screen', ar: 'Capsule — شاشة التعلم' } },
  { projectId: 'capsule', label: { en: 'Capsule — App Preview', ar: 'Capsule — معاينة التطبيق' } },
  { projectId: 'aqar', label: { en: 'AQAR — Property Feed', ar: 'AQAR — العقارات' } },
  { projectId: 'aqar', label: { en: 'AQAR — Listing Details', ar: 'AQAR — تفاصيل العقار' } },
  { projectId: 'aqar', label: { en: 'AQAR — Real-time Chat', ar: 'AQAR — المحادثة المباشرة' } },
  { projectId: 'aqar', label: { en: 'AQAR — Wallet', ar: 'AQAR — المحفظة' } },
] as const
