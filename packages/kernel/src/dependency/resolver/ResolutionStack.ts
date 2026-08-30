/**
 * An immutable stack used to track the path of active dependency resolutions.
 * Crucial for detecting cyclic dependencies during runtime (such as in factories).
 */
export class ResolutionStack {
  private readonly _tokens: ReadonlyArray<any>;

  constructor(tokens: ReadonlyArray<any> = []) {
    this._tokens = tokens;
  }

  /**
   * Returns a new ResolutionStack instance with the new token appended.
   */
  public push(token: any): ResolutionStack {
    return new ResolutionStack([...this._tokens, token]);
  }

  /**
   * Checks if the stack contains the given token.
   */
  public contains(token: any): boolean {
    return this._tokens.includes(token);
  }

  /**
   * Returns the underlying stack as an array.
   */
  public toArray(): ReadonlyArray<any> {
    return this._tokens;
  }

  /**
   * Formats the stack as a visual path representation.
   */
  public toString(): string {
    return this._tokens
      .map((token) => {
        if (typeof token === 'function') {
          return token.name || 'AnonymousConstructor';
        }
        if (token && typeof token === 'object' && 'name' in token) {
          return String(token.name);
        }
        return String(token);
      })
      .join(' \u2193 '); // Downwards arrow
  }
}
