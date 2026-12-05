// app/lesson/challenge-nav.tsx
//
// Панель выбора номера задачи в уроке. По умолчанию — тонкая горизонтально
// прокручиваемая строка (сама сдвигается так, чтобы впереди текущей задачи
// всегда были видны следующие номера),
// чтобы не занимать экран в уроках с большим числом задач (30-40+). Кнопка
// "▾" справа разворачивает панель в полную сетку для обзора/дальнего прыжка.

"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { motion } from "framer-motion";
import { ThunderBadge } from "@/components/thunder-badge";
import { vibrate } from "@/lib/haptics";

type ChallengeItem = { id: number };

type Props = {
    challenges: ChallengeItem[];
    activeId: number;
    doneChallengesId: number[];
    wrongChallengesId: number[];
    dailyChallengeIds?: number[];
    hwChallengeIds?: number[];
    // Задачи с интерактивным "разбором по шагам" (см.
    // components/geometry/TrapezoidWalkthrough.tsx) — помечаем их номер
    // отдельным бейджем, чтобы пользователь сразу видел, с какой задачи
    // логичнее начинать (по прямой просьбе пользователя).
    walkthroughChallengeIds?: number[];
    unitColor: { button: string; bottom: string };
    onClickNumber: (num: number) => void;
};

// Тот же розово-фиолетовый акцент, что и у текст-маркера/гипотенузы в
// TrapezoidWalkthrough/TrapezoidDiagram — единый визуальный язык "здесь
// есть разбор по шагам".
const WALKTHROUGH_ACCENT = '#8B5CF6'

// Сколько номеров держим видимыми впереди и позади текущей задачи.
const LOOK_AHEAD = 3
const LOOK_BEHIND = 2

export const ChallengeNav = ({
    challenges,
    activeId,
    doneChallengesId,
    wrongChallengesId,
    dailyChallengeIds = [],
    hwChallengeIds = [],
    walkthroughChallengeIds = [],
    unitColor,
    onClickNumber,
}: Props) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);
    // Первое позиционирование (открытие урока, сворачивание сетки) — сразу,
    // без проезда по всей ленте; дальше сдвигаемся плавно.
    const isPositionedRef = useRef(false);

    const activeIndex = challenges.findIndex((c) => c.id === activeId);
    const isActiveDone = doneChallengesId.includes(activeId);

    // Лента не прыгает на каждый клик: стоит на месте, пока текущий номер не
    // подошёл к краю. Решённая задача уже «толкает» ленту к следующей.
    // Кнопки берём из DOM по порядку: ref на motion.button не переезжает на
    // новую активную кнопку, из-за этого прежний автоскролл не срабатывал.
    useEffect(() => {
        const row = scrollRef.current;
        if (isExpanded || !row) {
            isPositionedRef.current = false;
            return;
        }
        const buttons = row.children as HTMLCollectionOf<HTMLElement>;
        if (activeIndex < 0 || buttons.length < 2) return;

        const step = buttons[1].offsetLeft - buttons[0].offsetLeft;
        const gap = step - buttons[0].offsetWidth;
        const visible = Math.floor((row.clientWidth + gap) / step);
        const first = Math.round(row.scrollLeft / step);

        const ahead = Math.min(activeIndex + (isActiveDone ? 1 : 0) + LOOK_AHEAD, buttons.length - 1);
        let target = first;
        if (ahead > first + visible - 1) target = ahead - visible + 1;
        if (activeIndex - LOOK_BEHIND < target) target = Math.max(activeIndex - LOOK_BEHIND, 0);

        if (target !== first) {
            row.scrollTo({ left: target * step, behavior: isPositionedRef.current ? "smooth" : "auto" });
        }
        isPositionedRef.current = true;
    }, [activeIndex, isActiveDone, isExpanded]);

    const renderButton = (
        challengeItem: ChallengeItem,
        index: number,
        fill?: boolean,
    ) => {
        const isDaily = dailyChallengeIds.includes(challengeItem.id);
        const isTeacherHW = !isDaily && hwChallengeIds.includes(challengeItem.id);
        const isDone = doneChallengesId.includes(challengeItem.id);
        const isWrong = wrongChallengesId.includes(challengeItem.id);
        const isActive = activeId === challengeItem.id;
        const showDonut = isTeacherHW && !isDone;
        const showThunder = isDaily && !isDone;
        const hasWalkthrough = walkthroughChallengeIds.includes(challengeItem.id);

        const bg = isWrong ? 'rgba(244,63,94,0.14)' : isDone ? 'rgba(74,222,128,0.14)' : '#1A252B';
        const color = isWrong ? '#fb7185' : isDone ? '#4ade80' : '#9AA7B0';
        // Раньше — бейдж-кружок со Sparkles в углу кнопки (absolute,
        // выступал за её границы) — на самой ПЕРВОЙ кнопке строки он
        // упирался в край overflow-x-auto контейнера и обрезался напополам
        // (некуда деться влево). Заменено на мерцание/bounce самой кнопки —
        // ничего не выступает за её собственные границы, обрезаться нечему.
        const glow = hasWalkthrough && !isActive;

        return (
            <motion.button
                key={challengeItem.id}
                onClick={() => { vibrate('light'); onClickNumber(challengeItem.id + 1); }}
                title={hasWalkthrough ? 'Есть разбор по шагам — логично начать с неё' : undefined}
                className={`relative h-7 rounded-lg text-xs font-semibold transition-colors ${fill ? 'w-full' : 'w-7 flex-shrink-0'}`}
                style={{
                    backgroundColor: isActive ? unitColor.button : bg,
                    color: isActive ? '#151F23' : color,
                }}
                animate={glow ? {
                    scale: [1, 1.16, 1],
                    backgroundColor: [bg, `${WALKTHROUGH_ACCENT}55`, bg],
                } : undefined}
                transition={glow ? { duration: 1.6, repeat: Infinity, ease: 'easeInOut' } : undefined}
            >
                {index + 1}

                {showDonut && (
                    <span className="absolute -top-1.5 -right-1 text-[10px]">🍩</span>
                )}
                {showThunder && (
                    <span className="absolute -top-2 -right-2">
                        <ThunderBadge size={16} />
                    </span>
                )}
            </motion.button>
        );
    };

    if (isExpanded) {
        return (
            <div className="flex items-start gap-1.5">
                <div className="flex-1 grid grid-cols-7 sm:grid-cols-10 gap-1">
                    {challenges.map((challengeItem, index) => renderButton(challengeItem, index, true))}
                </div>
                <button
                    type="button"
                    onClick={() => { vibrate('light'); setIsExpanded(false); }}
                    aria-label="Свернуть список задач"
                    className="flex-shrink-0 h-7 w-7 rounded-lg flex items-center justify-center bg-[#1A252B] text-[#9AA7B0] hover:text-[#F2F7FB] transition-colors"
                >
                    <ChevronUp className="h-4 w-4" />
                </button>
            </div>
        );
    }

    return (
        <div className="flex items-center gap-1.5">
            <div
                ref={scrollRef}
                className="flex-1 flex items-center gap-1 overflow-x-auto [&::-webkit-scrollbar]:hidden"
                style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
            >
                {challenges.map((challengeItem, index) => renderButton(challengeItem, index))}
            </div>
            <button
                type="button"
                onClick={() => { vibrate('light'); setIsExpanded(true); }}
                aria-label="Показать все задачи урока"
                className="flex-shrink-0 h-7 w-7 rounded-lg flex items-center justify-center bg-[#1A252B] text-[#9AA7B0] hover:text-[#F2F7FB] transition-colors"
            >
                <ChevronDown className="h-4 w-4" />
            </button>
        </div>
    );
};
