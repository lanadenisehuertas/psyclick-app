// Written from the Blender renders: image size and the screen rectangle
// (percent of the image) where the live DOM display sits.
export const LAPTOP = {
  frames: 60,
  w: 1600,
  h: 1000,
  screen: { l: 28.013, t: 15.213, w: 43.974, h: 43.974 },
}

export const MONITOR = {
  src: '/art/monitor.webp',
  w: 1318,
  h: 1188,
  screen: { l: 3.502, t: 3.87, w: 92.995, h: 64.482 },
  // contact shadow under the foot (no floor in the render)
  foot: { l: 29.3, w: 41.3, bottom: 97.4 },
}
