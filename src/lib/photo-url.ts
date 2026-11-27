/**
 * Request a display-sized image without changing the cached original URL.
 * Google defaults to 800 px; Wikimedia's closest requested thumbnail is 960 px.
 * Mirror of the Lovable helper (commit aac7dbd).
 */
export function displayPhotoUrl(url: string, width = 800): string {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") return url;
    const targetWidth = Number.isFinite(width) && width > 0 ? Math.round(width) : 800;

    if (parsed.hostname === "lh3.googleusercontent.com") {
      parsed.pathname = `${parsed.pathname.replace(/=[^/]*$/, "")}=w${targetWidth}`;
      return parsed.href;
    }

    if (parsed.hostname === "thumb.wikimedia.org") {
      const thumbnailWidth = Math.max(960, targetWidth);
      const nextPath = parsed.pathname.replace(/\/\d+px-([^/]+)$/, (_match, filename: string) => `/${thumbnailWidth}px-${filename}`);
      if (nextPath !== parsed.pathname) {
        parsed.pathname = nextPath;
        return parsed.href;
      }
    }
  } catch {
    // Relative and malformed URLs are left exactly as supplied.
  }
  return url;
}
