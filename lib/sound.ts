// lib/sound.ts
//
// Проигрыватель коротких звуковых эффектов (клики, барабан кейса, молнии).
//
// Основной путь — Web Audio API: preloadSound() заранее скачивает и
// РАСКОДИРУЕТ файл в AudioBuffer, и playSound() стартует его практически
// мгновенно. HTMLAudioElement.play() давал заметную задержку (0,1–0,3 с,
// в Safari на iPhone больше) — звук молнии отставал от анимации.
// Если буфер ещё не готов (не успел загрузиться) или Web Audio недоступен —
// фолбэк на закэшированный HTMLAudioElement, как раньше.
//
// AudioContext в браузерах стартует «приостановленным» до первого жеста
// пользователя — при первом касании/клике/клавише он возобновляется
// (unlockAudio), чтобы потом звуки, запущенные не прямо из обработчика клика
// (молния на 5 подряд, барабан после ответа), играли без блокировки.

const elementCache = new Map<string, HTMLAudioElement>()
const bufferCache = new Map<string, AudioBuffer>()
const loading = new Map<string, Promise<AudioBuffer | null>>()

let ctx: AudioContext | null = null

function getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null
    if (ctx) return ctx
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return null
    // iOS 17+: тип аудиосессии «воспроизведение» — иначе Web Audio на iPhone
    // молчит при включённом беззвучном режиме (а прежние <audio> играли).
    const nav = navigator as unknown as { audioSession?: { type: string } }
    if (nav.audioSession) {
        try {
            nav.audioSession.type = 'playback'
        } catch {
            /* нет поддержки — не критично */
        }
    }
    ctx = new Ctor()
    const unlock = () => {
        if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {})
    }
    // На iOS контекст надёжно разблокируется только в touchend/click — слушаем всё.
    ;['pointerdown', 'touchstart', 'touchend', 'click', 'keydown'].forEach((ev) =>
        window.addEventListener(ev, unlock, { passive: true }),
    )
    return ctx
}

function loadBuffer(src: string): Promise<AudioBuffer | null> {
    const existing = loading.get(src)
    if (existing) return existing
    const c = getContext()
    if (!c) return Promise.resolve(null)
    const p = fetch(src)
        .then((r) => r.arrayBuffer())
        .then(
            (data) =>
                // Промис-форма decodeAudioData есть не во всех старых Safari —
                // используем колбэк-форму, она работает везде.
                new Promise<AudioBuffer>((resolve, reject) => c.decodeAudioData(data, resolve, reject)),
        )
        .then((buf) => {
            bufferCache.set(src, buf)
            return buf
        })
        .catch(() => null)
    loading.set(src, p)
    return p
}

function playElement(src: string, volume: number) {
    let audio = elementCache.get(src)
    if (!audio) {
        audio = new Audio(src)
        elementCache.set(src, audio)
    }
    audio.volume = volume
    audio.currentTime = 0
    audio.play().catch(() => {})
}

export function playSound(src: string, volume = 1) {
    if (typeof window === 'undefined') return
    const c = getContext()
    const buf = bufferCache.get(src)
    if (c && buf) {
        if (c.state !== 'running') c.resume().catch(() => {})
        const node = c.createBufferSource()
        node.buffer = buf
        const gain = c.createGain()
        gain.gain.value = volume
        node.connect(gain).connect(c.destination)
        node.start()
        return
    }
    // Буфер ещё не готов — играем обычным способом и заодно грузим буфер
    // на следующий раз.
    playElement(src, volume)
    void loadBuffer(src)
}

// Заранее скачать и раскодировать звук, чтобы первый play() был мгновенным
// (звуки молний и барабана — при открытии урока тренажёра).
export function preloadSound(src: string) {
    if (typeof window === 'undefined') return
    void loadBuffer(src)
}

// Сыграть звук и узнать, когда он закончился (окна-мемы закрываются по концу
// звука). Возвращает stop() — остановить без вызова onEnded. Если звук не
// удалось запустить — onEnded вызывается сразу, чтобы окно не «зависло».
export function playSoundTracked(src: string, onEnded?: () => void, volume = 1): () => void {
    if (typeof window === 'undefined') return () => {}
    let stopped = false
    const done = () => {
        if (!stopped) onEnded?.()
    }
    const c = getContext()
    const buf = bufferCache.get(src)
    if (c && buf) {
        if (c.state !== 'running') c.resume().catch(() => {})
        const node = c.createBufferSource()
        node.buffer = buf
        const gain = c.createGain()
        gain.gain.value = volume
        node.connect(gain).connect(c.destination)
        node.onended = done
        node.start()
        return () => {
            stopped = true
            try {
                node.stop()
            } catch {
                /* уже остановлен */
            }
        }
    }
    const audio = new Audio(src)
    audio.volume = volume
    audio.onended = done
    audio.play().catch(done)
    void loadBuffer(src)
    return () => {
        stopped = true
        audio.onended = null
        audio.pause()
    }
}

// Общие звуки ответа — один источник правды для тренажёра, задачника и
// пошаговых разборов (*WALK).
export const WRONG_ANSWER_SOUND = '/snd-wrong-bonk.m4a'
// Тихий клик: промежуточные нажатия (выбрал вариант до «ответить», кнопка в формуле из кнопок)
export const JUST_CLICK_SOUND = '/snd-just-click.mp3'
// Верный ответ в пошаговых разборах (в обычном тренажёре — /correct.wav)
export const RIGHT_CLICK_SOUND = '/snd-right-bubble.mp3'
// Нажали кнопку перехода к следующей сцене разбора («Дальше», «Понял» и т.п.)
export const DONE_MINI_SOUND = '/snd-done-mini.mp3'
let lastRightClickAt = 0
export function playJustClick() { playSound(JUST_CLICK_SOUND, 0.3) }
export function playRightClick() { lastRightClickAt = Date.now(); playSound(RIGHT_CLICK_SOUND, 0.45) }
// Если только что прозвучал верный ответ — «сцена готова» чуть позже, чтобы звуки не слиплись.
export function playDoneMini() {
    const wait = Math.max(0, 380 - (Date.now() - lastRightClickAt))
    if (wait) setTimeout(() => playSound(DONE_MINI_SOUND, 0.6), wait)
    else playSound(DONE_MINI_SOUND, 0.6)
}
// Мягкий тихий клик (click-30 с ZapSplat) — любые нажатия внутри разбора (пока урок 514).
export const SOFT_CLICK_SOUND = '/snd-click-soft.wav'
export function playSoftClick() { playSound(SOFT_CLICK_SOUND, 0.3) }
export function preloadUiSounds() { [JUST_CLICK_SOUND, RIGHT_CLICK_SOUND, DONE_MINI_SOUND, SOFT_CLICK_SOUND].forEach(preloadSound) }
export const WIN_SOUND = '/snd-harp-win.mp3'
export const TEST_LOSE_SOUND = '/snd-harp-loose.mp3'
export const TEST_WIN_SOUND = '/snd-harp-trump-win.mp3'
export const CASE_PRIZE_SOUND = '/snd-unboxing-prize.mp3'
// Выпал гем из кейса — свой звук вместо общего «приз!».
export const GEM_DROP_SOUND = '/snd-gem-drop.mp3'
// Тост «Достижение разблокировано».
export const ACHIEVEMENT_SOUND = '/snd-achievement.mp3'
// Выпала пицца (кейс) или получена пицца за достижение.
export const PIZZA_DROP_SOUND = '/snd-pizza-1.mp3'
export const DDX_DROP_SOUND = '/snd-ddx.mp3' // выпал кусочек паззла абонемента DDX
// Выпали монеты из кейса.
export const COIN_DROP_SOUND = '/snd-drop-coins.mp3'
// Экран «Квесты дня»: заполнение прогресс-бара / «+1» над сундуком.
export const QUEST_SWOOSH_SOUND = '/snd-progress-water.mp3'
export const QUEST_DONE_SOUND = '/snd-plus1-appear2.mp3'
// «+1» долетел до плашки квест-поинтов (вместе с отскоком числа).
export const QUEST_LAND_SOUND = '/snd-progress-plus1-fall.mp3'
// Экран «Новый уровень!» (components/level-up-screen.tsx).
export const LEVEL_UP_SOUND = '/snd-lvlup.mp3'
// Сундук кейса падает сверху и приземляется (components/CaseReel.tsx).
export const CHEST_DROP_SOUND = '/snd-drop-chest.mp3'
// колокольчик со стойки ресторана: сет перешёл к новому блюду (zapsplat, reception bell «ding»)
export const SET_BELL_SOUND = '/snd-set-bell.mp3'
// Котик в ангаре: нажали — мурчит или мяукает (оригиналы WAV — public/sounds-originals/cat)
export const CAT_PURR_SOUND = '/cat-sounds/purr-1.m4a'
// Котик ест: три коротких кусочка настоящей записи (smartsound, нарезано из 3,6 с), играем тихо по одному
export const CAT_BITE_SOUNDS = ['/cat-sounds/bite-1.m4a', '/cat-sounds/bite-2.m4a', '/cat-sounds/bite-3.m4a']
export const CAT_MEW_SOUNDS = ['/cat-sounds/mew-1.m4a', '/cat-sounds/mew-2.m4a', '/cat-sounds/mew-3.m4a', '/cat-sounds/mew-4.m4a']
export const FRIDGE_OPEN_SOUND = '/snd-fridge-open.mp3' // холодильник котика открылся
export const FRIDGE_OPEN_VOLUME = 0.12 // очень тихо: звук резкий, ребёнок не должен пугаться
export const FRIDGE_SPARK_SOUND = '/snd-fridge-spark.mp3' // лампа холодильника мигнула: треск электричества (zapsplat)
export const FRIDGE_SPARK_VOLUME = 0.15 // тихо: повторяется, пока открыт холодильник
export const MICE_SIREN_SOUND = '/snd-siren-mouse.m4a' // мыши грабят сундук (zapsplat, оригинал public/sounds-originals/siren-mouse.mp3)
export const MICE_SIREN_VOLUME = 0.035 // очень тихо: прикольно, но не раздражает
export const KNOCK_GLASS_SOUND = '/snd-knock-glass.mp3' // Мигель стучит по стеклу экрана
// Гогот Команданте перед репликой в окне Сетометра: вырезан из начала озвученных фраз Мигеля, которые начинаются
// с [goose honk] (public/miguel-voice/<id>.mp3, первые ~0,25 с до паузы), 12 штук, 2026-11-07.
export const GOOSE_HONK_SOUNDS = Array.from({ length: 12 }, (_, i) => `/snd-goose-honk-${i + 1}.m4a`)
// Колокольчик сета звучит еле слышно — громкий звон раздражал
export const SET_BELL_VOLUME = 0.12
// Покупка за монеты или гемы: один из трёх «ударов» с ZapSplat, не тот же, что в прошлый раз
// (оригиналы — public/sounds-originals/shop-buy-N.mp3)
export const SHOP_BUY_SOUNDS = ['/snd-shop-buy-1.m4a', '/snd-shop-buy-2.m4a', '/snd-shop-buy-3.m4a']
let lastBuySound = -1
export function playBuySound() {
    let i = Math.floor(Math.random() * (SHOP_BUY_SOUNDS.length - (lastBuySound < 0 ? 0 : 1)))
    if (lastBuySound >= 0 && i >= lastBuySound) i += 1
    lastBuySound = i
    playSound(SHOP_BUY_SOUNDS[i], 0.45)
}
export function preloadBuySounds() { SHOP_BUY_SOUNDS.forEach(preloadSound) }
