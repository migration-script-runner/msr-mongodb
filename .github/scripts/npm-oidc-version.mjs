/**
 * Check whether an npm release supports npm Trusted Publishing.
 *
 * @param {string | undefined} version - Stable semantic version reported by npm.
 * @returns {boolean} Whether the version is at least 11.5.1.
 */
export function supportsTrustedPublishing(version) {
  const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(version ?? '');
  if (match === null) {
    return false;
  }

  const [, majorValue, minorValue, patchValue] = match;
  const [major, minor, patch] = [majorValue, minorValue, patchValue].map(Number);

  return major > 11 || (major === 11 && (minor > 5 || (minor === 5 && patch >= 1)));
}
