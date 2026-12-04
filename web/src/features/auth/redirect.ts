/**
 * Only same-origin paths are valid post-login targets. Anything else — an
 * absolute URL, a protocol-relative `//host`, or a backslash variant — falls
 * back to the account page so `?redirect=` cannot be used as an open redirect.
 */
export function safeRedirect(raw: string | null): string {
  if (!raw) {
    return '/account'
  }

  if (!raw.startsWith('/') || raw.startsWith('//') || raw.startsWith('/\\')) {
    return '/account'
  }

  return raw
}
