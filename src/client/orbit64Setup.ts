type Tagged<T> = {TAG: "Ok"; _0: T} | {TAG: "Error"; _0: unknown};

/**
 * A setup whose length is a V2 color width.
 *
 * Automatic mode keeps the text when it is a valid algorithm, so a padded
 * turn such as R followed by zeros and 2 stays that turn. Selecting Orbit64
 * reads the same text as a token.
 * Returns null when the text is not a token candidate.
 */
export const readAmbiguousOrbit64 = <T>(
  compact: string,
  inputValue: string,
  width: number | undefined,
  forceOrbit64: boolean,
  parseAlgorithm: (value: string) => Tagged<T>,
  decodeToken: (token: string) => Tagged<T>,
): Tagged<T> | null => {
  const tokenText = /^[A-Za-z0-9_-]+$/.test(compact);
  if (!(tokenText && width === compact.length)) return null;
  if (!forceOrbit64) {
    const algorithm = parseAlgorithm(inputValue);
    if (algorithm.TAG === "Ok") return algorithm;
  }
  return decodeToken(compact);
};
