'use client'

import { useSyncExternalStore } from 'react'
import type { Transaction } from './types'

export interface Loaded {
  name: string
  transactions: Transaction[]
  matched: number
  checked: number
  minBalance?: number
}

interface Statements {
  files: Loaded[]
  isDemo: boolean
}

/**
 * Statements read on the upload page, kept in memory only so the results page can use them.
 * Nothing is written to storage: a refresh or a new tab starts empty.
 */
const EMPTY: Statements = { files: [], isDemo: false }
let state = EMPTY
const listeners = new Set<() => void>()

export function setStatements(next: Statements) {
  state = next
  listeners.forEach((l) => l())
}

export const clearStatements = () => setStatements(EMPTY)

export function useStatements(): Statements {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => state,
    () => EMPTY,
  )
}
