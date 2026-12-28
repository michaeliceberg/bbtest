// components/trainer-grade-tree.tsx
//
// Карта скиллов тренажёра: темы (t_unit) — вертикальный список карточек,
// все сразу доступны (темы друг от друга не зависят). Внутри темы —
// этапы (t_lesson, обычно 4), открывающиеся последовательно по мере
// тренировки именно этой темы.
//
// Раньше здесь ещё был переключатель класса (9/10/11) поверх тем — с
// переходом на модель "класс = отдельный t_course, а не t_unit внутри
// одного трейнера" переключатель класса больше не нужен НА ЭТОМ уровне:
// выбор класса происходит выше, на уровне выбора самого t_course.

'use client';

import { COZY, COZY_WOOD_TILE, type UiTheme } from '@/lib/cozyTheme';
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Egg, Shield, Sword, Crown, Gift, Dumbbell, Footprints, Rocket, Flame, Target, Trophy, Pencil, Lock, ChevronDown, ChevronRight, BookOpen, Baby, Swords, Star } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { TrainerStageLink } from './trainer-stage-link';
import { ProBadge } from './pro-badge';
import { PathRail } from './path-rail';
import { GooseTracks, gooseWalkSeconds } from './goose-tracks';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
// Lottie грузится через общую обёртку (JSON — по URL, не в бандле)

import { GGEGE_PALETTE, getUnitButtonColor, LOCKED_BUTTON_COLOR, LOCKED_BUTTON_BOTTOM_COLOR } from '@/src/constants/lessonButtonColors';
import { CircularProgressbarWithChildren } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
import { getBossRank } from '@/lib/bossRank';
import { HalfCircleHero, HERO_HALF_CIRCLE, HERO_HALF_CIRCLE_TITLE } from './unit-hero-half-circle';
import { isReviewStage, isMythicStage } from '@/lib/trainerStageFlags';
import { TrainerPet, pickCheer } from './trainer-pet';
import { MAP_LABEL } from './lesson-map-labels';
import { BurnLottie } from './burn-lottie';
import { PathDecoration, PathProp, PathArch, DECOR_VARIANTS, PROP_KINDS, PROP_SCALE, type PropKind } from './path-decor';
import { useTrainerNavStore } from '@/store/use-trainer-nav-store';
import { NAV_SHEET_CLASS, NAV_ITEM_PRESS, NavMedal } from '@/components/nav-sheet-ui';
import { EgeTrailMenu, MenuModeToggle } from '@/components/ege-trail-menu';
import { UnitEgeKey } from '@/components/ege-task-grid';
import { TopicBannerArt, hasBannerArt } from '@/components/topic-banner-art';
import { UnitSheetCoursePicker, type PickerCourse } from '@/components/unit-sheet-course-picker';
import { useParallaxThemeStore, themeForSection } from '@/store/use-parallax-theme-store';

// Больше разнообразия по прямой просьбе пользователя ("яйцо щит меч —
// хочется большее количество разных иконок, чтобы было интереснее") —
// цикл теперь на 10 значков вместо 4, повторяется только на действительно
// длинных темах (>10 этапов, редкость).
const lessonsWord = (n: number) => { const m10 = n % 10, m100 = n % 100; return `${n} ${m10 === 1 && m100 !== 11 ? 'урок' : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? 'урока' : 'уроков'}`; };

const LessonsPill = ({ n, small = false }: { n: number; small?: boolean }) => (
    <span className={cn('whitespace-nowrap font-extrabold tracking-normal text-[#8596A0]', small ? 'text-[12px]' : 'text-[13px]')}>{lessonsWord(n)}</span>
);

const STAGE_ICONS = [Egg, Shield, Sword, Crown, Dumbbell, Footprints, Rocket, Flame, Target, Trophy];

// Один из промежуточных (не боссовских) этапов темы — "сундук" вместо
// обычной иконки, с мигающей золотой подсветкой. Пройти его — отдельная
// небольшая награда (см. awardChestReward/ChestBonusPanel в TQUIZ.tsx),
// сверх обычного прогресса. Позиция — середина списка этапов, чисто по
// индексу (без новых полей в БД, тот же принцип конвенции "по позиции",
// что уже применяется у STAGE_ICONS/isReviewStage рядом).
// 90%, как у последовательной разблокировки уроков в юните, для одного
// короткого круга (3-6 вопросов) на этап оказалось слишком жёстко —
// один неверный ответ уже не даёт пройти дальше. Порог ниже.
const UNLOCK_THRESHOLD = 50;

// Этапов на тему может стать больше 4 (обсуждалось — вплоть до 8) — в
// один горизонтальный ряд столько не влезает, особенно на телефоне.
// Поэтому ряды по COLUMNS_PER_ROW штук, "змейкой" — чётный ряд (0, 2, ...)
// слева направо, нечётный — справа налево, с коротким вертикальным
// соединителем на том краю, где заканчивается предыдущий ряд.
const COLUMNS_PER_ROW = 4;

// Цвета "премиального done" — те же значения, что заданы в inline-style
// ниже, вынесены в константы, т.к. теперь используются в двух местах
// (обычный статичный рендер + анимированный crossfade при reveal).
import { hexToRgba } from '@/src/constants/lessonButtonColors';
import Lottie from '@/components/lottie-player'
import { LessonShareContext, MapLessonShare, type LessonShareInfo } from '@/components/lesson-share-button'
type GroupAccent = { button: string; bottom: string };
// Цвета блоков/тем по кругу из общей палитры ggege (CLAUDE.md).
const GROUP_ACCENTS: GroupAccent[] = [GGEGE_PALETTE.blue];
const EGE_BLOCK_ACCENT: GroupAccent = { button: '#FFC800', bottom: '#B57A00' };

// Стикер с номером юнита: у каждого следующего юнита свой цвет палитры (без оранжевого — он «внимание»).
const UNIT_NUMBER_COLORS = [GGEGE_PALETTE.blue, GGEGE_PALETTE.green, GGEGE_PALETTE.purple, GGEGE_PALETTE.raspberry, GGEGE_PALETTE.teal];
const UnitNumberSticker = ({ n, size = 'md' }: { n: number; size?: 'md' | 'lg' }) => {
    const c = UNIT_NUMBER_COLORS[(n - 1) % UNIT_NUMBER_COLORS.length];
    return (
        <span
            className={`flex-shrink-0 inline-flex items-center justify-center rounded-lg font-black ${size === 'lg' ? 'w-8 h-8 text-lg' : 'w-6 h-6 text-sm'}`}
            style={{ color: c.button, backgroundColor: hexToRgba(c.button, 0.18), border: `2px solid ${c.button}`, boxShadow: `0 2px 0 ${c.bottom}` }}
        >{n}</span>
    );
};
const mixWithWhite = (hex: string, k: number): string => {
    const n = parseInt(hex.slice(1), 16);
    const mix = (c: number) => Math.round(c + (255 - c) * k);
    return `rgb(${mix((n >> 16) & 255)}, ${mix((n >> 8) & 255)}, ${mix(n & 255)})`;
};
// Приглушённая версия цвета юнита для игрового стиля: смешиваем с фоном карточки
// (#1A252B), чтобы карточки с плитками уроков не «светили» так ярко.
const MUTE_BASE = 0x1a252b;
const MUTE_K = 0.62;
const muteColor = (hex: string): string => {
    const n = parseInt(hex.slice(1), 16);
    const mix = (c: number, b: number) => Math.round(b + (c - b) * MUTE_K);
    const r = mix((n >> 16) & 255, (MUTE_BASE >> 16) & 255);
    const g = mix((n >> 8) & 255, (MUTE_BASE >> 8) & 255);
    const bl = mix(n & 255, MUTE_BASE & 255);
    return `#${((r << 16) | (g << 8) | bl).toString(16).padStart(6, '0')}`;
};
// Цвет следов гуся: ближе к фону карты, чтобы тропинка не рябила, но читалась.
const TRACK_BG = 0x161F23;
const trackTone = (hex: string, k = 0.5): string => {
    const n = parseInt(hex.slice(1), 16);
    const mix = (c: number, b: number) => Math.round(b + (c - b) * k);
    const r = mix((n >> 16) & 255, (TRACK_BG >> 16) & 255);
    const g = mix((n >> 8) & 255, (TRACK_BG >> 8) & 255);
    const bl = mix(n & 255, TRACK_BG & 255);
    return `#${((r << 16) | (g << 8) | bl).toString(16).padStart(6, '0')}`;
};
const TRACK_LOCKED = '#38444C';
// Юниты, переименованные на карте, но с прежним названием темы в справочнике.
const REFERENCE_ALIAS: Record<string, string> = { '8 свойств логарифмов': 'Логарифмы' };
const DONE_GRADIENT = 'linear-gradient(135deg, #7C3AED 0%, #C026D3 100%)';
const DONE_BORDER = '#C4B5FD';
const DONE_GLOW = '0 0 12px -2px rgba(167, 139, 250, 0.55)';
const DONE_ICON_COLOR = 'var(--tg-done-icon)';
// Лёгкий «металлический» объём плиток (как у кнопок экранов кейсов/квестов):
// светлая кромка сверху и тёмный край снизу. Убрать — пустая строка.
const TILE_SHEEN = 'inset 0 1px 0 rgba(255,255,255,0.12), inset 0 -3px 0 rgba(0,0,0,0.26)';
const UNLOCKED_BORDER = '#4897D1';
const UNLOCKED_BG = 'var(--tg-unlocked-bg)';
const LOCKED_BORDER = 'var(--tg-locked)';
const LOCKED_ICON_COLOR = 'var(--tg-locked-icon)';
// Премиальный золотой фон для этапов-разборов "по шагам" (isStepByStep) —
// по прямой просьбе пользователя ("фон золотым, иконку белой, чтобы лучше
// отличалось от остальных tlessons") красится сам квадратик, а не только
// иконка книги внутри — во ВСЕХ состояниях, где этап вообще виден цветом
// (unlocked/done), поверх обычной сине-фиолетовой пары UNLOCKED_BG/
// DONE_GRADIENT. Locked-состояние — приглушённая золотая рамка (не
// сплошная серая LOCKED_BORDER) — тот же принцип, что уже даёт увидеть
// ТИП этапа (сундук/босс) даже до разблокировки, просто тусклым.
// Приглушено по прямой просьбе пользователя ("слишком слепит") — тот же
// металлический принцип (тёмный→светлый→тёмный по диагонали), но и
// светлая точка градиента, и рамка, и свечение заметно темнее/тусклее
// исходной ярко-жёлтой версии.
const STEPBYSTEP_GRADIENT = 'linear-gradient(135deg, #8A6A1E 0%, #C9A544 50%, #8A6A1E 100%)';
const STEPBYSTEP_BORDER = '#D9BC72';
const STEPBYSTEP_GLOW = '0 0 10px -2px rgba(201, 165, 68, 0.4)';
const STEPBYSTEP_ICON_COLOR = '#FFFFFF';
const STEPBYSTEP_LOCKED_BORDER = 'rgba(201, 165, 68, 0.3)';
// Цвет подсказки "сюда нажать дальше" (см. RippleGlow ниже) — намеренно
// отдельный, третий акцент, не пересекающийся ни с violet "done", ни с
// gold "chest", ни с обычной синей рамкой разблокированного этапа.
const FRONTIER_RING_COLOR = 'var(--tg-frontier)';

// Тень под подписями этапов: читаются поверх параллакс-фона (выбрано на /test-stage-labels, вариант «Тень»).
const LABEL_SHADOW = '0 1px 2px rgba(0,0,0,0.9), 0 0 10px rgba(0,0,0,0.8)';

// Арки, реквизит и анимированные декорации на тропинке карты (components/path-decor.tsx).
// Выключены, пока фон — параллакс-«мир» с рисунками (иначе картинок слишком много). Вернуть — true.
const SHOW_PATH_DECOR = false;

export type SkillStage = {
    id: number;
    percentage: number;
    title: string;
    // Точечная доп. блокировка ПОВЕРХ обычной последовательной
    // разблокировки внутри своего юнита (см. t_lessons.extraUnlockAfterTUnitId
    // в db/schema.ts) — например, этап 8 "Тригонометрической окружности"
    // ждёт не только этап 7 своего же юнита, но и юнит "Таблица 30,45,60"
    // целиком. extraLockedPrereqTitle — название юнита-предка, для
    // сообщения на карточке.
    extraLocked?: boolean;
    extraLockedPrereqTitle?: string | null;
    // Этап целиком — интерактивный разбор "по шагам" (SINWALK/LOGWALK/
    // LOGDEFWALK, см. lib/trainerStageFlags.ts) — золотая иконка книги
    // вместо обычной цикличной, по прямой просьбе пользователя, чтобы
    // такие уроки сильно выделялись на карте скиллов.
    isStepByStep?: boolean;
    // Подпись под плиткой (t_lessons.badge), 1–2 строки через \n.
    badge?: string | null;
    // Часть ЕГЭ (t_lessons.ege_part): 1 — «База», 2 — «Часть 2», плашка рядом с «Урок».
    egePart?: number | null;
    isBossExam?: boolean;
    bossWins?: number;
    // Урок только по подписке PRO: плашка PRO, ссылка ведёт на /pro.
    proLocked?: boolean;
};

// Плашка части ЕГЭ рядом с «Урок»: база — малыш, вторая часть — мечи (сложный уровень).
const EgePartPill = ({ part, dim }: { part?: number | null; dim?: boolean }) => {
    // «База» на карте не показываем (меньше слов); оставляем только «Часть 2»
    if (part !== 2) return null
    const two = true
    const c = two ? '#FF6B8A' : '#8FD3A8'
    const Icon = two ? Swords : Baby
    return (
        <div className={cn("shrink-0 whitespace-nowrap inline-flex items-center gap-1 px-2 py-[3px] rounded-full border text-[11px] font-black uppercase tracking-[0.06em] leading-none", dim && "opacity-40")}
            style={{ borderColor: `${c}99`, backgroundColor: `${c}1F`, color: c }}>
            <Icon className="w-3.5 h-3.5" />
            <span>{two ? 'Часть 2' : 'База'}</span>
        </div>
    )
}

// Плашка «Реальный ЕГЭ 2026»: разбор реального задания прошлых экзаменов (t_lessons.badge)
export const REAL_EXAM_BADGE = 'Реальный ЕГЭ 2026'
const RealExamPill = ({ dim }: { dim?: boolean }) => (
    <div className={cn("shrink-0 whitespace-nowrap inline-flex items-center gap-1 px-2 py-[3px] rounded-full border text-[11px] font-black uppercase tracking-[0.06em] leading-none", dim && "opacity-40")}
        style={{ borderColor: '#F2C35B99', backgroundColor: '#F2C35B26', color: '#F2C35B' }}>
        <Star className="w-3.5 h-3.5" />
        <span>{REAL_EXAM_BADGE}</span>
    </div>
)

export type SkillTopic = {
    id: number;
    title: string;
    percentage: number;
    stages: SkillStage[];
    // Межюнитная блокировка ВСЕЙ темы целиком (см. t_units.unlockAfterTUnitId
    // в db/schema.ts) — тема недоступна, пока в теме-предке не набрано 100%
    // (см. GetTUnitCompletionPercent) по нужному диапазону этапов.
    locked?: boolean;
    lockPrereqTitle?: string | null;
    // true — предок нужен не целиком, только первые его этапы
    // (unlockAfterLessonOrder задан); false/undefined — предок целиком.
    lockPrereqPartial?: boolean;
    // Тема участвует в видимой межюнитной цепочке (сама от кого-то зависит
    // ИЛИ кто-то зависит от неё) — используется только для визуальной
    // группировки соседних карточек в одну рамку, на логику разблокировки
    // не влияет.
    chainLinked?: boolean;
    blockTitle?: string | null;
    // Картинка-характеристика темы (t_units.image_src) — баннер сверху карточки.
    imageSrc?: string | null;
    isLastActive?: boolean;
    // Номера заданий ЕГЭ, к которым готовит тема (ege_task_links kind='t_unit').
    egeTasks?: number[];
};

interface Props {
    topics: SkillTopic[];
    // Админ видит все этапы разблокированными, без последовательного
    // прохождения — по прямой просьбе пользователя ("чтобы не надо было
    // последовательно все проходить"), тот же принцип, что уже применён
    // для юнитов основного курса (app/(main)/learn/unit.tsx).
    isAdmin?: boolean;
    // Стиль оформления: игровой (по умолчанию) или тёплый «cozy».
    theme?: UiTheme;
    // Открыт только этот таб (название темы/блока), остальные видны, но
    // заблокированы (просьба пользователя: в «ЕГЭ Физика» пока только Электродинамика).
    onlyActiveGroup?: string[];
    // Простой вид /trainer: без процентов у темы.
    simple?: boolean;
    // Данные питомца (простой вид): он стоит у текущей точки дорожки.
    petProps?: { streak: number; hasExtendedToday: boolean; setDone: boolean; away?: boolean; dayKey: number; poseKey?: number };
    // Выбор курса сверху шторки «Юниты» (components/unit-sheet-course-picker.tsx).
    coursePicker?: { courses: PickerCourse[]; activeCourseId: number };
    // Ссылки-приглашения на пошаговые уроки (кнопка «поделиться» у плитки).
    shareInfo?: LessonShareInfo | null;
}

// Цвета карты в двух стилях — через CSS-переменные на корне карты, чтобы
// вложенные компоненты (иконки, подсказки) не таскали проп стиля.
const TREE_VARS: Record<UiTheme, React.CSSProperties> = {
    metal: {
        '--tg-unlocked-bg': '#232F35',
        '--tg-locked': '#3A464E',
        '--tg-locked-icon': '#56646C',
        '--tg-done-icon': '#F5F0FF',
        '--tg-frontier': '#2DD4BF',
    } as React.CSSProperties,
    cozy: {
        '--tg-unlocked-bg': '#3A342D',
        '--tg-locked': '#4A433B',
        '--tg-locked-icon': '#6B645B',
        '--tg-done-icon': '#FFF1DC',
        '--tg-frontier': '#7CC456',
    } as React.CSSProperties,
}
// Акцент юнитов в тёплом стиле — медовый.
const COZY_TREE_ACCENT: GroupAccent = { button: '#F2C35B', bottom: '#B8862E' };

const chunkStages = (stages: SkillStage[], size: number): SkillStage[][] => {
    const rows: SkillStage[][] = [];
    for (let i = 0; i < stages.length; i += size) {
        rows.push(stages.slice(i, i + size));
    }
    return rows;
};

// Сама иконка этапа (яйцо/щит/меч/корона/... или 👹 для босса, 🎁 для
// сундука) — вынесена в функцию, чтобы не дублировать JSX в трёх разных
// визуальных состояниях одного и того же квадратика (locked / unlocked-
// not-done / done). Сундук — отдельная ветка ПЕРЕД боссом: мегасундук
// (isChest не выставляется на боссовском этапе, см. вычисление ниже)
// сюда не попадает — тот остаётся 👹, просто с более нарядной подсветкой
// вокруг квадратика (см. ChestGlow).
const SkullIcon = ({ dim, hue = 0 }: { dim?: boolean; hue?: number }) => (
    // горящая голова демона (burn-boss) вместо прежнего горящего черепа; hue — оттенок по рангу босса
    <BurnLottie kind="boss" dim={dim} className="w-10 h-10" style={hue && !dim ? { filter: `hue-rotate(${hue}deg)` } : undefined} />
)

const StageIcon = ({
    accent = '#EF9F27',
    isBoss,
    isBossExam = false,
    skullHue = 0,
    isMythic = false,
    isChest = false,
    isStepByStep = false,
    stepNumber = null,
    Icon,
    color,
    dim = false,
}: {
    accent?: string;
    isBoss: boolean;
    isBossExam?: boolean;
    skullHue?: number;
    isMythic?: boolean;
    isChest?: boolean;
    isStepByStep?: boolean;
    // Порядковый номер урока-разбора СРЕДИ ДРУГИХ степбайстеп-этапов
    // этой же темы (1, 2, 3...) — по прямой просьбе пользователя
    // ("подряд несколько lessons stepbystep, у них одинаковые иконки
    // книжки... хочется дать понять что это урок и что у него есть
    // номер"), т.к. золотая книга сама по себе не различает соседние
    // LOGWALK/LOGSUBWALK/LOGPOWWALK/... этапы между собой. null — этап
    // не степбайстеп, бейдж не рисуется вовсе.
    stepNumber?: number | null;
    Icon: typeof Egg;
    color: string;
    dim?: boolean;
}) => (
    isStepByStep
        // Белая книга на золотом фоне квадратика (см. STEPBYSTEP_GRADIENT
        // выше) — интерактивный разбор "по шагам", отдельный визуальный
        // акцент, приоритетнее сундука/босса (по прямой просьбе
        // пользователя, "особую иконку которая сильно выделяется" — а
        // затем "фон золотым, иконку белой... премиально"). Номер —
        // маленький "корешок книги"-бейдж В УГЛУ (не замена символа книги
        // целиком — пользователь явно хотел сохранить читаемость "это
        // урок", просто добавить порядок), тёмно-коричневый на золотой
        // окантовке, тот же принцип контраста, что уже у BossGiftBadge
        // ниже (тёмная иконка на светлом фоне бейджа).
        ? (
            <span className="relative inline-flex">
                <BookOpen className={`w-4 h-4 transition-[filter,opacity] duration-300 ${dim ? 'grayscale opacity-60' : ''}`} style={{ color: '#FFFFFF' }} fill="#FFFFFF" fillOpacity={dim ? 0 : 0.3} />
                {stepNumber != null && (
                    <span
                        className={`absolute -bottom-1.5 -right-1.5 min-w-[13px] h-[13px] px-0.5 rounded-full flex items-center justify-center text-[9px] font-black leading-none transition-[filter,opacity] duration-300 ${dim ? 'grayscale opacity-60' : ''}`}
                        style={{ backgroundColor: '#0F171A', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.7)' }}
                    >
                        {stepNumber}
                    </span>
                )}
            </span>
        )
        : isBossExam
            ? <SkullIcon dim={dim} hue={skullHue} />
        : isMythic
            ? <img src="/chests/myth0001.svg" alt="" className={`w-6 h-6 transition-[filter,opacity] duration-300 ${dim ? 'grayscale opacity-50' : ''}`} />
        : isBoss
                ? <span className={`text-base leading-none transition-[filter,opacity] duration-300 ${dim ? 'grayscale opacity-50' : ''}`}>👹</span>
                : <Icon className="w-4 h-4 transition-colors duration-300" style={{ color }} />
);

const BossGiftBadge = ({ color = '#EF9F27' }: { color?: string }) => (
    <span
        className="absolute -top-2 -right-2 w-4 h-4 rounded flex items-center justify-center"
        style={{ backgroundColor: color }}
    >
        <Gift className="w-2.5 h-2.5" style={{ color: '#412402' }} />
    </span>
);


// «Дорожка» (простой вид): этапы темы идут вертикальным путём с лёгким
// изгибом — крупные плитки на волнистой линии, сундуки/босс на нём же,
// питомец стоит рядом с текущей (первой непройденной) точкой. Все размеры
// заданы в долях холста PATH_W×H (проценты) — дорожка одинаково выглядит
// на любой ширине экрана. Reveal-анимация «только что прошёл» здесь не играет.
const PATH_W = 320;
const PET_MIN_X = 205; // левее кружок оставляет гусю слишком мало места слева
const PATH_ROW = 140;
const PATH_PAD = 52;

const mulberry32 = (seed: number) => () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const clampNum = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export const StagePath = ({
    topic, accent, cozy, isAdmin, frontierIdx, stepNums, doneGradient, doneBorder, doneGlow, pet,
    revealId = null, revealWalk = false, revealRef, cheerPet, petRow,
}: {
    cheerPet?: (cheer: { src: string; text: string }, walk: { walking: boolean; arrived: boolean; flip: boolean; side: 'top' | 'left' | 'right' }) => React.ReactNode;
    // Только что пройденный этап: гусь «идёт» от него к следующему (следы появляются по очереди).
    revealId?: number | null;
    revealWalk?: boolean;
    revealRef?: React.Ref<HTMLDivElement>;
    petRow?: React.ReactNode;
    topic: SkillTopic;
    accent: GroupAccent;
    cozy: boolean;
    isAdmin: boolean;
    frontierIdx: number;
    stepNums: (number | null)[];
    doneGradient: string;
    doneBorder: string;
    doneGlow: string;
    pet: React.ReactNode;
}) => {
    const n = topic.stages.length;
    // У каждого юнита своя извилистая дорожка: форма зависит от id темы (стабильна между
    // заходами), но у разных тем разная — разные частоты/фазы, дрожание точек и «крутизна» кривых.
    const rnd = mulberry32(topic.id * 7919 + 13);
    const f1 = 0.7 + rnd() * 0.9, f2 = 1.6 + rnd() * 1.4, p1 = rnd() * 6.28, p2 = rnd() * 6.28;
    const X_MIN = 50, X_MAX = 160;
    const xs = topic.stages.map((_, i) => {
        const wave = 0.62 * Math.sin(i * f1 + p1) + 0.38 * Math.sin(i * f2 + p2);
        return clampNum((X_MIN + X_MAX) / 2 + wave * 74 + (rnd() - 0.5) * 26, X_MIN, X_MAX);
    });
    // Декорации: по одной на ~3 этапа (минимум одна, если этапов ≥ 3), в промежутках между кнопками.
    // Промежуток под питомцем пропускаем. Между подписями соседних уроков места мало, поэтому
    // в промежутках с декорацией расстояние между кнопками увеличиваем.
    const DECOR_EXTRA = 64;
    const decorGaps: number[] = [];
    if (SHOW_PATH_DECOR && n >= 3 && DECOR_VARIANTS.length > 0) {
        const want = Math.max(1, Math.floor(n / 3));
        const free = Array.from({ length: n - 1 }, (_, i) => i).filter((i) => i !== frontierIdx);
        for (let k = 0; k < want && free.length; k++) decorGaps.push(free.splice(Math.floor(rnd() * free.length), 1)[0]);
    }
    // Каменная арка — одна на юнит (от четырёх этапов), в свободном промежутке; тропинка проходит под ней.
    let archGap = -1;
    if (SHOW_PATH_DECOR && n >= 4) {
        const free = Array.from({ length: n - 1 }, (_, i) => i).filter((i) => i !== frontierIdx && !decorGaps.includes(i));
        if (free.length) archGap = free[Math.floor(rnd() * free.length)];
    }
    const ys: number[] = [];
    topic.stages.forEach((_, i) => {
        ys.push(i === 0 ? PATH_PAD : ys[i - 1] + PATH_ROW + (decorGaps.includes(i - 1) ? DECOR_EXTRA : i - 1 === archGap ? 40 : 0) + (rnd() - 0.5) * 20);
    });
    const pts = xs.map((x, i) => ({ x, y: ys[i] }));
    // Гусь стоит слева от кружка (справа — названия уроков). Берём ряд рядом с текущим уроком, где кружок правее всего,
    // — там слева больше места, и гусь встаёт на высоте этого кружка.
    const petIdx = frontierIdx < 0 ? -1 : [frontierIdx - 1, frontierIdx, frontierIdx + 1]
        .filter((k) => k >= 0 && k < n)
        .reduce((best, k) => (pts[k].x > pts[best].x + 6 ? k : best), frontierIdx);
    // Хватает ли места слева от кружка на большого гуся (иначе он наезжает на кружок)
    const petRoom = petIdx >= 0 && pts[petIdx].x >= PET_MIN_X;
    // Гусь у последнего кружка лежит под ним: добавляем карте места снизу, чтобы он не лез на подпись и на баннер темы
    const petBelowLast = petIdx === n - 1 && !petRoom;
    const H = pts[n - 1].y + PATH_PAD + (petBelowLast ? 80 : 0);
    const petBandY = petIdx < 0 ? 0 : petIdx < n - 1 ? (pts[petIdx].y + pts[petIdx + 1].y) / 2 : pts[petIdx].y + (petBelowLast ? 92 : 70);
    // Контрольные точки каждого отрезка со своим «перекосом» — получаются петли и восьмёрки, а не одна и та же S-кривая.
    const segs = pts.slice(0, -1).map((a, i) => {
        const b = pts[i + 1];
        const gap = b.y - a.y;
        return {
            c1: { x: a.x + (rnd() - 0.5) * 170, y: a.y + gap * (0.35 + rnd() * 0.35) },
            c2: { x: b.x + (rnd() - 0.5) * 170, y: b.y - gap * (0.35 + rnd() * 0.35) },
        };
    });
    const decor: { x: number; y: number; size: number; vi: number; reached: boolean }[] = [];
    let variantPool: number[] = DECOR_VARIANTS.map((_, i) => i);
    decorGaps.forEach((gi) => {
        const a = pts[gi], b = pts[gi + 1];
        const midY = (a.y + b.y) / 2;
        const left = Math.min(a.x, b.x) >= 104 && rnd() < 0.6;
        const size = 96 + Math.round(rnd() * 12);
        // Разные анимации в одном юните не повторяем, пока не закончится набор.
        if (!variantPool.length) variantPool = DECOR_VARIANTS.map((_, i) => i);
        const vi = variantPool.splice(Math.floor(rnd() * variantPool.length), 1)[0];
        decor.push({ x: left ? 8 + size / 2 : PATH_W - 6 - size / 2, y: midY, size, vi, reached: topic.stages[gi].percentage >= UNLOCK_THRESHOLD });
    });
    // Реквизит по краям тропинки: ставим вдоль кривых, слева чаще (справа подписи уроков), подальше от кнопок и декораций.
    const bez = (a: number, c1: number, c2: number, b: number, t: number) => (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * c1 + 3 * (1 - t) * t ** 2 * c2 + t ** 3 * b;
    const archPt = archGap >= 0 ? { x: bez(pts[archGap].x, segs[archGap].c1.x, segs[archGap].c2.x, pts[archGap + 1].x, 0.5), y: bez(pts[archGap].y, segs[archGap].c1.y, segs[archGap].c2.y, pts[archGap + 1].y, 0.5) } : null;
    const props: { x: number; y: number; size: number; kind: PropKind }[] = [];
    let propPool: PropKind[] = [...PROP_KINDS];
    if (SHOW_PATH_DECOR) segs.forEach((sg, i) => {
        const a = pts[i], b = pts[i + 1];
        [0.22, 0.4, 0.6, 0.78].forEach((t) => {
            if (rnd() > 0.72) return;
            const px = bez(a.x, sg.c1.x, sg.c2.x, b.x, t), py = bez(a.y, sg.c1.y, sg.c2.y, b.y, t);
            const right = rnd() > 0.7;
            const dist = 32 + rnd() * 30;
            const x = right ? px + dist : px - dist;
            // Без повторов внутри юнита, пока не закончится весь набор (чтобы карта была разнообразной).
            if (!propPool.length) propPool = [...PROP_KINDS];
            const kind = propPool[Math.floor(rnd() * propPool.length)];
            const size = Math.round((40 + rnd() * 14) * (PROP_SCALE[kind] ?? 1));
            if (x < 14 || x > PATH_W - 14) return;
            // справа — только вдали от подписей (рядом с кнопкой там текст)
            if (right && pts.some((p) => Math.abs(py - p.y) < 74)) return;
            if (right && i === frontierIdx) return;
            if (pts.some((p) => Math.hypot(x - p.x, py - p.y) < 66)) return;
            if (decor.some((d) => Math.abs(py - d.y) < d.size / 2 + size / 2 && Math.abs(x - d.x) < d.size / 2 + size / 2)) return;
            if (archPt && Math.abs(py - archPt.y) < 56 && Math.abs(x - archPt.x) < 70) return;
            if (props.some((q) => Math.hypot(q.x - x, q.y - py) < 40)) return;
            propPool.splice(propPool.indexOf(kind), 1);
            props.push({ x, y: py, size, kind });
        });
    });
    const pct = (v: number, base: number) => `${(v / base) * 100}%`;

    // После урока: утка или гусь перебегает от пройденного кружка к следующему, когда следы до него дойдут.
    const ri = revealId === null ? -1 : topic.stages.findIndex((st) => st.id === revealId);
    const cheer = useMemo(
        () => (ri >= 0 ? pickCheer('goose') : null),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [revealId],
    );
    // Где встанет гусь рядом с кружком k и с какой стороны от него нарисовать облачко. Кружки и подписи уроков имеют
    // фиксированный размер в пикселях, а позиции масштабируются с шириной карты, поэтому места считаем по реальным
    // прямоугольникам из DOM (data-stage-circle / data-stage-label): перебираем положения гуся и сторону облачка
    // (слева, справа, сверху) и берём то, где гусь вместе с облачком меньше всего перекрывает подписи и кружки.
    const rootRef = useRef<HTMLDivElement>(null);
    type CheerSpot = { x: number; y: number; side: 'top' | 'left' | 'right' };
    const [measured, setMeasured] = useState<{ from: CheerSpot; to: CheerSpot } | null>(null);
    const fallbackSpot = (k: number): CheerSpot => {
        const p = pts[k];
        return { x: clampNum(p.x < 150 ? p.x + 100 : p.x - 100, 78, PATH_W - 78), y: p.y - 92, side: 'top' };
    };
    useLayoutEffect(() => {
        const root = rootRef.current;
        if (!root || ri < 0) { setMeasured(null); return; }
        const rr = root.getBoundingClientRect();
        if (rr.width < 50) return;
        const sc = rr.width / PATH_W;
        type R = { x0: number; x1: number; y0: number; y1: number; w: number };
        const rel = (el: Element, w: number): R => { const r = el.getBoundingClientRect(); return { x0: r.left - rr.left, x1: r.right - rr.left, y0: r.top - rr.top, y1: r.bottom - rr.top, w }; };
        const obst: R[] = [
            ...Array.from(root.querySelectorAll('[data-stage-label]')).map((el) => rel(el, 3)),
            ...Array.from(root.querySelectorAll('[data-stage-circle]')).map((el) => rel(el, 2)),
        ];
        const GOOSE = 128, BW = 170, BH = 80, GAP = 4;
        const overlap = (a: R, b: R) => { const ox = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0); const oy = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0); return ox > 0 && oy > 0 ? ox * oy : 0; };
        const spotFor = (k: number): CheerSpot => {
            const px = pts[k].x * sc, py = pts[k].y * sc;
            let best: CheerSpot = fallbackSpot(k);
            let bestCost = Infinity;
            for (let cx = GOOSE / 2; cx <= rr.width - GOOSE / 2; cx += 16) {
                for (let cy = Math.max(py - 260, GOOSE / 2); cy <= Math.min(py + 260, rr.height - GOOSE / 2); cy += 16) {
                    const g: R = { x0: cx - GOOSE / 2, x1: cx + GOOSE / 2, y0: cy - GOOSE / 2, y1: cy + GOOSE / 2, w: 1 };
                    for (const side of ['left', 'right', 'top'] as const) {
                        const bub: R = side === 'top'
                            ? { x0: cx - BW / 2, x1: cx + BW / 2, y0: g.y0 - GAP - BH, y1: g.y0 - GAP, w: 1 }
                            : side === 'left'
                                ? { x0: g.x0 - GAP - BW, x1: g.x0 - GAP, y0: cy - BH / 2 - 20, y1: cy + BH / 2 - 20, w: 1 }
                                : { x0: g.x1 + GAP, x1: g.x1 + GAP + BW, y0: cy - BH / 2 - 20, y1: cy + BH / 2 - 20, w: 1 };
                        let cost = 0;
                        for (const o of obst) cost += (overlap(g, o) + overlap(bub, o)) * o.w;
                        // облачко не должно уезжать за край карты
                        if (bub.x0 < 0) cost += -bub.x0 * BH * 6;
                        if (bub.x1 > rr.width) cost += (bub.x1 - rr.width) * BH * 6;
                        if (bub.y0 < 0) cost += -bub.y0 * BW * 6;
                        cost += Math.hypot(cx - px, cy - py) * 8 + (side === 'top' ? 400 : 0);
                        if (cost < bestCost) { bestCost = cost; best = { x: cx / sc, y: cy / sc, side }; }
                    }
                }
            }
            return best;
        };
        setMeasured({ from: spotFor(ri), to: spotFor(ri + 1 < n ? ri + 1 : ri) });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [ri, n, revealId]);
    const cheerFrom = ri >= 0 ? (measured?.from ?? fallbackSpot(ri)) : null;
    const cheerTo = ri >= 0 ? (measured?.to ?? fallbackSpot(ri + 1 < n ? ri + 1 : ri)) : null;
    const walkSec = ri >= 0 && ri + 1 < n ? gooseWalkSeconds(pts[ri], segs[ri].c1, segs[ri].c2, pts[ri + 1]) : 0;
    // Га-Га перебирает лапами, пока едет к следующему кружку; дошёл — встаёт
    // Фразу говорит, только когда дошёл (последний урок темы — идти некуда, сразу говорит)
    const [cheerWalking, setCheerWalking] = useState(false);
    const [cheerArrived, setCheerArrived] = useState(false);
    useEffect(() => {
        if (ri < 0) return;
        if (walkSec <= 0) { setCheerArrived(true); return; }
        if (!revealWalk) return;
        setCheerWalking(true);
        const t = setTimeout(() => { setCheerWalking(false); setCheerArrived(true); }, walkSec * 1000);
        return () => clearTimeout(t);
    }, [revealWalk, walkSec, ri]);
    const cheerFlip = !!(cheerFrom && cheerTo && cheerTo.x < cheerFrom.x);

    return (
        <div ref={rootRef} className="relative w-full" style={{ aspectRatio: `${PATH_W} / ${H}` }}>
            <svg viewBox={`0 0 ${PATH_W} ${H}`} className="absolute inset-0 w-full h-full overflow-visible" aria-hidden>
                {pts.slice(0, -1).map((a, i) => {
                    const b = pts[i + 1];
                    const { c1, c2 } = segs[i];
                    const done = topic.stages[i].percentage >= UNLOCK_THRESHOLD;
                    const walkHere = revealId !== null && topic.stages[i].id === revealId;
                    // Тропинка — следы гуся «Га-Га» (components/goose-tracks.tsx): пройдено — цветом юнита,
                    // не пройдено — бледные серые следы. Только что пройденный отрезок: под серыми следами
                    // по очереди проступают цветные — гусь идёт к следующему уроку.
                    if (walkHere) {
                        return (
                            <g key={i}>
                                <GooseTracks a={a} c1={c1} c2={c2} b={b} seed={topic.id * 101 + i * 17} color={TRACK_LOCKED} />
                                {revealWalk && <GooseTracks a={a} c1={c1} c2={c2} b={b} seed={topic.id * 101 + i * 17} color={trackTone(accent.button)} walk />}
                            </g>
                        );
                    }
                    return (
                        <GooseTracks key={i} a={a} c1={c1} c2={c2} b={b} seed={topic.id * 101 + i * 17}
                            color={done ? trackTone(accent.button) : TRACK_LOCKED} />
                    );
                })}
            </svg>

            {(() => {
                const ri = revealId === null ? -1 : topic.stages.findIndex((st) => st.id === revealId);
                if (ri < 0) return null;
                const a = pts[ri], b = pts[Math.min(ri + 1, n - 1)];
                return <div ref={revealRef} className="absolute w-px h-px pointer-events-none" style={{ left: pct((a.x + b.x) / 2, PATH_W), top: pct((a.y + b.y) / 2, H) }} />;
            })()}
            {archPt && (
                <div className="absolute -translate-x-1/2 -translate-y-[62%] pointer-events-none" style={{ left: pct(archPt.x, PATH_W), top: pct(archPt.y, H) }}>
                    <PathArch size={104} color={accent.button} />
                </div>
            )}
            {props.map((q, qi) => (
                <div key={`prop-${qi}`} className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none" style={{ left: pct(q.x, PATH_W), top: pct(q.y, H) }}>
                    <PathProp kind={q.kind} size={q.size} color={accent.button} />
                </div>
            ))}
            {decor.map((d, di) => (
                <div key={`decor-${di}`} className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none" style={{ left: pct(d.x, PATH_W), top: pct(d.y, H) }}>
                    <PathDecoration variant={DECOR_VARIANTS[d.vi]} size={d.size} reached={d.reached} />
                </div>
            ))}

            {topic.stages.map((s, i) => {
                const prev = i > 0 ? topic.stages[i - 1] : null;
                const unlocked = isAdmin || ((i === 0 || (prev !== null && prev.percentage >= UNLOCK_THRESHOLD)) && !s.extraLocked);
                const done = s.percentage >= UNLOCK_THRESHOLD;
                const isLastOverall = i === n - 1;
                const isBoss = isLastOverall || isReviewStage(s.title);
                const isChest = !isBoss && n >= 3 && i === Math.floor((n - 1) / 2);
                const isMythic = isMythicStage(s.title);
                const isBossExam = s.isBossExam === true;
                const isStepByStep = s.isStepByStep === true;
                const isFrontier = i === frontierIdx;
                const Icon = STAGE_ICONS[i % STAGE_ICONS.length];
                const pt = pts[i];
                const skullHue = getBossRank(s.bossWins ?? 0)?.hue ?? 0;

                // Оформление кнопки — как у уроков Задачника (/learn): круглая кнопка
                // цвета юнита с «объёмной» нижней гранью и кольцом прогресса вокруг.
                // Тренировка со звездой: тёмный «обугленный» кружок, нижняя грань ещё темнее, кольцо цвета пламени звезды.
                const STAR_BG = '#2A1711', STAR_BOTTOM = '#120907', STAR_RING = '#F5821F';
                const stageBg = isBossExam ? 'transparent'
                    : (!isBoss && !isChest && !isMythic && !isStepByStep ? STAR_BG : accent.button);
                const iconColor = '#FEFEFE';
                const ringValue = done ? 100 : Math.min(100, Math.max(0, s.percentage));

                // Внутри кружка — порядковый номер урока в теме (1, 2, 3…): что это за урок, показывает анимация/название справа.
                // Особые этапы (босс-экзамен, мифический, сундук, босс) оставляют свои иконки.
                const regular = !isBossExam && !isMythic && !isChest && !isBoss;
                const numbered = regular && isStepByStep;
                // Тренировка (не урок-разбор): вместо номера горящая звезда (burn-star).
                const starred = regular && !isStepByStep;
                const iconEl = (c: string, dim = false) => numbered ? (
                    <span className={`text-[30px] font-black leading-none tabular-nums transition-colors duration-300 ${dim ? 'opacity-70' : ''}`} style={{ color: c }}>{i + 1}</span>
                ) : starred ? (
                    <BurnLottie kind="star" dim={dim} className="w-[54px] h-[54px]" />
                ) : (
                    <span className="inline-flex scale-[1.45]">
                        <StageIcon accent={accent.button} isBoss={isBoss} isBossExam={isBossExam} skullHue={skullHue} isMythic={isMythic} isChest={isChest} isStepByStep={isStepByStep} stepNumber={null} Icon={Icon} color={c} dim={dim} />
                    </span>
                );

                return (
                    <React.Fragment key={s.id}>
                        <div className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: pct(pt.x, PATH_W), top: pct(pt.y, H) }}>
                            <div data-stage-circle className="relative w-[92px] h-[92px] flex items-center justify-center">
                                {!isBossExam && (
                                    <div className="absolute inset-0 pointer-events-none">
                                        <CircularProgressbarWithChildren
                                            value={unlocked ? ringValue : 0}
                                            styles={{
                                                path: { stroke: stageBg === STAR_BG ? STAR_RING : accent.button },
                                                trail: { stroke: LOCKED_BUTTON_COLOR },
                                            }}
                                        >
                                            <span />
                                        </CircularProgressbarWithChildren>
                                    </div>
                                )}
                                {unlocked ? (
                                    <TrainerStageLink
                                        href={s.proLocked ? `/pro?from=lesson&l=${s.id}` : `/t-lesson/${s.id}`}
                                        title={s.title}
                                        subtitle={`${topic.title} · этап ${i + 1}`}
                                        accent={accent.button}
                                        className="relative flex w-[70px] h-[70px] rounded-full items-center justify-center border-b-8 active:border-b-0"
                                        style={isBossExam ? { background: stageBg } : { background: stageBg, borderBottomColor: stageBg === STAR_BG ? STAR_BOTTOM : accent.bottom }}
                                        icon={iconEl(iconColor)}
                                    />
                                ) : (
                                    <div
                                        className="relative flex w-[70px] h-[70px] rounded-full items-center justify-center border-b-8"
                                        style={isBossExam ? undefined : { background: LOCKED_BUTTON_COLOR, borderBottomColor: LOCKED_BUTTON_BOTTOM_COLOR }}
                                        title={s.extraLocked && s.extraLockedPrereqTitle ? `Сначала пройди «${s.extraLockedPrereqTitle}»` : undefined}
                                    >
                                        {iconEl(LOCKED_ICON_COLOR, true)}
                                    </div>
                                )}
                            </div>
                        </div>
                        <div
                            className="absolute -translate-y-1/2 pointer-events-none"
                            style={{ top: pct(pt.y, H), left: `calc(${pct(pt.x, PATH_W)} + 52px)`, right: 4 }}
                        >
                            <div data-stage-label className="w-fit max-w-full">
                                {s.proLocked && <ProBadge className={cn("mb-1", !unlocked && "opacity-60")} />}
                                {s.isStepByStep && (
                                    <div className="mb-1 flex flex-wrap items-center gap-1.5">
                                        <div className={cn("shrink-0 whitespace-nowrap inline-flex items-center gap-1 px-2 py-[3px] rounded-full text-[11px] font-black uppercase tracking-[0.2em] leading-none", unlocked ? "lesson-pill" : "opacity-40 border border-[#8A8466]/50")}>
                                            <BookOpen className="w-3.5 h-3.5 relative" style={{ color: unlocked ? '#412402' : '#8A8466' }} />
                                            <span className="relative" style={{ color: unlocked ? '#412402' : '#8A8466' }}>Урок</span>
                                        </div>
                                        <EgePartPill part={s.egePart} dim={!unlocked} />
                                        {s.badge === REAL_EXAM_BADGE && <RealExamPill dim={!unlocked} />}
                                        <MapLessonShare lessonId={s.id} lessonTitle={s.title} paid={s.proLocked} />
                                    </div>
                                )}
                                <div
                                    className={"line-clamp-3 text-[15px] font-extrabold leading-tight"}
                                    style={{ color: unlocked ? accent.button : 'rgba(114,131,141,0.75)', textShadow: LABEL_SHADOW }}
                                >
                                    {MAP_LABEL[s.id] ?? s.title}
                                </div>
                            </div>
                        </div>
                        {i === petIdx && pet && !cheer && (
                            petRoom ? (
                                <div data-trainer-pet className="absolute z-10"
                                    style={{
                                        top: pct(pt.y, H),
                                        // слева от кружка: справа от каждого кружка — название урока, там гусь с облачком давал кашу
                                        left: -10,
                                        transform: 'translateY(-50%)',
                                    }}>
                                    {pet}
                                </div>
                            ) : (
                                // кружок у левого края — слева места нет: гусь поменьше, лёжа вдоль полосы между рядами, справа
                                <div data-trainer-pet className="absolute z-10"
                                    style={{ top: pct(petBandY, H), right: -6, transform: 'translateY(-50%)' }}>
                                    {petRow}
                                </div>
                            )
                        )}
                    </React.Fragment>
                );
            })}
            {cheer && cheerPet && cheerFrom && cheerTo && (
                <motion.div
                    className="absolute z-20 pointer-events-none"
                    // центрирование — через framer (x/y в %), иначе его transform перетирает Tailwind-translate и гусь сползает вправо-вниз
                    style={{ x: '-50%', y: '-50%' }}
                    initial={{ left: pct(cheerFrom.x, PATH_W), top: pct(cheerFrom.y, H), opacity: 0, scale: 0.6 }}
                    animate={revealWalk
                        ? { left: pct(cheerTo.x, PATH_W), top: pct(cheerTo.y, H), opacity: 1, scale: 1 }
                        : { opacity: 1, scale: 1 }}
                    transition={revealWalk
                        ? { left: { duration: walkSec, ease: 'easeInOut' }, top: { duration: walkSec, ease: 'easeInOut' }, scale: { type: 'spring', bounce: 0.55, duration: 0.6 } }
                        : { duration: 0.4 }}
                >
                    {cheerPet(cheer, { walking: cheerWalking, arrived: cheerArrived, flip: cheerFlip, side: cheerTo.side })}
                </motion.div>
            )}
        </div>
    );
};

// Мигающая золотая подсветка вокруг квадратика-сундука (и, чуть щедрее, у
// мегасундука на финальном этапе темы) — та же "дышащая" радиальная
// подсветка, что уже используется в question-bubble.tsx, просто в
// золотой палитре вместо цвета юнита, и с более быстрым пульсом (чтобы
// сразу бросалось в глаза на карте, а не только при наведении).
const ChestGlow = ({ mega = false, color = '#EF9F27', children }: { mega?: boolean; color?: string; children: React.ReactNode }) => (
    <div className="relative w-9 h-9">
        <motion.div
            animate={{ opacity: [0.35, 0.8, 0.35], scale: [0.9, mega ? 1.35 : 1.15, 0.9] }}
            transition={{ duration: mega ? 1.6 : 2, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -inset-2 rounded-full pointer-events-none"
            style={{
                background: `radial-gradient(circle, ${hexToRgba(color, mega ? 0.6 : 0.5)} 0%, ${hexToRgba(color, 0)} 70%)`,
            }}
        />
        {children}
    </div>
);

// Подсказка "сюда нажать дальше" — по прямой просьбе пользователя, НЕ
// пульсирующий градиент (как у сундука/ChestGlow), а расходящиеся "круги
// на воде": три тонких контура поочерёдно "убегают" наружу от квадратика
// этапа и гаснут, зациклено. По уточнению пользователя — контур повторяет
// ФОРМУ самой кнопки (скруглённый квадрат, rounded-lg, как у stageBox), а
// не идеальный круг — расходится сама фигура кнопки, а не окружность
// вокруг неё. Премиальный, спокойный эффект — обычная скорость и мягкая
// прозрачность, не "кричащее" мигание.
const RippleGlow = ({ children }: { children: React.ReactNode }) => (
    <div className="relative w-9 h-9 flex items-center justify-center">
        {[0, 1, 2].map((i) => (
            <motion.div
                key={i}
                className="absolute inset-0 rounded-lg pointer-events-none"
                style={{ border: `1.5px solid ${FRONTIER_RING_COLOR}` }}
                initial={{ opacity: 0, scale: 1 }}
                animate={{ opacity: [0, 0.6, 0], scale: [1, 1.6, 2.05] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: 'easeOut', delay: i * 0.8 }}
            />
        ))}
        {children}
    </div>
);

// Подсказка «сюда нажать дальше» (новая версия — вместо расходящихся «волн»
// RippleGlow выше, он оставлен в коде на случай возврата: достаточно заменить
// <FrontierShine> на <RippleGlow> в месте использования): спокойное «дыхание»
// мягкого свечения + светлая косая полоса, проходящая по плитке слева направо.
const FrontierShine = ({ children }: { children: React.ReactNode }) => (
    <div className="relative w-9 h-9 flex items-center justify-center">
        <div
            className="absolute -inset-1 rounded-xl pointer-events-none animate-glow-pulse"
            style={{ boxShadow: `0 0 14px 1px ${FRONTIER_RING_COLOR}`, opacity: 0.35 }}
            aria-hidden
        />
        {children}
        <div className="absolute inset-0 rounded-lg overflow-hidden pointer-events-none" aria-hidden>
            <div
                className="absolute top-[-20%] left-0 h-[140%] w-[38%] animate-tile-shine"
                style={{ background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.6), rgba(255,255,255,0))' }}
            />
        </div>
    </div>
);

// Сколько ждать после запуска плавного scrollIntoView, прежде чем начинать
// сами фазы reveal — достаточно с запасом для скролла на любое расстояние
// внутри одной карточки-темы (реальный smooth-scroll обычно укладывается в
// 300-500мс), чтобы анимация не началась "за кадром", пока страница ещё едет.
const SCROLL_SETTLE_MS = 500;

export const TrainerGradeTree = ({ shareInfo = null, ...props }: Props) => (
    <LessonShareContext.Provider value={shareInfo}>
        <TrainerGradeTreeInner {...props} />
    </LessonShareContext.Provider>
);

const TrainerGradeTreeInner = ({ topics, isAdmin = false, theme = 'metal', onlyActiveGroup, simple = false, petProps, coursePicker }: Props) => {
    const cozy = theme === 'cozy';
    const ACC: GroupAccent = cozy ? COZY_TREE_ACCENT : GROUP_ACCENTS[0];
    // Reveal-анимация "только что прошёл этот этап" — сигнал приходит из
    // app/t-lesson/[t_lessonId]/TQUIZ.tsx (handleFinishLesson) через
    // sessionStorage, читается ровно один раз при монтировании и сразу
    // стирается (обновление страницы после этого не повторяет анимацию).
    // Три фазы с нарастающей задержкой — цепная реакция "квадратик
    // засветился → фитиль добежал → следующий квадратик разблокировался",
    // а не всё одновременно.
    const [pendingRevealId, setPendingRevealId] = useState<number | null>(null);
    const [stageRevealed, setStageRevealed] = useState(false);
    const [connectorRevealed, setConnectorRevealed] = useState(false);
    const [nextRevealed, setNextRevealed] = useState(false);
    // React 18 Strict Mode в dev нарочно вызывает setup→cleanup→setup ещё
    // раз при монтировании (проверка чистоты эффектов) — с обычным
    // return-cleanup, отменяющим setTimeout, ПЕРВЫЙ набор таймеров
    // отменялся до срабатывания, а ВТОРОЙ setup уже не находил флаг в
    // sessionStorage (он был потреблён первым же вызовом) и просто ничего
    // не планировал заново — итог: pendingRevealId выставлялся, а сама
    // цепочка reveal-фаз никогда не срабатывала (проверено живьём — все
    // квадратики застревали в "исходном" состоянии). Ref-гвард не даёт
    // повторному setup что-либо перезапускать; без cleanup-отмены таймеры
    // спокойно доживают до срабатывания.
    const startedRef = React.useRef(false);
    // Узел квадратика "только что пройденного" этапа — чтобы проскроллить и
    // отцентрировать его на экране ДО начала самой анимации (пользователь
    // мог вернуться на /trainer со скроллом страницы в произвольном месте —
    // например, тема с только что пройденным этапом ниже видимой области).
    const targetStageRef = React.useRef<HTMLDivElement | null>(null);
    const scrollStartedRef = React.useRef(false);

    // Переход из /reference?topic=... — скроллим к нужной теме и на
    // секунду подсвечиваем её карточку рамкой, чтобы было видно, куда
    // именно приехали (тем на странице может быть много). Сопоставление
    // по НАЗВАНИЮ темы (topic.title), не по id — со стороны справочника
    // это единственное общее поле (reference_entries.topic — просто
    // текст, id темы трейнера справочнику не известен).
    const searchParams = useSearchParams();
    const topicParam = searchParams.get('topic');
    const topicRefs = React.useRef<Record<string, HTMLDivElement | null>>({});
    const [highlightedTopic, setHighlightedTopic] = useState<string | null>(null);
    const topicScrollStartedRef = React.useRef<string | null>(null);


    useEffect(() => {
        if (startedRef.current) return;
        let raw: string | null = null;
        try {
            raw = sessionStorage.getItem('justCompletedTLesson');
        } catch {
            return;
        }
        if (!raw) return;
        sessionStorage.removeItem('justCompletedTLesson');
        const id = Number(raw);
        // Анимируем, только если этап РЕАЛЬНО сейчас числится решённым —
        // иначе (например, урок пройден без 90%+ или id устарел) молча
        // ничего не делаем, а не показываем анимацию "в никуда".
        const isActuallyDone = topics.some((t) => t.stages.some((s) => s.id === id && s.percentage >= UNLOCK_THRESHOLD));
        if (!isActuallyDone) return;

        startedRef.current = true;
        setPendingRevealId(id);
        // Сами фазы (stageRevealed/connectorRevealed/nextRevealed) запускает
        // ОТДЕЛЬНЫЙ эффект ниже, после того как узел квадратика реально
        // появится в DOM и страница проскроллится к нему — иначе анимация
        // могла бы начаться, пока целевой квадратик ещё не виден.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        if (pendingRevealId === null || scrollStartedRef.current) return;
        if (!targetStageRef.current) return;
        scrollStartedRef.current = true;

        targetStageRef.current.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });

        setTimeout(() => setStageRevealed(true), SCROLL_SETTLE_MS + 150);
        setTimeout(() => setConnectorRevealed(true), SCROLL_SETTLE_MS + 600);
        setTimeout(() => setNextRevealed(true), SCROLL_SETTLE_MS + 1100);
    }, [pendingRevealId]);

    // Группировка соседних chainLinked-тем в одну общую рамку (простая
    // версия визуальной связи — юниты остаются отдельными карточками,
    // просто визуально обёрнуты вместе + подпись "единая цепочка"). Темы,
    // не входящие в цепочку, рендерятся как раньше, поодиночке. Работает
    // на ЛЮБОМ наборе юнитов с t_units.unlockAfterTUnitId — не завязано
    // на конкретные id/названия.
    type RenderGroup = { kind: 'solo'; topic: SkillTopic } | { kind: 'block'; title: string; topics: SkillTopic[] };
    const renderGroups: RenderGroup[] = [];
    for (const topic of topics) {
        if (topic.blockTitle) {
            const last = renderGroups[renderGroups.length - 1];
            if (last && last.kind === 'block' && last.title === topic.blockTitle) { last.topics.push(topic); continue; }
            renderGroups.push({ kind: 'block', title: topic.blockTitle, topics: [topic] });
        } else {
            renderGroups.push({ kind: 'solo', topic });
        }
    }

    // Табы юнитов (блоков): активен тот, где пользователь решал последним
    // (иначе первый). Показывается содержимое только активного таба.
    const groupKey = (g: RenderGroup) => (g.kind === 'block' ? g.title : `solo-${g.topic.id}`);
    const groupLabel = (g: RenderGroup) => (g.kind === 'block' ? g.title : g.topic.title);
    const groupTopics = (g: RenderGroup) => (g.kind === 'block' ? g.topics : [g.topic]);
    const isGroupLocked = (g: RenderGroup) => !!onlyActiveGroup && !onlyActiveGroup.includes(groupLabel(g));
    const defaultGroup = renderGroups.find((g) => !isGroupLocked(g) && groupTopics(g).some((t) => t.isLastActive))
        ?? renderGroups.find((g) => !isGroupLocked(g)) ?? renderGroups[0];
    const [activeGroupKeyState, setActiveGroupKey] = useState<string | null>(defaultGroup ? groupKey(defaultGroup) : null);
    // При смене курса (Математика → Физика) компонент не пересоздаётся и помнит ключ юнита прежнего курса —
    // в новом такого нет, и ничего не рисовалось до обновления страницы. Если сохранённого ключа нет среди
    // текущих групп — берём группу по умолчанию.
    const activeGroupKey = renderGroups.some((g) => groupKey(g) === activeGroupKeyState)
        ? activeGroupKeyState
        : (defaultGroup ? groupKey(defaultGroup) : null);
    // Простой вид: список юнитов выезжает слева по нажатию на баннер юнита.
    const [unitMenuOpen, setUnitMenuOpen] = useState(false);
    // ЕГЭ Математика: меню по номерам заданий (дорожка) или по темам (прежний список); выбор помним в браузере
    const [menuByTopic, setMenuByTopic] = useState(false);
    useEffect(() => { try { setMenuByTopic(localStorage.getItem('ege-menu-by-topic') === '1'); } catch { /* нет доступа к хранилищу */ } }, []);
    const changeMenuMode = (v: boolean) => { setMenuByTopic(v); try { localStorage.setItem('ege-menu-by-topic', v ? '1' : '0'); } catch { /* не критично */ } };
    // Раздел, где пользователь сейчас (по нему подсвечиваем пункт меню): тот, чей баннер нажали, либо куда перешли.
    const [menuTopicId, setMenuTopicId] = useState<number | null>(null);
    const openUnitMenu = (topicId: number) => {
        setMenuTopicId(topicId);
        setUnitMenuOpen(true);
    };
    // Текущий юнит на экране (по прокрутке): сообщаем верхней шапке на телефоне — она рисует из этого кнопку.
    const [currentTopicId, setCurrentTopicId] = useState<number | null>(null);
    // Мир параллакс-фона по открытому разделу: простой вид — блок/юнит на экране, полный — активный таб.
    const setParallaxTheme = useParallaxThemeStore((st) => st.setTheme);
    const parallaxSection = (() => {
        if (simple && currentTopicId !== null) {
            const t = topics.find((x) => x.id === currentTopicId);
            if (t) return t.blockTitle ?? t.title;
        }
        const g = renderGroups.find((x) => groupKey(x) === activeGroupKey);
        return g ? groupLabel(g) : null;
    })();
    useEffect(() => { setParallaxTheme(themeForSection(parallaxSection)); }, [parallaxSection, setParallaxTheme]);
    const currentTopicIdRef = React.useRef<number | null>(null);
    currentTopicIdRef.current = currentTopicId;
    useEffect(() => {
        if (!simple) return;
        let timer: ReturnType<typeof setTimeout> | null = null;
        const update = () => {
            timer = null;
            let pick: SkillTopic | null = null;
            for (const t of topics) {
                const node = topicRefs.current[t.title];
                if (!node) continue;
                if (!pick) pick = t;
                if (node.getBoundingClientRect().top <= 150) pick = t;
            }
            // Дошли до самого низа — выбираем последний раздел (его баннер может так и не подняться до порога).
            if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 6) {
                for (const t of topics) { if (topicRefs.current[t.title]) pick = t; }
            }
            if (pick) setCurrentTopicId((prev) => (prev === pick!.id ? prev : pick!.id));
        };
        const onScroll = () => { if (!timer) timer = setTimeout(update, 60); };
        update();
        const t0 = setTimeout(update, 400);
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => { window.removeEventListener('scroll', onScroll); clearTimeout(t0); if (timer) clearTimeout(timer); };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [simple, topics, activeGroupKey]);
    const navSet = useTrainerNavStore((st) => st.set);
    const navSetOpen = useTrainerNavStore((st) => st.setOpen);
    const navClear = useTrainerNavStore((st) => st.clear);
    useEffect(() => {
        if (!simple || renderGroups.length < 2) return;
        navSetOpen(() => { setMenuTopicId(currentTopicIdRef.current); setUnitMenuOpen(true); });
        return () => navClear();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [simple, renderGroups.length]);
    useEffect(() => {
        if (!simple) return;
        const t = topics.find((x) => x.id === currentTopicId);
        if (!t) return;
        const idx = Math.max(0, topics.findIndex((x) => x.id === t.id));
        const u = getUnitButtonColor(idx);
        navSet({ title: t.imageSrc === HERO_HALF_CIRCLE ? HERO_HALF_CIRCLE_TITLE.join(' ') : t.title, button: u.button, bottom: u.bottom });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [simple, currentTopicId, topics]);
    // Запоминаем раздел, в который перешли через меню, — чтобы после выхода из урока вернуться в него,
    // а не в «последний активный» раздел с сервера.
    const NAV_KEY = 'trainerNav';
    const saveNav = (key: string, topicTitle?: string) => {
        try { sessionStorage.setItem(NAV_KEY, JSON.stringify({ key, topicTitle: topicTitle ?? null })); } catch { /* приватный режим */ }
    };
    // Переход по меню: переключаем группу и (если указан раздел) докручиваем к его карточке так,
    // чтобы баннер раздела оказался сразу под шапкой, а не под ней.
    const goToGroup = (key: string, topicTitle?: string) => {
        setActiveGroupKey(key);
        saveNav(key, topicTitle);
        setUnitMenuOpen(false);
        const target = topicTitle ? topics.find((t) => t.title === topicTitle) : undefined;
        setMenuTopicId(target?.id ?? null);
        const go = (smooth: boolean) => {
            const node = topicTitle ? topicRefs.current[topicTitle] : null;
            if (node) {
                const y = node.getBoundingClientRect().top + window.scrollY - 76;
                window.scrollTo({ top: Math.max(0, y), behavior: (smooth ? 'smooth' : 'instant') as ScrollBehavior });
            } else {
                window.scrollTo({ top: 0, behavior: (smooth ? 'smooth' : 'instant') as ScrollBehavior });
            }
        };
        setTimeout(() => go(true), 420);
        // Дорисовка: если после плавной прокрутки позиция «уплыла» (меню сняло блокировку, поменялась высота) — поправим.
        setTimeout(() => {
            const node = topicTitle ? topicRefs.current[topicTitle] : null;
            if (node && Math.abs(node.getBoundingClientRect().top - 76) > 10) go(false);
        }, 1100);
    };
    // Переход из справочника — переключаемся на таб с нужной темой.
    useEffect(() => {
        if (!topicParam) return;
        const g = renderGroups.find((b) => groupTopics(b).some((t) => t.title === topicParam || REFERENCE_ALIAS[t.title] === topicParam));
        if (g && !isGroupLocked(g)) setActiveGroupKey(groupKey(g));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [topicParam]);

    useEffect(() => {
        // Ref хранит тему, к которой уже докрутили: новая ?topic= (например, из линейки ЕГЭ) — докручиваем снова.
        if (!topicParam || topicScrollStartedRef.current === topicParam) return;
        const key = Object.keys(topicRefs.current).find((k) => k === topicParam || REFERENCE_ALIAS[k] === topicParam);
        const node = key ? topicRefs.current[key] : null;
        if (!node) return;
        topicScrollStartedRef.current = topicParam;
        setTimeout(() => node.scrollIntoView({ behavior: 'smooth', block: 'center' }), 500);
        setHighlightedTopic(key ?? topicParam);
        const t = setTimeout(() => setHighlightedTopic(null), 2200);
        return () => clearTimeout(t);
    }, [topicParam, topics, activeGroupKey]);

    // Открыли карту — сразу показываем Мигеля у текущего урока. После урока его ведёт прогулка (reveal),
    // при переходе к разделу (?topic=) — своя прокрутка: тогда не трогаем.
    useEffect(() => {
        if (!simple || topicParam) return;
        try {
            const raw = sessionStorage.getItem(NAV_KEY);
            const nav = raw ? JSON.parse(raw) as { key: string; topicTitle: string | null } : null;
            if (nav && renderGroups.some((g) => groupKey(g) === nav.key && !isGroupLocked(g))) {
                goToGroup(nav.key, nav.topicTitle ?? undefined);
                return;
            }
        } catch { /* нет доступа к sessionStorage */ }
        const t = setTimeout(() => {
            document.querySelector('[data-trainer-pet]')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 400);
        return () => clearTimeout(t);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Карточка одной темы — вынесена в функцию (не отдельный компонент:
    // нужен доступ по замыканию к состоянию reveal-анимации/рефам выше,
    // без прокидывания десятка пропсов), вызывается из ДВУХ мест —
    // одиночная тема и тема внутри chain-группы (см. return ниже).
    const renderTopicCard = (topic: SkillTopic, accentIn: GroupAccent, nested = false, blockTitle?: string, unitNumber: number | null = null, petHere = false) => {
        // Простой вид: у каждого юнита свой цвет палитры, как в Задачнике (/learn).
        if (simple && !cozy) { const u = getUnitButtonColor(Math.max(0, topics.findIndex((t) => t.id === topic.id))); accentIn = { button: u.button, bottom: u.bottom }; }
        // блоки-задания второй части («ЕГЭ 16») — золотые, чтобы бросались в глаза
        const egeBlock = /^ЕГЭ \d+$/.test(topic.title);
        if (egeBlock) accentIn = EGE_BLOCK_ACCENT;
        const accent: GroupAccent = cozy || egeBlock ? accentIn : { button: muteColor(accentIn.button), bottom: muteColor(accentIn.bottom) };
        // Тёплый стиль: пройденный этап — плоский медовый блок с нижней гранью.
        const doneGradient = cozy ? accent.button : `linear-gradient(135deg, ${accent.button} 0%, ${accent.bottom} 100%)`;
        const doneBorder = cozy ? accent.bottom : mixWithWhite(accent.button, 0.5);
        const doneGlow = cozy ? `0 3px 0 ${accent.bottom}` : `0 0 10px -3px ${hexToRgba(accent.button, 0.3)}`;
        // Тема залочена целиком (межюнитная зависимость, см.
        // t_units.unlockAfterTUnitId) — вместо обычной сетки этапов
        // показываем один плейсхолдер с пояснением, что именно нужно
        // пройти сначала. Первый этап темы НЕ считается "автоматически
        // открытым", в отличие от обычной внутриюнитной логики ниже.
        if (topic.locked) {
            return (
                <div
                    key={topic.id}
                    className={cozy ? "rounded-xl px-4 py-3 border-2 border-dashed" : "bg-[#161B20] rounded-2xl px-4 py-3 border border-dashed border-[#333F47]"}
                    style={cozy ? { background: '#262320', borderColor: '#4A433B' } : undefined}
                >
                    <div className="flex items-center gap-2 min-w-0">
                        <Lock className="w-3.5 h-3.5 text-[#56646C] flex-shrink-0" />
                        <span className="text-sm font-medium text-[#6B7880] truncate">{topic.title}</span>
                    </div>
                    <p className="text-xs text-[#56646C] mt-1.5 leading-snug">
                        Откроется после {topic.lockPrereqPartial ? 'первых этапов' : 'полного прохождения'} «{topic.lockPrereqTitle}»
                    </p>
                </div>
            );
        }

        return (
                    <div
                        key={topic.id}
                        ref={(el) => { topicRefs.current[topic.title] = el; }}
                        className={simple ? "transition-shadow duration-300" : cozy ? "rounded-xl px-4 py-3 transition-shadow duration-300" : "bg-[#1A252B] rounded-2xl px-4 py-3 transition-shadow duration-300"}
                        style={simple ? (highlightedTopic === topic.title ? { boxShadow: `0 0 0 3px ${accentIn.button}`, borderRadius: 16 } : undefined) : cozy ? {
                            background: COZY.card,
                            border: `3px solid ${COZY.cardBorder}`,
                            boxShadow: highlightedTopic === topic.title ? `0 0 0 3px ${accent.button}, 0 6px 0 ${COZY.cardEdge}` : `0 6px 0 ${COZY.cardEdge}`,
                        } : {
                            ...(nested ? {} : { border: `2px solid ${hexToRgba(accent.button, 0.55)}`, backgroundImage: `linear-gradient(180deg, ${hexToRgba(accent.button, 0.07)}, transparent 60%)` }),
                            ...(highlightedTopic === topic.title ? { boxShadow: '0 0 0 2px #4A90D9' } : {}),
                        }}
                    >
                        {simple && (() => {
                            const examStage = topic.stages.find((st) => st.isBossExam);
                            const rank = examStage ? getBossRank(examStage.bossWins ?? 0) : null;
                            const bannerTitle = topic.imageSrc === HERO_HALF_CIRCLE ? HERO_HALF_CIRCLE_TITLE.join(' ') : topic.title;
                            return (
                                <button
                                    type="button"
                                    onClick={() => openUnitMenu(topic.id)}
                                    className="relative mb-5 block w-full overflow-hidden rounded-2xl px-4 pt-4 pb-3.5 text-left text-white border-b-[6px] active:border-b-0"
                                    style={{ background: `linear-gradient(135deg, ${accentIn.button}, ${accentIn.bottom})`, borderBottomColor: accentIn.bottom }}
                                    aria-label="Выбрать юнит"
                                >
                                    {(() => {
                                        const art = !examStage && hasBannerArt(topic.title, topic.egeTasks)
                                        const keyEl = !cozy && topic.egeTasks && topic.egeTasks.length > 0 ? <UnitEgeKey tasks={topic.egeTasks} /> : null
                                        if (art) return (
                                            <>
                                                <div className="flex items-start justify-between gap-3">
                                                    <div className="min-w-0 flex-1">
                                                        <h2 className="text-xl font-bold tracking-tight break-words">{bannerTitle}</h2>
                                                        {unitNumber != null && <p className="text-white/80 text-sm mt-1">Тема {unitNumber}</p>}
                                                        {egeBlock && <p className="mt-1 text-sm font-black uppercase tracking-wide">Вторая часть: проценты и кредиты</p>}
                                                    </div>
                                                    {/* визитка темы: анимация из урока в окошке справа (выбор пользователя 2026-12-28) */}
                                                    <span className="h-[84px] w-[132px] shrink-0 overflow-hidden rounded-xl bg-black/30 ring-2 ring-white/15"><TopicBannerArt title={topic.title} egeTasks={topic.egeTasks} /></span>
                                                </div>
                                                <div className="mt-2 flex items-end justify-between gap-2">
                                                    <span className="min-w-0">{keyEl}</span>
                                                    <span className="-mb-1 -mr-1 flex shrink-0 items-center"><NavMedal percent={topic.percentage} size={44} onColor /><ChevronDown className="w-5 h-5 -rotate-90 opacity-80" /></span>
                                                </div>
                                            </>
                                        )
                                        return (
                                            <>
                                                <div className="flex items-center justify-between gap-3">
                                                    <h2 className="text-xl font-bold tracking-tight break-words">{bannerTitle}</h2>
                                                    <span className="flex items-center gap-2 flex-shrink-0">
                                                        {examStage ? (rank && <span className="text-sm font-black px-2 py-0.5 rounded-full bg-black/25">{rank.title}</span>)
                                                            : <span className="-my-3 -mr-1"><NavMedal percent={topic.percentage} size={80} onColor /></span>}
                                                        <ChevronDown className="w-5 h-5 -rotate-90 opacity-80" />
                                                    </span>
                                                </div>
                                                {unitNumber != null && <p className="text-white/80 text-sm mt-1">Тема {unitNumber}</p>}
                                                {egeBlock && <p className="mt-1 text-sm font-black uppercase tracking-wide">Вторая часть: проценты и кредиты</p>}
                                                {keyEl && <div className="mt-1.5">{keyEl}</div>}
                                            </>
                                        )
                                    })()}
                                </button>
                            );
                        })()}
                        {!simple && topic.imageSrc === HERO_HALF_CIRCLE ? (
                            <div className="flex items-center gap-3 pb-3 mb-3 border-b" style={{ borderColor: hexToRgba(accent.button, 0.25) }}>
                                {unitNumber != null && <UnitNumberSticker n={unitNumber} size="lg" />}
                                <div className="flex-shrink-0" style={{ color: cozy ? COZY.title : accent.button }}>
                                    <div className="text-lg font-extrabold leading-tight">
                                        {HERO_HALF_CIRCLE_TITLE.map((line) => <div key={line}>{line}</div>)}
                                    </div>
                                </div>
                                <div className="flex-1 flex justify-center min-w-0">
                                    <HalfCircleHero color={cozy ? COZY.title : accent.button} />
                                </div>
                            </div>
                        ) : !simple && topic.imageSrc ? (
                            <div
                                className="flex items-center justify-center rounded-xl mb-3 py-2 overflow-hidden"
                                style={{ background: hexToRgba(accent.button, cozy ? 0.12 : 0.08) }}
                            >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={topic.imageSrc} alt="" draggable={false} className="h-[84px] w-auto max-w-full select-none" />
                            </div>
                        ) : null}
                        {!simple && topic.imageSrc !== HERO_HALF_CIRCLE && (<div className="flex items-center gap-2 pb-2.5 mb-3 border-b min-w-0" style={{ borderColor: hexToRgba(accent.button, 0.22) }}>
                            <span className="w-1.5 h-5 rounded-full flex-shrink-0" style={{ background: `linear-gradient(180deg, ${accent.button}, ${accent.bottom})` }} />
                            {unitNumber != null && <UnitNumberSticker n={unitNumber} />}
                            {topic.title !== blockTitle && <span className="text-base font-extrabold truncate" style={{ color: cozy ? COZY.title : accent.button }}>{topic.title}</span>}
                            {(() => {
                                const examStage = topic.stages.find((st) => st.isBossExam);
                                if (!examStage) return simple ? null : <span className="flex-shrink-0 ml-auto -my-2"><NavMedal percent={topic.percentage} size={60} /></span>;
                                const rank = getBossRank(examStage.bossWins ?? 0);
                                return rank ? <span className="text-xs font-black flex-shrink-0 px-2 py-0.5 rounded-full ml-auto" style={{ color: rank.color, backgroundColor: hexToRgba(rank.color, 0.15) }}>{rank.title}</span> : null;
                            })()}
                        </div>)}

                        {!simple && !cozy && topic.egeTasks && topic.egeTasks.length > 0 && <div className="-mt-1 mb-3"><UnitEgeKey tasks={topic.egeTasks} /></div>}

                        {topic.stages.length > 0 && (() => {
                            // "Фронтир" темы — самый первый ещё не пройденный этап
                            // по порядку. Благодаря последовательной разблокировке
                            // это ВСЕГДА ровно тот единственный этап, что сейчас
                            // реально разблокирован и не done (кроме админа — там
                            // разблокировано всё сразу, но "что делать дальше по
                            // порядку" всё равно однозначно определяется так же).
                            // -1, если тема уже пройдена целиком — тогда подсказка
                            // никому не показывается.
                            const frontierIdx = topic.stages.findIndex((st) => st.percentage < UNLOCK_THRESHOLD);
                            // Порядковый номер СРЕДИ степбайстеп-этапов этой темы
                            // (1, 2, 3...) — по индексу в topic.stages, не по trueIdx
                            // напрямую (обычные этапы номер не получают, null).
                            const stepByStepNumbers: (number | null)[] = [];
                            let stepByStepCounter = 0;
                            topic.stages.forEach((st) => {
                                if (st.isStepByStep) {
                                    stepByStepCounter += 1;
                                    stepByStepNumbers.push(stepByStepCounter);
                                } else {
                                    stepByStepNumbers.push(null);
                                }
                            });
                            if (simple) {
                                return (
                                    <StagePath
                                        topic={topic}
                                        accent={accentIn}
                                        cozy={cozy}
                                        isAdmin={isAdmin}
                                        frontierIdx={frontierIdx}
                                        stepNums={stepByStepNumbers}
                                        doneGradient={doneGradient}
                                        doneBorder={doneBorder}
                                        doneGlow={doneGlow}
                                        pet={petHere && pendingRevealId === null && petProps ? <TrainerPet {...petProps} compact /> : null}
                                        petRow={petHere && pendingRevealId === null && petProps ? <TrainerPet {...petProps} compact row /> : null}
                                        cheerPet={petProps ? (c, w) => <TrainerPet {...petProps} compact cheer={c} walking={w.walking} arrived={w.arrived} flip={w.flip} bubbleSide={w.side} /> : undefined}
                                        revealId={pendingRevealId}
                                        revealWalk={connectorRevealed}
                                        revealRef={topic.stages.some((st) => st.id === pendingRevealId) ? targetStageRef : undefined}
                                    />
                                );
                            }
                            return (
                            <div className="flex flex-col">
                                {chunkStages(topic.stages, COLUMNS_PER_ROW).map((row, rowIdx, allRows) => {
                                    const rowStartIdx = rowIdx * COLUMNS_PER_ROW;
                                    const isReversed = rowIdx % 2 === 1;
                                    const isLastRow = rowIdx === allRows.length - 1;

                                    // Фиксированная сетка на COLUMNS_PER_ROW колонок
                                    // боксов, между ними — колонки-"щели" под линию
                                    // соединителя (бокс,щель,бокс,щель,...,бокс).
                                    // Раньше ряд был обычным flex — при НЕПОЛНОМ
                                    // ряду (последняя тема, этапов не кратно 4) он
                                    // просто сжимался до фактического числа боксов
                                    // и растягивался на всю ширину карточки, из-за
                                    // чего элементы уезжали не в свои колонки. Сетка
                                    // с явными колонками, где недостающие боксы —
                                    // просто пустая ячейка, решает это: у каждого
                                    // этапа всегда его "настоящая" колонка, даже
                                    // если ряд не заполнен целиком.
                                    const gridTemplate = Array.from({ length: COLUMNS_PER_ROW }, () => '36px').join(' 1fr ');

                                    // Колонка бокса под порядковым номером внутри
                                    // ряда j (0-индекс) — при развороте ряда змейкой
                                    // считаем от конца, независимо от того, сколько
                                    // боксов реально есть в ряду (иначе неполный
                                    // развёрнутый ряд не дотягивался бы до правого
                                    // края, где должен продолжать предыдущий ряд).
                                    const boxColumn = (j: number) => (isReversed ? COLUMNS_PER_ROW - 1 - j : j) * 2 + 1;

                                    return (
                                        <div key={rowIdx}>
                                            <div className={`grid items-center ${row.some((r) => r.badge) ? 'pb-7' : ''}`} style={{ gridTemplateColumns: gridTemplate }}>
                                                {row.map((s, j) => {
                                                    const trueIdx = rowStartIdx + j;
                                                    const prevStage = trueIdx > 0 ? topic.stages[trueIdx - 1] : null;
                                                    // extraLocked — точечная доп. блокировка ПОВЕРХ обычной
                                                    // последовательной (см. SkillStage.extraLocked выше) —
                                                    // например, этап 8 темы "Тригонометрическая окружность"
                                                    // ждёт ещё и отдельный юнит целиком. isAdmin обходит и её.
                                                    const unlockedReal = isAdmin || ((trueIdx === 0 || (prevStage !== null && prevStage.percentage >= UNLOCK_THRESHOLD)) && !s.extraLocked);
                                                    const doneReal = s.percentage >= UNLOCK_THRESHOLD;
                                                    const isLastOverall = trueIdx === topic.stages.length - 1;
                                                    // Финальный этап темы — всегда босс; промежуточный
                                                    // "контрольная"-урок (по названию, см. isReviewStage
                                                    // выше) — тоже, мини-босс с миксом уже пройденных формул.
                                                    const isBoss = isLastOverall || isReviewStage(s.title);
                                                    // Сундук — один промежуточный (не боссовский) этап в
                                                    // середине списка, чисто по позиции (без нового поля в
                                                    // БД — тот же принцип конвенции, что isReviewStage выше).
                                                    // Мегасундук — всегда финальный этап (тот же, что уже
                                                    // "босс") — награда щедрее, иконка остаётся 👹 (см.
                                                    // StageIcon), просто подсветка вокруг богаче.
                                                    const isChest = !isBoss && topic.stages.length >= 3 && trueIdx === Math.floor((topic.stages.length - 1) / 2);
                                                    const isMegaChest = isLastOverall && !s.isBossExam;
                                                    const isMythic = isMythicStage(s.title);
                                                    const isBossExam = s.isBossExam === true;
                                                    // Подсказка "сюда нажать дальше" — только на самом фронтире,
                                                    // и только если это не сундук/мегасундук (у тех уже есть
                                                    // своя, более наглая подсветка — дублировать её кольцами
                                                    // было бы избыточно).
                                                    const isFrontier = trueIdx === frontierIdx && !isChest && !isMegaChest && !isMythic;
                                                    const isStepByStep = s.isStepByStep === true;
                                                    const stepNumber = isStepByStep ? stepByStepNumbers[trueIdx] : null;
                                                    const stageHref = s.proLocked ? `/pro?from=lesson&l=${s.id}` : `/t-lesson/${s.id}`;
                                                    const Icon = STAGE_ICONS[trueIdx % STAGE_ICONS.length];
                                                    const col = boxColumn(j);

                                                    // Этот квадратик — тот самый, что пользователь только
                                                    // что прошёл (reveal "locked-visual → done-visual"), или
                                                    // следующий за ним (reveal "locked → unlocked"). Оба флага
                                                    // взаимоисключающие для одного и того же трюка id.
                                                    const isRevealTarget = pendingRevealId !== null && s.id === pendingRevealId;
                                                    const isRevealNext = pendingRevealId !== null && prevStage !== null && prevStage.id === pendingRevealId;

                                                    // "Видимое" (возможно, ещё задержанное анимацией)
                                                    // состояние — используется для всего остального в этой
                                                    // итерации (цвет соединителя дальше по коду).
                                                    const done = isRevealTarget ? (stageRevealed && doneReal) : doneReal;
                                                    const unlocked = isRevealNext ? (nextRevealed && unlockedReal) : unlockedReal;

                                                    let stageBox: React.ReactNode;

                                                    if (isRevealTarget) {
                                                        // Кроссфейд между "было" (обычный незавершённый вид)
                                                        // и "стало" (премиальный градиент) — CSS/framer-motion
                                                        // не умеют плавно интерполировать МЕЖДУ двумя разными
                                                        // background-градиентами напрямую, поэтому оба слоя
                                                        // рендерятся одновременно друг над другом и один гаснет,
                                                        // пока другой проявляется.
                                                        stageBox = (
                                                            <div className="relative w-9 h-9">
                                                                <motion.div
                                                                    className="absolute inset-0"
                                                                    animate={{ opacity: stageRevealed ? 0 : 1 }}
                                                                    transition={{ duration: 0.35 }}
                                                                >
                                                                    <TrainerStageLink
                                                                        href={stageHref}
                                                                        title={s.title}
                                                                        subtitle={`${topic.title} · этап ${trueIdx + 1}`}
                                                                        accent={accent.button}
                                                                        className="relative flex-shrink-0 w-9 h-9 rounded-lg flex items-center justify-center transition-transform hover:scale-105"
                                                                        style={{
                                                                            background: isBossExam ? 'transparent' : UNLOCKED_BG,
                                                                            border: isBossExam ? '2px solid transparent' : `2px solid ${accent.button}`,
                                                                            boxShadow: isBossExam ? 'none' : undefined,
                                                                        }}
                                                                        icon={<StageIcon accent={accent.button} isBoss={isBoss} isBossExam={isBossExam} skullHue={getBossRank(s.bossWins ?? 0)?.hue ?? 0} isMythic={isMythic} isChest={isChest} isStepByStep={isStepByStep} stepNumber={stepNumber} Icon={Icon} color={accent.button} />}
                                                                    />
                                                                </motion.div>
                                                                <motion.div
                                                                    className="absolute inset-0"
                                                                    initial={{ opacity: 0, scale: 1 }}
                                                                    animate={stageRevealed ? { opacity: 1, scale: [1, 1.2, 1] } : { opacity: 0 }}
                                                                    transition={{ duration: 0.55, ease: 'easeOut' }}
                                                                >
                                                                    <TrainerStageLink
                                                                        href={stageHref}
                                                                        title={s.title}
                                                                        subtitle={`${topic.title} · этап ${trueIdx + 1}`}
                                                                        accent={accent.button}
                                                                        className="relative flex-shrink-0 w-9 h-9 rounded-lg flex items-center justify-center transition-transform hover:scale-105"
                                                                        style={{
                                                                            background: isBossExam ? 'transparent' : doneGradient,
                                                                            border: isBossExam ? '2px solid transparent' : `2px solid ${doneBorder}`,
                                                                            boxShadow: isBossExam ? 'none' : doneGlow,
                                                                        }}
                                                                        icon={<StageIcon accent={accent.button} isBoss={isBoss} isBossExam={isBossExam} skullHue={getBossRank(s.bossWins ?? 0)?.hue ?? 0} isMythic={isMythic} isChest={isChest} isStepByStep={isStepByStep} stepNumber={stepNumber} Icon={Icon} color={DONE_ICON_COLOR} />}
                                                                        extra={isBoss ? null : null}
                                                                    />
                                                                </motion.div>
                                                            </div>
                                                        );
                                                    } else if (isRevealNext) {
                                                        // Locked-заглушка (даже не ссылка) гаснет, под ней
                                                        // проявляется настоящая рабочая TrainerStageLink —
                                                        // ровно момент "теперь сюда можно зайти".
                                                        stageBox = (
                                                            <div className="relative w-9 h-9">
                                                                <motion.div
                                                                    className="absolute inset-0"
                                                                    animate={{ opacity: nextRevealed ? 0 : 1 }}
                                                                    transition={{ duration: 0.3 }}
                                                                >
                                                                    <div
                                                                        className="flex-shrink-0 w-9 h-9 rounded-lg flex items-center justify-center"
                                                                        style={{ border: isBossExam ? '2px solid transparent' : `2px solid ${LOCKED_BORDER}` }}
                                                                    >
                                                                        <StageIcon accent={accent.button} isBoss={isBoss} isBossExam={isBossExam} skullHue={getBossRank(s.bossWins ?? 0)?.hue ?? 0} isMythic={isMythic} isChest={isChest} isStepByStep={isStepByStep} stepNumber={stepNumber} Icon={Icon} color={LOCKED_ICON_COLOR} dim />
                                                                    </div>
                                                                </motion.div>
                                                                <motion.div
                                                                    className="absolute inset-0"
                                                                    initial={{ opacity: 0, scale: 0.8 }}
                                                                    animate={nextRevealed ? { opacity: 1, scale: [0.8, 1.12, 1] } : { opacity: 0 }}
                                                                    transition={{ duration: 0.5, ease: 'easeOut' }}
                                                                >
                                                                    <TrainerStageLink
                                                                        href={stageHref}
                                                                        title={s.title}
                                                                        subtitle={`${topic.title} · этап ${trueIdx + 1}`}
                                                                        accent={accent.button}
                                                                        className="relative flex-shrink-0 w-9 h-9 rounded-lg flex items-center justify-center transition-transform hover:scale-105"
                                                                        style={{
                                                                            background: isBossExam ? 'transparent' : UNLOCKED_BG,
                                                                            border: isBossExam ? '2px solid transparent' : `2px solid ${accent.button}`,
                                                                            boxShadow: isBossExam ? 'none' : undefined,
                                                                        }}
                                                                        icon={<StageIcon accent={accent.button} isBoss={isBoss} isBossExam={isBossExam} skullHue={getBossRank(s.bossWins ?? 0)?.hue ?? 0} isMythic={isMythic} isChest={isChest} isStepByStep={isStepByStep} stepNumber={stepNumber} Icon={Icon} color={accent.button} />}
                                                                    />
                                                                </motion.div>
                                                            </div>
                                                        );
                                                    } else if (unlocked) {
                                                        stageBox = (
                                                            <TrainerStageLink
                                                                href={stageHref}
                                                                title={s.title}
                                                                subtitle={`${topic.title} · этап ${trueIdx + 1}`}
                                                                accent={accent.button}
                                                                className="relative flex-shrink-0 w-9 h-9 rounded-lg flex items-center justify-center transition-transform hover:scale-105"
                                                                style={{
                                                                    background: isBossExam ? 'transparent' : (done ? doneGradient : UNLOCKED_BG),
                                                                    border: isBossExam ? '2px solid transparent' : `2px solid ${(done ? doneBorder : accent.button)}`,
                                                                    boxShadow: isBossExam ? 'none' : (done ? (cozy ? doneGlow : `${doneGlow}, ${TILE_SHEEN}`) : (cozy ? `0 3px 0 ${accent.bottom}` : TILE_SHEEN)),
                                                                }}
                                                                icon={<StageIcon accent={accent.button} isBoss={isBoss} isBossExam={isBossExam} skullHue={getBossRank(s.bossWins ?? 0)?.hue ?? 0} isMythic={isMythic} isChest={isChest} isStepByStep={isStepByStep} stepNumber={stepNumber} Icon={Icon} color={done ? DONE_ICON_COLOR : accent.button} />}
                                                                extra={isBoss && done ? null : null}
                                                            />
                                                        );
                                                    } else {
                                                        stageBox = (
                                                            <div
                                                                className="flex-shrink-0 w-9 h-9 rounded-lg flex items-center justify-center"
                                                                style={{ border: isBossExam ? '2px solid transparent' : `2px solid ${LOCKED_BORDER}` }}
                                                                title={s.extraLocked && s.extraLockedPrereqTitle ? `Сначала пройди «${s.extraLockedPrereqTitle}»` : undefined}
                                                            >
                                                                <StageIcon accent={accent.button} isBoss={isBoss} isBossExam={isBossExam} skullHue={getBossRank(s.bossWins ?? 0)?.hue ?? 0} isMythic={isMythic} isChest={isChest} isStepByStep={isStepByStep} stepNumber={stepNumber} Icon={Icon} color={LOCKED_ICON_COLOR} dim />
                                                            </div>
                                                        );
                                                    }

                                                    // "Фитиль" — соединитель ДО следующего бокса в этом же
                                                    // ряду. Реальный прогрессивный залив (scaleX от 0 до 1)
                                                    // только для конкретно того соединителя, что идёт СРАЗУ
                                                    // после только что пройденного этапа — остальные просто
                                                    // статично в своём цвете, без анимации на каждый рендер.
                                                    const isFuseHere = isRevealTarget && j < row.length - 1;

                                                    return (
                                                        <React.Fragment key={s.id}>
                                                            <div
                                                                ref={isRevealTarget ? targetStageRef : undefined}
                                                                style={{ gridColumn: col, gridRow: 1 }}
                                                                className="flex justify-center relative"
                                                            >
                                                                {s.badge && (
                                                                    <span
                                                                        className="absolute top-full mt-1 left-1/2 -translate-x-1/2 whitespace-pre-line text-center text-[11px] font-extrabold leading-[1.15] pointer-events-none"
                                                                        style={{ color: unlockedReal ? accent.button : LOCKED_ICON_COLOR, minWidth: 56, textShadow: LABEL_SHADOW }}
                                                                    >
                                                                        {s.badge}
                                                                    </span>
                                                                )}
                                                                {isStepByStep && (
                                                                    <MapLessonShare lessonId={s.id} lessonTitle={s.title} paid={s.proLocked} className="absolute -top-2 -right-1 z-20 h-5 w-5" />
                                                                )}
                                                                {isBossExam && (s.bossWins ?? 0) > 0 && (
                                                                    <span className={`absolute top-1/2 -translate-y-1/2 flex flex-col leading-tight whitespace-nowrap ${isReversed ? 'right-full mr-1.5 items-end' : 'left-full ml-1.5'}`}>
                                                                        <span className="text-sm font-black text-[#F09B38]">×{s.bossWins}</span>
                                                                        <span className="text-[10px] font-bold" style={{ color: getBossRank(s.bossWins ?? 0)?.color }}>{getBossRank(s.bossWins ?? 0)?.title}</span>
                                                                    </span>
                                                                )}
                                                                {stageBox}
                                                                {s.proLocked && (
                                                                    <ProBadge className={cn("absolute -top-3 left-1/2 -translate-x-1/2 z-20 scale-[0.72] pointer-events-none", !unlockedReal && "opacity-60")} />
                                                                )}
                                                            </div>

                                                            {j < row.length - 1 && (
                                                                <div style={{ gridColumn: Math.min(col, boxColumn(j + 1)) + 1, gridRow: 1 }} className="-mx-1">
                                                                    <PathRail filled={done} fuse={isFuseHere} revealed={connectorRevealed} reversed={isReversed}
                                                                        color={accent.button} edge={accent.bottom} groove={LOCKED_BORDER} />
                                                                </div>
                                                            )}
                                                        </React.Fragment>
                                                    );
                                                })}
                                            </div>
                                            {!isLastRow && (() => {
                                                // Тот же "фитиль" для вертикального соединителя между
                                                // рядами — срабатывает, только когда только что пройденный
                                                // этап оказался ПОСЛЕДНИМ в своём ряду (следующий этап уже
                                                // на новой строке змейки).
                                                const lastInRow = row[row.length - 1];
                                                const isFuseHereVertical = pendingRevealId !== null && lastInRow.id === pendingRevealId;
                                                const doneHere = lastInRow.percentage >= UNLOCK_THRESHOLD;
                                                return (
                                                    <div className={`flex ${isReversed ? 'justify-start' : 'justify-end'}`}>
                                                        <div className="w-9 flex justify-center">
                                                            <PathRail vertical filled={doneHere} fuse={isFuseHereVertical} revealed={connectorRevealed}
                                                                color={accent.button} edge={accent.bottom} groove={LOCKED_BORDER} />
                                                        </div>
                                                    </div>
                                                );
                                            })()}
                                        </div>
                                    );
                                })}
                            </div>
                            );
                        })()}

                    </div>
        );
    };

    return (
        <div className="w-full max-w-xl mx-auto" style={TREE_VARS[theme]}>
            <div className="flex flex-col gap-3">
                {!simple && renderGroups.length > 1 && (
                    <div
                        className={cozy ? "flex flex-wrap gap-1 p-1 rounded-xl" : "flex flex-wrap gap-1 p-1 rounded-2xl bg-[#232F34]"}
                        style={cozy ? { background: COZY.card, border: `3px solid ${COZY.cardBorder}`, boxShadow: `0 5px 0 ${COZY.cardEdge}` } : undefined}
                    >
                        {renderGroups.map((g) => {
                            const key = groupKey(g);
                            const isActive = key === activeGroupKey;
                            const locked = isGroupLocked(g);
                            return (
                                <button
                                    key={key}
                                    type="button"
                                    disabled={locked}
                                    onClick={() => { if (!locked) { setActiveGroupKey(key); saveNav(key); } }}
                                    title={locked ? 'Скоро откроется' : undefined}
                                    className={cn("relative flex-grow whitespace-nowrap px-3 py-2 rounded-xl text-sm font-extrabold transition-colors", locked && "opacity-40 cursor-not-allowed")}
                                    style={{ color: isActive ? (cozy ? COZY.darkText : '#FFFFFF') : (cozy ? '#D9C4A3' : '#9AA7B0') }}
                                >
                                    {isActive && (
                                        <motion.span
                                            layoutId="trainer-unit-tab-pill"
                                            className={cozy ? "absolute inset-0 rounded-lg" : "absolute inset-0 rounded-xl"}
                                            style={cozy
                                                ? { background: ACC.button, boxShadow: `0 3px 0 ${ACC.bottom}` }
                                                : { background: `linear-gradient(135deg, ${GROUP_ACCENTS[0].button}, ${GROUP_ACCENTS[0].bottom})`, boxShadow: `0 4px 14px -4px ${hexToRgba(GROUP_ACCENTS[0].button, 0.7)}` }}
                                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                        />
                                    )}
                                    <span className="relative z-10 inline-flex items-center gap-1">{locked && <Lock className="h-3.5 w-3.5" />}{groupLabel(g)}</span>
                                </button>
                            );
                        })}
                    </div>
                )}
                {simple && renderGroups.length > 1 && (
                    <Sheet open={unitMenuOpen} onOpenChange={setUnitMenuOpen} modal={false}>
                        {/* Не модальное окно: у модального блокировка прокрутки сбрасывала страницу в начало.
                            Затемнение рисуем сами. */}
                        {unitMenuOpen && <div className="fixed inset-0 z-[99] bg-black/70" onClick={() => setUnitMenuOpen(false)} aria-hidden />}
                        {(() => {
                            const unitsList = (
                            <div className="flex flex-col gap-4 pb-8">
                                {renderGroups.map((g) => {
                                    const key = groupKey(g);
                                    const isActive = key === activeGroupKey;
                                    const locked = isGroupLocked(g);
                                    const gTopics = groupTopics(g);
                                    // Под заголовком — пункты с медалями. Если в группе один юнит с тем же названием
                                    // («Степени и корни», «Теорема Виета») — пунктов под заголовком нет.
                                    const single = gTopics.length === 1 && gTopics[0].title === groupLabel(g);
                                    // В меню только названия юнитов; уроки внутри юнита не перечисляем.
                                    const rows = single
                                        ? [] as { id: number; title: string; percent: number; topicTitle: string; here: boolean; count: number }[]
                                        : gTopics.map((t) => ({
                                            id: t.id, title: t.title, percent: t.percentage, topicTitle: t.title, count: t.stages.length,
                                            here: isActive && (menuTopicId != null ? menuTopicId === t.id : gTopics[0].id === t.id),
                                        }));
                                    return (
                                        <div key={key} className="flex flex-col gap-2">
                                            <button
                                                type="button"
                                                disabled={locked}
                                                onClick={() => goToGroup(key)}
                                                className={cn("flex items-center gap-3 rounded-2xl px-4 py-3 text-left", NAV_ITEM_PRESS, locked && "opacity-45 cursor-not-allowed")}
                                                style={locked
                                                    ? { background: '#1A2328', boxShadow: 'inset 0 0 0 2px #26323A, 0 4px 0 #0C1215' }
                                                    : isActive
                                                        ? { background: 'linear-gradient(180deg, #3A4B55 0%, #2A3840 100%)', boxShadow: 'inset 0 0 0 2.5px #F2F7FB, inset 0 2px 0 rgba(255,255,255,0.25), 0 5px 0 #0A0F12' }
                                                        : { background: 'linear-gradient(180deg, #2B3941 0%, #222E35 100%)', boxShadow: 'inset 0 0 0 2px #3A4952, inset 0 2px 0 rgba(255,255,255,0.08), 0 5px 0 #0A0F12' }}
                                            >
                                                <span className="flex-1 min-w-0 text-[17px] font-black leading-tight tracking-wide" style={{ color: locked ? '#72838D' : '#FFFFFF' }}>
                                                    {groupLabel(g)}
                                                    {single && <span className="mt-1.5 flex"><LessonsPill n={gTopics[0].stages.length} /></span>}
                                                </span>
                                                {locked ? <Lock className="w-5 h-5 text-[#72838D] flex-shrink-0" /> : <ChevronRight className="w-5 h-5 text-[#9FB0BA] flex-shrink-0" />}
                                            </button>
                                            {!locked && rows.length > 0 && (
                                                <div className="flex flex-col gap-1.5 ml-2">
                                                    {rows.map((r) => (
                                                        <button
                                                            key={r.id}
                                                            type="button"
                                                            onClick={() => goToGroup(key, r.topicTitle)}
                                                            className="flex items-center gap-2 rounded-2xl pl-3 pr-1.5 py-1 text-left transition-transform active:translate-y-[2px]"
                                                            style={r.here
                                                                ? { background: 'rgba(242,247,251,0.1)', boxShadow: 'inset 0 0 0 2px rgba(242,247,251,0.6)' }
                                                                : { background: 'rgba(255,255,255,0.03)' }}
                                                        >
                                                            <span className="flex-1 min-w-0 text-[14px] font-extrabold leading-tight" style={{ color: r.here ? '#FFFFFF' : '#D5DEE4' }}>
                                                                {r.title}
                                                                <span className="mt-1 flex"><LessonsPill n={r.count} small /></span>
                                                            </span>
                                                            <NavMedal percent={r.percent} />
                                                        </button>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                            );
                            const hasEge = topics.some((t) => t.egeTasks?.length);
                            // ЕГЭ Математика: шапка («Тренажеры», N из 19, тоггл) одна и та же в обоих видах, меняется только список под ней
                            return hasEge ? (
                        <SheetContent side="left" className="p-0 z-[100] flex w-[82%] [&>button.absolute]:hidden flex-col gap-0 overflow-hidden border-[#2A363C] bg-[#151F23] sm:max-w-xs">
                            {coursePicker && <UnitSheetCoursePicker courses={coursePicker.courses} activeCourseId={coursePicker.activeCourseId} />}
                            <SheetTitle className="sr-only">Тренажеры</SheetTitle>
                            <div className={cn('flex min-h-0 flex-1 flex-col', coursePicker ? 'pt-2' : 'pt-6')}>
                                <EgeTrailMenu
                                    listOverride={menuByTopic ? unitsList : undefined}
                                    modeToggle={<MenuModeToggle byTopic={menuByTopic} onChange={changeMenuMode} />}
                                    topics={topics}
                                    hereId={menuTopicId}
                                    lockedIds={new Set(renderGroups.filter(isGroupLocked).flatMap(groupTopics).map((t) => t.id))}
                                    onGo={(id) => {
                                        const g = renderGroups.find((x) => groupTopics(x).some((t) => t.id === id));
                                        if (g) goToGroup(groupKey(g), topics.find((t) => t.id === id)?.title);
                                    }}
                                />
                            </div>
                        </SheetContent>
                            ) : (
                                <SheetContent side="left" className={NAV_SHEET_CLASS}>
                                    {coursePicker && <UnitSheetCoursePicker courses={coursePicker.courses} activeCourseId={coursePicker.activeCourseId} />}
                                    <div className={cn("pl-5 pr-12 pb-3", coursePicker ? "pt-3" : "pt-6")}>
                                        <SheetTitle className="text-lg font-extrabold text-white">Юниты</SheetTitle>
                                    </div>
                                    <div className="px-4">{unitsList}</div>
                                </SheetContent>
                            );
                        })()}
                    </Sheet>
                )}
                {renderGroups.map((g) => {
                    const key = groupKey(g);
                    if (key !== activeGroupKey) return null;
                    // Тёплый стиль: плитки этапов (и связи между ними) — в тон дерева.
                    const accent = cozy ? COZY_WOOD_TILE : ACC;
                    return (
                        <motion.div
                            key={key}
                            initial={{ opacity: 0, y: 14 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ type: 'spring', stiffness: 300, damping: 26 }}
                            className="flex flex-col gap-2.5"
                        >
                            {(() => {
                                const gts = groupTopics(g);
                                const hasFrontier = (t: SkillTopic) => !t.locked && t.stages.some((st) => st.percentage < UNLOCK_THRESHOLD);
                                const petTopic = simple && petProps ? (gts.find((t) => t.isLastActive && hasFrontier(t)) ?? gts.find(hasFrontier)) : undefined;
                                return (
                                    <>
                                        {simple && petProps && !petTopic && <TrainerPet {...petProps} />}
                                        {gts.map((t, ti) => renderTopicCard(t, accent, false, groupLabel(g), gts.length > 1 ? ti + 1 : null, petTopic?.id === t.id))}
                                    </>
                                );
                            })()}
                        </motion.div>
                    );
                })}
            </div>
        </div>
    );
};
