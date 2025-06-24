import { Application, Graphics, Text } from 'pixi.js'

// Type declarations for global constants
declare const __DEV__: boolean

interface GameConfig {
  width: number
  height: number
  backgroundColor: number
  antialias: boolean
  resolution: number
  autoDensity: boolean
}

class ChemGrid {
  private app: Application
  private loadingScreen: HTMLElement | null

  constructor() {
    this.loadingScreen = document.getElementById('loading-screen')
    this.app = new Application()
  }

  async init(): Promise<void> {
    try {
      // Calculate optimal canvas size for mobile-first approach
      const config = this.getOptimalConfig()

      // Initialize PIXI Application
      await this.app.init(config)

      // Setup canvas and container
      this.setupCanvas()

      // Load initial assets (if any)
      await this.loadAssets()

      // Initialize game systems
      this.initializeGame()

      // Hide loading screen
      this.hideLoadingScreen()

      if (__DEV__) {
        console.warn('ChemGrid initialized successfully!')
        console.warn(
          'Canvas size:',
          this.app.canvas.width,
          'x',
          this.app.canvas.height
        )
        console.warn('Device pixel ratio:', window.devicePixelRatio)
      }
    } catch (error) {
      console.error('Failed to initialize ChemGrid:', error)
      this.showError('Failed to load the game. Please refresh the page.')
    }
  }

  private getOptimalConfig(): GameConfig {
    const devicePixelRatio = Math.min(window.devicePixelRatio || 1, 2)
    const isHighDPI = devicePixelRatio > 1

    // Mobile-first responsive sizing
    const viewportWidth = window.innerWidth
    const viewportHeight = window.innerHeight

    // Base game dimensions (16:9 aspect ratio for wide compatibility)
    const baseWidth = 800
    const baseHeight = 600

    // Calculate optimal size maintaining aspect ratio
    const scale = Math.min(
      viewportWidth / baseWidth,
      viewportHeight / baseHeight
    )

    const width = Math.floor(baseWidth * scale)
    const height = Math.floor(baseHeight * scale)

    return {
      width,
      height,
      backgroundColor: 0x2c3e50,
      antialias: !isHighDPI, // Disable antialias on high DPI for performance
      resolution: devicePixelRatio,
      autoDensity: true,
    }
  }

  private setupCanvas(): void {
    const gameContainer = document.getElementById('game-container')
    if (!gameContainer) {
      throw new Error('Game container not found!')
    }

    // Add canvas to the game container
    gameContainer.appendChild(this.app.canvas)

    // Setup responsive behavior
    this.setupResponsive()

    // Prevent context menu on right-click (mobile long-press)
    this.app.canvas.addEventListener('contextmenu', e => e.preventDefault())
  }

  private setupResponsive(): void {
    const handleResize = (): void => {
      const config = this.getOptimalConfig()
      this.app.renderer.resize(config.width, config.height)

      if (__DEV__) {
        console.warn('Canvas resized to:', config.width, 'x', config.height)
      }
    }

    // Handle window resize
    window.addEventListener('resize', handleResize)

    // Handle device orientation change (mobile)
    window.addEventListener('orientationchange', () => {
      setTimeout(handleResize, 100) // Small delay for orientation transition
    })
  }

  private async loadAssets(): Promise<void> {
    // Placeholder for asset loading
    // In a real game, you would load textures, sounds, etc. here

    // Example of how to load assets with PIXI v8:
    // const assets = [
    //   { alias: 'atom-hydrogen', src: '/assets/atoms/hydrogen.png' },
    //   { alias: 'atom-carbon', src: '/assets/atoms/carbon.png' },
    //   { alias: 'atom-oxygen', src: '/assets/atoms/oxygen.png' },
    // ]

    // await Assets.load(assets)

    // Simulate loading time for demo
    await new Promise(resolve => setTimeout(resolve, 500))
  }

  private initializeGame(): void {
    // Placeholder for game initialization
    // This is where you would create your GameEngine, Renderer, InputManager, etc.

    // Create a simple demo scene for now
    this.createDemoScene()
  }

  private createDemoScene(): void {
    // Create a simple background pattern
    const graphics = new Graphics()
    graphics.rect(0, 0, this.app.canvas.width, this.app.canvas.height)
    graphics.fill(0x34495e)

    // Add grid pattern
    graphics.stroke({ color: 0x3498db, width: 1, alpha: 0.3 })
    const gridSize = 40

    for (let x = 0; x <= this.app.canvas.width; x += gridSize) {
      graphics.moveTo(x, 0)
      graphics.lineTo(x, this.app.canvas.height)
    }

    for (let y = 0; y <= this.app.canvas.height; y += gridSize) {
      graphics.moveTo(0, y)
      graphics.lineTo(this.app.canvas.width, y)
    }

    this.app.stage.addChild(graphics)

    // Add welcome text
    const welcomeText = new Text({
      text: 'ChemGrid\nReady to Play!',
      style: {
        fontFamily: 'Arial',
        fontSize: 32,
        fill: 0xffffff,
        align: 'center',
      },
    })

    welcomeText.anchor.set(0.5)
    welcomeText.position.set(
      this.app.canvas.width / 2,
      this.app.canvas.height / 2
    )

    this.app.stage.addChild(welcomeText)

    // Add subtitle
    const subtitleText = new Text({
      text: 'Tap or press any key to begin',
      style: {
        fontFamily: 'Arial',
        fontSize: 16,
        fill: 0xbdc3c7,
        align: 'center',
      },
    })

    subtitleText.anchor.set(0.5)
    subtitleText.position.set(
      this.app.canvas.width / 2,
      this.app.canvas.height / 2 + 60
    )

    this.app.stage.addChild(subtitleText)
  }

  private hideLoadingScreen(): void {
    if (this.loadingScreen) {
      this.loadingScreen.style.opacity = '0'
      setTimeout(() => {
        if (this.loadingScreen) {
          this.loadingScreen.style.display = 'none'
        }
      }, 500)
    }
  }

  private showError(message: string): void {
    if (this.loadingScreen) {
      this.loadingScreen.innerHTML = `
        <div style="color: #e74c3c; text-align: center;">
          <h2>Error</h2>
          <p>${message}</p>
        </div>
      `
    }
  }

  destroy(): void {
    this.app.destroy(true, true)
  }
}

// Initialize the game when the page loads
async function startGame(): Promise<void> {
  const game = new ChemGrid()
  await game.init()

  // Make game instance available globally for debugging
  if (__DEV__) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access
    ;(window as any).game = game
  }
}

// Start the game
startGame().catch(error => {
  console.error('Failed to start ChemGrid:', error)
})
