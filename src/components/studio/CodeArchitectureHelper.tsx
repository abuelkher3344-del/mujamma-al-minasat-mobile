import React, { useState } from 'react';
import { Check, Code2, Copy, Cpu, Database, Layers, Plug } from 'lucide-react';
import { useApp } from '../../context/appContextStore';

type BlueprintId = 'service' | 'types' | 'context' | 'webhook';

interface BlueprintDef {
  id: BlueprintId;
  title: string;
  fileHint: string;
  description: string;
  icon: React.ReactNode;
  code: string;
}

const BLUEPRINTS: BlueprintDef[] = [
  {
    id: 'service',
    title: 'خدمة ذكاء اصطناعي (AI Service)',
    fileHint: 'src/services/aiStudioService.ts',
    description: 'نموذج قياسي لإضافة دالة توليد جديدة باستخدام @google/genai مع بديل محلي آمن عند عدم توفر المفتاح.',
    icon: <Cpu className="h-4 w-4" />,
    code: `import { GoogleGenAI } from '@google/genai';

export async function generateCustomCopy(topic: string, apiKey?: string): Promise<string> {
  if (!apiKey?.trim()) {
    return \`مسودة سريعة حول: \${topic}\`;
  }
  const ai = new GoogleGenAI({ apiKey: apiKey.trim() });
  const res = await ai.interactions.create({
    model: 'gemini-4-hydrogen',
    input: \`اكتب محتوى تسويقي عربي احترافي حول: \${topic}\`,
    store: false,
  });
  return res.output_text ?? '';
}`,
  },
  {
    id: 'types',
    title: 'تعريف الأنواع (TypeScript Types)',
    fileHint: 'src/types/index.ts',
    description: 'توسيع واجهات المنصة لإضافة حقول أو أصول إبداعية جديدة مع أمان أنواع صارم (Strict Mode).',
    icon: <Code2 className="h-4 w-4" />,
    code: `export interface CreativeAssetItem {
  id: string;
  title: string;
  platform: PlatformId;
  ratio: AspectRatio;
  promptEn: string;
  imageDataUrl?: string;
  createdAt: string;
}`,
  },
  {
    id: 'context',
    title: 'ربط السياق والحالة (AppContext)',
    fileHint: 'src/context/AppContext.tsx',
    description: 'نمط ربط حالة جديدة وحفظها تلقائياً في LocalStorage ومشاركتها عبر useApp().',
    icon: <Layers className="h-4 w-4" />,
    code: `const [assets, setAssets] = useState<CreativeAssetItem[]>(() =>
  loadFromStorage('mujamma_assets', []),
);

useEffect(() => {
  saveToStorage('mujamma_assets', assets);
}, [assets]);`,
  },
  {
    id: 'webhook',
    title: 'ربط واجهات النشر والـ API',
    fileHint: 'src/services/platformEngine.ts',
    description: 'مثال قياسي لإرسال منشور مجدول أو حدث إشعار إلى Webhook خارجي أو بوابة نشر موحدة.',
    icon: <Plug className="h-4 w-4" />,
    code: `export async function dispatchWebhook(endpoint: string, payload: Record<string, unknown>) {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ source: 'mujamma-al-minasat', ...payload }),
  });
  if (!response.ok) throw new Error(\`Webhook HTTP \${response.status}\`);
  return response.json();
}`,
  },
];

export const CodeArchitectureHelper: React.FC = () => {
  const { hasGeminiKey, activeAccount, credentials, mode, addToast, setActiveTab } = useApp();
  const [selectedId, setSelectedId] = useState<BlueprintId>('service');
  const [copied, setCopied] = useState(false);

  const activeBlueprint = BLUEPRINTS.find((b) => b.id === selectedId) ?? BLUEPRINTS[0];

  const handleCopy = () => {
    void navigator.clipboard?.writeText(activeBlueprint.code).then(() => {
      setCopied(true);
      addToast({ type: 'success', title: `تم نسخ قالب ${activeBlueprint.title}` });
      window.setTimeout(() => setCopied(false), 1800);
    });
  };

  return (
    <div className="space-y-5">
      {/* Architecture Health Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="glass-panel rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-600 dark:text-slate-400">محرك Gemini AI</span>
            <Cpu className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          </div>
          <p className="font-heading mt-1.5 text-sm font-extrabold text-slate-900 dark:text-white">
            {hasGeminiKey ? 'مفتاح API مفعّل ومتصل' : 'وضع المحاكاة المحلي نشط'}
          </p>
          {!hasGeminiKey && (
            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className="mt-2 text-[11px] font-extrabold text-indigo-600 hover:underline dark:text-emerald-400"
            >
              إضافة مفتاح Gemini في الإعدادات ←
            </button>
          )}
        </div>

        <div className="glass-panel rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-600 dark:text-slate-400">وضع التشغيل والسياق</span>
            <Database className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <p className="font-heading mt-1.5 text-sm font-extrabold text-slate-900 dark:text-white">
            {mode === 'live' ? 'Live API Mode' : 'Demo Sandbox Mode'}
          </p>
          <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">
            الحساب النشط: {activeAccount.name} ({activeAccount.connectedPlatforms.length} منصات)
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-600 dark:text-slate-400">مفاتيح المنصات المربوطة</span>
            <Plug className="h-4 w-4 text-sky-600 dark:text-sky-400" />
          </div>
          <p className="font-heading mt-1.5 text-sm font-extrabold text-slate-900 dark:text-white">
            {Object.values(credentials).filter((v) => typeof v === 'string' && v.trim().length > 0).length} حقول مهيأة
          </p>
          <button
            type="button"
            onClick={() => setActiveTab('connections')}
            className="mt-2 text-[11px] font-extrabold text-indigo-600 hover:underline dark:text-emerald-400"
          >
            مراجعة حالة الربط ←
          </button>
        </div>
      </div>

      {/* Blueprints Explorer */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-2.5 lg:col-span-4">
          {BLUEPRINTS.map((bp) => {
            const active = bp.id === selectedId;
            return (
              <button
                key={bp.id}
                type="button"
                onClick={() => setSelectedId(bp.id)}
                className={`flex w-full items-start gap-3 rounded-2xl border p-3.5 text-right transition ${
                  active
                    ? 'border-indigo-500 bg-indigo-500/10 text-slate-900 shadow-sm dark:text-white'
                    : 'border-slate-200/80 bg-white/80 text-slate-700 hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300'
                }`}
              >
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-300">
                  {bp.icon}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold">{bp.title}</p>
                  <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400" dir="ltr">
                    {bp.fileHint}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="glass-panel rounded-3xl p-5 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-heading text-base font-extrabold text-slate-900 dark:text-white">
                {activeBlueprint.title}
              </h3>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                {activeBlueprint.description}
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="studio-gradient-btn inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'تم النسخ' : 'نسخ الكود'}</span>
            </button>
          </div>

          <pre
            dir="ltr"
            className="mt-4 overflow-x-auto rounded-2xl border border-slate-200/80 bg-slate-950 p-4 text-left text-xs leading-relaxed text-emerald-300 dark:border-slate-800"
          >
            <code>{activeBlueprint.code}</code>
          </pre>
        </div>
      </div>
    </div>
  );
};
