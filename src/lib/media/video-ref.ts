/**
 * An animated GIF photo's looping video (PhotoVideo, capacity fix 4): the
 * addresses pages give the video element; the GIF stays its fallback.
 */
export interface VideoRef {
  /** /media/<hash>.mp4 */
  mp4: string;
  /** /media/<hash>.jpg: the first frame, shown while the video loads. */
  poster: string;
  /** False for a GIF that plays once. */
  loop: boolean;
}

export const videoRef = (hash: string, loop: boolean): VideoRef => ({
  mp4: `/media/${hash}.mp4`,
  poster: `/media/${hash}.jpg`,
  loop,
});
