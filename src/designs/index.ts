import type { DesignId } from '../route'
import type { DesignDef } from './types'
import { d1 } from './d1/D1'

export const DESIGNS: Partial<Record<DesignId, DesignDef>> = { d1 }
