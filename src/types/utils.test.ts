/**
 * Comprehensive Test Suite for Advanced Core Type Utilities
 * Features type-level testing, performance benchmarks, and edge case coverage
 */

import { describe, it, expect, beforeEach } from 'vitest'
import { expectTypeOf } from 'vitest'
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
import {
  createEntityID,
  createGridCoordinate,
  createCoordinatePair,
  createAction,
  isAtom,
  isMolecule,
  isValidAtom,
  isValidMolecule,
  validateEntity,
  isSamePosition,
  calculateDistance,
  isAdjacent,
  getNeighbors,
  TypeConstructionError,
  utilities,
  typeConstructors,
  typeGuards,
  positionUtils,
} from './utils.js'

// =============================================================================
// TEST FIXTURES AND UTILITIES
// =============================================================================

const createValidAtom = (overrides: Partial<Atom> = {}): Atom => ({
  type: 'ATOM',
  id: createEntityID(1),
  position: { x: createGridCoordinate(0), y: createGridCoordinate(0) },
  element: 'H',
  valence: { current: 0, max: 1 },
  ...overrides,
})

const createValidMolecule = (overrides: Partial<Molecule> = {}): Molecule => ({
  type: 'MOLECULE',
  id: createEntityID(2),
  position: { x: createGridCoordinate(1), y: createGridCoordinate(1) },
  atoms: [
    {
      atom: {
        type: 'ATOM',
        element: 'H',
        valence: { current: 1, max: 1 },
      },
      relativePos: { x: createGridCoordinate(0), y: createGridCoordinate(0) },
    },
  ],
  size: { width: createGridCoordinate(1), height: createGridCoordinate(1) },
  bonds: [],
  ...overrides,
})

const performanceTestIterations = 10000

// =============================================================================
// TYPE CONSTRUCTOR TESTS
// =============================================================================

describe('Enhanced Type Constructors', () => {
  beforeEach(() => {
    utilities.clearValidationCache()
  })

  describe('createEntityID', () => {
    it('should create valid EntityID from positive integer', () => {
      const id = createEntityID(100)
      expect(id).toBe(100)
      expectTypeOf(id).toEqualTypeOf<EntityID>()
    })

    it('should throw TypeError for non-number input', () => {
      expect(() => createEntityID('invalid' as unknown as number)).toThrow(
        TypeConstructionError
      )
      expect(() => createEntityID('invalid' as unknown as number)).toThrow(
        /Expected number, got string/
      )
    })

    it('should throw RangeError for negative values', () => {
      expect(() => createEntityID(-1)).toThrow(TypeConstructionError)
      expect(() => createEntityID(-1)).toThrow(/must be positive/)
    })

    it('should throw TypeError for NaN input', () => {
      expect(() => createEntityID(NaN)).toThrow(TypeConstructionError)
      expect(() => createEntityID(NaN)).toThrow(/must be finite/)
    })

    it('should throw TypeError for Infinity input', () => {
      expect(() => createEntityID(Infinity)).toThrow(TypeConstructionError)
      expect(() => createEntityID(Infinity)).toThrow(/must be finite/)
    })

    it('should throw RangeError for zero', () => {
      expect(() => createEntityID(0)).toThrow(TypeConstructionError)
      expect(() => createEntityID(0)).toThrow(/must be positive/)
    })

    it('should throw RangeError for non-integer values', () => {
      expect(() => createEntityID(1.5)).toThrow(TypeConstructionError)
      expect(() => createEntityID(1.5)).toThrow(/must be an integer/)
    })

    it('should provide helpful error context and suggestions', () => {
      try {
        createEntityID(-1)
      } catch (error) {
        expect(error).toBeInstanceOf(TypeConstructionError)
        const constructionError = error as TypeConstructionError
        expect(constructionError.context).toEqual({
          typeName: 'EntityID',
          value: -1,
          reason: 'EntityID must be positive (got -1)',
        })
        expect(constructionError.suggestions).toContain(
          'Use positive integers starting from 1'
        )
      }
    })

    describe('Performance Tests', () => {
      it('should create EntityIDs efficiently at scale', () => {
        const start = performance.now()

        for (let i = 1; i <= performanceTestIterations; i++) {
          createEntityID(i)
        }

        const end = performance.now()
        const duration = end - start
        const operationsPerSecond =
          performanceTestIterations / (duration / 1000)

        expect(operationsPerSecond).toBeGreaterThan(10000) // >10k ops/second
      })
    })
  })

  describe('createGridCoordinate', () => {
    it('should create valid GridCoordinate from non-negative integer', () => {
      const coord = createGridCoordinate(5)
      expect(coord).toBe(5)
      expectTypeOf(coord).toEqualTypeOf<GridCoordinate>()
    })

    it('should allow zero as valid coordinate', () => {
      const coord = createGridCoordinate(0)
      expect(coord).toBe(0)
      expectTypeOf(coord).toEqualTypeOf<GridCoordinate>()
    })

    it('should throw TypeConstructionError for negative values', () => {
      expect(() => createGridCoordinate(-1)).toThrow(TypeConstructionError)
      expect(() => createGridCoordinate(-1)).toThrow(/must be non-negative/)
    })

    it('should throw TypeConstructionError for float values', () => {
      expect(() => createGridCoordinate(1.5)).toThrow(TypeConstructionError)
      expect(() => createGridCoordinate(1.5)).toThrow(/must be an integer/)
    })

    it('should throw TypeConstructionError for values too large', () => {
      expect(() => createGridCoordinate(1001)).toThrow(TypeConstructionError)
      expect(() => createGridCoordinate(1001)).toThrow(/too large/)
    })

    it('should provide detailed error messages with fix suggestions', () => {
      try {
        createGridCoordinate(1.5)
      } catch (error) {
        expect(error).toBeInstanceOf(TypeConstructionError)
        const constructionError = error as TypeConstructionError
        expect(constructionError.suggestions).toContain(
          'Use Math.floor() to round down'
        )
        expect(constructionError.suggestions).toContain(
          'Use Math.round() for nearest integer'
        )
      }
    })

    describe('Performance Tests', () => {
      it('should create coordinates efficiently with caching', () => {
        const start = performance.now()

        for (let i = 0; i < performanceTestIterations; i++) {
          createGridCoordinate(i % 100) // Reuse values to test caching
        }

        const end = performance.now()
        const duration = end - start
        const operationsPerSecond =
          performanceTestIterations / (duration / 1000)

        expect(operationsPerSecond).toBeGreaterThan(10000) // >10k ops/second
      })
    })
  })

  describe('createCoordinatePair', () => {
    it('should create valid coordinate pair efficiently', () => {
      const pair = createCoordinatePair(3, 4)
      expect(pair.x).toBe(3)
      expect(pair.y).toBe(4)
      expectTypeOf(pair.x).toEqualTypeOf<GridCoordinate>()
      expectTypeOf(pair.y).toEqualTypeOf<GridCoordinate>()
    })

    it('should validate both coordinates', () => {
      expect(() => createCoordinatePair(-1, 5)).toThrow(TypeConstructionError)
      expect(() => createCoordinatePair(5, -1)).toThrow(TypeConstructionError)
    })

    describe('Performance Tests', () => {
      it('should create coordinate pairs efficiently', () => {
        const start = performance.now()

        for (let i = 0; i < performanceTestIterations / 2; i++) {
          createCoordinatePair(i % 50, (i + 1) % 50)
        }

        const end = performance.now()
        const duration = end - start
        const operationsPerSecond =
          performanceTestIterations / 2 / (duration / 1000)

        expect(operationsPerSecond).toBeGreaterThan(5000) // >5k ops/second
      })
    })
  })
})

// =============================================================================
// ACTION CREATOR TESTS
// =============================================================================

describe('Enhanced Action Creators', () => {
  describe('Basic Action Creation', () => {
    it('should create MOVE action with proper structure', () => {
      const action = createAction.move('UP')

      expect(action.type).toBe('MOVE')
      expect(action.direction).toBe('UP')
      expect(typeof action.timestamp).toBe('number')
      expect(action.metadata?.correlationId).toBeDefined()
      expect(action.metadata?.source).toBe('USER')

      expectTypeOf(action).toEqualTypeOf<Extract<Action, { type: 'MOVE' }>>()
    })

    it('should create UNDO action with metadata', () => {
      const action = createAction.undo()

      expect(action.type).toBe('UNDO')
      expect(typeof action.timestamp).toBe('number')
      expect(action.metadata?.correlationId).toBeDefined()

      expectTypeOf(action).toEqualTypeOf<Extract<Action, { type: 'UNDO' }>>()
    })

    it('should create RESTART action', () => {
      const action = createAction.restart()

      expect(action.type).toBe('RESTART')
      expect(typeof action.timestamp).toBe('number')
      expect(action.metadata?.correlationId).toBeDefined()
    })

    it('should create SELECT_ENTITY action with entity validation', () => {
      const entityId = createEntityID(42)
      const action = createAction.selectEntity(entityId)

      expect(action.type).toBe('SELECT_ENTITY')
      expect(action.entityId).toBe(entityId)
      expect(action.metadata?.context?.entityId).toBe(entityId)
    })

    it('should create DESELECT action', () => {
      const action = createAction.deselect()

      expect(action.type).toBe('DESELECT')
      expect(typeof action.timestamp).toBe('number')
    })
  })

  describe('Enhanced Timing and Metadata', () => {
    it('should use high-precision timestamps', () => {
      const before = performance.now()
      const action = createAction.move('UP')
      const after = performance.now()

      expect(action.timestamp).toBeGreaterThanOrEqual(before)
      expect(action.timestamp).toBeLessThanOrEqual(after)
    })

    it('should generate unique correlation IDs', () => {
      const action1 = createAction.move('UP')
      const action2 = createAction.move('DOWN')

      expect(action1.metadata?.correlationId).not.toBe(
        action2.metadata?.correlationId
      )
    })

    it('should support custom metadata in moveWithMetadata', () => {
      const customMetadata = {
        source: 'AI' as const,
        priority: 'HIGH' as const,
        context: { reason: 'optimal_path' },
      }

      const action = createAction.moveWithMetadata('UP', customMetadata)

      expect(action.metadata?.source).toBe('AI')
      expect(action.metadata?.priority).toBe('HIGH')
      expect(action.metadata?.context?.reason).toBe('optimal_path')
    })
  })

  describe('Batch Operations', () => {
    it('should create action sequences with proper timing', () => {
      const rawActions = [
        { type: 'MOVE' as const, direction: 'UP' as Direction },
        { type: 'MOVE' as const, direction: 'DOWN' as Direction },
        { type: 'UNDO' as const },
      ]

      const sequence = createAction.createSequence(rawActions)

      expect(sequence).toHaveLength(3)
      expect(sequence[0]?.type).toBe('MOVE')
      expect(sequence[1]?.type).toBe('MOVE')
      expect(sequence[2]?.type).toBe('UNDO')

      // Check timing progression
      expect(sequence[1]?.timestamp).toBeGreaterThan(
        sequence[0]?.timestamp ?? 0
      )
      expect(sequence[2]?.timestamp).toBeGreaterThan(
        sequence[1]?.timestamp ?? 0
      )

      // Check sequence metadata
      expect(sequence[0]?.metadata?.context?.sequenceIndex).toBe(0)
      expect(sequence[0]?.metadata?.context?.sequenceLength).toBe(3)
    })
  })

  describe('Action Validation', () => {
    it('should validate valid actions correctly', () => {
      const validAction = createAction.move('UP')
      expect(createAction.isValidAction(validAction)).toBe(true)
    })

    it('should reject invalid action structures', () => {
      expect(createAction.isValidAction(null)).toBe(false)
      expect(createAction.isValidAction({})).toBe(false)
      expect(createAction.isValidAction({ type: 'INVALID' })).toBe(false)
      expect(createAction.isValidAction({ type: 'MOVE' })).toBe(false) // Missing direction
    })

    it('should validate action sequences', () => {
      const validActions = [
        createAction.move('UP'),
        createAction.move('DOWN'),
        createAction.undo(),
      ]

      const result = createAction.validateActionSequence(validActions)

      expect(result.isValid).toBe(true)
      expect(result.data).toEqual(validActions)
      expect(result.errors).toHaveLength(0)
      expect(result.context.actionCount).toBe(3)
    })

    it('should detect invalid actions in sequences', () => {
      const invalidSequence = [
        createAction.move('UP'),
        { type: 'INVALID', timestamp: Date.now() } as unknown as Action,
      ]

      const result = createAction.validateActionSequence(invalidSequence)

      expect(result.isValid).toBe(false)
      expect(result.data).toBe(null)
      expect(result.errors).toContain('Invalid action at index 1')
    })
  })

  describe('Performance Tests', () => {
    it('should create actions efficiently at scale', () => {
      const start = performance.now()

      for (let i = 0; i < performanceTestIterations; i++) {
        const direction = (['UP', 'DOWN', 'LEFT', 'RIGHT'] as const)[
          i % 4
        ] as Direction
        createAction.move(direction)
      }

      const end = performance.now()
      const duration = end - start
      const operationsPerSecond = performanceTestIterations / (duration / 1000)

      expect(operationsPerSecond).toBeGreaterThan(50000) // >50k ops/second
    })
  })
})

// =============================================================================
// TYPE GUARD TESTS
// =============================================================================

describe('Enhanced Type Guards', () => {
  let testAtom: Atom
  let testMolecule: Molecule

  beforeEach(() => {
    testAtom = createValidAtom()
    testMolecule = createValidMolecule()
  })

  describe('Basic Type Guards', () => {
    it('should correctly identify atoms', () => {
      expect(isAtom(testAtom)).toBe(true)
      expect(isAtom(testMolecule)).toBe(false)
    })

    it('should correctly identify molecules', () => {
      expect(isMolecule(testMolecule)).toBe(true)
      expect(isMolecule(testAtom)).toBe(false)
    })

    it('should provide type narrowing in conditional blocks', () => {
      const entity: GameEntity = testAtom

      if (isAtom(entity)) {
        expectTypeOf(entity).toEqualTypeOf<Atom>()
        expect(entity.element).toBeDefined()
        expect(entity.valence).toBeDefined()
      }

      if (isMolecule(entity)) {
        // This block shouldn't execute for testAtom
        expect(true).toBe(false)
      }
    })
  })

  describe('Deep Validation Type Guards', () => {
    it('should validate complete atom structure', () => {
      expect(isValidAtom(testAtom)).toBe(true)

      // Test with valid atom-like object
      const atomLike = {
        type: 'ATOM',
        id: 1,
        position: { x: 0, y: 0 },
        element: 'H',
        valence: { current: 0, max: 1 },
      }
      expect(isValidAtom(atomLike)).toBe(true)
    })

    it('should reject malformed atoms', () => {
      const malformedAtoms = [
        null,
        {},
        { type: 'ATOM' }, // Missing required fields
        { type: 'ATOM', id: -1 }, // Invalid ID
        { type: 'ATOM', id: 1, position: null }, // Invalid position
        { type: 'ATOM', id: 1, position: { x: 0, y: 0 }, element: 'X' }, // Invalid element
        {
          type: 'ATOM',
          id: 1,
          position: { x: 0, y: 0 },
          element: 'H',
          valence: { current: 2, max: 1 }, // Invalid valence
        },
      ]

      malformedAtoms.forEach((atom, index) => {
        expect(
          isValidAtom(atom),
          `Malformed atom ${index} should be invalid`
        ).toBe(false)
      })
    })

    it('should validate complete molecule structure', () => {
      expect(isValidMolecule(testMolecule)).toBe(true)
    })

    it('should reject malformed molecules', () => {
      const malformedMolecules = [
        null,
        {},
        { type: 'MOLECULE' }, // Missing required fields
        { type: 'MOLECULE', id: -1 }, // Invalid ID
        { type: 'MOLECULE', id: 1, atoms: 'not-array' }, // Invalid atoms
        {
          type: 'MOLECULE',
          id: 1,
          position: { x: 0, y: 0 },
          atoms: [],
          size: { width: -1, height: 1 }, // Invalid size
          bonds: [],
        },
      ]

      malformedMolecules.forEach((molecule, index) => {
        expect(
          isValidMolecule(molecule),
          `Malformed molecule ${index} should be invalid`
        ).toBe(false)
      })
    })
  })

  describe('Enhanced Entity Validation', () => {
    it('should validate atoms with detailed results', () => {
      const result = validateEntity(testAtom)

      expect(result.isValid).toBe(true)
      expect(result.data).toEqual(testAtom)
      expect(result.entityType).toBe('ATOM')
      expect(result.validationLevel).toBe('DEEP')
      expect(result.errors).toHaveLength(0)
    })

    it('should validate molecules with detailed results', () => {
      const result = validateEntity(testMolecule)

      expect(result.isValid).toBe(true)
      expect(result.data).toEqual(testMolecule)
      expect(result.entityType).toBe('MOLECULE')
      expect(result.validationLevel).toBe('DEEP')
      expect(result.errors).toHaveLength(0)
    })

    it('should provide detailed error context for invalid entities', () => {
      const invalidEntity = { type: 'UNKNOWN' }
      const result = validateEntity(invalidEntity)

      expect(result.isValid).toBe(false)
      expect(result.data).toBe(null)
      expect(result.entityType).toBe('UNKNOWN')
      expect(result.errors).toContain('Unknown entity type: UNKNOWN')
      expect(result.context.entityType).toBe('UNKNOWN')
    })

    it('should handle non-object inputs gracefully', () => {
      const result = validateEntity(null)

      expect(result.isValid).toBe(false)
      expect(result.entityType).toBe('UNKNOWN')
      expect(result.errors).toContain('Entity must be an object')
      expect(result.context.inputType).toBe('object')
    })
  })

  describe('Performance Tests', () => {
    it('should perform type guards efficiently', () => {
      const entities: GameEntity[] = Array.from({ length: 1000 }, (_, i) =>
        i % 2 === 0
          ? createValidAtom({ id: createEntityID(i + 1) })
          : createValidMolecule({ id: createEntityID(i + 1) })
      )

      const start = performance.now()

      for (const entity of entities) {
        isAtom(entity)
        isMolecule(entity)
        isValidAtom(entity)
        isValidMolecule(entity)
      }

      const end = performance.now()
      const duration = end - start
      const operationsPerSecond = (entities.length * 4) / (duration / 1000)

      expect(operationsPerSecond).toBeGreaterThan(100000) // >100k ops/second
    })
  })
})

// =============================================================================
// POSITION UTILITY TESTS
// =============================================================================

describe('Advanced Spatial Utilities', () => {
  let posA: GridPosition
  let posB: GridPosition
  let posC: GridPosition

  beforeEach(() => {
    posA = { x: createGridCoordinate(0), y: createGridCoordinate(0) }
    posB = { x: createGridCoordinate(3), y: createGridCoordinate(4) }
    posC = { x: createGridCoordinate(0), y: createGridCoordinate(0) }
  })

  describe('Position Comparison', () => {
    it('should identify identical positions', () => {
      expect(isSamePosition(posA, posC)).toBe(true)
      expect(isSamePosition(posA, posB)).toBe(false)
    })

    it('should support tolerance-based comparison', () => {
      const pos1 = { x: createGridCoordinate(0), y: createGridCoordinate(0) }
      const pos2 = { x: createGridCoordinate(1), y: createGridCoordinate(1) }

      expect(isSamePosition(pos1, pos2, 0)).toBe(false)
      expect(isSamePosition(pos1, pos2, 1)).toBe(true)
      expect(isSamePosition(pos1, pos2, 2)).toBe(true)
    })

    it('should optimize for exact comparison when tolerance is zero', () => {
      const start = performance.now()

      for (let i = 0; i < performanceTestIterations; i++) {
        isSamePosition(posA, posC, 0)
      }

      const end = performance.now()
      const duration = end - start
      const operationsPerSecond = performanceTestIterations / (duration / 1000)

      expect(operationsPerSecond).toBeGreaterThan(1000000) // >1M ops/second for exact comparison
    })
  })

  describe('Distance Calculation', () => {
    it('should calculate correct Euclidean distance', () => {
      const distance = calculateDistance(posA, posB)
      expect(distance).toBe(5) // 3-4-5 triangle
    })

    it('should handle same position (distance = 0)', () => {
      const distance = calculateDistance(posA, posC)
      expect(distance).toBe(0)
    })

    it('should calculate distance efficiently', () => {
      const start = performance.now()

      for (let i = 0; i < performanceTestIterations; i++) {
        calculateDistance(posA, posB)
      }

      const end = performance.now()
      const duration = end - start
      const operationsPerSecond = performanceTestIterations / (duration / 1000)

      expect(operationsPerSecond).toBeGreaterThan(500000) // >500k ops/second
    })
  })

  describe('Adjacency Detection', () => {
    it('should correctly identify adjacent positions', () => {
      const adjacent1 = {
        x: createGridCoordinate(0),
        y: createGridCoordinate(1),
      }
      const adjacent2 = {
        x: createGridCoordinate(1),
        y: createGridCoordinate(0),
      }
      const diagonal = {
        x: createGridCoordinate(1),
        y: createGridCoordinate(1),
      }

      expect(isAdjacent(posA, adjacent1)).toBe(true)
      expect(isAdjacent(posA, adjacent2)).toBe(true)
      expect(isAdjacent(posA, diagonal)).toBe(false) // Diagonal is not adjacent
      expect(isAdjacent(posA, posB)).toBe(false) // Too far
    })

    it('should handle same position (not adjacent)', () => {
      expect(isAdjacent(posA, posC)).toBe(false)
    })
  })

  describe('Neighbor Generation', () => {
    it('should generate correct neighbors without bounds', () => {
      const center = { x: createGridCoordinate(5), y: createGridCoordinate(5) }
      const neighbors = getNeighbors(center)

      expect(neighbors).toHaveLength(4)

      const expectedNeighbors = [
        { x: createGridCoordinate(5), y: createGridCoordinate(4) }, // UP
        { x: createGridCoordinate(5), y: createGridCoordinate(6) }, // DOWN
        { x: createGridCoordinate(4), y: createGridCoordinate(5) }, // LEFT
        { x: createGridCoordinate(6), y: createGridCoordinate(5) }, // RIGHT
      ]

      expectedNeighbors.forEach(expected => {
        expect(neighbors.some(n => isSamePosition(n, expected))).toBe(true)
      })
    })

    it('should respect bounds constraints', () => {
      const corner = { x: createGridCoordinate(0), y: createGridCoordinate(0) }
      const bounds = {
        minX: createGridCoordinate(0),
        minY: createGridCoordinate(0),
        maxX: createGridCoordinate(10),
        maxY: createGridCoordinate(10),
      }

      const neighbors = getNeighbors(corner, bounds)

      // Corner position should only have 2 valid neighbors
      expect(neighbors).toHaveLength(2)

      // Should not include negative coordinates
      neighbors.forEach(neighbor => {
        expect(neighbor.x).toBeGreaterThanOrEqual(0)
        expect(neighbor.y).toBeGreaterThanOrEqual(0)
      })
    })

    it('should handle edge position near bounds', () => {
      const edge = { x: createGridCoordinate(0), y: createGridCoordinate(5) }
      const bounds = {
        minX: createGridCoordinate(0),
        minY: createGridCoordinate(0),
        maxX: createGridCoordinate(10),
        maxY: createGridCoordinate(10),
      }

      const neighbors = getNeighbors(edge, bounds)

      // Edge position should have 3 valid neighbors (can't go left from x=0)
      expect(neighbors).toHaveLength(3)
    })

    it('should generate neighbors efficiently', () => {
      const center = { x: createGridCoordinate(5), y: createGridCoordinate(5) }

      const start = performance.now()

      for (let i = 0; i < performanceTestIterations / 10; i++) {
        getNeighbors(center)
      }

      const end = performance.now()
      const duration = end - start
      const operationsPerSecond =
        performanceTestIterations / 10 / (duration / 1000)

      expect(operationsPerSecond).toBeGreaterThan(10000) // >10k ops/second
    })
  })
})

// =============================================================================
// INTEGRATION AND EDGE CASE TESTS
// =============================================================================

describe('Integration and Edge Cases', () => {
  describe('Error Handling', () => {
    it('should preserve stack traces in custom errors', () => {
      try {
        createEntityID(-1)
      } catch (error) {
        expect(error).toBeInstanceOf(TypeConstructionError)
        const typedError = error as TypeConstructionError
        expect(typedError.stack).toBeDefined()
        expect(typedError.stack).toContain('createEntityID')
      }
    })

    it('should provide actionable error suggestions', () => {
      try {
        createGridCoordinate(1.5)
      } catch (error) {
        const constructionError = error as TypeConstructionError
        expect(constructionError.suggestions).toContain(
          'Use Math.floor() to round down'
        )
        expect(constructionError.suggestions.length).toBeGreaterThan(0)
      }
    })
  })

  describe('Memory Management', () => {
    it('should not leak memory during intensive operations', () => {
      const initialHeap = process.memoryUsage().heapUsed

      // Perform intensive operations
      for (let i = 0; i < 10000; i++) {
        const id = createEntityID(i + 1)
        const coord = createGridCoordinate(i % 100)
        const action = createAction.move('UP')
        const pos = { x: coord, y: createGridCoordinate((i + 1) % 100) }

        // Use the values to prevent optimization
        expect(id).toBeGreaterThan(0)
        expect(action.type).toBe('MOVE')
        expect(pos.x).toBeGreaterThanOrEqual(0)
      }

      // Force garbage collection if available
      if (global.gc) {
        global.gc()
      }

      const finalHeap = process.memoryUsage().heapUsed
      const heapGrowth = finalHeap - initialHeap

      // Memory growth should be reasonable (less than 50MB for 10k operations)
      expect(heapGrowth).toBeLessThan(50 * 1024 * 1024)
    })
  })

  describe('Concurrent Operations', () => {
    it('should handle concurrent action creation safely', async () => {
      const promises: Promise<Action>[] = []

      for (let i = 0; i < 1000; i++) {
        promises.push(
          new Promise(resolve => {
            setTimeout(() => {
              const direction = (['UP', 'DOWN', 'LEFT', 'RIGHT'] as const)[
                i % 4
              ] as Direction
              resolve(createAction.move(direction))
            }, Math.random() * 10)
          })
        )
      }

      const actions = await Promise.all(promises)

      // All actions should be valid
      expect(actions).toHaveLength(1000)
      actions.forEach(action => {
        expect(createAction.isValidAction(action)).toBe(true)
      })

      // All correlation IDs should be unique
      const correlationIds = new Set(
        actions.map(a => a.metadata?.correlationId)
      )
      expect(correlationIds.size).toBe(1000)
    })
  })

  describe('Utility Object Exports', () => {
    it('should export organized utility objects', () => {
      expect(typeConstructors.createEntityID).toBe(createEntityID)
      expect(typeConstructors.createGridCoordinate).toBe(createGridCoordinate)
      expect(typeConstructors.createCoordinatePair).toBe(createCoordinatePair)

      expect(typeGuards.isAtom).toBe(isAtom)
      expect(typeGuards.isMolecule).toBe(isMolecule)
      expect(typeGuards.isValidAtom).toBe(isValidAtom)
      expect(typeGuards.isValidMolecule).toBe(isValidMolecule)
      expect(typeGuards.validateEntity).toBe(validateEntity)

      expect(positionUtils.isSamePosition).toBe(isSamePosition)
      expect(positionUtils.calculateDistance).toBe(calculateDistance)
      expect(positionUtils.isAdjacent).toBe(isAdjacent)
      expect(positionUtils.getNeighbors).toBe(getNeighbors)
    })

    it('should provide utility functions', () => {
      expect(typeof utilities.clearValidationCache).toBe('function')
      expect(typeof utilities.generateCorrelationId).toBe('function')

      // Test cache clearing
      utilities.clearValidationCache()
      expect(() => utilities.clearValidationCache()).not.toThrow()

      // Test correlation ID generation
      const id1 = utilities.generateCorrelationId()
      const id2 = utilities.generateCorrelationId()
      expect(typeof id1).toBe('string')
      expect(typeof id2).toBe('string')
      expect(id1).not.toBe(id2)
    })
  })
})

// =============================================================================
// SNAPSHOT TESTS FOR REGRESSION PREVENTION
// =============================================================================

describe('Regression Prevention', () => {
  it('should maintain consistent action structure', () => {
    const action = createAction.move('UP')

    // Remove dynamic properties for snapshot testing
    const staticAction = {
      type: action.type,
      direction: action.direction,
      metadata: {
        source: action.metadata?.source,
        // Exclude correlationId and other dynamic properties
      },
    }

    expect(staticAction).toMatchSnapshot()
  })

  it('should maintain consistent error structure', () => {
    try {
      createEntityID(-1)
    } catch (error) {
      const typedError = error as TypeConstructionError
      const staticError = {
        name: typedError.name,
        message: typedError.message.replace(/-?\d+/g, 'NUMBER'), // Replace numbers for consistent snapshots
        context: {
          typeName: typedError.context.typeName,
        },
      }

      expect(staticError).toMatchSnapshot()
    }
  })
})
