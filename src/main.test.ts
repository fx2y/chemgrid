import { describe, it, expect } from 'vitest'

describe('ChemGrid Setup', () => {
  it('should have proper global constants defined', () => {
    expect(__DEV__).toBeDefined()
    expect(__PROD__).toBeDefined()
  })

  it('should have proper DOM elements available', () => {
    const gameContainer = document.getElementById('game-container')
    const loadingScreen = document.getElementById('loading-screen')

    expect(gameContainer).toBeTruthy()
    expect(loadingScreen).toBeTruthy()
  })

  it('should have PIXI Application mock available', async () => {
    const { Application } = await import('pixi.js')

    expect(Application).toBeDefined()
    expect(typeof Application).toBe('function')
  })
})
