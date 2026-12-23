import portrait480 from '../assets/portrait/profile-480.webp'
import portrait960 from '../assets/portrait/profile-960.webp'
import { isImageUrl } from './links.js'

// Old profile rows may still point at the original 1.8 MB PNG (now kept only as the source
// image in src/assets/portrait/); the bundled WebP versions replace it.
const BUNDLED_PHOTO_PATH = '/assets/images/profile.png'

// The uploaded profile photo when there is one, otherwise the portrait bundled with the site.
// `small` suits thumbnails; `srcSet` lets larger slots pick the sharper file.
export function profilePhoto(profile) {
  const url = profile?.profile_image_url
  if (isImageUrl(url) && url !== BUNDLED_PHOTO_PATH) {
    return { src: url, small: url, srcSet: undefined }
  }
  return { src: portrait960, small: portrait480, srcSet: `${portrait480} 480w, ${portrait960} 960w` }
}
