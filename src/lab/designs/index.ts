import type { DesignId } from '../route'
import type { DesignDef } from './types'
import { d2 } from './d2/D2'
import { d5 } from './d5/D5'
// Archived designs: still runnable from the toolbar's Archive panel, not featured.
import { d1 } from '../archive/d1/D1'
import { d4 } from '../archive/d4/D4'

export const DESIGNS: Partial<Record<DesignId, DesignDef>> = { d1, d2, d4, d5 }
