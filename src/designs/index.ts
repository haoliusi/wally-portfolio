import type { DesignId } from '../route'
import type { DesignDef } from './types'
import { d1 } from './d1/D1'
import { d2 } from './d2/D2'
import { d4 } from './d4/D4'
import { d5 } from './d5/D5'

export const DESIGNS: Partial<Record<DesignId, DesignDef>> = { d1, d2, d4, d5 }
