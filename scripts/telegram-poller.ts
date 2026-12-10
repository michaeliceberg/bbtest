// scripts/telegram-poller.ts
//
// Хостинг не может принимать входящие запросы от Telegram (webhook не
// доходит — проверено, блокировка на уровне сети), зато исходящие через
// Cloudflare-прокси работают. Поэтому вместо webhook держим постоянный
// long-polling: спрашиваем у Telegram "что нового?" с timeout=25 — он
// отвечает МГНОВЕННО, как только приходит сообщение, а не ждёт таймаут.
// Задержка ответа бота — доли секунды, как у обычного webhook.
//
// Каждое полученное обновление просто пересылаем на уже существующий
// /api/telegram/webhook (localhost, сеть тут ни при чём) — вся логика
// команд (/bind, /report и т.д.) остаётся в одном месте.
//
// Запускается отдельным pm2-процессом (не частью Next.js):
//   pm2 start "npx tsx scripts/telegram-poller.ts" --name ggege-telegram-poller

import 'dotenv/config';
import fs from 'fs';
import path from 'path';

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '';
const TELEGRAM_API_BASE = process.env.TELEGRAM_API_BASE || 'https://api.telegram.org';
const WEBHOOK_URL = 'http://localhost:3001/api/telegram/webhook';
const OFFSET_FILE = path.join(process.cwd(), 'scripts', '.telegram-offset.json');
const LONG_POLL_TIMEOUT_SEC = 25;
// Без своих таймаутов зависший запрос держит цикл минутами.
const REQUEST_TIMEOUT_MS = 15_000;
const POLL_REQUEST_TIMEOUT_MS = (LONG_POLL_TIMEOUT_SEC + 10) * 1000;
const WEBHOOK_TIMEOUT_MS = 30_000;
// Пауза после ошибки растёт 3с → 6с → 12с … до минуты.
const MIN_RETRY_MS = 3_000;
const MAX_RETRY_MS = 60_000;

const stamp = () => new Date().toISOString();
const log = (...args: unknown[]) => console.log(stamp(), ...args);
const logError = (...args: unknown[]) => console.error(stamp(), ...args);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Одна строка вместо стека. Токен бота есть в URL, поэтому вычищаем его из текста.
function describeError(err: unknown): string {
    const e = err as { name?: string; message?: string; cause?: { code?: string } };
    const text = [e?.name, e?.message, e?.cause?.code].filter(Boolean).join(' ') || String(err);
    return TELEGRAM_BOT_TOKEN ? text.split(TELEGRAM_BOT_TOKEN).join('<token>') : text;
}

// Ответ Telegram с ok: false. retry_after приходит при 429.
class TelegramError extends Error {
    constructor(
        readonly code: number,
        description: string,
        readonly retryAfterSec = 0,
    ) {
        super(`${code} ${description}`);
        this.name = 'TelegramError';
    }
}

async function callTelegram(method: string, timeoutMs: number) {
    const res = await fetch(`${TELEGRAM_API_BASE}/bot${TELEGRAM_BOT_TOKEN}/${method}`, {
        signal: AbortSignal.timeout(timeoutMs),
    });
    const data = await res.json();
    if (!data.ok) {
        throw new TelegramError(data.error_code, data.description, data.parameters?.retry_after);
    }
    return data;
}

function readOffset(): number {
    try {
        const raw = fs.readFileSync(OFFSET_FILE, 'utf-8');
        return JSON.parse(raw).offset ?? 0;
    } catch {
        return 0;
    }
}

function writeOffset(offset: number) {
    fs.writeFileSync(OFFSET_FILE, JSON.stringify({ offset }));
}

async function deleteWebhookIfSet() {
    const data = await callTelegram('deleteWebhook', REQUEST_TIMEOUT_MS);
    log('🔌 deleteWebhook:', data.description ?? 'ok');
}

async function pollOnce(offset: number): Promise<number> {
    const data = await callTelegram(
        `getUpdates?offset=${offset}&timeout=${LONG_POLL_TIMEOUT_SEC}`,
        POLL_REQUEST_TIMEOUT_MS,
    );

    let nextOffset = offset;
    for (const update of data.result) {
        log('📨 Обновление от Telegram:', update.update_id);
        try {
            await fetch(WEBHOOK_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(update),
                signal: AbortSignal.timeout(WEBHOOK_TIMEOUT_MS),
            });
        } catch (err) {
            logError('❌ Не удалось переслать на webhook:', describeError(err));
        }
        nextOffset = update.update_id + 1;
    }

    if (nextOffset !== offset) {
        writeOffset(nextOffset);
    }

    return nextOffset;
}

async function main() {
    log('🚀 Telegram long-poller запущен');

    let offset = readOffset();
    let webhookDeleted = false;
    let retryMs = MIN_RETRY_MS;
    let failures = 0;

    // Любая ошибка сети или Telegram остаётся внутри цикла: если процесс
    // завершится, pm2 тут же поднимет его заново, и так по кругу.
    while (true) {
        try {
            if (!webhookDeleted) {
                await deleteWebhookIfSet();
                webhookDeleted = true;
            }
            offset = await pollOnce(offset);
            if (failures > 0) log(`✅ Связь восстановлена после ошибок: ${failures}`);
            failures = 0;
            retryMs = MIN_RETRY_MS;
        } catch (err) {
            failures++;
            // 409: кто-то снова поставил webhook (или запущен второй поллер).
            if (err instanceof TelegramError && err.code === 409) webhookDeleted = false;
            const retryAfterMs = err instanceof TelegramError ? err.retryAfterSec * 1000 : 0;
            const pauseMs = Math.max(retryMs, retryAfterMs);
            logError(`❌ Ошибка опроса №${failures}, пауза ${pauseMs / 1000}с: ${describeError(err)}`);
            await sleep(pauseMs);
            retryMs = Math.min(retryMs * 2, MAX_RETRY_MS);
        }
    }
}

main();
