#!/usr/bin/env bash
# Безопасный деплой ggege. Запускается локально, после git push:
#   scripts/deploy.sh              выложить origin/main
#   scripts/deploy.sh --force      пересобрать, даже если этот коммит уже выложен
#   scripts/deploy.sh --poller     заодно перезапустить ggege-telegram-poller
#   scripts/deploy.sh --follow ID  снова подключиться к логу запуска (после обрыва связи)
# Вся работа на сервере — в scripts/deploy-remote.sh: общая блокировка (flock), сборка в фоне
# в отдельную папку, рестарт только после успешной сборки, проверка и откат.
set -euo pipefail

HOST="${DEPLOY_HOST:-root@168.222.192.167}"
LOG_DIR=/var/log/ggege-deploy
SSH=(ssh -o ConnectTimeout=20 -o ServerAliveInterval=15 -o ServerAliveCountMax=4 "$HOST")
cd "$(dirname "$0")/.."

FORCE=0
POLLER=0
RUN_ID=""
while (($#)); do
    case "$1" in
        --force) FORCE=1 ;;
        --poller) POLLER=1 ;;
        --follow) RUN_ID="${2:?нужен ID запуска}"; shift ;;
        *) echo "неизвестный аргумент: $1" >&2; exit 2 ;;
    esac
    shift
done

if [[ -z "$RUN_ID" ]]; then
    git fetch -q origin main
    ahead="$(git rev-list --count origin/main..HEAD)"
    if [[ "$ahead" != 0 ]]; then
        echo "Внимание: незапушенных коммитов: $ahead. На сервер уедет только origin/main."
    fi
    RUN_ID="$(date +%Y%m%d-%H%M%S)-$$-$RANDOM"
    "${SSH[@]}" "mkdir -p $LOG_DIR && cat > $LOG_DIR/$RUN_ID.sh || exit 1
        nohup setsid bash $LOG_DIR/$RUN_ID.sh $RUN_ID $FORCE $POLLER > $LOG_DIR/$RUN_ID.log 2>&1 < /dev/null &" \
        < scripts/deploy-remote.sh
    echo "Запуск $RUN_ID, лог на сервере: $LOG_DIR/$RUN_ID.log"
fi

F="$LOG_DIR/$RUN_ID"
from=1
for attempt in 1 2 3 4 5 6; do
    "${SSH[@]}" "[ -f $F.log ] || { echo 'нет такого запуска'; exit 1; }
        for i in \$(seq 50); do [ -s $F.pid ] && break; sleep 0.2; done
        tail -n $([[ $from == 1 ]] && echo +1 || echo 20) -f --pid=\$(cat $F.pid) $F.log" || true
    status="$("${SSH[@]}" "cat $F.status 2>/dev/null" || true)"
    if [[ -n "$status" ]]; then
        exit "$status"
    fi
    from=tail
    echo "Связь прервалась (попытка $attempt), деплой на сервере продолжается. Переподключаемся..."
    sleep 10
done
echo "Не удалось дождаться результата. Позже: scripts/deploy.sh --follow $RUN_ID" >&2
exit 1
