import { defineAction, z, type ActionsModule } from "@hatch/space-sdk";
import { asc, eq } from "drizzle-orm";
import * as schema from "./schema";
import {
SEO_FAQS,
SEO_HOME_DESC,
SEO_HOME_TITLE,
SEO_SERVICES,
} from "./seo-services";
import { SEO_ARTICLES } from "./seo-articles";
import { SUB_FAQS, SUB_SERVICES } from "./seo-subservices";
import { SERVICE_BACKLINKS, appendBacklink } from "./backlinks";

/* ------------------------------------------------------------------ */
/* Seed content — transcribed verbatim from the user's design image.   */
/* Inserted once, only when the tables are empty; fully editable in    */
/* the CMS afterwards and never rewritten on read.                     */
/* ------------------------------------------------------------------ */

const SEED_SETTINGS: Record<string, string> = {
  phone: "0556474525",
  whatsapp: "966556474525",
  site_name: "صقر الجزيرة للزجاج",
  tagline: "للزجاج والألومنيوم",
  hero_badge: "صقر الجزيرة للزجاج",
  hero_title: "شركة الزجاج والألومنيوم الرائدة في الرياض",
  hero_subtitle: "أفضل شركة زجاج سيكوريت في الرياض",
  hero_cta: "اطلب عرض سعر الآن",
  hero_whatsapp_cta: "تواصل عبر واتساب",
  badge_1: "جودة عالية",
  badge_2: "تنفيذ سريع",
  badge_3: "جودة عالية",
  stat_1_value: "+10",
  stat_1_label: "سنوات خبرة",
  stat_2_value: "+500",
  stat_2_label: "عميل سعيد",
  stat_3_value: "+1,200",
  stat_3_label: "مشروع منفذ",
  stat_4_value: "10م²",
  stat_4_label: "أقصى تنفيذ أسبوعيًا",
  services_kicker: "خدماتنا",
  services_title: "حلول زجاجية متكاملة لكل مساحة",
  services_subtitle:
    "تصميم، تفصيل وتركيب أعمال الزجاج السيكوريت والألومنيوم بأعلى معايير الجودة في الرياض",
  areas:
    "الملقا، النرجس، حطين، الياسمين، القيروان، العارض، العليا، السليمانية، الصحافة، الروضة، النخيل، قرطبة، العقيق، الورود، الملز",
  about_text:
    "صقر الجزيرة للزجاج — شركة الزجاج والألومنيوم الرائدة في الرياض. نصمم ونفصّل ونركّب أعمال الزجاج السيكوريت والألومنيوم بأعلى معايير الجودة في الرياض: واجهات وأبواب وشاور سيكوريت، قواطع ومكاتب زجاجية، درابزين ومرايا.",
  seo_home_title: SEO_HOME_TITLE,
  seo_home_desc: SEO_HOME_DESC,
  footer_text: "صقر الجزيرة للزجاج والألومنيوم — جميع الحقوق محفوظة",
};

const SEED_SERVICES = [
  {
    slug: "facades",
    title: "واجهات زجاج",
    shortDesc: "سيكوريت",
    longDesc:
      "واجهات زجاج سيكوريت للمحلات والمباني التجارية والسكنية في الرياض، بتصميم عصري يبرز واجهة مشروعك ويمنحها إضاءة طبيعية وإطلالة فاخرة، مع تفصيل وتركيب دقيق على المقاس.",
    imageKey: "facade",
    icon: "building",
    features:
      "زجاج سيكوريت مقوّى حراريًا\nإطارات ألومنيوم متينة\nتفصيل على المقاس\nتركيب احترافي سريع",
    seoTitle: "واجهات زجاج سيكوريت بالرياض | واجهات محلات واستركشر — صقر الجزيرة للزجاج",
    seoDesc:
      "واجهات زجاج سيكوريت بالرياض للمحلات والفلل والمباني: واجهات استركشر وكيرتن وول ودبل جلاس بتصميم وتفصيل وتركيب احترافي. اطلب عرض سعر الآن.",
  },
  {
    slug: "doors",
    title: "أبواب زجاج",
    shortDesc: "سيكوريت",
    longDesc:
      "أبواب زجاج سيكوريت للمحلات والمكاتب والفلل: أبواب مفصلية وسحّابة وأوتوماتيكية بإكسسوارات عالية الجودة، تجمع بين الأمان وسلاسة الحركة والمظهر العصري.",
    imageKey: "doors",
    icon: "door",
    features:
      "أبواب مفصلية وسحّابة\nإكسسوارات ستانلس ستيل\nمفصلات أرضية هادئة\nمقاسات مخصصة",
    seoTitle: "أبواب زجاج سيكوريت بالرياض | سحاب ومفصلية وأوتوماتيك — صقر الجزيرة للزجاج",
    seoDesc:
      "أبواب زجاج سيكوريت بالرياض: أبواب سحاب ومفصلية وأوتوماتيك للمحلات والمكاتب والفلل، تفصيل على المقاس وإكسسوارات ستانلس ستيل.",
  },
  {
    slug: "showers",
    title: "شاور زجاج",
    shortDesc: "للمستحمات",
    longDesc:
      "كبائن شاور زجاج سيكوريت للحمامات والمستحمات، بتفصيل كامل على مقاس حمامك: أبواب مفصلية أو سحّابة، زجاج شفاف أو مصنفر، وإكسسوارات مقاومة للصدأ.",
    imageKey: "shower",
    icon: "droplets",
    features:
      "تفصيل على مقاس الحمام\nزجاج شفاف أو مصنفر\nإكسسوارات مقاومة للصدأ\nعزل مائي محكم",
    seoTitle: "شاور زجاج بالرياض | تفصيل كبائن شاور زجاج — صقر الجزيرة للزجاج",
    seoDesc:
      "تفصيل كبائن شاور زجاج بالرياض على مقاس حمامك: شاور بوكس، أبواب سحاب أو مفصلية، زجاج شفاف أو مصنفر، وإكسسوارات مقاومة للصدأ.",
  },
  {
    slug: "offices",
    title: "قواطع ومكاتب",
    shortDesc: "زجاجية",
    longDesc:
      "قواطع ومكاتب زجاجية للشركات والمكاتب الإدارية: تقسيمات زجاج سيكوريت تمنح فريقك الخصوصية والإضاءة الطبيعية في وقت واحد، مع أبواب زجاجية أنيقة وتشطيب احترافي.",
    imageKey: "office",
    icon: "briefcase",
    features:
      "تقسيمات مكاتب كاملة\nخصوصية مع إضاءة طبيعية\nأبواب زجاجية للمكاتب\nتشطيب سريع دون فوضى",
    seoTitle: "قواطع زجاج مكاتب بالرياض | بارتشن زجاج للمكاتب — صقر الجزيرة للزجاج",
    seoDesc:
      "قواطع زجاج مكاتب بالرياض: بارتشن زجاج لغرف الاجتماعات والمكاتب الإدارية، قواطع مفردة أو دبل جلاس، بتصميم وتركيب احترافي.",
  },
  {
    slug: "railings",
    title: "درابزين زجاج",
    shortDesc: "داخلي وخارجي",
    longDesc:
      "درابزين زجاج للسلالم والبلكونات والمسابح والمولات: أمان عالٍ بزجاج سيكوريت مقوّى، مع قواعد ستانلس ستيل أو ألومنيوم، ومظهر مفتوح يوسّع الإحساس بالمساحة.",
    imageKey: "railing",
    icon: "railing",
    features:
      "للسلالم والبلكونات والمسابح\nزجاج سيكوريت مقوّى\nقواعد ستانلس أو ألومنيوم\nأمان عالٍ للأطفال",
    seoTitle: "درابزين زجاج سيكوريت بالرياض | درج وبلكونات ومسابح — صقر الجزيرة للزجاج",
    seoDesc:
      "درابزين زجاج سيكوريت بالرياض للدرج الداخلي والبلكونات والمسابح: زجاج مقوّى وقواعد ستانلس أو قناة أرضية، تفصيل وتركيب احترافي.",
  },
  {
    slug: "mirrors",
    title: "مرايا",
    shortDesc: "تفصيل وتركيب",
    longDesc:
      "مرايا تفصيل وتركيب على المقاس: مرايا حمامات ومغاسل، مرايا ديكور للصالات والمداخل، ومرايا بإضاءة LED، بحواف مشطوفة وتشطيب نظيف يناسب تصميم مساحتك.",
    imageKey: "mirror",
    icon: "mirror",
    features:
      "قص على المقاس\nحواف مشطوفة آمنة\nمرايا بإضاءة LED\nتركيب مخفي نظيف",
    seoTitle: "تفصيل مرايا بالرياض | مرايا ديكور وLED ومغاسل — صقر الجزيرة للزجاج",
    seoDesc:
      "تفصيل مرايا بالرياض على المقاس: مرايا ديكور ومعينات، مرايا LED مضيئة، ومرايا مغاسل وحمامات بحواف مشطوفة وتركيب مخفي نظيف.",
  },
];

const SEED_ARTICLES = [
  {
    slug: "securit-glass-guide",
    title: "ما هو زجاج السيكوريت؟ ولماذا هو الخيار الأول في الرياض؟",
    excerpt:
      "زجاج السيكوريت مقوّى حراريًا ليتحمل الصدمات والحرارة أكثر من الزجاج العادي، وعند كسره يتفتت إلى قطع صغيرة غير حادة. تعرّف على استخداماته في الواجهات والأبواب والشاور.",
    body: "زجاج السيكوريت هو زجاج يُعالج حراريًا حتى تزيد قوته أضعاف الزجاج العادي، ولهذا أصبح الخيار الأول للواجهات والأبواب وكبائن الشاور والدرابزين في الرياض.\nأهم مميزاته:\n- مقاومة عالية للصدمات والحرارة.\n- أمان أكبر: عند الكسر يتفتت إلى قطع صغيرة غير حادة.\n- مظهر عصري يمنح المساحة إضاءة طبيعية وإحساسًا بالاتساع.\nفي صقر الجزيرة للزجاج نفصّل الزجاج على مقاس مشروعك بالضبط، ونركّبه بإكسسوارات عالية الجودة. لطلب معاينة أو عرض سعر اتصل بنا أو راسلنا واتساب.",
    imageKey: "facade",
    publishedDate: "2026-12-01",
    seoTitle: "ما هو زجاج السيكوريت؟ دليل شامل | صقر الجزيرة للزجاج",
    seoDesc:
      "دليل مبسط عن زجاج السيكوريت: مميزاته وأمانه واستخداماته في الواجهات والأبواب والشاور والدرابزين في الرياض.",
  },
  {
    slug: "glass-railing-safety",
    title: "درابزين الزجاج: كيف تجمع بين الأمان والمظهر المفتوح؟",
    excerpt:
      "الدرابزين الزجاجي للسلالم والبلكونات والمسابح يمنحك حماية كاملة دون حجب الرؤية. إليك أهم ما يجب معرفته عن السماكة والقواعد والصيانة قبل التركيب.",
    body: "الدرابزين الزجاجي حل مثالي لمن يريد الأمان دون التضحية بالمظهر المفتوح، سواء على سلم داخلي أو بلكونة أو حول مسبح.\nنقاط مهمة قبل التركيب:\n- اختيار سماكة الزجاج المناسبة لمكان التركيب.\n- قواعد تثبيت ستانلس ستيل أو ألومنيوم مقاومة للعوامل الجوية.\n- زجاج سيكوريت مقوّى يتحمل الاستخدام اليومي.\n- صيانة بسيطة: تنظيف دوري يحافظ على الشفافية.\nفريق صقر الجزيرة للزجاج يزور الموقع للمعاينة وأخذ المقاسات قبل التفصيل، لتخرج النتيجة مطابقة تمامًا لمساحتك.",
    imageKey: "railing",
    publishedDate: "2026-11-24",
    seoTitle: "درابزين زجاج آمن للسلالم والبلكونات | صقر الجزيرة للزجاج",
    seoDesc:
      "كل ما تحتاج معرفته عن درابزين الزجاج: السماكة، القواعد، الأمان والصيانة — من فريق صقر الجزيرة للزجاج.",
  },
  {
    slug: "shower-glass-tips",
    title: "5 نصائح قبل تركيب شاور زجاج في حمامك",
    excerpt:
      "من اختيار نوع الباب إلى الإكسسوارات المقاومة للصدأ: نصائح عملية تجعل كابينة الشاور الزجاجية عملية وجميلة وتدوم طويلًا.",
    body: "كابينة الشاور الزجاجية تحوّل الحمام إلى مساحة فندقية، لكن نجاحها يعتمد على تفاصيل صغيرة:\n1. اختر بابًا مفصليًا أو سحّابًا حسب مساحة الحمام.\n2. الزجاج المصنفر يمنح خصوصية أكبر، والشفاف يوسّع الإحساس بالمساحة.\n3. تأكد أن الإكسسوارات ستانلس ستيل مقاومة للصدأ.\n4. العزل المائي المحكم يمنع أي تسريب خارج الكابينة.\n5. المقاس الدقيق قبل التفصيل أهم خطوة — لهذا نبدأ دائمًا بالمعاينة.\nفي صقر الجزيرة للزجاج نفصّل الشاور على مقاس حمامك بالضبط ونركّبه بتشطيب نظيف.",
    imageKey: "shower",
    publishedDate: "2026-11-17",
    seoTitle: "نصائح تركيب شاور زجاج للحمامات | صقر الجزيرة للزجاج",
    seoDesc:
      "5 نصائح عملية قبل تركيب شاور زجاج: نوع الباب، الخصوصية، الإكسسوارات، العزل المائي والمقاسات الدقيقة.",
  },
  {
    slug: "securit-vs-laminated-glass",
    title: "إيه الفرق بين السيكوريت والسكريت واللامينيت والقزاز؟",
    excerpt:
      "أسماء كثيرة تدور حول الزجاج المقوّى: سيكوريت وسكريت وقزاز ولامينيت. شرح مبسط يوضح الفرق بينها وأين يُستخدم كل نوع في الواجهات والدرابزين والشاور.",
    body: "لو بحثت عن زجاج لبيتك أو محلك في الرياض ستقابلك أسماء كثيرة: سيكوريت، سكريت، قزاز، لامينيت. إليك الفرق ببساطة:\n- قزاز: هي الكلمة العامية الخليجية للزجاج عمومًا.\n- سكريت: تحريف شائع في النطق والكتابة لكلمة «سيكوريت»، وستجدها في أسماء محلات كثيرة، لكن الاسم الصحيح هو سيكوريت.\n- سيكوريت (Securit): زجاج مقوّى حراريًا، أقوى من الزجاج العادي أضعافًا، وعند كسره يتفتت إلى قطع صغيرة غير حادة. هو الخيار الأساسي للواجهات والأبواب والشاور والقواطع.\n- لامينيت (مصفّح): طبقتا زجاج بينهما طبقة بلاستيكية شفافة؛ عند الكسر يبقى الزجاج متماسكًا في مكانه، ولهذا يُفضّل في الدرابزين والزجاج العلوي.\nالخلاصة: أغلب الأعمال اليومية تُنفّذ بالسيكوريت، والدرابزين قد يجمع بين التقوية والتصفيح حسب المكان. فريق صقر الجزيرة للزجاج يرشح لك النوع المناسب لموقعك بعد المعاينة.",
    imageKey: "riyadh",
    publishedDate: "2026-11-10",
    seoTitle: "الفرق بين السيكوريت والسكريت واللامينيت والقزاز | صقر الجزيرة للزجاج",
    seoDesc:
      "شرح مبسط للفرق بين زجاج السيكوريت والسكريت والقزاز واللامينيت، وأين يستخدم كل نوع في أعمال الزجاج بالرياض.",
  },
  {
    slug: "shower-sliding-vs-hinged",
    title: "شاور زجاج: سحّاب ولا مفصلي ولا ثابت؟ دليل الاختيار",
    excerpt:
      "نوع باب الشاور يغيّر تجربة الحمام كلها. مقارنة عملية بين الشاور السحّاب والمفصلي والثابت حسب مساحة حمامك وطريقة استخدامك.",
    body: "عند تفصيل كابينة شاور زجاج في الرياض، أول قرار هو نوع الباب:\n1. سحّاب: الباب ينزلق على سكة، مثالي للحمامات الصغيرة لأنه لا يحتاج مساحة فتح. يحتاج تنظيفًا دوريًا للسكة.\n2. مفصلي: يفتح للداخل أو الخارج بمفصلات، مدخله أوسع وإحساسه أفخم، لكنه يحتاج مساحة خالية أمام الباب.\n3. ثابت (بارتشن زجاجي): لوح زجاج ثابت بدون باب، شائع في الحمامات الكبيرة والفنادق، وأسهلها في التنظيف.\nنصيحة أخيرة: أيًا كان النوع، تأكد من العزل المائي عند القاعدة ومن إكسسوارات ستانلس مقاومة للصدأ. في صقر الجزيرة للزجاج نأخذ مقاس حمامك ونرشح لك النوع الأنسب قبل التفصيل.",
    imageKey: "shower",
    publishedDate: "2026-11-03",
    seoTitle: "شاور زجاج سحاب أم مفصلي أم ثابت؟ | صقر الجزيرة للزجاج",
    seoDesc:
      "مقارنة عملية بين أنواع أبواب الشاور الزجاجي: سحاب ومفصلي وثابت، وكيف تختار المناسب لمساحة حمامك في الرياض.",
  },
  {
    slug: "office-partitions-single-vs-double",
    title: "قواطع مكاتب زجاجية: مفرد ولا دبل جلاس؟",
    excerpt:
      "العزل الصوتي هو الفرق الجوهري بين القواطع الزجاجية المفردة والدبل جلاس. متى يكفي المفرد؟ ومتى تستحق غرف الاجتماعات الدبل؟",
    body: "قواطع زجاج المكاتب في الرياض تُنفّذ غالبًا بنظامين:\n- مفرد (Single Glazing): لوح زجاج واحد. أخف وأسرع في التركيب، ويقلل الضوضاء جزئيًا. يناسب المكاتب المفتوحة والممرات.\n- دبل جلاس (Double Glazing): طبقتا زجاج بينهما فراغ. عزل صوتي أفضل بكثير وخصوصية أعلى في الاجتماعات والمكالمات، ويناسب غرف الاجتماعات ومكاتب الإدارة.\nعوامل أخرى في القرار: ارتفاع القاطع حتى السقف أم جزئي، ونوع الإطار (فريم لس أو بألومنيوم)، والفيلم المصنفر للخصوصية وشعار الشركة.\nفي صقر الجزيرة للزجاج ننفّذ قواطع مكاتب في العليا وطريق الملك فهد والصحافة وغيرها، ونبدأ دائمًا بمعاينة ورفع مقاسات دقيق.",
    imageKey: "office",
    publishedDate: "2026-10-27",
    seoTitle: "قواطع زجاج مكاتب: مفرد ولا دبل جلاس؟ | صقر الجزيرة للزجاج",
    seoDesc:
      "مقارنة بين القواطع الزجاجية المفردة والدبل جلاس للمكاتب من حيث العزل الصوتي والخصوصية والاستخدام المناسب لكل نوع.",
  },
];

const SEED_REVIEWS = [
  {
    name: "أبو فهد",
    area: "حي النرجس",
    service: "درابزين زجاج",
    rating: 5,
    text: "ركّبوا درابزين زجاج لسلم الفيلا، الشغل نظيف والمقاسات مضبوطة، والتعامل راقٍ من المعاينة حتى التسليم.",
  },
  {
    name: "أم سارة",
    area: "حي الياسمين",
    service: "شاور زجاج",
    rating: 5,
    text: "فصّلوا شاور زجاج لحمامين عندي، التشطيب ممتاز وما فيه أي تسريب. أنصح فيهم وبقوة.",
  },
  {
    name: "محمد العتيبي",
    area: "حي العليا",
    service: "قواطع ومكاتب",
    rating: 5,
    text: "نفّذوا قواطع زجاجية لمكتبنا بالكامل خلال وقت قياسي، والنتيجة احترافية والإضاءة صارت أفضل بكثير.",
  },
  {
    name: "خالد الشمري",
    area: "حي حطين",
    service: "واجهات زجاج",
    rating: 5,
    text: "واجهة المحل تغيّرت تمامًا بعد تركيب الزجاج السيكوريت. التزام بالمواعيد وسعر منافس.",
  },
];

const SEED_FAQS = [
  {
    scope: "general",
    question: "كم تستغرق مدة تنفيذ وتركيب الزجاج السيكوريت؟",
    answer:
      "حسب حجم العمل؛ أعمالنا تُنفَّذ بأقصى سرعة ممكنة — حتى 10م² أسبوعيًا — ونحدد لك المدة بدقة بعد المعاينة وأخذ المقاسات.",
  },
  {
    scope: "general",
    question: "هل تقدمون معاينة وأخذ مقاسات داخل الرياض؟",
    answer:
      "نعم، نوفر معاينة وأخذ مقاسات داخل أحياء الرياض قبل التفصيل، حتى يخرج الشغل مطابقًا تمامًا لمساحتك. احجز معاينتك بالاتصال أو واتساب.",
  },
  {
    scope: "general",
    question: "هل زجاج السيكوريت آمن للأطفال؟",
    answer:
      "نعم، زجاج السيكوريت مقوّى حراريًا، وعند كسره — وهو نادر — يتفتت إلى قطع صغيرة غير حادة، ولهذا يُستخدم في الدرابزين والشاور والأبواب.",
  },
  {
    scope: "general",
    question: "كيف أطلب عرض سعر؟",
    answer:
      "اتصل بنا على 0556474525 أو راسلنا واتساب بنوع العمل والمقاسات التقريبية أو صور الموقع، وسنرد عليك بعرض سعر واضح.",
  },
  {
    scope: "railings",
    question: "ما أفضل أماكن تركيب الدرابزين الزجاجي؟",
    answer:
      "السلالم الداخلية، البلكونات، التراسات، وحول المسابح — أي مكان تحتاج فيه حماية دون حجب الرؤية أو الإضاءة.",
  },
  {
    scope: "showers",
    question: "هل يمكن تفصيل الشاور على مقاس حمام صغير؟",
    answer:
      "نعم، كل شاور نفصّله على مقاس الحمام بالضبط، والأبواب السحّابة خيار ممتاز للمساحات الصغيرة.",
  },
  {
    scope: "general",
    question: "إيه الفرق بين السيكوريت والسكريت والقزاز؟",
    answer:
      "كلها أسماء لنفس الشيء تقريبًا في كلام الناس: «قزاز» هي الكلمة العامية للزجاج، و«سكريت» تحريف شائع لكلمة «سيكوريت» (Securit) وهي الزجاج المقوّى حراريًا. أما اللامينيت فهو زجاج من طبقتين بينهما طبقة بلاستيكية، ويُستخدم غالبًا في الدرابزين لأمان إضافي.",
  },
  {
    scope: "facades",
    question: "ما الفرق بين واجهات الاستركشر والكيرتن وول؟",
    answer:
      "الاستركشر يثبّت فيه الزجاج على هيكل ألومنيوم مخفي تقريبًا فيظهر الزجاج كسطح واحد متصل، أما الكيرتن وول فإطاراته ظاهرة بخطوط منتظمة. الاختيار يعتمد على تصميم المبنى وميزانيتك، ونرشح لك الأنسب بعد المعاينة.",
  },
  {
    scope: "facades",
    question: "هل تنفذون واجهات زجاج للمحلات الصغيرة؟",
    answer:
      "نعم، من واجهة محل واحد إلى واجهات مبانٍ كاملة في العليا وطريق الملك فهد والملقا وغيرها — كل واجهة تُفصّل على مقاسها بالضبط.",
  },
  {
    scope: "doors",
    question: "أيهما أفضل: باب زجاج سحاب أم مفصلي؟",
    answer:
      "السحّاب يوفر المساحة ويناسب المداخل الضيقة والمحلات، والمفصلي بمفصلة أرضية يعطي إحساسًا أفخم ويناسب المكاتب والفلل. نرشح لك النوع حسب عرض الفتحة وحركة المرور عليها.",
  },
  {
    scope: "doors",
    question: "هل يوجد أبواب زجاج أوتوماتيك للمحلات؟",
    answer:
      "نعم، نوفر أبواب زجاج أوتوماتيكية بحساسات للمحلات والمباني التجارية، مع أبواب سحاب ومفصلية يدوية حسب احتياج الموقع.",
  },
  {
    scope: "offices",
    question: "هل القواطع الزجاجية تعزل الصوت؟",
    answer:
      "القواطع المفردة تقلل الضوضاء جزئيًا، أما الدبل جلاس (طبقتا زجاج) فيعطي عزلًا صوتيًا أفضل بكثير لغرف الاجتماعات والمكاتب الإدارية. اسألنا عن الأنسب لطبيعة عملك.",
  },
  {
    scope: "offices",
    question: "هل يمكن وضع شعار الشركة على القواطع؟",
    answer:
      "نعم، يمكن تنفيذ فيلم مصنفر (فروستد) على القواطع بقصّ شعار الشركة أو خطوط ديكور، يمنح الخصوصية ويحافظ على الإضاءة الطبيعية.",
  },
  {
    scope: "railings",
    question: "هل درابزين الزجاج آمن للأطفال؟",
    answer:
      "نعم عند تنفيذه بزجاج سيكوريت مقوّى بالسماكة المناسبة للمكان وبقواعد تثبيت معتمدة، مع الالتزام بارتفاع الدرابزين القياسي. الزجاج المقوّى عند كسره يتفتت إلى قطع صغيرة غير حادة.",
  },
  {
    scope: "mirrors",
    question: "هل تفصّلون مرايا بإضاءة LED؟",
    answer:
      "نعم، مرايا بإضاءة LED للمغاسل والحمامات وغرف النوم، بالإضافة إلى مرايا الديكور والمعينات ومرايا الصالات والجيم، كلها قصّ على المقاس وتركيب مخفي.",
  },
  {
    scope: "showers",
    question: "شاور سحاب ولا مفصلي: أيهما يناسب حمامي؟",
    answer:
      "لو الحمام صغير فالسحّاب أفضل لأنه لا يحتاج مساحة لفتح الباب، ولو المساحة واسعة فالمفصلي يعطي مدخلًا أوسع وإحساسًا أفخم. وهناك خيار الثابت (بارتشن) للحمامات الكبيرة.",
  },
];

const SEED_PROJECTS = [
  {
    title: "واجهة محل تجاري",
    area: "حي العليا",
    service: "واجهات زجاج",
    imageKey: "facade",
    description: "واجهة زجاج سيكوريت كاملة لمحل تجاري بإطارات ألومنيوم.",
  },
  {
    title: "مكاتب إدارية زجاجية",
    area: "حي السليمانية",
    service: "قواطع ومكاتب",
    imageKey: "office",
    description: "قواطع زجاجية لمقر شركة مع أبواب زجاجية للمكاتب.",
  },
  {
    title: "درابزين سلم فيلا",
    area: "حي النرجس",
    service: "درابزين زجاج",
    imageKey: "railing",
    description: "درابزين زجاج لسلم داخلي بقواعد ستانلس ستيل.",
  },
  {
    title: "شاور حمام رئيسي",
    area: "حي الياسمين",
    service: "شاور زجاج",
    imageKey: "shower",
    description: "كابينة شاور زجاج بتفصيل كامل على المقاس.",
  },
];

const SEED_COMPARISON = [
  { criterion: "المعاينة وأخذ المقاسات", ours: "متوفرة داخل الرياض قبل التفصيل", others: "تختلف من شركة لأخرى" },
  { criterion: "سرعة التنفيذ", ours: "حتى 10م² أسبوعيًا", others: "تختلف من شركة لأخرى" },
  { criterion: "نوع الزجاج", ours: "سيكوريت مقوّى حراريًا", others: "تختلف من شركة لأخرى" },
  { criterion: "التفصيل على المقاس", ours: "تفصيل كامل حسب موقعك", others: "تختلف من شركة لأخرى" },
  { criterion: "التواصل وطلب عرض السعر", ours: "اتصال وواتساب مباشر 0556474525", others: "تختلف من شركة لأخرى" },
];

/* ------------- Long-form SEO content merged into the seed ---------- */
/* The six service pages, thirteen articles and per-service FAQs live  */
/* in seo-services.ts / seo-articles.ts (1000–1500 words each). They   */
/* override the short seed fields above wherever a slug matches.       */

const FINAL_SERVICES = SEED_SERVICES.map((s) => {
  const seo = SEO_SERVICES.find((x) => x.slug === s.slug);
  const base = seo
    ? { ...s, longDesc: seo.longDesc, seoTitle: seo.seoTitle, seoDesc: seo.seoDesc }
    : s;
  return { ...base, longDesc: appendBacklink(base.slug, base.longDesc) };
});

const FINAL_ARTICLES = SEO_ARTICLES;

const FINAL_FAQS = (() => {
  const seoByKey = new Map(
    SEO_FAQS.map((f) => [`${f.scope}::${f.question}`, f] as const),
  );
  const out: { scope: string; question: string; answer: string }[] = SEED_FAQS.map(
    (f) => seoByKey.get(`${f.scope}::${f.question}`) ?? f,
  );
  const seedKeys = new Set(SEED_FAQS.map((f) => `${f.scope}::${f.question}`));
  for (const f of SEO_FAQS) {
    if (!seedKeys.has(`${f.scope}::${f.question}`)) out.push(f);
  }
  return out;
})();

/* ------------------------------ shapes ------------------------------ */

const serviceShape = z.object({
  id: z.number(),
  slug: z.string(),
  title: z.string(),
  shortDesc: z.string(),
  longDesc: z.string(),
  imageKey: z.string(),
  icon: z.string(),
  features: z.string(),
  seoTitle: z.string(),
  seoDesc: z.string(),
  sortOrder: z.number(),
});
const articleShape = z.object({
  id: z.number(),
  slug: z.string(),
  title: z.string(),
  excerpt: z.string(),
  body: z.string(),
  imageKey: z.string(),
  publishedDate: z.string(),
  seoTitle: z.string(),
  seoDesc: z.string(),
  sortOrder: z.number(),
});
const reviewShape = z.object({
  id: z.number(),
  name: z.string(),
  area: z.string(),
  service: z.string(),
  rating: z.number(),
  text: z.string(),
  sortOrder: z.number(),
});
const faqShape = z.object({
  id: z.number(),
  scope: z.string(),
  question: z.string(),
  answer: z.string(),
  sortOrder: z.number(),
});
const projectShape = z.object({
  id: z.number(),
  title: z.string(),
  area: z.string(),
  service: z.string(),
  imageKey: z.string(),
  description: z.string(),
  sortOrder: z.number(),
});
const comparisonShape = z.object({
  id: z.number(),
  criterion: z.string(),
  ours: z.string(),
  others: z.string(),
  sortOrder: z.number(),
});

const siteDataResponse = z.object({
  settings: z.record(z.string(), z.string()),
  services: z.array(serviceShape),
  articles: z.array(articleShape),
  reviews: z.array(reviewShape),
  faqs: z.array(faqShape),
  projects: z.array(projectShape),
  comparison: z.array(comparisonShape),
});

const okResponse = z.object({ ok: z.literal(true) });

type Ok = z.infer<typeof okResponse>;

/* ------------------------------ actions ----------------------------- */

export const Actions = {
  seedContent: defineAction({
    description:
      "Seeds the CMS once with the exact content from the user's approved design (settings, services, articles, reviews, FAQs, projects, comparison) — only when the tables are empty.",
    request: z.object({}),
    response: z.object({ seeded: z.boolean() }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const existing = await db.select().from(schema.services).limit(1);
      if (existing.length > 0) return { seeded: false };
      const stmts = [
        db.insert(schema.settings).values(
          Object.entries(SEED_SETTINGS).map(([key, value]) => ({ key, value })),
        ),
        ...FINAL_SERVICES.map((s, i) =>
          db.insert(schema.services).values({ ...s, sortOrder: i }),
        ),
        ...SUB_SERVICES.map((s, i) =>
          db.insert(schema.services).values({
            slug: s.slug,
            title: s.title,
            shortDesc: s.shortDesc,
            longDesc: appendBacklink(s.slug, s.longDesc),
            imageKey: s.imageKey,
            icon: s.icon,
            features: s.features,
            seoTitle: s.seoTitle,
            seoDesc: s.seoDesc,
            sortOrder: FINAL_SERVICES.length + i,
          }),
        ),
        ...FINAL_ARTICLES.map((a, i) =>
          db.insert(schema.articles).values({ ...a, sortOrder: i }),
        ),
        ...SEED_REVIEWS.map((r, i) =>
          db.insert(schema.reviews).values({ ...r, sortOrder: i }),
        ),
        ...FINAL_FAQS.map((f, i) =>
          db.insert(schema.faqs).values({ ...f, sortOrder: i }),
        ),
        ...SUB_FAQS.map((f, i) =>
          db.insert(schema.faqs).values({ ...f, sortOrder: FINAL_FAQS.length + i }),
        ),
        ...SEED_PROJECTS.map((p, i) =>
          db.insert(schema.projects).values({ ...p, sortOrder: i }),
        ),
        ...SEED_COMPARISON.map((c, i) =>
          db.insert(schema.comparisonRows).values({ ...c, sortOrder: i }),
        ),
      ];
      const [first, ...rest] = stmts;
      if (first) await db.batch([first, ...rest]);
      ctx.invalidateQueries();
      return { seeded: true };
    },
  }),

  applySeoContent: defineAction({
    description:
      "Applies the user-requested long-form SEO content upgrade to existing CMS rows: full 1000+ word service pages, thirteen blog articles, per-service FAQs and the home SEO title — upserted by slug/scope, never changing slugs, phone, design or unrelated content.",
    request: z.object({}),
    response: z.object({
      servicesUpdated: z.number(),
      articlesUpserted: z.number(),
      faqsUpserted: z.number(),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();

      for (const [key, value] of [
        ["seo_home_title", SEO_HOME_TITLE],
        ["seo_home_desc", SEO_HOME_DESC],
      ] as const) {
        await db
          .insert(schema.settings)
          .values({ key, value })
          .onConflictDoUpdate({
            target: schema.settings.key,
            set: { value },
          });
      }

      let servicesUpdated = 0;
      const existingServices = await db.select().from(schema.services);
      for (const seo of SEO_SERVICES) {
        const row = existingServices.find((s) => s.slug === seo.slug);
        if (row) {
          await db
            .update(schema.services)
            .set({
              longDesc: appendBacklink(seo.slug, seo.longDesc),
              seoTitle: seo.seoTitle,
              seoDesc: seo.seoDesc,
            })
            .where(eq(schema.services.id, row.id));
          servicesUpdated += 1;
        } else {
          const seed = FINAL_SERVICES.find((s) => s.slug === seo.slug);
          if (seed) {
            await db
              .insert(schema.services)
              .values({ ...seed, sortOrder: existingServices.length + servicesUpdated });
            servicesUpdated += 1;
          }
        }
      }

      let articlesUpserted = 0;
      const existingArticles = await db.select().from(schema.articles);
      const maxArticleSort = existingArticles.reduce(
        (m, a) => Math.max(m, a.sortOrder),
        -1,
      );
      for (const [i, art] of SEO_ARTICLES.entries()) {
        const row = existingArticles.find((a) => a.slug === art.slug);
        if (row) {
          await db
            .update(schema.articles)
            .set({
              title: art.title,
              excerpt: art.excerpt,
              body: art.body,
              imageKey: art.imageKey,
              seoTitle: art.seoTitle,
              seoDesc: art.seoDesc,
            })
            .where(eq(schema.articles.id, row.id));
        } else {
          await db
            .insert(schema.articles)
            .values({ ...art, sortOrder: maxArticleSort + 1 + i });
        }
        articlesUpserted += 1;
      }

      let faqsUpserted = 0;
      const existingFaqs = await db.select().from(schema.faqs);
      const maxFaqSort = existingFaqs.reduce((m, f) => Math.max(m, f.sortOrder), -1);
      for (const [i, faq] of FINAL_FAQS.entries()) {
        const row = existingFaqs.find(
          (f) => f.scope === faq.scope && f.question === faq.question,
        );
        if (row) {
          if (row.answer !== faq.answer) {
            await db
              .update(schema.faqs)
              .set({ answer: faq.answer })
              .where(eq(schema.faqs.id, row.id));
            faqsUpserted += 1;
          }
        } else {
          await db
            .insert(schema.faqs)
            .values({ ...faq, sortOrder: maxFaqSort + 1 + i });
          faqsUpserted += 1;
        }
      }

      ctx.invalidateQueries();
      return { servicesUpdated, articlesUpserted, faqsUpserted };
    },
  }),

  applySubServices: defineAction({
    description:
      "Adds the nine new sub-service landing pages requested by the owner (pool railings, shower box, automatic doors, shop facades, curtain wall, double glazing, frosted film, securit glass, structural glazing) plus their FAQs — upserted by slug/scope, never touching existing slugs, phone or design.",
    request: z.object({}),
    response: z.object({
      servicesUpserted: z.number(),
      faqsUpserted: z.number(),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();

      let servicesUpserted = 0;
      const existingServices = await db.select().from(schema.services);
      const maxServiceSort = existingServices.reduce(
        (m, s) => Math.max(m, s.sortOrder),
        -1,
      );
      let insertOffset = 0;
      for (const sub of SUB_SERVICES) {
        const row = existingServices.find((s) => s.slug === sub.slug);
        const values = {
          title: sub.title,
          shortDesc: sub.shortDesc,
          longDesc: appendBacklink(sub.slug, sub.longDesc),
          imageKey: sub.imageKey,
          icon: sub.icon,
          features: sub.features,
          seoTitle: sub.seoTitle,
          seoDesc: sub.seoDesc,
        };
        if (row) {
          await db
            .update(schema.services)
            .set(values)
            .where(eq(schema.services.id, row.id));
        } else {
          insertOffset += 1;
          await db.insert(schema.services).values({
            slug: sub.slug,
            ...values,
            sortOrder: maxServiceSort + insertOffset,
          });
        }
        servicesUpserted += 1;
      }

      let faqsUpserted = 0;
      const existingFaqs = await db.select().from(schema.faqs);
      const maxFaqSort = existingFaqs.reduce((m, f) => Math.max(m, f.sortOrder), -1);
      for (const [i, faq] of SUB_FAQS.entries()) {
        const row = existingFaqs.find(
          (f) => f.scope === faq.scope && f.question === faq.question,
        );
        if (row) {
          if (row.answer !== faq.answer) {
            await db
              .update(schema.faqs)
              .set({ answer: faq.answer })
              .where(eq(schema.faqs.id, row.id));
            faqsUpserted += 1;
          }
        } else {
          await db
            .insert(schema.faqs)
            .values({ ...faq, sortOrder: maxFaqSort + 1 + i });
          faqsUpserted += 1;
        }
      }

      ctx.invalidateQueries();
      return { servicesUpserted, faqsUpserted };
    },
  }),

  applyBacklinks: defineAction({
    description:
      "Publishes backlinks to the live site glass-alriyad.com inside this site's service pages: appends a 'on our main site' section with a dofollow link to the matching live service page at the end of each service's long description (idempotent — skips services that already link to their target).",
    request: z.object({}),
    response: z.object({
      servicesLinked: z.number(),
      servicesSkipped: z.number(),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.services);
      let servicesLinked = 0;
      let servicesSkipped = 0;
      for (const row of rows) {
        const link = SERVICE_BACKLINKS[row.slug];
        if (!link) {
          servicesSkipped += 1;
          continue;
        }
        const next = appendBacklink(row.slug, row.longDesc);
        if (next === row.longDesc) {
          servicesSkipped += 1;
          continue;
        }
        await db
          .update(schema.services)
          .set({ longDesc: next })
          .where(eq(schema.services.id, row.id));
        servicesLinked += 1;
      }
      ctx.invalidateQueries();
      return { servicesLinked, servicesSkipped };
    },
  }),

  applyRebrand: defineAction({
    description:
      "Rebrands the site from «زجاج الرياض» to «صقر الجزيرة للزجاج»: replaces the old company name with the new one in every stored text (settings, services, articles, FAQs, reviews, projects, comparison rows). Idempotent — rows that no longer mention the old name are skipped.",
    request: z.object({}),
    response: z.object({
      rowsUpdated: z.number(),
    }),
    async handler(ctx) {
      const rebrandText = (value: string): string => {
        let out = value;
        out = out.split("زجاج الرياض للزجاج والألومنيوم").join("صقر الجزيرة للزجاج والألومنيوم");
        out = out.split("تتضافر على زجاج الرياض عوامل").join("تتضافر على الزجاج في الرياض عوامل");
        out = out.split("يخدش زجاج الرياض هو").join("يخدش الزجاج في الرياض هو");
        out = out.split("زجاج الرياض").join("صقر الجزيرة للزجاج");
        out = out.split("Riyadh Glass").join("Saqr Al Jazeera Glass");
        return out;
      };
      const db = ctx.db<typeof schema>();
      let rowsUpdated = 0;

      const settingRows = await db.select().from(schema.settings);
      for (const row of settingRows) {
        const value = rebrandText(row.value);
        if (value !== row.value) {
          await db.update(schema.settings).set({ value }).where(eq(schema.settings.key, row.key));
          rowsUpdated += 1;
        }
      }

      const serviceRows = await db.select().from(schema.services);
      for (const row of serviceRows) {
        const next = {
          title: rebrandText(row.title),
          shortDesc: rebrandText(row.shortDesc),
          longDesc: rebrandText(row.longDesc),
          features: rebrandText(row.features),
          seoTitle: rebrandText(row.seoTitle),
          seoDesc: rebrandText(row.seoDesc),
        };
        if (
          next.title !== row.title || next.shortDesc !== row.shortDesc ||
          next.longDesc !== row.longDesc || next.features !== row.features ||
          next.seoTitle !== row.seoTitle || next.seoDesc !== row.seoDesc
        ) {
          await db.update(schema.services).set(next).where(eq(schema.services.id, row.id));
          rowsUpdated += 1;
        }
      }

      const articleRows = await db.select().from(schema.articles);
      for (const row of articleRows) {
        const next = {
          title: rebrandText(row.title),
          excerpt: rebrandText(row.excerpt),
          body: rebrandText(row.body),
          seoTitle: rebrandText(row.seoTitle),
          seoDesc: rebrandText(row.seoDesc),
        };
        if (
          next.title !== row.title || next.excerpt !== row.excerpt ||
          next.body !== row.body || next.seoTitle !== row.seoTitle ||
          next.seoDesc !== row.seoDesc
        ) {
          await db.update(schema.articles).set(next).where(eq(schema.articles.id, row.id));
          rowsUpdated += 1;
        }
      }

      const faqRows = await db.select().from(schema.faqs);
      for (const row of faqRows) {
        const next = { question: rebrandText(row.question), answer: rebrandText(row.answer) };
        if (next.question !== row.question || next.answer !== row.answer) {
          await db.update(schema.faqs).set(next).where(eq(schema.faqs.id, row.id));
          rowsUpdated += 1;
        }
      }

      const reviewRows = await db.select().from(schema.reviews);
      for (const row of reviewRows) {
        const next = {
          name: rebrandText(row.name),
          area: rebrandText(row.area),
          service: rebrandText(row.service),
          text: rebrandText(row.text),
        };
        if (
          next.name !== row.name || next.area !== row.area ||
          next.service !== row.service || next.text !== row.text
        ) {
          await db.update(schema.reviews).set(next).where(eq(schema.reviews.id, row.id));
          rowsUpdated += 1;
        }
      }

      const projectRows = await db.select().from(schema.projects);
      for (const row of projectRows) {
        const next = {
          title: rebrandText(row.title),
          area: rebrandText(row.area),
          service: rebrandText(row.service),
          description: rebrandText(row.description),
        };
        if (
          next.title !== row.title || next.area !== row.area ||
          next.service !== row.service || next.description !== row.description
        ) {
          await db.update(schema.projects).set(next).where(eq(schema.projects.id, row.id));
          rowsUpdated += 1;
        }
      }

      const comparisonRowRows = await db.select().from(schema.comparisonRows);
      for (const row of comparisonRowRows) {
        const next = {
          criterion: rebrandText(row.criterion),
          ours: rebrandText(row.ours),
          others: rebrandText(row.others),
        };
        if (next.criterion !== row.criterion || next.ours !== row.ours || next.others !== row.others) {
          await db.update(schema.comparisonRows).set(next).where(eq(schema.comparisonRows.id, row.id));
          rowsUpdated += 1;
        }
      }

      ctx.invalidateQueries();
      return { rowsUpdated };
    },
  }),

  getSiteData: defineAction({
    description: "Returns all CMS content for the website in one payload.",
    request: z.object({}),
    response: siteDataResponse,
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const [settingRows, services, articles, reviews, faqs, projects, comparison] =
        await Promise.all([
          db.select().from(schema.settings),
          db.select().from(schema.services).orderBy(asc(schema.services.sortOrder)),
          db.select().from(schema.articles).orderBy(asc(schema.articles.sortOrder)),
          db.select().from(schema.reviews).orderBy(asc(schema.reviews.sortOrder)),
          db.select().from(schema.faqs).orderBy(asc(schema.faqs.sortOrder)),
          db.select().from(schema.projects).orderBy(asc(schema.projects.sortOrder)),
          db
            .select()
            .from(schema.comparisonRows)
            .orderBy(asc(schema.comparisonRows.sortOrder)),
        ]);
      const settings: Record<string, string> = {};
      for (const row of settingRows) settings[row.key] = row.value;
      return { settings, services, articles, reviews, faqs, projects, comparison };
    },
  }),

  updateSetting: defineAction({
    description: "Updates one site setting (hero text, phone, stats, SEO…).",
    request: z.object({ key: z.string().min(1).max(80), value: z.string().max(4000) }),
    response: okResponse,
    async handler(ctx, args): Promise<Ok> {
      const db = ctx.db<typeof schema>();
      await db
        .insert(schema.settings)
        .values({ key: args.key, value: args.value })
        .onConflictDoUpdate({
          target: schema.settings.key,
          set: { value: args.value },
        });
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  saveService: defineAction({
    description: "Creates or updates a service page in the CMS.",
    request: z.object({
      id: z.number().int().optional(),
      slug: z.string().min(1).max(80),
      title: z.string().min(1).max(160),
      shortDesc: z.string().max(300),
      longDesc: z.string().max(24000),
      imageKey: z.string().min(1).max(40),
      icon: z.string().min(1).max(40),
      features: z.string().max(3000),
      seoTitle: z.string().max(200),
      seoDesc: z.string().max(400),
      sortOrder: z.number().int().min(0).max(999),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const { id, ...values } = args;
      if (id) {
        await db.update(schema.services).set(values).where(eq(schema.services.id, id));
        ctx.invalidateQueries();
        return { id };
      }
      const inserted = await db
        .insert(schema.services)
        .values(values)
        .returning({ id: schema.services.id });
      const row = inserted[0];
      if (!row) throw new Error("saveService: insert returned no rows");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  deleteService: defineAction({
    description: "Deletes a service from the CMS.",
    request: z.object({ id: z.number().int() }),
    response: okResponse,
    async handler(ctx, args): Promise<Ok> {
      const db = ctx.db<typeof schema>();
      await db.delete(schema.services).where(eq(schema.services.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  saveArticle: defineAction({
    description: "Creates or updates a blog article in the CMS.",
    request: z.object({
      id: z.number().int().optional(),
      slug: z.string().min(1).max(80),
      title: z.string().min(1).max(200),
      excerpt: z.string().max(600),
      body: z.string().max(24000),
      imageKey: z.string().min(1).max(40),
      publishedDate: z.string().min(4).max(20),
      seoTitle: z.string().max(200),
      seoDesc: z.string().max(400),
      sortOrder: z.number().int().min(0).max(999),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const { id, ...values } = args;
      if (id) {
        await db.update(schema.articles).set(values).where(eq(schema.articles.id, id));
        ctx.invalidateQueries();
        return { id };
      }
      const inserted = await db
        .insert(schema.articles)
        .values(values)
        .returning({ id: schema.articles.id });
      const row = inserted[0];
      if (!row) throw new Error("saveArticle: insert returned no rows");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  deleteArticle: defineAction({
    description: "Deletes an article from the CMS.",
    request: z.object({ id: z.number().int() }),
    response: okResponse,
    async handler(ctx, args): Promise<Ok> {
      const db = ctx.db<typeof schema>();
      await db.delete(schema.articles).where(eq(schema.articles.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  saveReview: defineAction({
    description: "Creates or updates a customer review in the CMS.",
    request: z.object({
      id: z.number().int().optional(),
      name: z.string().min(1).max(120),
      area: z.string().max(120),
      service: z.string().max(120),
      rating: z.number().int().min(1).max(5),
      text: z.string().min(1).max(1500),
      sortOrder: z.number().int().min(0).max(999),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const { id, ...values } = args;
      if (id) {
        await db.update(schema.reviews).set(values).where(eq(schema.reviews.id, id));
        ctx.invalidateQueries();
        return { id };
      }
      const inserted = await db
        .insert(schema.reviews)
        .values(values)
        .returning({ id: schema.reviews.id });
      const row = inserted[0];
      if (!row) throw new Error("saveReview: insert returned no rows");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  deleteReview: defineAction({
    description: "Deletes a customer review from the CMS.",
    request: z.object({ id: z.number().int() }),
    response: okResponse,
    async handler(ctx, args): Promise<Ok> {
      const db = ctx.db<typeof schema>();
      await db.delete(schema.reviews).where(eq(schema.reviews.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  saveFaq: defineAction({
    description: "Creates or updates an FAQ entry (general or per-service).",
    request: z.object({
      id: z.number().int().optional(),
      scope: z.string().min(1).max(80),
      question: z.string().min(1).max(300),
      answer: z.string().min(1).max(3000),
      sortOrder: z.number().int().min(0).max(999),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const { id, ...values } = args;
      if (id) {
        await db.update(schema.faqs).set(values).where(eq(schema.faqs.id, id));
        ctx.invalidateQueries();
        return { id };
      }
      const inserted = await db
        .insert(schema.faqs)
        .values(values)
        .returning({ id: schema.faqs.id });
      const row = inserted[0];
      if (!row) throw new Error("saveFaq: insert returned no rows");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  deleteFaq: defineAction({
    description: "Deletes an FAQ entry from the CMS.",
    request: z.object({ id: z.number().int() }),
    response: okResponse,
    async handler(ctx, args): Promise<Ok> {
      const db = ctx.db<typeof schema>();
      await db.delete(schema.faqs).where(eq(schema.faqs.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  saveProject: defineAction({
    description: "Creates or updates a project in the CMS.",
    request: z.object({
      id: z.number().int().optional(),
      title: z.string().min(1).max(200),
      area: z.string().max(120),
      service: z.string().max(120),
      imageKey: z.string().min(1).max(40),
      description: z.string().max(1500),
      sortOrder: z.number().int().min(0).max(999),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const { id, ...values } = args;
      if (id) {
        await db.update(schema.projects).set(values).where(eq(schema.projects.id, id));
        ctx.invalidateQueries();
        return { id };
      }
      const inserted = await db
        .insert(schema.projects)
        .values(values)
        .returning({ id: schema.projects.id });
      const row = inserted[0];
      if (!row) throw new Error("saveProject: insert returned no rows");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  deleteProject: defineAction({
    description: "Deletes a project from the CMS.",
    request: z.object({ id: z.number().int() }),
    response: okResponse,
    async handler(ctx, args): Promise<Ok> {
      const db = ctx.db<typeof schema>();
      await db.delete(schema.projects).where(eq(schema.projects.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  saveComparisonRow: defineAction({
    description: "Creates or updates a competitor-comparison row.",
    request: z.object({
      id: z.number().int().optional(),
      criterion: z.string().min(1).max(200),
      ours: z.string().max(400),
      others: z.string().max(400),
      sortOrder: z.number().int().min(0).max(999),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const { id, ...values } = args;
      if (id) {
        await db
          .update(schema.comparisonRows)
          .set(values)
          .where(eq(schema.comparisonRows.id, id));
        ctx.invalidateQueries();
        return { id };
      }
      const inserted = await db
        .insert(schema.comparisonRows)
        .values(values)
        .returning({ id: schema.comparisonRows.id });
      const row = inserted[0];
      if (!row) throw new Error("saveComparisonRow: insert returned no rows");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  deleteComparisonRow: defineAction({
    description: "Deletes a competitor-comparison row.",
    request: z.object({ id: z.number().int() }),
    response: okResponse,
    async handler(ctx, args): Promise<Ok> {
      const db = ctx.db<typeof schema>();
      await db
        .delete(schema.comparisonRows)
        .where(eq(schema.comparisonRows.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),
} satisfies ActionsModule;
