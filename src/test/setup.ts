import { beforeEach, vi } from 'vitest'

// Mock PIXI.js for testing
vi.mock('pixi.js', () => ({
  Application: vi.fn().mockImplementation(() => ({
    init: vi.fn().mockResolvedValue(undefined),
    canvas: {
      width: 800,
      height: 600,
      addEventListener: vi.fn(),
    },
    renderer: {
      resize: vi.fn(),
    },
    stage: {
      addChild: vi.fn(),
    },
    destroy: vi.fn(),
  })),
  Assets: {
    load: vi.fn().mockResolvedValue({}),
  },
  Graphics: vi.fn().mockImplementation(() => ({
    rect: vi.fn().mockReturnThis(),
    fill: vi.fn().mockReturnThis(),
    stroke: vi.fn().mockReturnThis(),
    moveTo: vi.fn().mockReturnThis(),
    lineTo: vi.fn().mockReturnThis(),
  })),
  Text: vi.fn().mockImplementation(() => ({
    anchor: { set: vi.fn() },
    position: { set: vi.fn() },
  })),
}))

// Mock global constants
vi.stubGlobal('__DEV__', true)
vi.stubGlobal('__PROD__', false)

// Mock DOM elements
beforeEach(() => {
  // Reset DOM
  document.body.innerHTML = ''

  // Create mock elements that the game expects
  const gameContainer = document.createElement('div')
  gameContainer.id = 'game-container'
  document.body.appendChild(gameContainer)

  const loadingScreen = document.createElement('div')
  loadingScreen.id = 'loading-screen'
  document.body.appendChild(loadingScreen)

  const uiOverlay = document.createElement('div')
  uiOverlay.id = 'ui-overlay'
  gameContainer.appendChild(uiOverlay)

  // Mock window properties
  vi.stubGlobal('innerWidth', 1024)
  vi.stubGlobal('innerHeight', 768)
  vi.stubGlobal('devicePixelRatio', 1)

  // Mock console methods to avoid noise in tests
  vi.spyOn(console, 'log').mockImplementation(() => {})
  vi.spyOn(console, 'warn').mockImplementation(() => {})
})
