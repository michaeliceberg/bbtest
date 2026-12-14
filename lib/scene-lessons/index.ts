import type { SceneLesson } from './types'
import { LOG_NEGATIVE, POW_FRAC, POW_MINUS } from './logNegative'
import { LOG_INEQUALITY } from './logInequality'
import { PROB_CLASSIC, PROB_COINS, PROB_AND_OR } from './probability'
import { DERIV_BASIC } from './derivative'
import { PERCENT_BANK, PERCENT_CREDIT } from './percent'
import { PROJECTILE_BASIC } from './projectile'
import { LOG_SUM } from './logSum'
import { LOG_DEF } from './logDef'
import { LOG_SUB } from './logSub'
import { LOG_POW } from './logPow'
import { LOG_SWAP } from './logSwap'
import { LOG_DIV } from './logDiv'
import { LOG_COMBO } from './logCombo'
import { LOG_FLIP } from './logFlip'
import { DUSH_LOG_SUM } from './dushLogSum'
import { DUSH_DERIVATIVE } from './dushDerivative'
import { DERIV_MEANING } from './derivativeMeaning'
import { SKEW_LINES } from './skewLines'
import { CREDIT_TABLE } from './creditTable'
import { GAS_MKT } from './gasMKT'
import { LINE_LESSON, LINE_EGE_LESSON } from './line'
import { PARABOLA_LESSON } from './parabola'
import { HYPERBOLA_LESSON } from './hyperbola'

// Реестр уроков SCENEWALK: ключ — t_challenges.question.
export const SCENE_LESSONS: SceneLesson[] = [LOG_NEGATIVE, POW_MINUS, POW_FRAC, LOG_INEQUALITY, PROB_CLASSIC, PROB_COINS, PROB_AND_OR, DERIV_BASIC, PERCENT_BANK, PERCENT_CREDIT, CREDIT_TABLE, PROJECTILE_BASIC, LOG_SUM, LOG_DEF, LOG_SUB, LOG_POW, LOG_SWAP, LOG_DIV, LOG_COMBO, LOG_FLIP, DUSH_LOG_SUM, DUSH_DERIVATIVE, DERIV_MEANING, SKEW_LINES, GAS_MKT, LINE_LESSON, LINE_EGE_LESSON, PARABOLA_LESSON, HYPERBOLA_LESSON]
export const findSceneLesson = (question: string): SceneLesson =>
    SCENE_LESSONS.find((l) => l.question === question) ?? SCENE_LESSONS[0]
