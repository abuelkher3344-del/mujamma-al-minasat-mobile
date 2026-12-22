import fs from 'node:fs';
import path from 'node:path';
import { Resvg } from '@resvg/resvg-js';

const ROOT = path.resolve(import.meta.dirname, '..');
const PUBLIC_ICONS = path.join(ROOT, 'public', 'icons');
const PLAY_ASSETS = path.join(ROOT, 'play_store_assets');

fs.mkdirSync(PUBLIC_ICONS, { recursive: true });
fs.mkdirSync(PLAY_ASSETS, { recursive: true });

function renderSvgToPng(svgContent, width, outputPath) {
  const resvg = new Resvg(svgContent, {
    fitTo: { mode: 'width', value: width },
    font: { loadSystemFonts: true },
  });
  const rendered = resvg.render();
  const pngBuffer = rendered.asPng();
  fs.writeFileSync(outputPath, pngBuffer);
  console.log(`Generated ${path.relative(ROOT, outputPath)} (${rendered.width}x${rendered.height})`);
}

const iconSvg = fs.readFileSync(path.join(PUBLIC_ICONS, 'icon.svg'), 'utf8');
renderSvgToPng(iconSvg, 192, path.join(PUBLIC_ICONS, 'icon-192.png'));
renderSvgToPng(iconSvg, 512, path.join(PUBLIC_ICONS, 'icon-512.png'));
renderSvgToPng(iconSvg, 512, path.join(PLAY_ASSETS, 'icon-512x512.png'));

const featureGraphicSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="500" viewBox="0 0 1024 500">
  <defs>
    <linearGradient id="fgBg" x1="0" y1="0" x2="1024" y2="500" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#081423" />
      <stop offset="55%" stop-color="#0F2942" />
      <stop offset="100%" stop-color="#0369A1" />
    </linearGradient>
    <linearGradient id="fgGlow" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#7DD3FC" stop-opacity="0.32" />
      <stop offset="100%" stop-color="#0284C7" stop-opacity="0.06" />
    </linearGradient>
  </defs>
  <rect width="1024" height="500" fill="url(#fgBg)" />
  <circle cx="170" cy="95" r="220" fill="#38BDF8" fill-opacity="0.14" />
  <circle cx="880" cy="430" r="240" fill="#0EA5E9" fill-opacity="0.16" />
  <rect x="44" y="44" width="936" height="412" rx="34" fill="#FFFFFF" fill-opacity="0.05" stroke="#7DD3FC" stroke-opacity="0.28" stroke-width="2" />

  <!-- Right Emblem Card -->
  <g transform="translate(720, 125)">
    <rect width="210" height="210" rx="48" fill="url(#fgGlow)" stroke="#7DD3FC" stroke-opacity="0.45" stroke-width="3" />
    <circle cx="105" cy="105" r="64" stroke="#38BDF8" stroke-width="6" stroke-opacity="0.4" stroke-dasharray="10 8" fill="none" />
    <path d="M62 76C62 67.1634 69.1634 60 78 60H132C140.837 60 148 67.1634 148 76V122C148 130.837 140.837 138 132 138H102L74 160V138H78C69.1634 138 62 130.837 62 122V76Z" fill="#F8FAFC" fill-opacity="0.14" stroke="#E0F2FE" stroke-width="6" stroke-linejoin="round" />
    <circle cx="105" cy="99" r="14" fill="#38BDF8" />
  </g>

  <!-- Title & Arabic Tagline -->
  <text x="670" y="190" text-anchor="end" fill="#FFFFFF" font-family="Cairo, Segoe UI, Tahoma, sans-serif" font-size="60" font-weight="800">مُجمِّع المنصات</text>
  <text x="670" y="246" text-anchor="end" fill="#7DD3FC" font-family="Segoe UI, Arial, sans-serif" font-size="28" font-weight="700">Mujamma Al-Minasat</text>
  <text x="670" y="310" text-anchor="end" fill="#E2E8F0" font-family="Tajawal, Tahoma, sans-serif" font-size="25" font-weight="500">كتابة السكربت • تصميم الأغلفة • النشر والجدولة الموحدة</text>

  <!-- Platform Pills -->
  <g transform="translate(115, 360)">
    <rect x="0" y="0" width="110" height="40" rx="20" fill="#EF4444" fill-opacity="0.22" stroke="#FCA5A5" stroke-opacity="0.5" />
    <text x="55" y="26" text-anchor="middle" fill="#FFFFFF" font-family="Segoe UI, sans-serif" font-size="16" font-weight="700">YouTube</text>

    <rect x="125" y="0" width="115" height="40" rx="20" fill="#3B82F6" fill-opacity="0.22" stroke="#93C5FD" stroke-opacity="0.5" />
    <text x="182" y="26" text-anchor="middle" fill="#FFFFFF" font-family="Segoe UI, sans-serif" font-size="16" font-weight="700">Facebook</text>

    <rect x="255" y="0" width="120" height="40" rx="20" fill="#EC4899" fill-opacity="0.22" stroke="#F9A8D4" stroke-opacity="0.5" />
    <text x="315" y="26" text-anchor="middle" fill="#FFFFFF" font-family="Segoe UI, sans-serif" font-size="16" font-weight="700">Instagram</text>

    <rect x="390" y="0" width="105" height="40" rx="20" fill="#38BDF8" fill-opacity="0.22" stroke="#7DD3FC" stroke-opacity="0.5" />
    <text x="442" y="26" text-anchor="middle" fill="#FFFFFF" font-family="Segoe UI, sans-serif" font-size="16" font-weight="700">TikTok</text>

    <rect x="510" y="0" width="135" height="40" rx="20" fill="#0EA5E9" fill-opacity="0.22" stroke="#BAE6FD" stroke-opacity="0.5" />
    <text x="577" y="26" text-anchor="middle" fill="#FFFFFF" font-family="Segoe UI, sans-serif" font-size="16" font-weight="700">X / Telegram</text>
  </g>
</svg>
`;
renderSvgToPng(featureGraphicSvg, 1024, path.join(PLAY_ASSETS, 'feature-graphic-1024x500.png'));

function createScreenshotSvg({ badge, title, subtitle, cards }) {
  const cardBlocks = cards
    .map(
      (c, idx) => `
    <g transform="translate(80, ${620 + idx * 310})">
      <rect width="920" height="270" rx="36" fill="#FFFFFF" fill-opacity="0.93" stroke="#CBD5E1" stroke-opacity="0.5" stroke-width="2" />
      <rect x="852" y="42" width="26" height="186" rx="13" fill="${c.accent}" />
      <text x="815" y="102" text-anchor="end" fill="#0F2942" font-family="Cairo, Tahoma, sans-serif" font-size="40" font-weight="800">${c.heading}</text>
      <text x="815" y="162" text-anchor="end" fill="#475569" font-family="Tajawal, Tahoma, sans-serif" font-size="30" font-weight="500">${c.desc}</text>
      <rect x="625" y="196" width="190" height="44" rx="22" fill="${c.accent}" fill-opacity="0.14" />
      <text x="720" y="226" text-anchor="middle" fill="${c.accent}" font-family="Cairo, Tahoma, sans-serif" font-size="22" font-weight="700">${c.tag}</text>
    </g>
  `,
    )
    .join('');

  return `
  <svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">
    <defs>
      <linearGradient id="ssBg" x1="0" y1="0" x2="1080" y2="1920" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#081423" />
        <stop offset="42%" stop-color="#0F2942" />
        <stop offset="100%" stop-color="#E2ECF5" />
      </linearGradient>
    </defs>
    <rect width="1080" height="1920" fill="url(#ssBg)" />
    <circle cx="900" cy="220" r="260" fill="#38BDF8" fill-opacity="0.16" />
    <circle cx="180" cy="480" r="180" fill="#0EA5E9" fill-opacity="0.12" />

    <!-- Top Badge -->
    <rect x="330" y="120" width="420" height="64" rx="32" fill="#38BDF8" fill-opacity="0.2" stroke="#7DD3FC" stroke-opacity="0.45" stroke-width="2" />
    <text x="540" y="162" text-anchor="middle" fill="#BAE6FD" font-family="Cairo, Tahoma, sans-serif" font-size="28" font-weight="700">${badge}</text>

    <!-- Main Heading -->
    <text x="540" y="290" text-anchor="middle" fill="#FFFFFF" font-family="Cairo, Tahoma, sans-serif" font-size="68" font-weight="800">${title}</text>
    <text x="540" y="375" text-anchor="middle" fill="#CBD5E1" font-family="Tajawal, Tahoma, sans-serif" font-size="34" font-weight="500">${subtitle}</text>

    <!-- Mock Status Ribbon -->
    <rect x="80" y="455" width="920" height="110" rx="28" fill="#FFFFFF" fill-opacity="0.12" stroke="#7DD3FC" stroke-opacity="0.3" stroke-width="2" />
    <text x="945" y="522" text-anchor="end" fill="#F8FAFC" font-family="Cairo, Tahoma, sans-serif" font-size="32" font-weight="700">مُجمِّع المنصات — Mujamma Al-Minasat</text>
    <rect x="115" y="485" width="210" height="50" rx="25" fill="#10B981" fill-opacity="0.22" />
    <text x="220" y="518" text-anchor="middle" fill="#A7F3D0" font-family="Cairo, Tahoma, sans-serif" font-size="24" font-weight="700">متزامن 7 منصات</text>

    ${cardBlocks}

    <!-- Footer Pill -->
    <rect x="210" y="1770" width="660" height="72" rx="36" fill="#0F2942" />
    <text x="540" y="1816" text-anchor="middle" fill="#7DD3FC" font-family="Cairo, Tahoma, sans-serif" font-size="28" font-weight="700">أداء راقٍ • تجربة عربية متكاملة</text>
  </svg>
  `;
}

const screenshots = [
  {
    file: 'screenshot-1-dashboard.png',
    badge: 'لوحة المتابعة الموحدة',
    title: 'إحصاءات كل حساباتك بمكان واحد',
    subtitle: 'المشاهدات، الإعجابات، والتنبيهات مع إعادة المحاولة الفورية',
    cards: [
      { heading: 'أداء فوري لـ 7 منصات', desc: 'YouTube وFacebook وInstagram وTikTok وX وTelegram', tag: 'تحليلات موحدة', accent: '#0284C7' },
      { heading: 'تبديل القنوات ووضع التشغيل', desc: 'قوائم منسدلة ذكية بين Sandbox Mode وLive Mode', tag: 'تحكم سريع', accent: '#0F2942' },
      { heading: 'معالجة ذكية للأخطاء', desc: 'توضيح سبب أي تعثر مع زر إعادة محاولة فوري بنقرة', tag: 'موثوقية عالية', accent: '#10B981' },
    ],
  },
  {
    file: 'screenshot-2-publisher.png',
    badge: 'محرك النشر والمعاينة الحية',
    title: 'انشر لكل المنصات بضغطة واحدة',
    subtitle: 'معاينة حية لشاشة الجوال قبل النشر مع عداد أحرف ذكي',
    cards: [
      { heading: 'قوائم ذكية وقوالب جاهزة', desc: 'اختر نوع المحتوى ونبرة السكربت ومقاس التصميم والوسوم', tag: 'تخصيص مرن', accent: '#0284C7' },
      { heading: 'معاينة الجوال الحية', desc: 'شاهد منشورك كما يظهر على YouTube وTikTok وInstagram', tag: 'معاينة فورية', accent: '#6366F1' },
      { heading: 'توافق كامل لأنواع المحتوى', desc: 'فيديو طويل، ريلز وشورتس، صور، كاروسيل، نصوص، وروابط', tag: 'نشر شامل', accent: '#0F2942' },
    ],
  },
  {
    file: 'screenshot-3-ai-studio.png',
    badge: 'استوديو الذكاء الاصطناعي',
    title: 'سكربت احترافي وصور مصغرة مبهرة',
    subtitle: 'مدعوم بـ Gemini API لتوليد السكربت والـ SEO والأغلفة العربية',
    cards: [
      { heading: 'كاتب السكربت والـ Hook', desc: 'جملة خطافية لأول 3 ثوانٍ + صلب الموضوع + CTA + مدة القراءة', tag: 'سكربت متكامل', accent: '#0284C7' },
      { heading: 'عناوين ووصف SEO ووسوم', desc: 'عناوين مخصصة لكل منصة وكلمات مفتاحية قابلة للنسخ والدمج', tag: 'انتشار أعلى', accent: '#10B981' },
      { heading: 'محرر الأغلفة 16:9 و 9:16 و 1:1', desc: 'نصوص عربية بارزة وتصدير PNG/JPG أو اعتماد فوري للناشر', tag: 'استوديو بصري', accent: '#6366F1' },
    ],
  },
  {
    file: 'screenshot-4-calendar.png',
    badge: 'تقويم الجدولة البصري',
    title: 'خطّط محتواك الشهري بوضوح تام',
    subtitle: 'تقويم تفاعلي ملوّن لمتابعة المنشور والمجدول وتعديل المواعيد',
    cards: [
      { heading: 'رؤية شهرية وقائمة زمنية', desc: 'تصفح منشورات كل يوم مع ألوان الحالة وأيقونات المنصات', tag: 'تنظيم بصري', accent: '#0F2942' },
      { heading: 'جدولة وتعديل فوري للموعد', desc: 'أنشئ منشوراً لأي يوم أو انشر المجدول فوراً بنقرة واحدة', tag: 'مرونة كاملة', accent: '#0284C7' },
      { heading: 'ربط آمن عبر OAuth 2.0', desc: 'إدارة مفاتيح API لكل منصة محلياً بأمان وخصوصية تامة', tag: 'حماية وأمان', accent: '#10B981' },
    ],
  },
];

for (const shot of screenshots) {
  renderSvgToPng(createScreenshotSvg(shot), 1080, path.join(PLAY_ASSETS, shot.file));
}
