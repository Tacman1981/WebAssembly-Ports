// Graphics, Color, Image, and Host Imports for Manic Miner WebAssembly

@external("env", "audioPlay")
export declare function audioPlay(id: i32): void;

@external("env", "audioLoop")
export declare function audioLoop(id: i32): void;

@external("env", "audioStop")
export declare function audioStop(id: i32): void;

@external("env", "random")
export declare function hostRandom(): f64;

@external("env", "nowMs")
export declare function hostNowMs(): f64;

export const AUDIO_DEATHSCENE: i32 = 0;
export const AUDIO_DIE: i32 = 1;
export const AUDIO_FALLING: i32 = 2;
export const AUDIO_INGAMETUNE: i32 = 3;
export const AUDIO_JUMP: i32 = 4;
export const AUDIO_OXYGEN: i32 = 5;
export const AUDIO_TITLETUNE: i32 = 6;
export const AUDIO_WINGAME: i32 = 7;
export const AUDIO_SQUISH: i32 = 8;

export class AudioClip {
  id: i32;
  constructor(id: i32) {
    this.id = id;
  }
  play(): void {
    audioPlay(this.id);
  }
  loop(): void {
    audioLoop(this.id);
  }
  stop(): void {
    audioStop(this.id);
  }
}

export class Color {
  r: i32;
  g: i32;
  b: i32;
  abgr: u32;

  static black: Color = new Color(0, 0, 0);
  static white: Color = new Color(255, 255, 255);
  static yellow: Color = new Color(255, 255, 0);
  static cyan: Color = new Color(0, 255, 255);
  static green: Color = new Color(0, 255, 0);
  static magenta: Color = new Color(255, 0, 255);
  static red: Color = new Color(255, 0, 0);
  static blue: Color = new Color(0, 0, 255);
  static darkGray: Color = new Color(64, 64, 64);

  constructor(r: i32, g: i32, b: i32) {
    this.r = r < 0 ? 0 : (r > 255 ? 255 : r);
    this.g = g < 0 ? 0 : (g > 255 ? 255 : g);
    this.b = b < 0 ? 0 : (b > 255 ? 255 : b);
    this.abgr = (0xFF000000 as u32) | ((this.b as u32) << 16) | ((this.g as u32) << 8) | (this.r as u32);
  }

  getRGB(): i32 {
    return ((0xFF << 24) | (this.r << 16) | (this.g << 8) | this.b);
  }

  equals(other: Color | null): bool {
    if (other === null) return false;
    return this.r == other.r && this.g == other.g && this.b == other.b;
  }

  brighter(): Color {
    let r = this.r;
    let g = this.g;
    let b = this.b;
    let i: i32 = 3;
    if (r == 0 && g == 0 && b == 0) {
      return new Color(i, i, i);
    }
    if (r > 0 && r < i) r = i;
    if (g > 0 && g < i) g = i;
    if (b > 0 && b < i) b = i;
    return new Color(
      min(i32((r as f64) / 0.7), 255),
      min(i32((g as f64) / 0.7), 255),
      min(i32((b as f64) / 0.7), 255)
    );
  }

  darker(): Color {
    return new Color(
      max(i32((this.r as f64) * 0.7), 0),
      max(i32((this.g as f64) * 0.7), 0),
      max(i32((this.b as f64) * 0.7), 0)
    );
  }
}

export class Image {
  width: i32;
  height: i32;
  pixels: Uint32Array;

  constructor(width: i32, height: i32) {
    let w = width > 0 ? width : 1;
    let h = height > 0 ? height : 1;
    this.width = w;
    this.height = h;
    this.pixels = new Uint32Array(w * h);
  }

  getGraphics(): Graphics {
    return new Graphics(this);
  }

  getWidth(observer: i32 = 0): i32 {
    return this.width;
  }

  getHeight(observer: i32 = 0): i32 {
    return this.height;
  }

  flush(): void {}

  cloneImage(): Image {
    let copy = new Image(this.width, this.height);
    copy.pixels.set(this.pixels);
    return copy;
  }
}

export class Graphics {
  target: Image | null;
  currentAbgr: u32;

  constructor(target: Image | null = null) {
    this.target = target;
    this.currentAbgr = 0xFF000000;
  }

  setColor(c: Color | null): void {
    if (c !== null) {
      this.currentAbgr = c.abgr;
    }
  }

  fillRect(x: i32, y: i32, w: i32, h: i32): void {
    if (this.target === null || w <= 0 || h <= 0) return;
    let tgt = this.target!;
    let tw = tgt.width;
    let th = tgt.height;
    let x0 = x < 0 ? 0 : x;
    let y0 = y < 0 ? 0 : y;
    let x1 = x + w;
    let y1 = y + h;
    if (x1 > tw) x1 = tw;
    if (y1 > th) y1 = th;
    let px = tgt.pixels;
    let col = this.currentAbgr;
    for (let py = y0; py < y1; py++) {
      let row = py * tw;
      for (let pxIdx = x0; pxIdx < x1; pxIdx++) {
        unchecked(px[row + pxIdx] = col);
      }
    }
  }

  drawRect(x: i32, y: i32, w: i32, h: i32): void {
    if (this.target === null || w < 0 || h < 0) return;
    let tgt = this.target!;
    let tw = tgt.width;
    let th = tgt.height;
    let px = tgt.pixels;
    let col = this.currentAbgr;
    let x1 = x + w;
    let y1 = y + h;
    // Top and bottom horizontal lines
    for (let ix = x; ix <= x1; ix++) {
      if (ix >= 0 && ix < tw) {
        if (y >= 0 && y < th) unchecked(px[y * tw + ix] = col);
        if (y1 >= 0 && y1 < th) unchecked(px[y1 * tw + ix] = col);
      }
    }
    // Left and right vertical lines
    for (let iy = y; iy <= y1; iy++) {
      if (iy >= 0 && iy < th) {
        if (x >= 0 && x < tw) unchecked(px[iy * tw + x] = col);
        if (x1 >= 0 && x1 < tw) unchecked(px[iy * tw + x1] = col);
      }
    }
  }

  drawImage(img: Image | null, x: i32, y: i32, w: i32, h: i32, observer: i32 = 0): void {
    if (this.target === null || img === null || w <= 0 || h <= 0) return;
    let tgt = this.target!;
    let sw = img.width;
    let sh = img.height;
    let tw = tgt.width;
    let th = tgt.height;
    let src = img.pixels;
    let dst = tgt.pixels;

    let x0 = x < 0 ? 0 : x;
    let y0 = y < 0 ? 0 : y;
    let x1 = x + w;
    let y1 = y + h;
    if (x1 > tw) x1 = tw;
    if (y1 > th) y1 = th;

    for (let dy = y0; dy < y1; dy++) {
      let sy = ((dy - y) * sh) / h;
      let sRow = sy * sw;
      let dRow = dy * tw;
      for (let dx = x0; dx < x1; dx++) {
        let sx = ((dx - x) * sw) / w;
        let pixel = unchecked(src[sRow + sx]);
        if ((pixel >>> 24) != 0) {
          unchecked(dst[dRow + dx] = pixel);
        }
      }
    }
  }

  drawImageAt(img: Image | null, x: i32, y: i32, observer: i32 = 0): void {
    if (img === null) return;
    this.drawImage(img, x, y, img.width, img.height, observer);
  }

  setClip(c: i32): void {}
  getClip(): i32 { return 0; }
  dispose(): void {}
}

export function createImage(w: i32, h: i32): Image {
  return new Image(w, h);
}

export function filterTransparent(srcImg: Image | null, col: Color): Image {
  if (srcImg === null) return new Image(1, 1);
  let out = srcImg.cloneImage();
  let px = out.pixels;
  let target = col.abgr & 0x00FFFFFF;
  for (let i = 0; i < px.length; i++) {
    let p = unchecked(px[i]);
    if ((p & 0x00FFFFFF) == target) {
      unchecked(px[i] = 0);
    }
  }
  return out;
}

export function filterMono(srcImg: Image | null, backColour: Color, foreColour: Color): Image {
  if (srcImg === null) return new Image(1, 1);
  let out = srcImg.cloneImage();
  let px = out.pixels;
  let back = backColour.abgr & 0x00FFFFFF;
  let fore = foreColour.abgr;
  for (let i = 0; i < px.length; i++) {
    let p = unchecked(px[i]);
    if ((p >>> 24) != 0) {
      if ((p & 0x00FFFFFF) == back) {
        unchecked(px[i] = 0);
      } else {
        unchecked(px[i] = fore);
      }
    }
  }
  return out;
}

export function filterReplaceColour(srcImg: Image | null, oldColour: Color, newColour: Color): Image {
  if (srcImg === null) return new Image(1, 1);
  let out = srcImg.cloneImage();
  let px = out.pixels;
  let oldRgb = oldColour.abgr & 0x00FFFFFF;
  let newAbgr = newColour.abgr;
  for (let i = 0; i < px.length; i++) {
    let p = unchecked(px[i]);
    if ((p >>> 24) != 0 && (p & 0x00FFFFFF) == oldRgb) {
      unchecked(px[i] = newAbgr);
    }
  }
  return out;
}

export function charNumericValue(ch: i32): i32 {
  if (ch >= 48 && ch <= 57) return ch - 48;
  return -1;
}

export function make2DIntArray(rows: i32, cols: i32): Array<Array<i32>> {
  let arr = new Array<Array<i32>>(rows);
  for (let i = 0; i < rows; i++) {
    arr[i] = new Array<i32>(cols);
  }
  return arr;
}

export function make2DBoolArray(rows: i32, cols: i32): Array<Array<bool>> {
  let arr = new Array<Array<bool>>(rows);
  for (let i = 0; i < rows; i++) {
    let row = new Array<bool>(cols);
    for (let j = 0; j < cols; j++) {
      row[j] = false;
    }
    arr[i] = row;
  }
  return arr;
}

export function make2DImageArray(rows: i32, cols: i32): Array<Array<Image | null>> {
  let arr = new Array<Array<Image | null>>(rows);
  for (let i = 0; i < rows; i++) {
    let row = new Array<Image | null>(cols);
    for (let j = 0; j < cols; j++) {
      row[j] = null;
    }
    arr[i] = row;
  }
  return arr;
}

export function make3DImageArray(d1: i32, d2: i32, d3: i32): Array<Array<Array<Image | null>>> {
  let arr = new Array<Array<Array<Image | null>>>(d1);
  for (let i = 0; i < d1; i++) {
    arr[i] = make2DImageArray(d2, d3);
  }
  return arr;
}

export function makeStringArray(len: i32): Array<string> {
  let arr = new Array<string>(len);
  for (let i = 0; i < len; i++) {
    arr[i] = "";
  }
  return arr;
}

export function make2DStringArray(rows: i32, cols: i32): Array<Array<string>> {
  let arr = new Array<Array<string>>(rows);
  for (let i = 0; i < rows; i++) {
    arr[i] = makeStringArray(cols);
  }
  return arr;
}

export function makeImageArray(len: i32): Array<Image | null> {
  let arr = new Array<Image | null>(len);
  for (let i = 0; i < len; i++) {
    arr[i] = null;
  }
  return arr;
}
