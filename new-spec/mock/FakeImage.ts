export interface FakeImageOptions {
  loadingDuration?: number;
  widthAfterLoad?: number;
  heightAfterLoad?: number;
}

const ImageConstructor = globalThis.Image;

export function mockImage() {
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  globalThis.Image = FakeImage;
}

export function restoreImage() {
  globalThis.Image = ImageConstructor;
}

export function createFakeImage(
  width = 0,
  height = 0,
  options: FakeImageOptions = {}
): FakeImage {
  const image = new FakeImage(width, height);
  const { loadingDuration, heightAfterLoad, widthAfterLoad } = options;
  if (loadingDuration !== undefined) {
    image.setLoadingDuration(loadingDuration);
  }
  if (widthAfterLoad !== undefined) {
    image.setWidthAfterLoad(widthAfterLoad);
  }
  if (heightAfterLoad !== undefined) {
    image.setHeightAfterLoad(heightAfterLoad);
  }
  return image;
}
export class FakeImage {
  onload: (() => void) | null = null;

  onerror: (() => void) | null = null;

  private _src: string | undefined;

  private _complete = true;

  private loadingTimeout: ReturnType<typeof setTimeout> | undefined;

  private loadingDuration = 0;

  private widthAfterLoad = 100;

  private heightAfterLoad = 100;

  get complete() {
    return this._complete;
  }

  get src() {
    return this._src;
  }

  set src(src) {
    this._src = src;
    this.doLoad();
  }
  constructor(public width: number = 0, public height: number = 0) {}

  setLoadingDuration(duration: number) {
    this.loadingDuration = duration;
  }

  setWidthAfterLoad(width: number) {
    this.widthAfterLoad = width;
  }

  setHeightAfterLoad(height: number) {
    this.heightAfterLoad = height;
  }

  private doLoad() {
    if (this.loadingTimeout) {
      clearTimeout(this.loadingTimeout);
    }
    this._complete = false;
    this.width = 0;
    this.height = 0;
    if (!this._src) {
      this._complete = true;
      return;
    }
    this.loadingTimeout = setTimeout(() => {
      this._complete = true;
      this.width = this.widthAfterLoad;
      this.height = this.heightAfterLoad;
      if (this.onload) {
        this.onload();
      }
    }, this.loadingDuration);
  }
}
