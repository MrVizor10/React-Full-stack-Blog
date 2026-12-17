export function getPostImageUrl(image) {
  if (/^(https?:|data:image\/|\/|\.{1,2}\/)/i.test(image)) return image;
  return `/upload/${encodeURIComponent(image)}`;
}
