import { CropImage } from '../src/interfaces/crop-image.interface';

export function adaptImageUrl(
  imagePath: string,
  coords: Partial<CropImage> = {},
): string {
  const left = coords.left ?? 0;
  const top = coords.top ?? 0;
  const width = coords.width ?? 0;
  const height = coords.height ?? 0;
  const rotate = coords.rotate ?? 0;
  const params: string[] = [];

  if (width > 0 || height > 0) params.push(`crop=${width}:${height}`);
  if (left !== 0 || top !== 0) {
    params.push(`gravity=nowe:${left}:${top}`);
  }

  if (rotate > 0) params.push(`rotate=${rotate}`);

  return params.length ? `${imagePath}?${params.join('&')}` : imagePath;
}
