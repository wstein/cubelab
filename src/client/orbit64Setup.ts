type Tagged<T> = {TAG: "Ok"; _0: T} | {TAG: "Error"; _0: unknown};

/** Shown when an explicit Orbit64 choice is not a V2 token of the selected size. */
export const invalidOrbit64Token = "Invalid Orbit64 token for the selected cube size.";

/**
 * The token after an `orbit64v2:` label, or null when the text has no label.
 * An empty string means the label is present and no token follows it.
 */
export const orbit64V2Token = (value: string): string | null => {
  const match = /^orbit64v2:\s*([\s\S]*)$/i.exec(value.trim());
  return match ? match[1].trim() : null;
};

/**
 * A setup whose length is a V2 color width.
 *
 * Automatic mode keeps the text when it is a valid algorithm, so a padded
 * turn such as R followed by zeros and 2 stays that turn. It returns null
 * when the text is not a token candidate, and the other readers continue.
 * Selecting Orbit64 reads the text only as a token: a wrong length or a
 * character outside the token alphabet is an error.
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
  if (!(tokenText && width === compact.length)) {
    return forceOrbit64 ? {TAG: "Error", _0: invalidOrbit64Token} : null;
  }
  if (!forceOrbit64) {
    const algorithm = parseAlgorithm(inputValue);
    if (algorithm.TAG === "Ok") return algorithm;
  }
  return decodeToken(compact);
};
