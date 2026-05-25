/**
 * Test-data builder for Geocoding API query parameters.
 *
 * Usage:
 *   const params = new GeocodingQueryBuilder('Paris')
 *     .count(1)
 *     .language('en')
 *     .build();
 */
export class GeocodingQueryBuilder {
  private params: Record<string, string | number> = {};

  constructor(name: string) {
    this.params['name'] = name;
  }

  count(n: number): this {
    this.params['count'] = n;
    return this;
  }

  language(lang: string): this {
    this.params['language'] = lang;
    return this;
  }

  format(fmt: string): this {
    this.params['format'] = fmt;
    return this;
  }

  countryCode(code: string): this {
    this.params['countryCode'] = code;
    return this;
  }

  /** Returns a URLSearchParams-compatible plain object */
  build(): Record<string, string> {
    return Object.fromEntries(
      Object.entries(this.params).map(([k, v]) => [k, String(v)]),
    );
  }

  /** Convenience: returns query string (no leading '?') */
  toQueryString(): string {
    return new URLSearchParams(this.build()).toString();
  }
}

//  Pre-built fixtures used across tests 

export const QueryFixtures = {

  // Request: name=Paris&count=1&language=en&format=json
  parisCount1: new GeocodingQueryBuilder('Paris')
    .count(1)
    .language('en')
    .format('json')
    .build(),

  // Request: name=London&count=3&language=en&format=json
  londonCount3: new GeocodingQueryBuilder('London')
    .count(3)
    .language('en')
    .format('json')
    .build(),

  //Request: ?name=Paris&countryCode=FR&count=1&language=en&format=json
  parisFranceOnly: new GeocodingQueryBuilder('Paris')
    .countryCode('FR')
    .count(3)
    .language('en')
    .format('json')
    .build(),

  // Request: name=x&count=3&language=en&format=json
  weakTermX: new GeocodingQueryBuilder('x')
    .count(3)
    .language('en')
    .format('json')
    .build(),
  // Request: name=Paris&count=0&language=en&format=json
  invalidCountZero: new GeocodingQueryBuilder('Paris')
    .count(0)
    .language('en')
    .format('json')
    .build(),

  /** Edge: blank name */
  emptyName: new GeocodingQueryBuilder('')
    .count(5)
    .language('en')
    .format('json')
    .build(),

  /** Edge: very long nonsense string */
  nonsenseName: new GeocodingQueryBuilder('zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz')
    .count(5)
    .language('en')
    .format('json')
    .build(),

  /** Boundary: count=1 (minimum valid) */
  minCount: new GeocodingQueryBuilder('Berlin')
    .count(1)
    .language('en')
    .format('json')
    .build(),

  /** Boundary: count=100 (maximum documented) */
  maxCount: new GeocodingQueryBuilder('Berlin')
    .count(100)
    .language('en')
    .format('json')
    .build(),


  /** xml format non supported */
  xmlParam: new GeocodingQueryBuilder('Paris')
    .count(1)
    .language('en')
    .format('xml') // xml is not supported; only json is documented
    .build(),

} as const;
