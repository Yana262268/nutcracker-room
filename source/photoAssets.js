import * as T from 'three';
import familyPhoto from '../assets/frame-photo-1.jpg';
import sailingPhoto from '../assets/frame-photo-2.jpg';
import togetherPhoto from '../assets/frame-photo-3.jpg';

export async function loadFramePhotos() {
  const loader = new T.TextureLoader();
  return Promise.all([familyPhoto, sailingPhoto, togetherPhoto].map(async (source, index) => {
    const texture = await loader.loadAsync(source);
    texture.name = `Film photograph ${index + 1}`;
    texture.colorSpace = T.SRGBColorSpace;
    texture.anisotropy = 8;
    return texture;
  }));
}
