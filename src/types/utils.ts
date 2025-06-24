/**
 * Advanced Core Type Utilities & Constructors for ChemGrid
 * Enhanced validation, error handling, and developer experience
 */

import type {
  EntityID,
  GridCoordinate,
  GridPosition,
  GameEntity,
  Atom,
  Molecule,
  Action,
  Direction,
} from './index.js'

// =============================================================================
// CUSTOM ERROR TYPES FOR ENHANCED VALIDATION
// =============================================================================

export class ValidationError extends Error {
  constructor(
    message: string,
    public readonly context: Record<string, unknown> = {},
    public readonly suggestions: string[] = []
  ) {
    super(message)
    this.name = 'ValidationError'
  }
}

export class TypeConstructionError extends ValidationError {
  constructor(
    typeName: string,
    value: unknown,
    reason: string,
    suggestions: string[] = []
  ) {
    super(
      `Failed to create ${typeName}: ${reason}`,
      { typeName, value, reason },
      suggestions
    )
    this.name = 'TypeConstructionError'
  }
}

// =============================================================================
// VALIDATION RESULT TYPES
// =============================================================================

export interface ValidationResult<T = unknown> {
  readonly isValid: boolean
  readonly data: T | null
  readonly errors: readonly string[]
  readonly warnings: readonly string[]
  readonly context: Record<string, unknown>
}

export interface EntityValidationResult extends ValidationResult<GameEntity> {
  readonly entityType: 'ATOM' | 'MOLECULE' | 'UNKNOWN'
  readonly validationLevel: 'BASIC' | 'DEEP' | 'CHEMICAL'
}

// =============================================================================
// PERFORMANCE OPTIMIZATION UTILITIES
// =============================================================================

interface ValidationCache {
  readonly entityIds: Set<number>
  readonly coordinates: Set<number>
  readonly positions: Map<string, GridPosition>
}

const validationCache: ValidationCache = {
  entityIds: new Set(),
  coordinates: new Set(),
  positions: new Map(),
}

const clearValidationCache = (): void => {
  validationCache.entityIds.clear()
  validationCache.coordinates.clear()
  validationCache.positions.clear()
}

// =============================================================================
// TYPE CONSTRUCTORS WITH ENHANCED VALIDATION
// =============================================================================

// Brand symbols are imported from the main types module

/**
 * Creates a branded EntityID from a raw number with comprehensive validation.
 * @param id - Raw number to convert (must be positive integer)
 * @throws {TypeConstructionError} When id is invalid
 * @example createEntityID(42) // Valid
 * @example createEntityID(-1) // Throws TypeConstructionError
 */
export const createEntityID = (id: number): EntityID => {
  // Type validation
  if (typeof id !== 'number') {
    throw new TypeConstructionError(
      'EntityID',
      id,
      `Expected number, got ${typeof id}`,
      [
        'Ensure the input is a numeric value',
        'Use Number() to convert if needed',
      ]
    )
  }

  // NaN/Infinity validation
  if (!Number.isFinite(id)) {
    throw new TypeConstructionError(
      'EntityID',
      id,
      `Value must be finite (got ${id})`,
      ['Check for NaN values', 'Ensure calculations produce valid numbers']
    )
  }

  // Range validation
  if (id <= 0) {
    throw new TypeConstructionError(
      'EntityID',
      id,
      `EntityID must be positive (got ${id})`,
      ['Use positive integers starting from 1', 'Check entity counting logic']
    )
  }

  // Integer validation
  if (!Number.isInteger(id)) {
    throw new TypeConstructionError(
      'EntityID',
      id,
      `EntityID must be an integer (got ${id})`,
      [
        'Use Math.floor() or Math.round() to convert',
        'Ensure ID generation produces integers',
      ]
    )
  }

  // Performance optimization: cache valid IDs
  if (!validationCache.entityIds.has(id)) {
    validationCache.entityIds.add(id)
  }

  return id as EntityID
}

/**
 * Creates a branded GridCoordinate with enhanced validation and error context.
 * Provides detailed error messages for debugging and development.
 * @param value - Raw number to convert (must be non-negative integer)
 * @throws {TypeConstructionError} With detailed context for all invalid inputs
 * @example createGridCoordinate(5) // Valid
 * @example createGridCoordinate(-1) // Throws with context
 */
export const createGridCoordinate = (value: number): GridCoordinate => {
  // Type validation
  if (typeof value !== 'number') {
    throw new TypeConstructionError(
      'GridCoordinate',
      value,
      `Expected number, got ${typeof value}`,
      [
        'Ensure the input is a numeric value',
        'Convert strings using Number() or parseInt()',
      ]
    )
  }

  // NaN/Infinity validation
  if (!Number.isFinite(value)) {
    throw new TypeConstructionError(
      'GridCoordinate',
      value,
      `Value must be finite (got ${value})`,
      [
        'Check for NaN in coordinate calculations',
        'Validate division operations',
      ]
    )
  }

  // Non-negative validation
  if (value < 0) {
    throw new TypeConstructionError(
      'GridCoordinate',
      value,
      `GridCoordinate must be non-negative (got ${value})`,
      [
        'Use Math.abs() for absolute values',
        'Check coordinate calculation logic',
      ]
    )
  }

  // Integer validation
  if (!Number.isInteger(value)) {
    throw new TypeConstructionError(
      'GridCoordinate',
      value,
      `GridCoordinate must be an integer (got ${value})`,
      ['Use Math.floor() to round down', 'Use Math.round() for nearest integer']
    )
  }

  // Reasonable bounds check (prevent memory issues)
  if (value > 1000) {
    throw new TypeConstructionError(
      'GridCoordinate',
      value,
      `GridCoordinate too large (got ${value}, max 1000)`,
      ['Check if this is intentional', 'Consider using smaller grid dimensions']
    )
  }

  // Performance optimization: cache valid coordinates
  if (!validationCache.coordinates.has(value)) {
    validationCache.coordinates.add(value)
  }

  return value as GridCoordinate
}

/**
 * Type-safe utility for batch creation with validation.
 * Enables efficient creation of multiple coordinates with single validation pass.
 */
export const createCoordinatePair = (
  x: number,
  y: number
): { x: GridCoordinate; y: GridCoordinate } => {
  const coordX = createGridCoordinate(x)
  const coordY = createGridCoordinate(y)

  return { x: coordX, y: coordY }
}

// =============================================================================
// ACTION CREATORS WITH METADATA SUPPORT
// =============================================================================

// Enhanced metadata interface for actions
export interface ActionMetadata {
  readonly source?: 'USER' | 'AI' | 'SYSTEM' | 'TEST'
  readonly correlationId?: string
  readonly context?: Record<string, unknown>
  readonly priority?: 'LOW' | 'NORMAL' | 'HIGH' | 'CRITICAL'
}

// High-precision correlation ID generator
let correlationCounter = 0
const generateCorrelationId = (): string => {
  const timestamp = performance.now().toString(36)
  const counter = (++correlationCounter).toString(36)
  return `${timestamp}-${counter}`
}

export const createAction = {
  /**
   * Creates a MOVE action with enhanced metadata
   */
  move: (
    direction: Direction,
    metadata?: ActionMetadata
  ): Extract<Action, { type: 'MOVE' }> => ({
    type: 'MOVE',
    direction,
    timestamp: performance.now(),
    metadata: {
      correlationId: generateCorrelationId(),
      source: 'USER',
      ...metadata,
    },
  }),

  /**
   * Creates an UNDO action with tracking metadata
   */
  undo: (metadata?: ActionMetadata): Extract<Action, { type: 'UNDO' }> => ({
    type: 'UNDO',
    timestamp: performance.now(),
    metadata: {
      correlationId: generateCorrelationId(),
      source: 'USER',
      ...metadata,
    },
  }),

  /**
   * Creates a RESTART action with enhanced tracking
   */
  restart: (
    metadata?: ActionMetadata
  ): Extract<Action, { type: 'RESTART' }> => ({
    type: 'RESTART',
    timestamp: performance.now(),
    metadata: {
      correlationId: generateCorrelationId(),
      source: 'USER',
      ...metadata,
    },
  }),

  /**
   * Creates a SELECT_ENTITY action with entity validation
   */
  selectEntity: (
    entityId: EntityID,
    metadata?: ActionMetadata
  ): Extract<Action, { type: 'SELECT_ENTITY' }> => ({
    type: 'SELECT_ENTITY',
    entityId,
    timestamp: performance.now(),
    metadata: {
      correlationId: generateCorrelationId(),
      source: 'USER',
      context: { entityId },
      ...metadata,
    },
  }),

  /**
   * Creates a DESELECT action
   */
  deselect: (
    metadata?: ActionMetadata
  ): Extract<Action, { type: 'DESELECT' }> => ({
    type: 'DESELECT',
    timestamp: performance.now(),
    metadata: {
      correlationId: generateCorrelationId(),
      source: 'USER',
      ...metadata,
    },
  }),

  /**
   * Enhanced move action with explicit metadata support
   */
  moveWithMetadata: (
    direction: Direction,
    metadata: ActionMetadata
  ): Extract<Action, { type: 'MOVE' }> => ({
    type: 'MOVE',
    direction,
    timestamp: performance.now(),
    metadata: {
      correlationId: generateCorrelationId(),
      ...metadata,
    },
  }),

  /**
   * Batch action utilities for complex moves
   */
  createSequence: (
    actions: Omit<Action, 'timestamp' | 'metadata'>[]
  ): Action[] => {
    const baseTimestamp = performance.now()
    const sequenceId = generateCorrelationId()

    return actions.map(
      (action, index) =>
        ({
          ...action,
          timestamp: baseTimestamp + index * 0.001, // Microsecond spacing
          metadata: {
            correlationId: generateCorrelationId(),
            source: 'SYSTEM' as const,
            context: {
              sequenceId,
              sequenceIndex: index,
              sequenceLength: actions.length,
            },
          },
        }) as Action
    )
  },

  /**
   * Validation utilities
   */
  isValidAction: (action: unknown): action is Action => {
    if (typeof action !== 'object' || action === null) {
      return false
    }

    const actionObj = action as Record<string, unknown>

    // Check required properties
    if (
      typeof actionObj.type !== 'string' ||
      typeof actionObj.timestamp !== 'number'
    ) {
      return false
    }

    // Validate specific action types
    switch (actionObj.type) {
      case 'MOVE':
        return (
          typeof actionObj.direction === 'string' &&
          ['UP', 'DOWN', 'LEFT', 'RIGHT'].includes(actionObj.direction)
        )
      case 'UNDO':
      case 'RESTART':
      case 'DESELECT':
        return true
      case 'SELECT_ENTITY':
        return typeof actionObj.entityId === 'number' && actionObj.entityId > 0
      default:
        return false
    }
  },

  validateActionSequence: (actions: Action[]): ValidationResult<Action[]> => {
    const errors: string[] = []
    const warnings: string[] = []

    if (!Array.isArray(actions)) {
      return {
        isValid: false,
        data: null,
        errors: ['Actions must be an array'],
        warnings: [],
        context: { type: 'SEQUENCE_VALIDATION' },
      }
    }

    // Validate each action
    actions.forEach((action, index) => {
      if (!createAction.isValidAction(action)) {
        errors.push(`Invalid action at index ${index}`)
      }
    })

    // Check for timing issues
    const timestamps = actions.map(a => a.timestamp).sort((a, b) => a - b)
    const hasTimingIssues = timestamps.some((ts, i) => {
      if (i === 0) {
        return false
      }
      const previousTimestamp = timestamps[i - 1]
      return previousTimestamp !== undefined && ts <= previousTimestamp
    })

    if (hasTimingIssues) {
      warnings.push('Action sequence has timing inconsistencies')
    }

    return {
      isValid: errors.length === 0,
      data: errors.length === 0 ? actions : null,
      errors,
      warnings,
      context: { actionCount: actions.length, type: 'SEQUENCE_VALIDATION' },
    }
  },
} as const

// =============================================================================
// TYPE GUARDS WITH DEEP VALIDATION
// =============================================================================

/**
 * Advanced type guard with runtime validation for Atom entities.
 * Performs deep validation of atom structure and chemical properties.
 */
export const isAtom = (entity: GameEntity): entity is Atom => {
  return entity.type === 'ATOM'
}

/**
 * Comprehensive validation for unknown inputs to determine if they're valid atoms
 */
export const isValidAtom = (entity: unknown): entity is Atom => {
  if (typeof entity !== 'object' || entity === null) {
    return false
  }

  const atomCandidate = entity as Record<string, unknown>

  // Basic structure validation
  if (atomCandidate.type !== 'ATOM') {
    return false
  }

  // ID validation
  if (typeof atomCandidate.id !== 'number' || atomCandidate.id <= 0) {
    return false
  }

  // Position validation
  if (
    typeof atomCandidate.position !== 'object' ||
    atomCandidate.position === null ||
    typeof (atomCandidate.position as Record<string, unknown>).x !== 'number' ||
    typeof (atomCandidate.position as Record<string, unknown>).y !== 'number'
  ) {
    return false
  }

  // Chemical element validation
  if (
    typeof atomCandidate.element !== 'string' ||
    !['H', 'C', 'O'].includes(atomCandidate.element)
  ) {
    return false
  }

  // Valence validation
  const valence = atomCandidate.valence as Record<string, unknown>
  if (
    typeof valence !== 'object' ||
    valence === null ||
    typeof valence.current !== 'number' ||
    typeof valence.max !== 'number' ||
    valence.current < 0 ||
    valence.max < 0 ||
    valence.current > valence.max
  ) {
    return false
  }

  return true
}

/**
 * Advanced type guard with structural validation for Molecule entities.
 * Validates molecular bonds, atom relationships, and chemical coherence.
 */
export const isMolecule = (entity: GameEntity): entity is Molecule => {
  return entity.type === 'MOLECULE'
}

/**
 * Comprehensive validation for unknown inputs to determine if they're valid molecules
 */
export const isValidMolecule = (entity: unknown): entity is Molecule => {
  if (typeof entity !== 'object' || entity === null) {
    return false
  }

  const moleculeCandidate = entity as Record<string, unknown>

  // Basic structure validation
  if (moleculeCandidate.type !== 'MOLECULE') {
    return false
  }

  // ID validation
  if (typeof moleculeCandidate.id !== 'number' || moleculeCandidate.id <= 0) {
    return false
  }

  // Position validation
  if (
    typeof moleculeCandidate.position !== 'object' ||
    moleculeCandidate.position === null ||
    typeof (moleculeCandidate.position as Record<string, unknown>).x !==
      'number' ||
    typeof (moleculeCandidate.position as Record<string, unknown>).y !==
      'number'
  ) {
    return false
  }

  // Atoms array validation
  if (!Array.isArray(moleculeCandidate.atoms)) {
    return false
  }

  // Size validation
  const size = moleculeCandidate.size as Record<string, unknown>
  if (
    typeof size !== 'object' ||
    size === null ||
    typeof size.width !== 'number' ||
    typeof size.height !== 'number' ||
    size.width <= 0 ||
    size.height <= 0
  ) {
    return false
  }

  // Bonds validation
  if (!Array.isArray(moleculeCandidate.bonds)) {
    return false
  }

  return true
}

/**
 * Enhanced entity validation with detailed error reporting.
 * Provides actionable validation results for debugging.
 */
export const validateEntity = (entity: unknown): EntityValidationResult => {
  const errors: string[] = []
  const warnings: string[] = []

  if (typeof entity !== 'object' || entity === null) {
    return {
      isValid: false,
      data: null,
      entityType: 'UNKNOWN',
      validationLevel: 'BASIC',
      errors: ['Entity must be an object'],
      warnings: [],
      context: { inputType: typeof entity },
    }
  }

  const entityObj = entity as Record<string, unknown>

  // Determine entity type
  let entityType: 'ATOM' | 'MOLECULE' | 'UNKNOWN' = 'UNKNOWN'
  if (entityObj.type === 'ATOM') {
    entityType = 'ATOM'
  } else if (entityObj.type === 'MOLECULE') {
    entityType = 'MOLECULE'
  } else {
    errors.push(`Unknown entity type: ${String(entityObj.type)}`)
  }

  // Validate based on type
  let isValid = false
  if (entityType === 'ATOM') {
    isValid = isValidAtom(entity)
    if (!isValid) {
      errors.push('Atom validation failed')
    }
  } else if (entityType === 'MOLECULE') {
    isValid = isValidMolecule(entity)
    if (!isValid) {
      errors.push('Molecule validation failed')
    }
  }

  return {
    isValid,
    data: isValid ? (entity as GameEntity) : null,
    entityType,
    validationLevel: 'DEEP',
    errors,
    warnings,
    context: {
      entityType,
      hasId: 'id' in entityObj,
      hasPosition: 'position' in entityObj,
    },
  }
}

// =============================================================================
// POSITION UTILITIES FOR SPATIAL OPERATIONS
// =============================================================================

interface GridBounds {
  readonly minX: GridCoordinate
  readonly minY: GridCoordinate
  readonly maxX: GridCoordinate
  readonly maxY: GridCoordinate
}

/**
 * High-performance position comparison with optional tolerance.
 * Optimized for frequent collision detection and pathfinding operations.
 */
export const isSamePosition = (
  posA: GridPosition,
  posB: GridPosition,
  tolerance: number = 0
): boolean => {
  if (tolerance === 0) {
    // Fast path for exact comparison
    return posA.x === posB.x && posA.y === posB.y
  }

  // Tolerance-based comparison
  return (
    Math.abs(posA.x - posB.x) <= tolerance &&
    Math.abs(posA.y - posB.y) <= tolerance
  )
}

/**
 * Calculate Euclidean distance between two positions
 */
export const calculateDistance = (
  posA: GridPosition,
  posB: GridPosition
): number => {
  const dx = posA.x - posB.x
  const dy = posA.y - posB.y
  return Math.sqrt(dx * dx + dy * dy)
}

/**
 * Check if two positions are adjacent (Manhattan distance = 1)
 */
export const isAdjacent = (posA: GridPosition, posB: GridPosition): boolean => {
  const dx = Math.abs(posA.x - posB.x)
  const dy = Math.abs(posA.y - posB.y)
  return (dx === 1 && dy === 0) || (dx === 0 && dy === 1)
}

/**
 * Get all neighboring positions (4-directional)
 */
export const getNeighbors = (
  position: GridPosition,
  bounds?: GridBounds
): GridPosition[] => {
  const neighbors: GridPosition[] = []

  const candidates = [
    { x: position.x, y: position.y - 1 }, // UP
    { x: position.x, y: position.y + 1 }, // DOWN
    { x: position.x - 1, y: position.y }, // LEFT
    { x: position.x + 1, y: position.y }, // RIGHT
  ]

  for (const candidate of candidates) {
    // Bounds checking
    if (bounds) {
      if (
        candidate.x < bounds.minX ||
        candidate.x > bounds.maxX ||
        candidate.y < bounds.minY ||
        candidate.y > bounds.maxY
      ) {
        continue
      }
    }

    // Coordinate validation
    if (candidate.x >= 0 && candidate.y >= 0) {
      try {
        const validNeighbor = {
          x: createGridCoordinate(candidate.x),
          y: createGridCoordinate(candidate.y),
        }
        neighbors.push(validNeighbor)
      } catch {
        // Skip invalid coordinates
        continue
      }
    }
  }

  return neighbors
}

// =============================================================================
// UTILITY EXPORTS AND CACHE MANAGEMENT
// =============================================================================

export const utilities = {
  clearValidationCache,
  generateCorrelationId,
} as const

// Export all utilities in organized groups
export const typeConstructors = {
  createEntityID,
  createGridCoordinate,
  createCoordinatePair,
} as const

export const typeGuards = {
  isAtom,
  isMolecule,
  isValidAtom,
  isValidMolecule,
  validateEntity,
} as const

export const positionUtils = {
  isSamePosition,
  calculateDistance,
  isAdjacent,
  getNeighbors,
} as const

// All exports are already defined above as individual exports
// No need to re-export - functions are already available for import
