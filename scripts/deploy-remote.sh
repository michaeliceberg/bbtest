#!/usr/bin/env bash
# Серверная часть деплоя ggege. Руками не запускать: её отправляет на сервер scripts/deploy.sh
# и выполняет в фоне (nohup setsid), поэтому обрыв ssh сборку не убивает.
# Трогает только pm2-процессы ggege и (по флагу) ggege-telegram-poller.
set -Eeuo pipefail

RUN_ID="$1"
FORCE="${2:-0}"
POLLER="${3:-0}"

APP_DIR="${APP_DIR:-/var/www/ggege}"
LOG_DIR="${LOG_DIR:-/var/log/ggege-deploy}"
LOCK_FILE="${LOCK_FILE:-/var/lock/ggege-deploy.lock}"
SITE_URL="${SITE_URL:-https://ggege.ru/}"
LOCK_WAIT="${LOCK_WAIT:-3600}"
BUILD_TIMEOUT="${BUILD_TIMEOUT:-1800}"
HEALTH_TRIES="${HEALTH_TRIES:-45}"
BUILD_DIR=.next-build # то же имя прописано в tsconfig.deploy.json
PREV_DIR=.next-prev
FAILED_DIR=.next-failed

echo $$ > "$LOG_DIR/$RUN_ID.pid"
trap 'code=$?; echo "$code" > "$LOG_DIR/$RUN_ID.status"; echo "=== конец, код $code ($(date "+%F %T"))"' EXIT

say() { echo "=== [$(date +%T)] $*"; }
die() { say "ОШИБКА: $*"; exit 1; }

pm2_status() {
    pm2 jlist 2>/dev/null | node -e '
        let s = ""; process.stdin.on("data", d => s += d).on("end", () => {
            const list = JSON.parse(s.slice(s.indexOf("[{")))
            console.log(list.find(p => p.name === process.argv[1])?.pm2_env.status ?? "нет")
        })' "$1" || echo "неизвестно"
}

# Сборка, запущенная в этой папке в обход скрипта (старым способом). Смотрим только на процессы node:
# shell-циклы вида `while pgrep -f 'next build'` содержат ту же строку, но сборкой не являются.
foreign_build() {
    local pid
    for pid in $(pgrep -f 'next build' || true); do
        [[ "$(readlink "/proc/$pid/cwd" 2>/dev/null)" == "$APP_DIR" ]] || continue
        [[ "$(basename "$(readlink "/proc/$pid/exe" 2>/dev/null)")" == node* ]] && return 0
    done
    return 1
}

# 200 и в HTML есть BUILD_ID — значит отвечает именно эта сборка.
healthy() {
    local build_id="$1" tries="$2" body code i
    body="$(mktemp)"
    for ((i = 1; i <= tries; i++)); do
        code="$(curl -s -m 10 -o "$body" -w '%{http_code}' "$SITE_URL" || true)"
        if [[ "$code" == 200 ]] && grep -qF -- "$build_id" "$body"; then
            rm -f "$body"
            say "$SITE_URL: HTTP 200, BUILD_ID $build_id"
            return 0
        fi
        sleep 2
    done
    rm -f "$body"
    say "$SITE_URL: HTTP ${code:-нет ответа}, сборка $build_id не подтверждена"
    return 1
}

cd "$APP_DIR"
say "запуск $RUN_ID"

exec 9> "$LOCK_FILE"
if ! flock -n 9; then
    say "идёт другой деплой, ждём очереди (до ${LOCK_WAIT}с)"
    flock -w "$LOCK_WAIT" 9 || die "не дождались блокировки $LOCK_FILE"
fi
say "блокировка получена"

waited=0
while foreign_build; do
    ((waited == 0)) && say "в $APP_DIR идёт сборка в обход скрипта, ждём"
    ((waited += 10))
    ((waited > LOCK_WAIT)) && die "чужая сборка не закончилась за ${LOCK_WAIT}с"
    sleep 10
done

asfalt_before="$(pm2_status asfalt-app)"
say "pm2 до деплоя:"
pm2 list 9>&-

deps_hash() { git rev-parse "HEAD:package.json" "HEAD:package-lock.json" 2>/dev/null | tr '\n' ' '; }
DEPS_STAMP=node_modules/.ggege-deps
[[ -f "$DEPS_STAMP" ]] || deps_hash > "$DEPS_STAMP"

# npm install на сервере переписывает package-lock.json, и это мешает pull.
git checkout -q -- package-lock.json 2>/dev/null || true
say "git pull"
git pull --ff-only origin main
commit="$(git rev-parse HEAD)"
say "коммит $(git log -1 --format='%h %s')"

if [[ "$FORCE" != 1 && "$(cat .next/DEPLOYED_COMMIT 2>/dev/null || true)" == "$commit" ]] \
    && healthy "$(cat .next/BUILD_ID)" 3; then
    say "этот коммит уже выложен и работает, сборка не нужна (пересобрать: --force)"
    exit 0
fi

if [[ "$(deps_hash)" != "$(cat "$DEPS_STAMP")" ]]; then
    say "изменились зависимости: npm install (меняет node_modules под работающим сайтом)"
    npm install --no-audit --no-fund
    git checkout -q -- package-lock.json
    deps_hash > "$DEPS_STAMP"
fi

say "сборка в $BUILD_DIR, сайт работает на старой .next"
rm -rf "$BUILD_DIR" "$FAILED_DIR"
mkdir -p "$BUILD_DIR"
[[ -d .next/cache ]] && cp -a .next/cache "$BUILD_DIR/cache"
if ! NEXT_DIST_DIR="$BUILD_DIR" timeout "$BUILD_TIMEOUT" npm run build; then
    rm -rf "$BUILD_DIR"
    die "сборка не удалась. Рестарта не было, сайт работает на прежней версии"
fi
[[ -s "$BUILD_DIR/BUILD_ID" ]] || die "после сборки нет $BUILD_DIR/BUILD_ID, рестарта не было"
build_id="$(cat "$BUILD_DIR/BUILD_ID")"
echo "$commit" > "$BUILD_DIR/DEPLOYED_COMMIT"

# Открытые у учеников вкладки ещё просят чанки прошлой сборки: переносим её файлы (только её
# собственные по списку, чтобы они не копились от деплоя к деплою).
(cd "$BUILD_DIR/static" && find . -type f) > "$BUILD_DIR/static-own.list"
if [[ -d .next/static ]]; then
    prev_list="$(mktemp)"
    if [[ -f .next/static-own.list ]]; then
        cp .next/static-own.list "$prev_list"
    else
        (cd .next/static && find . -type f) > "$prev_list"
    fi
    rsync -a --ignore-existing --files-from="$prev_list" .next/static/ "$BUILD_DIR/static/"
    rm -f "$prev_list"
fi

say "подмена .next и рестарт ggege"
trap '' HUP INT TERM
rm -rf "$PREV_DIR"
had_prev=0
if [[ -d .next ]]; then
    mv .next "$PREV_DIR"
    had_prev=1
fi
if ! mv "$BUILD_DIR" .next; then
    ((had_prev)) && mv "$PREV_DIR" .next
    die "не удалось подменить .next"
fi
restart_ok=1
pm2 restart ggege 9>&- || restart_ok=0

if ((!restart_ok)) || ! healthy "$build_id" "$HEALTH_TRIES"; then
    ((had_prev)) || die "новая сборка не отвечает, а откатываться не на что"
    say "новая сборка не отвечает, откат на прежнюю"
    mv .next "$FAILED_DIR"
    mv "$PREV_DIR" .next
    pm2 restart ggege 9>&-
    healthy "$(cat .next/BUILD_ID)" "$HEALTH_TRIES" || die "САЙТ ЛЕЖИТ даже после отката, смотрите pm2 logs ggege"
    die "деплой отменён, работает прежняя сборка. Неудачная лежит в $APP_DIR/$FAILED_DIR"
fi
rm -rf "$PREV_DIR/cache"

if [[ "$POLLER" == 1 ]]; then
    pm2 restart ggege-telegram-poller 9>&-
fi

say "pm2 после деплоя:"
pm2 list 9>&-
asfalt_after="$(pm2_status asfalt-app)"
say "asfalt-app: был $asfalt_before, сейчас $asfalt_after"
[[ "$asfalt_before" != online || "$asfalt_after" == online ]] \
    || die "asfalt-app перестал быть online. Ничего с ним не делайте, сообщите пользователю"

# Старые логи: оставляем 30 последних запусков.
(ls -1t "$LOG_DIR"/*.log | tail -n +31 | while read -r f; do rm -f "${f%.log}".{log,sh,pid,status}; done) || true
say "ГОТОВО: $(git log -1 --format=%h), BUILD_ID $build_id"
