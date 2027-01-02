/**
 * Only same-origin paths are valid post-login targets. Anything else — an
 * absolute URL, a protocol-relative `//host`, or a backslash variant — falls
 * back to `/admin`.
 */
export function safeRedirect(raw: string | null): string {
  if (!raw) {
    return '/admin'
  }

  if (!raw.startsWith('/') || raw.startsWith('//') || raw.startsWith('/\\')) {
    return '/admin'
  }

  return raw
}
