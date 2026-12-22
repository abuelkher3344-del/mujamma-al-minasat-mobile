import { EmailMessageInput } from '../types';

/**
 * «إرسال رسالة إلى Gmail» — transport layer.
 *
 * Supported transports (picked automatically, best first):
 *  1. gmail_api — real send from the signed-in Google account (requires gmail.send consent).
 *  2. emailjs   — real send via EmailJS (service id + template id + public key).
 *  3. webhook   — POST JSON to your own backend / SMTP relay / n8n / Zapier endpoint.
 *  4. preview   — no keys yet: message is rendered + opens a prefilled Gmail compose window.
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(value: string): boolean {
  return EMAIL_RE.test(value.trim());
}

export function isGmailAddress(value: string): boolean {
  return /@(gmail|googlemail)\.com$/i.test(value.trim());
}

export function validateEmailMessage(msg: EmailMessageInput): string[] {
  const errors: string[] = [];
  if (!isValidEmail(msg.to)) errors.push('أدخل عنوان بريد إلكتروني صالحاً للمستلم.');
  if (!msg.subject.trim()) errors.push('عنوان الرسالة مطلوب.');
  if (msg.subject.length > 200) errors.push('عنوان الرسالة أطول من 200 حرف.');
  if (!msg.body.trim()) errors.push('نص الرسالة مطلوب.');
  return errors;
}

function utf8ToBase64(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function toBase64Url(base64: string): string {
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** Builds an RFC 2822 message with UTF-8 (Arabic-safe) subject and body. */
export function buildRawMime(msg: EmailMessageInput, from?: string): string {
  const headers = [
    from ? `From: ${from}` : '',
    `To: ${msg.to.trim()}`,
    `Subject: =?UTF-8?B?${utf8ToBase64(msg.subject.trim())}?=`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset="UTF-8"',
    'Content-Transfer-Encoding: base64',
  ].filter(Boolean);
  const bodyB64 = utf8ToBase64(msg.body).replace(/(.{76})/g, '$1\r\n');
  return toBase64Url(utf8ToBase64(`${headers.join('\r\n')}\r\n\r\n${bodyB64}`));
}

export async function sendViaGmailApi(accessToken: string, msg: EmailMessageInput, from?: string): Promise<string> {
  const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ raw: buildRawMime(msg, from) }),
  });
  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const data = (await res.json()) as { error?: { message?: string } };
      if (data.error?.message) detail = data.error.message;
    } catch {
      // keep HTTP status detail
    }
    throw new Error(`رفض Gmail API الإرسال: ${detail}`);
  }
  const data = (await res.json()) as { id?: string };
  return data.id ? `Gmail message id: ${data.id}` : 'تم الإرسال عبر Gmail API';
}

export interface EmailJsConfig {
  serviceId: string;
  templateId: string;
  publicKey: string;
}

export async function sendViaEmailJs(config: EmailJsConfig, msg: EmailMessageInput, fromName?: string): Promise<string> {
  const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      service_id: config.serviceId.trim(),
      template_id: config.templateId.trim(),
      user_id: config.publicKey.trim(),
      template_params: {
        to_email: msg.to.trim(),
        subject: msg.subject.trim(),
        message: msg.body,
        from_name: fromName ?? 'مجمع المنصات | Mujamma Al-Minasat',
      },
    }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`رفض EmailJS الإرسال (HTTP ${res.status}) ${text}`.trim());
  }
  return 'تم الإرسال عبر EmailJS';
}

export async function sendViaWebhook(url: string, msg: EmailMessageInput, fromEmail?: string): Promise<string> {
  if (!/^https:\/\//i.test(url.trim())) {
    throw new Error('رابط Webhook يجب أن يبدأ بـ https:// لحماية البيانات.');
  }
  const res = await fetch(url.trim(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      to: msg.to.trim(),
      subject: msg.subject.trim(),
      text: msg.body,
      from: fromEmail,
      source: 'mujamma-al-minasat',
    }),
  });
  if (!res.ok) throw new Error(`رفض خادم الإرسال الطلب (HTTP ${res.status}).`);
  return 'تم التسليم إلى خادم الإرسال (Webhook)';
}

export function buildGmailComposeUrl(msg: EmailMessageInput): string {
  const params = new URLSearchParams({
    view: 'cm',
    fs: '1',
    to: msg.to.trim(),
    su: msg.subject,
    body: msg.body,
  });
  return `https://mail.google.com/mail/?${params.toString()}`;
}

export function buildMailtoUrl(msg: EmailMessageInput): string {
  return `mailto:${encodeURIComponent(msg.to.trim())}?subject=${encodeURIComponent(msg.subject)}&body=${encodeURIComponent(msg.body)}`;
}

export function buildWelcomeEmail(name: string, to: string): EmailMessageInput {
  return {
    to,
    subject: 'مرحباً بك في مجمع المنصات | Welcome to Mujamma Al-Minasat',
    body: [
      `أهلاً ${name} 👋`,
      '',
      'تم تسجيل دخولك بنجاح إلى مجمع المنصات — منصتك الموحدة لإدارة النشر والرسائل والتحليلات والإعلانات عبر جميع الشبكات الاجتماعية.',
      '',
      '• النشر الموحد بنقرة واحدة على يوتيوب، ميتا، تيك توك، إكس، وغيرها',
      '• صندوق وارد موحد للرسائل والتعليقات مع ردود ذكية',
      '• تحليلات عميقة للنمو والجمهور والمحتوى',
      '',
      '— فريق مجمع المنصات | Mujamma Al-Minasat',
    ].join('\n'),
  };
}
