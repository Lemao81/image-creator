import { expect, test } from 'vitest'
import { fitWindowBounds, startingWindowBounds } from '#/utils/window-bounds-helpers'

const workArea = {
  x: 0,
  y: 0,
  width: 2560,
  height: 1392,
}

test('regular screen centers the window', () => {
  const display = { size: { width: 2560, height: 1440 }, workArea }

  expect(startingWindowBounds(display)).toEqual({
    x: 680,
    y: 96,
    width: 1200,
    height: 1200,
  })
})

test('ultrawide screen centers the window on the first third', () => {
  const display = {
    size: { width: 3440, height: 1440 },
    workArea: { ...workArea, width: 3440 },
  }

  expect(startingWindowBounds(display)).toEqual({
    x: 547,
    y: 96,
    width: 1200,
    height: 1200,
  })
})

test('narrow ultrawide screen keeps the window inside', () => {
  const display = {
    size: { width: 1720, height: 720 },
    workArea: {
      ...workArea,
      width: 1720,
      height: 672,
    },
  }

  expect(startingWindowBounds(display)).toEqual({
    x: 0,
    y: 0,
    width: 1200,
    height: 672,
  })
})

test('taskbar at the top left shifts the window', () => {
  const display = {
    size: { width: 1920, height: 1080 },
    workArea: {
      x: 60,
      y: 40,
      width: 1860,
      height: 1040,
    },
  }

  expect(startingWindowBounds(display)).toEqual({
    x: 390,
    y: 40,
    width: 1200,
    height: 1040,
  })
})

test('bounds inside the work area stay unchanged', () => {
  const bounds = {
    x: 100,
    y: 50,
    width: 900,
    height: 700,
  }

  expect(fitWindowBounds(bounds, workArea)).toEqual(bounds)
})

test('bounds outside the work area move inside', () => {
  const leftOfScreen = {
    x: -1800,
    y: 1000,
    width: 900,
    height: 700,
  }

  const rightOfScreen = { ...leftOfScreen, x: 3000 }

  expect(fitWindowBounds(leftOfScreen, workArea)).toEqual({
    ...leftOfScreen,
    x: 0,
    y: 692,
  })

  expect(fitWindowBounds(rightOfScreen, workArea)).toEqual({
    ...rightOfScreen,
    x: 1660,
    y: 692,
  })
})

test('bounds larger than the work area shrink to it', () => {
  const bounds = {
    x: 100,
    y: 50,
    width: 3000,
    height: 2000,
  }

  expect(fitWindowBounds(bounds, workArea)).toEqual(workArea)
})
