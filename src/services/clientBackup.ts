import { CustomPlatformLink } from '../constants/platformLinks';
import {
  AccountProfile,
  AdCampaign,
  AppearancePrefs,
  AppMode,
  EmailLogEntry,
  HashtagSet,
  InboxThread,
  NotificationPrefs,
  PlatformId,
  PlatformSettings,
  PostRecord,
  PostTemplate,
  SmartLinkPage,
  ThemeMode,
  YouTubeVideo,
} from '../types';

export interface ClientWorkspaceData {
  accounts: AccountProfile[];
  activeAccountId: string;
  mode: AppMode;
  theme: ThemeMode;
  posts: PostRecord[];
  hashtagSets: HashtagSet[];
  templates: PostTemplate[];
  platformLinks: CustomPlatformLink[];
  platformLinksSource: 'demo' | 'custom';
  platformSettings: Record<PlatformId, PlatformSettings>;
  notificationPrefs: NotificationPrefs;
  appearance: AppearancePrefs;
  inboxThreads: InboxThread[];
  adCampaigns: AdCampaign[];
  smartLinkPage: SmartLinkPage;
  youtubeVideos: YouTubeVideo[];
  emailLogs: EmailLogEntry[];
  analyticsDemoEnabled?: boolean;
  publishWebhookUrl?: string;
}

export interface ClientWorkspaceSnapshot {
  format: 'mujamma-client-backup';
  schemaVersion: number;
  exportedAt: string;
  workspaceId: string;
  ownerEmail?: string;
  data: ClientWorkspaceData;
}

export interface EncryptedBackupEnvelope {
  format: 'mujamma-client-backup-encrypted';
  version: 1;
  algorithm: 'AES-256-GCM';
  kdf: 'PBKDF2-SHA256';
  iterations: number;
  salt: string;
  iv: string;
  ciphertext: string;
  exportedAt: string;
  ownerEmailHint?: string;
}

const PBKDF2_ITERATIONS = 150000;

function bytesToBase64(bytes: Uint8Array): string {
  const chunkSize = 0x2000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    for (let j = 0; j < slice.length; j++) {
      binary += String.fromCharCode(slice[j]);
    }
  }
  return btoa(binary);
}

function base64ToBytes(base64: string): Uint8Array<ArrayBuffer> {
  const binary = atob(base64);
  const buffer = new ArrayBuffer(binary.length);
  const view = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i++) {
    view[i] = binary.charCodeAt(i);
  }
  return view;
}

async function deriveAesKey(
  passphrase: string,
  salt: Uint8Array<ArrayBuffer>,
  iterations: number,
  usage: KeyUsage[],
): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const baseKey = await crypto.subtle.importKey(
    'raw',
    enc.encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey'],
  );

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    usage,
  );
}

export function serializePlainClientBackup(snapshot: ClientWorkspaceSnapshot): string {
  return JSON.stringify(snapshot, null, 2);
}

export async function encryptClientBackup(
  snapshot: ClientWorkspaceSnapshot,
  passphrase: string,
): Promise<string> {
  if (!crypto?.subtle) {
    throw new Error('المتصفح الحالي لا يدعم التشفير المحلي (Web Crypto API).');
  }

  const salt = new Uint8Array(new ArrayBuffer(16));
  const iv = new Uint8Array(new ArrayBuffer(12));
  crypto.getRandomValues(salt);
  crypto.getRandomValues(iv);

  const key = await deriveAesKey(passphrase, salt, PBKDF2_ITERATIONS, ['encrypt']);
  const encoded = new TextEncoder().encode(JSON.stringify(snapshot));
  const encryptedBuffer = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoded);

  const envelope: EncryptedBackupEnvelope = {
    format: 'mujamma-client-backup-encrypted',
    version: 1,
    algorithm: 'AES-256-GCM',
    kdf: 'PBKDF2-SHA256',
    iterations: PBKDF2_ITERATIONS,
    salt: bytesToBase64(salt),
    iv: bytesToBase64(iv),
    ciphertext: bytesToBase64(new Uint8Array(encryptedBuffer)),
    exportedAt: snapshot.exportedAt,
    ownerEmailHint: snapshot.ownerEmail ? maskEmailHint(snapshot.ownerEmail) : undefined,
  };

  return JSON.stringify(envelope, null, 2);
}

function maskEmailHint(email: string): string {
  const [local, domain] = email.split('@');
  if (!local || !domain) return '';
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}***@${domain}`;
}

export function isEncryptedBackupJson(rawText: string): boolean {
  try {
    const parsed = JSON.parse(rawText) as { format?: unknown };
    return parsed?.format === 'mujamma-client-backup-encrypted';
  } catch {
    return false;
  }
}

export async function parseOrDecryptClientBackup(
  rawText: string,
  passphrase?: string,
): Promise<{
  ok: boolean;
  snapshot?: ClientWorkspaceSnapshot;
  needsPassphrase?: boolean;
  message: string;
}> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return {
      ok: false,
      message: 'ملف النسخة الاحتياطية غير صالح (تنسيق JSON غير صحيح).',
    };
  }

  if (!parsed || typeof parsed !== 'object') {
    return {
      ok: false,
      message: 'محتوى ملف النسخة الاحتياطية غير مدعوم.',
    };
  }

  const record = parsed as Record<string, unknown>;

  if (record.format === 'mujamma-client-backup-encrypted') {
    if (!passphrase?.trim()) {
      return {
        ok: false,
        needsPassphrase: true,
        message: 'هذه النسخة مشفّرة (AES-256-GCM) — أدخل كلمة مرور فك التشفير للمتابعة.',
      };
    }

    try {
      const env = record as unknown as EncryptedBackupEnvelope;
      const salt = base64ToBytes(env.salt);
      const iv = base64ToBytes(env.iv);
      const ciphertext = base64ToBytes(env.ciphertext);
      const key = await deriveAesKey(passphrase, salt, env.iterations || PBKDF2_ITERATIONS, ['decrypt']);
      const decryptedBuffer = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ciphertext);
      const decryptedText = new TextDecoder().decode(decryptedBuffer);
      const snapshot = JSON.parse(decryptedText) as ClientWorkspaceSnapshot;

      if (snapshot.format !== 'mujamma-client-backup' || !snapshot.data) {
        return {
          ok: false,
          message: 'تم فك التشفير لكن بنية النسخة الداخلية غير مطابقة.',
        };
      }

      return {
        ok: true,
        snapshot,
        message: 'تم فك تشفير النسخة الاحتياطية واستعادتها داخل مساحتك الخاصة بنجاح.',
      };
    } catch {
      return {
        ok: false,
        needsPassphrase: true,
        message: 'كلمة مرور فك التشفير غير صحيحة أو أن الملف تالف.',
      };
    }
  }

  if (record.format === 'mujamma-client-backup' && record.data && typeof record.data === 'object') {
    return {
      ok: true,
      snapshot: record as unknown as ClientWorkspaceSnapshot,
      message: 'تمت قراءة النسخة الاحتياطية واستعادتها داخل مساحتك الخاصة بنجاح.',
    };
  }

  return {
    ok: false,
    message: 'هذا الملف ليس نسخة احتياطية صالحة من تطبيق مجمع المنصات.',
  };
}
