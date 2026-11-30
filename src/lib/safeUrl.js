const IMAGE_HOST = 'media.rawg.io';

function parse(value) {
  if (typeof value !== 'string') return null;
  try {
    // Sin URL base: las direcciones relativas se rechazan.
    const url = new URL(value);
    return url.username || url.password ? null : url;
  } catch {
    return null;
  }
}

/** Imágenes externas: solo HTTPS y solo desde el dominio de medios de RAWG. */
export function safeImageUrl(value) {
  const url = parse(value);
  return url?.protocol === 'https:' && url.hostname === IMAGE_HOST ? url.href : null;
}

/** Enlaces externos: solo http y https (nunca javascript:, data:, etc.). */
export function safeExternalUrl(value) {
  const url = parse(value);
  return url && (url.protocol === 'https:' || url.protocol === 'http:') ? url.href : null;
}
