/**
 * Crash-proof AssetLoader supporting both CSP-safe embedded assets
 * (esbuild `dataurl` strings / `binary` Uint8Array buffers for offline single-file HTML)
 * and external URLs, with 100% automatic procedural fallback so missing assets never white-screen.
 */
export class StudioAssetLoader {
  private imageCache = new Map<string, HTMLImageElement>();
  private audioBufferCache = new Map<string, AudioBuffer>();

  /**
   * Load a 2.5D Blender-baked PNG sprite (from embedded data URL or path).
   * Returns null cleanly on error/missing asset so Canvas2D draws its procedural fallback.
   */
  async loadSpriteOrNull(source: string | null | undefined): Promise<HTMLImageElement | null> {
    if (!source) return null;
    const cached = this.imageCache.get(source);
    if (cached) return cached;
    return new Promise((resolve) => {
      if (typeof Image === "undefined") {
        resolve(null);
        return;
      }
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        if (img.naturalWidth > 0 && img.naturalHeight > 0) {
          this.imageCache.set(source, img);
          resolve(img);
        } else {
          resolve(null);
        }
      };
      img.onerror = () => resolve(null);
      img.src = source;
    });
  }

  /**
   * Synchronous cache lookup for hot 60 FPS Canvas2D render loops after preload.
   */
  getCachedSprite(source: string | null | undefined): HTMLImageElement | null {
    if (!source) return null;
    return this.imageCache.get(source) ?? null;
  }

  /**
   * Decode an embedded data-URL or ArrayBuffer audio clip, returning null if unavailable
   * so Web Audio procedural synth fallback triggers seamlessly.
   */
  async loadAudioBufferOrNull(
    ctx: AudioContext,
    key: string,
    source: string | Uint8Array | null | undefined,
  ): Promise<AudioBuffer | null> {
    if (!source) return null;
    const cached = this.audioBufferCache.get(key);
    if (cached) return cached;
    try {
      let ab: ArrayBuffer;
      if (source instanceof Uint8Array) {
        ab = source.buffer.slice(source.byteOffset, source.byteOffset + source.byteLength) as ArrayBuffer;
      } else if (source.startsWith("data:")) {
        const comma = source.indexOf(",");
        const b64 = comma >= 0 ? source.slice(comma + 1) : source;
        const bin = atob(b64);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        ab = bytes.buffer;
      } else {
        const res = await fetch(source);
        if (!res.ok) return null;
        ab = await res.arrayBuffer();
      }
      const decoded = await ctx.decodeAudioData(ab);
      this.audioBufferCache.set(key, decoded);
      return decoded;
    } catch (error) {
      console.info("Asset audio fallback", error);
      return null;
    }
  }
}
