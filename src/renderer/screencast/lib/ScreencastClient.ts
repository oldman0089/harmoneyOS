import types from 'licia/types'
import noop from 'licia/noop'
import Readiness from 'licia/Readiness'
import { loadImage } from './util'
import clamp from 'licia/clamp'
import store from '../store'

export default class ScreencastClient {
  canvas = document.createElement('canvas')
  ctx = this.canvas.getContext('2d')!
  ready: Promise<void>
  private connectKey: string
  private offCaptureScreen: types.AnyFn = noop
  private readiness = new Readiness()
  private isTouching = false
  private actualScale = 1
  constructor(connectKey: string) {
    this.connectKey = connectKey
    this.ready = this.readiness.ready('captureScreen')

    this.start()
    this.bindEvent()
  }
  async start() {
    const { connectKey } = this
    console.log('[ScreencastClient] start, connectKey=' + connectKey + ' scale=' + store.scale)
    await main.stopCaptureScreen(connectKey)
    console.log('[ScreencastClient] stopCaptureScreen done')
    await main.startCaptureScreen(connectKey, store.scale)
    console.log('[ScreencastClient] startCaptureScreen done, waiting for captureScreen event...')
    setTimeout(() => {
      if (!this.readiness.isReady('captureScreen')) {
        console.log('[ScreencastClient] timeout - no captureScreen event received, retrying...')
        this.start()
      }
    }, 5000)
  }
  destroy() {
    main.stopCaptureScreen(this.connectKey)
    this.offCaptureScreen()
  }
  private async draw(image: any) {
    const { canvas, ctx } = this
    // image comes through Electron IPC as a plain object/array, convert to proper bytes
    const arr = Array.isArray(image) ? image : Object.values(image)
    const bytes = new Uint8Array(arr)
    const blob = new Blob([bytes], { type: 'image/jpeg' })
    const url = URL.createObjectURL(blob)
    const img = await loadImage(url)
    URL.revokeObjectURL(url)
    const width = img.naturalWidth
    const height = img.naturalHeight
    if (canvas.width !== width) {
      canvas.width = width
    }
    if (canvas.height !== height) {
      canvas.height = height
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(img, 0, 0)
    // Detect actual image scale: if image is smaller than 1200px wide, assume half res
    if (width < 1200) {
      this.actualScale = 0.5
    } else {
      this.actualScale = 1
    }
  }
  private getPointer(e: PointerEvent) {
    const { canvas } = this
    const { clientX, clientY } = e

    const screenWidth = canvas.width
    const screenHeight = canvas.height

    const rect = canvas.getBoundingClientRect()

    const canvasRect = {
      width: 0,
      height: 0,
      x: 0,
      y: 0,
    }
    if (screenWidth / screenHeight < rect.width / rect.height) {
      canvasRect.height = rect.height
      canvasRect.width = canvasRect.height * (screenWidth / screenHeight)
      canvasRect.x = rect.x + (rect.width - canvasRect.width) / 2
      canvasRect.y = rect.y
    } else {
      canvasRect.width = rect.width
      canvasRect.height = canvasRect.width * (screenHeight / screenWidth)
      canvasRect.x = rect.x
      canvasRect.y = rect.y + (rect.height - canvasRect.height) / 2
    }

    const percentageX = clamp((clientX - canvasRect.x) / canvasRect.width, 0, 1)
    const percentageY = clamp(
      (clientY - canvasRect.y) / canvasRect.height,
      0,
      1
    )

    // Use actual image scale for coordinate mapping (not store.scale, which is user-facing)
    const pointerX = Math.round((percentageX * screenWidth) / this.actualScale)
    const pointerY = Math.round((percentageY * screenHeight) / this.actualScale)

    return { pointerX, pointerY }
  }
  private bindEvent() {
    const { canvas } = this

    this.offCaptureScreen = main.on('captureScreen', (connectKey, image) => {
      if (connectKey === this.connectKey) {
        console.log('[ScreencastClient] captureScreen event received, image type=' + typeof image + ' length=' + (image?.length || '?') + ' isArray=' + Array.isArray(image))
        this.readiness.signal('captureScreen')
        this.draw(image).catch(err => {
          console.error('[ScreencastClient] draw failed:', err)
        })
      }
    })

    // Wheel scroll → vertical swipe gesture
    canvas.addEventListener('wheel', (e) => {
      e.preventDefault()
      const { pointerX, pointerY } = this.getPointer(e)
      const swipeDistance = 20 // pixels to swipe
      const startY = pointerY + (e.deltaY > 0 ? swipeDistance : -swipeDistance)
      const endY = pointerY + (e.deltaY > 0 ? -swipeDistance : swipeDistance)
      console.log('[ScreencastClient] wheel deltaY=' + e.deltaY + ' swipe (' + pointerX + ',' + startY + ') -> (' + pointerX + ',' + endY + ')')
      main.touchDown(this.connectKey, pointerX, startY)
      main.touchMove(this.connectKey, pointerX, (startY + endY) / 2)
      main.touchUp(this.connectKey, pointerX, endY)
    }, { passive: false })

    canvas.addEventListener('pointerdown', (e) => {
      canvas.focus()
      const { pointerX, pointerY } = this.getPointer(e)
      console.log('[ScreencastClient] pointerDown client=(' + e.clientX + ',' + e.clientY + ') screen=(' + pointerX + ',' + pointerY + ') canvasSize=(' + canvas.width + 'x' + canvas.height + ') scale=' + store.scale)
      main.touchDown(this.connectKey, pointerX, pointerY)
      this.isTouching = true
    })
    canvas.addEventListener('pointermove', (e) => {
      if (!this.isTouching) {
        return
      }
      const { pointerX, pointerY } = this.getPointer(e)
      main.touchMove(this.connectKey, pointerX, pointerY)
    })
    const onTouchEnd = (e: PointerEvent) => {
      const { pointerX, pointerY } = this.getPointer(e)
      console.log('[ScreencastClient] pointerUp screen=(' + pointerX + ',' + pointerY + ')')
      main.touchUp(this.connectKey, pointerX, pointerY)
      this.isTouching = false
    }
    canvas.addEventListener('pointerup', onTouchEnd)
    canvas.addEventListener('pointerleave', onTouchEnd)
  }
}
