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

// Type guards and constructors for branded types
const createEntityID = (id: number): EntityID => id as EntityID
const createGridCoordinate = (coord: number): GridCoordinate =>
  coord as GridCoordinate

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

// Type guards for discriminated unions
const isAtom = (entity: GameEntity): entity is Atom => entity.type === 'ATOM'
const isMolecule = (entity: GameEntity): entity is Molecule =>
  entity.type === 'MOLECULE'

// =============================================================================
// ACTION SYSTEM - ENHANCED WITH PAYLOAD TYPES
// =============================================================================

const DIRECTIONS = ['UP', 'DOWN', 'LEFT', 'RIGHT'] as const
export type Direction = (typeof DIRECTIONS)[number]

export type Action =
  | {
      readonly type: 'MOVE'
      readonly direction: Direction
      readonly timestamp: number
    }
  | { readonly type: 'UNDO'; readonly timestamp: number }
  | { readonly type: 'RESTART'; readonly timestamp: number }
  | {
      readonly type: 'SELECT_ENTITY'
      readonly entityId: EntityID
      readonly timestamp: number
    }
  | { readonly type: 'DESELECT'; readonly timestamp: number }

// Action creators with automatic timestamp
const createAction = {
  move: (direction: Direction): Extract<Action, { type: 'MOVE' }> => ({
    type: 'MOVE',
    direction,
    timestamp: Date.now(),
  }),
  undo: (): Extract<Action, { type: 'UNDO' }> => ({
    type: 'UNDO',
    timestamp: Date.now(),
  }),
  restart: (): Extract<Action, { type: 'RESTART' }> => ({
    type: 'RESTART',
    timestamp: Date.now(),
  }),
  selectEntity: (
    entityId: EntityID
  ): Extract<Action, { type: 'SELECT_ENTITY' }> => ({
    type: 'SELECT_ENTITY',
    entityId,
    timestamp: Date.now(),
  }),
  deselect: (): Extract<Action, { type: 'DESELECT' }> => ({
    type: 'DESELECT',
    timestamp: Date.now(),
  }),
} as const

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
  // Constructors
  createEntityID,
  createGridCoordinate,
  createValence,
  createAction,
  // Type guards
  isValidEntityID,
  isValidGridCoordinate,
  isValidValence,
  isAtom,
  isMolecule,
  isCellEmpty,
  isCellWall,
  isCellEntity,
}
