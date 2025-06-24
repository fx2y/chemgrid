/**
 * Core Type Definitions for ChemGrid
 * Modern TypeScript patterns with enhanced type safety
 */

// =============================================================================
// BRANDED TYPES FOR ENHANCED TYPE SAFETY
// =============================================================================

declare const EntityIdBrand: unique symbol
declare const GridCoordinateBrand: unique symbol

export type EntityID = number & { readonly [EntityIdBrand]: true }
export type GridCoordinate = number & { readonly [GridCoordinateBrand]: true }

// Enhanced utilities from utils module
// Import the enhanced implementations with comprehensive validation
import {
  createEntityID,
  createGridCoordinate,
  createCoordinatePair,
  createAction,
  isAtom,
  isMolecule,
  isValidAtom,
  isValidMolecule,
  ActionMetadata,
} from './utils.js'

// Legacy compatibility - basic validation functions
const isValidEntityID = (id: unknown): id is EntityID =>
  typeof id === 'number' && id > 0 && Number.isInteger(id)

const isValidGridCoordinate = (coord: unknown): coord is GridCoordinate =>
  typeof coord === 'number' &&
  coord >= 0 &&
  Number.isInteger(coord) &&
  coord < 100 // Reasonable upper bound

// =============================================================================
// CORE GEOMETRIC TYPES
// =============================================================================

export interface GridPosition {
  readonly x: GridCoordinate
  readonly y: GridCoordinate
}

export interface GridSize {
  readonly width: GridCoordinate
  readonly height: GridCoordinate
}

// Template literal type for position validation
export type PositionString = `${number},${number}`

// =============================================================================
// CHEMICAL ELEMENT SYSTEM
// =============================================================================

const CHEMICAL_ELEMENTS = ['H', 'C', 'O'] as const
export type ChemicalElement = (typeof CHEMICAL_ELEMENTS)[number]

export interface ElementProperties {
  readonly symbol: ChemicalElement
  readonly name: string
  readonly maxValence: number
  readonly color: string
}

const ELEMENT_PROPERTIES: Record<ChemicalElement, ElementProperties> = {
  H: { symbol: 'H', name: 'Hydrogen', maxValence: 1, color: '#FFFFFF' },
  C: { symbol: 'C', name: 'Carbon', maxValence: 4, color: '#000000' },
  O: { symbol: 'O', name: 'Oxygen', maxValence: 2, color: '#FF0000' },
} as const

// =============================================================================
// VALENCE SYSTEM
// =============================================================================

export interface Valence {
  readonly current: number
  readonly max: number
}

const createValence = (current: number, max: number): Valence => ({
  current: Math.max(0, Math.min(current, max)),
  max: Math.max(0, max),
})

const isValidValence = (valence: unknown): valence is Valence =>
  typeof valence === 'object' &&
  valence !== null &&
  'current' in valence &&
  'max' in valence &&
  typeof valence.current === 'number' &&
  typeof valence.max === 'number' &&
  valence.current >= 0 &&
  valence.max >= 0 &&
  valence.current <= valence.max

// =============================================================================
// ENTITY SYSTEM - DISCRIMINATED UNIONS
// =============================================================================

export interface BaseEntity {
  readonly id: EntityID
  readonly position: GridPosition
}

export interface Atom extends BaseEntity {
  readonly type: 'ATOM'
  readonly element: ChemicalElement
  readonly valence: Valence
}

export interface AtomInMolecule {
  readonly atom: Omit<Atom, 'position' | 'id'>
  readonly relativePos: GridPosition
}

export interface Molecule extends BaseEntity {
  readonly type: 'MOLECULE'
  readonly atoms: readonly AtomInMolecule[]
  readonly size: GridSize
  readonly bonds: readonly Bond[]
}

export interface Bond {
  readonly from: GridPosition
  readonly to: GridPosition
  readonly type: 'SINGLE' | 'DOUBLE' | 'TRIPLE'
}

export type GameEntity = Atom | Molecule

// Type guards are already imported above

// =============================================================================
// ACTION SYSTEM - ENHANCED WITH PAYLOAD TYPES
// =============================================================================

const DIRECTIONS = ['UP', 'DOWN', 'LEFT', 'RIGHT'] as const
export type Direction = (typeof DIRECTIONS)[number]

// ActionMetadata is imported from utils module above

export type Action =
  | {
      readonly type: 'MOVE'
      readonly direction: Direction
      readonly timestamp: number
      readonly metadata?: ActionMetadata
    }
  | {
      readonly type: 'UNDO'
      readonly timestamp: number
      readonly metadata?: ActionMetadata
    }
  | {
      readonly type: 'RESTART'
      readonly timestamp: number
      readonly metadata?: ActionMetadata
    }
  | {
      readonly type: 'SELECT_ENTITY'
      readonly entityId: EntityID
      readonly timestamp: number
      readonly metadata?: ActionMetadata
    }
  | {
      readonly type: 'DESELECT'
      readonly timestamp: number
      readonly metadata?: ActionMetadata
    }

// Action creators are already imported above

// =============================================================================
// GRID SYSTEM
// =============================================================================

export interface Grid {
  readonly width: GridCoordinate
  readonly height: GridCoordinate
  readonly cells: readonly (readonly (EntityID | 0 | -1)[])[]
}

const CELL_VALUES = {
  EMPTY: 0 as const,
  WALL: -1 as const,
} as const

export type CellValue =
  | EntityID
  | typeof CELL_VALUES.EMPTY
  | typeof CELL_VALUES.WALL

const isCellEmpty = (cell: CellValue): cell is typeof CELL_VALUES.EMPTY =>
  cell === CELL_VALUES.EMPTY

const isCellWall = (cell: CellValue): cell is typeof CELL_VALUES.WALL =>
  cell === CELL_VALUES.WALL

const isCellEntity = (cell: CellValue): cell is EntityID =>
  typeof cell === 'number' && cell > 0

// =============================================================================
// GAME STATE SYSTEM
// =============================================================================

const GAME_STATUSES = ['PLAYING', 'WON', 'LOST', 'PAUSED', 'MENU'] as const
export type GameStatus = (typeof GAME_STATUSES)[number]

export interface PlayerCursor {
  readonly position: GridPosition
  readonly selectedEntityId: EntityID | null
}

export interface MoleculeStructure {
  readonly atoms: readonly {
    readonly element: ChemicalElement
    readonly position: GridPosition
  }[]
  readonly bonds: readonly Bond[]
  readonly name: string
}

export interface Level {
  readonly id: number
  readonly name: string
  readonly description: string
  readonly targetMolecule: MoleculeStructure
  readonly initialState: {
    readonly gridSize: GridSize
    readonly entities: readonly GameEntity[]
    readonly walls: readonly GridPosition[]
  }
  readonly difficulty: 'EASY' | 'MEDIUM' | 'HARD'
  readonly hints: readonly string[]
}

export interface GameState {
  readonly grid: Grid
  readonly entities: Record<EntityID, GameEntity>
  readonly playerCursor: PlayerCursor
  readonly status: GameStatus
  readonly moveHistory: readonly GameState[]
  readonly level: Level
  readonly score: number
  readonly moves: number
  readonly startTime: number
  readonly completionTime: number | null
  readonly metadata: {
    readonly version: string
    readonly lastModified: number
  }
}

// =============================================================================
// UTILITY TYPES FOR STATE MANAGEMENT
// =============================================================================

export type DeepReadonly<T> = {
  readonly [P in keyof T]: T[P] extends object ? DeepReadonly<T[P]> : T[P]
}

export type GameStateUpdate = Partial<
  Pick<GameState, 'status' | 'score' | 'moves'>
>

export type EntityUpdate<T extends GameEntity> = Partial<Omit<T, 'id' | 'type'>>

// =============================================================================
// VALIDATION TYPES
// =============================================================================

export interface ValidationResult<T> {
  readonly isValid: boolean
  readonly data: T | null
  readonly errors: readonly string[]
}

export interface GameStateValidator {
  readonly validateGrid: (grid: Grid) => ValidationResult<Grid>
  readonly validateEntity: (entity: GameEntity) => ValidationResult<GameEntity>
  readonly validatePosition: (
    position: GridPosition,
    grid: Grid
  ) => ValidationResult<GridPosition>
  readonly validateAction: (
    action: Action,
    state: GameState
  ) => ValidationResult<Action>
}

// =============================================================================
// SERIALIZATION TYPES
// =============================================================================

export interface SerializedGameState {
  readonly version: string
  readonly timestamp: number
  readonly state: GameState
  readonly checksum: string
}

export interface SaveGameData {
  readonly id: string
  readonly name: string
  readonly createdAt: number
  readonly updatedAt: number
  readonly serializedState: SerializedGameState
  readonly preview: {
    readonly levelName: string
    readonly progress: number
    readonly score: number
  }
}

// =============================================================================
// EVENT SYSTEM TYPES
// =============================================================================

export interface GameEvent {
  readonly type: string
  readonly timestamp: number
  readonly data: unknown
}

export interface EntityMoveEvent extends GameEvent {
  readonly type: 'ENTITY_MOVE'
  readonly data: {
    readonly entityId: EntityID
    readonly from: GridPosition
    readonly to: GridPosition
  }
}

export interface MoleculeFormedEvent extends GameEvent {
  readonly type: 'MOLECULE_FORMED'
  readonly data: {
    readonly moleculeId: EntityID
    readonly atoms: readonly EntityID[]
    readonly structure: MoleculeStructure
  }
}

export interface LevelCompletedEvent extends GameEvent {
  readonly type: 'LEVEL_COMPLETED'
  readonly data: {
    readonly levelId: number
    readonly score: number
    readonly moves: number
    readonly completionTime: number
  }
}

export type GameEventType =
  | EntityMoveEvent
  | MoleculeFormedEvent
  | LevelCompletedEvent

// =============================================================================
// CONFIGURATION TYPES
// =============================================================================

export interface GameConfig {
  readonly graphics: {
    readonly targetFPS: number
    readonly maxPixelRatio: number
    readonly antialiasing: boolean
  }
  readonly gameplay: {
    readonly maxUndoSteps: number
    readonly hintDelay: number
    readonly autoSave: boolean
  }
  readonly accessibility: {
    readonly colorBlindMode: boolean
    readonly highContrast: boolean
    readonly fontSize: 'small' | 'medium' | 'large'
  }
}

// =============================================================================
// EXPORTS FOR CONVENIENCE
// =============================================================================

export {
  // Constants
  CHEMICAL_ELEMENTS,
  ELEMENT_PROPERTIES,
  DIRECTIONS,
  GAME_STATUSES,
  CELL_VALUES,
  // Enhanced constructors from utils
  createEntityID,
  createGridCoordinate,
  createCoordinatePair,
  createValence,
  createAction,
  // Enhanced type guards from utils
  isAtom,
  isMolecule,
  isValidAtom,
  isValidMolecule,
  // Legacy type guards (for compatibility)
  isValidEntityID,
  isValidGridCoordinate,
  isValidValence,
  isCellEmpty,
  isCellWall,
  isCellEntity,
}
