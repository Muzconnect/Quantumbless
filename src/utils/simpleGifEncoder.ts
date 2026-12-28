// Simple & Robust Pure-TypeScript GIF89a Encoder
// Generates valid, universally compatible animated GIF files without any external dependencies.

export interface GifFrameOptions {
  delayMs?: number; // Delay in milliseconds (default 80ms -> 12.5 fps)
}

export class SimpleGifEncoder {
  private width: number;
  private height: number;
  private frames: Uint8Array[] = [];
  private delays: number[] = [];
  private palette: number[][] = []; // Array of [r, g, b]

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
  }

  /**
   * Add a frame from HTMLCanvasElement or CanvasRenderingContext2D
   */
  public addCanvasFrame(canvas: HTMLCanvasElement, delayMs = 80): void {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const imgData = ctx.getImageData(0, 0, this.width, this.height);
    this.addFrameData(imgData.data, delayMs);
  }

  /**
   * Add a frame from raw RGBA Uint8ClampedArray
   */
  public addFrameData(rgbaData: Uint8ClampedArray, delayMs = 80): void {
    this.delays.push(Math.round(delayMs / 10)); // GIF delay is in 1/100ths of a second
    const pixelCount = this.width * this.height;
    const frameIndices = new Uint8Array(pixelCount);

    // Build or expand palette
    for (let i = 0; i < pixelCount; i++) {
      const idx = i * 4;
      const r = rgbaData[idx];
      const g = rgbaData[idx + 1];
      const b = rgbaData[idx + 2];

      frameIndices[i] = this.findOrAddColor(r, g, b);
    }

    this.frames.push(frameIndices);
  }

  /**
   * Palette matching with Euclidean RGB distance & cap at 256 colors
   */
  private findOrAddColor(r: number, g: number, b: number): number {
    if (this.palette.length === 0) {
      // First color: dark background default
      this.palette.push([2, 7, 19]);
    }

    // Fast check for exact match
    for (let i = 0; i < this.palette.length; i++) {
      const c = this.palette[i];
      if (c[0] === r && c[1] === g && c[2] === b) {
        return i;
      }
    }

    // If space in palette, add it (quantize slightly to 5-bit to preserve space)
    if (this.palette.length < 255) {
      const qr = Math.round(r / 4) * 4;
      const qg = Math.round(g / 4) * 4;
      const qb = Math.round(b / 4) * 4;

      // Check quantized
      for (let i = 0; i < this.palette.length; i++) {
        const c = this.palette[i];
        if (Math.abs(c[0] - qr) < 4 && Math.abs(c[1] - qg) < 4 && Math.abs(c[2] - qb) < 4) {
          return i;
        }
      }

      this.palette.push([qr, qg, qb]);
      return this.palette.length - 1;
    }

    // Nearest color search
    let minDist = Infinity;
    let closestIndex = 0;
    for (let i = 0; i < this.palette.length; i++) {
      const c = this.palette[i];
      const dr = r - c[0];
      const dg = g - c[1];
      const db = b - c[2];
      const dist = dr * dr * 2 + dg * dg * 4 + db * db * 3; // perceptual weighting
      if (dist < minDist) {
        minDist = dist;
        closestIndex = i;
        if (dist === 0) break;
      }
    }

    return closestIndex;
  }

  /**
   * Compile and return the binary GIF blob
   */
  public finish(): Blob {
    const bytes: number[] = [];

    // Pad palette to 256 colors
    while (this.palette.length < 256) {
      this.palette.push([0, 0, 0]);
    }

    // 1. Header: 'GIF89a'
    this.writeString(bytes, 'GIF89a');

    // 2. Logical Screen Descriptor
    this.writeLittleEndian16(bytes, this.width);
    this.writeLittleEndian16(bytes, this.height);
    bytes.push(0xF7); // Global Color Table Flag (1), Color Res (7), Sort (0), Size (7 -> 256)
    bytes.push(0x00); // Background Color Index
    bytes.push(0x00); // Pixel Aspect Ratio

    // 3. Global Color Table (256 * 3 bytes)
    for (let i = 0; i < 256; i++) {
      bytes.push(this.palette[i][0]);
      bytes.push(this.palette[i][1]);
      bytes.push(this.palette[i][2]);
    }

    // 4. Netscape 2.0 Loop Block (infinite loop)
    bytes.push(0x21, 0xFF, 0x0B);
    this.writeString(bytes, 'NETSCAPE2.0');
    bytes.push(0x03, 0x01, 0x00, 0x00, 0x00);

    // 5. Encode Each Frame
    for (let f = 0; f < this.frames.length; f++) {
      const frameData = this.frames[f];
      const delay = this.delays[f] || 8;

      // Graphic Control Extension
      bytes.push(0x21, 0xF9, 0x04);
      bytes.push(0x04); // Disposal Method = 1 (do not dispose / restore), no transparency
      this.writeLittleEndian16(bytes, delay);
      bytes.push(0x00); // Transparent Color Index
      bytes.push(0x00); // Block Terminator

      // Image Descriptor
      bytes.push(0x2C);
      this.writeLittleEndian16(bytes, 0); // Left
      this.writeLittleEndian16(bytes, 0); // Top
      this.writeLittleEndian16(bytes, this.width);
      this.writeLittleEndian16(bytes, this.height);
      bytes.push(0x00); // No Local Color Table, non-interlaced

      // LZW Compression for Image Data
      this.writeLzwData(bytes, frameData);
    }

    // 6. Trailer: 0x3B (End of GIF)
    bytes.push(0x3B);

    return new Blob([new Uint8Array(bytes)], { type: 'image/gif' });
  }

  private writeString(bytes: number[], str: string): void {
    for (let i = 0; i < str.length; i++) {
      bytes.push(str.charCodeAt(i));
    }
  }

  private writeLittleEndian16(bytes: number[], val: number): void {
    bytes.push(val & 0xFF);
    bytes.push((val >> 8) & 0xFF);
  }

  /**
   * LZW encoder tailored for GIF stream
   */
  private writeLzwData(output: number[], pixels: Uint8Array): void {
    const minCodeSize = 8;
    output.push(minCodeSize);

    const clearCode = 1 << minCodeSize; // 256
    const eoiCode = clearCode + 1; // 257

    let codeSize = minCodeSize + 1; // 9
    let nextCode = clearCode + 2;

    const subBlock: number[] = [];
    let curAccum = 0;
    let curBits = 0;

    const flushSubBlock = () => {
      if (subBlock.length > 0) {
        output.push(subBlock.length);
        for (let b of subBlock) output.push(b);
        subBlock.length = 0;
      }
    };

    const emitBits = (code: number) => {
      curAccum |= code << curBits;
      curBits += codeSize;

      while (curBits >= 8) {
        subBlock.push(curAccum & 0xFF);
        curAccum >>= 8;
        curBits -= 8;

        if (subBlock.length === 254) {
          flushSubBlock();
        }
      }
    };

    // Dictionary using Map
    const dict = new Map<number, number>();
    const resetDict = () => {
      dict.clear();
      codeSize = minCodeSize + 1;
      nextCode = clearCode + 2;
    };

    emitBits(clearCode);

    if (pixels.length === 0) {
      emitBits(eoiCode);
      // Flush residual bits
      if (curBits > 0) subBlock.push(curAccum & 0xFF);
      flushSubBlock();
      output.push(0x00);
      return;
    }

    let prefix = pixels[0];

    for (let i = 1; i < pixels.length; i++) {
      const c = pixels[i];
      const key = (prefix << 8) | c;

      if (dict.has(key)) {
        prefix = dict.get(key)!;
      } else {
        emitBits(prefix);

        if (nextCode < 4096) {
          dict.set(key, nextCode++);
          if (nextCode > (1 << codeSize) && codeSize < 12) {
            codeSize++;
          }
        } else {
          // Dictionary full, reset
          emitBits(clearCode);
          resetDict();
        }

        prefix = c;
      }
    }

    emitBits(prefix);
    emitBits(eoiCode);

    // Flush any remaining bits
    if (curBits > 0) {
      subBlock.push(curAccum & 0xFF);
    }
    flushSubBlock();

    // Block Terminator
    output.push(0x00);
  }
}
