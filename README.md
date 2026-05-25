# Playwright TypeScript Test Suite

## Install

```bash
npm install
npx playwright install --with-deps
```

## Run tests

```bash
# All tests
npm test

# UI tests only (headless)
npm run test:ui

# API tests only
npm run test:api

```

## View HTML report

```bash
npm run test:report
```

The report opens at `playwright-report/index.html`.  
A JSON report is written to `test-results/results.json`.

---

## Assumptions & known limitations

### Google Maps (UI)

1. **Consent / cookie banner** – Google shows a GDPR consent overlay for EU IP addresses. `acceptConsentIfPresent()` in the Page Object handles this by clicking "Accept all". The selector may break if Google changes the banner structure.
2. **Selector stability** – Google Maps has no published `data-testid` attributes and mostly this attribute available on non-prod envs. Google mostly has dynamic attribites.
3. **A/B testing** – Google routinely runs UI experiments. Different test may render a different layout, causing selector failures unrelated to the code under test.
4. **`networkidle` unreliability** – Maps loads tiles and data continuously. `waitForLoadState('networkidle')` is used with a catch fallback.
5. **Correction** – Searching "Paris" may produce "Paris, France" as the heading. All text assertions use `containText` / partial regex matching to tolerate this.
6. **Login state** – Tests run unauthenticated. Signed-in users may see a different UI (e.g., saved places, personalised suggestions ect.).

### Open-Meteo Geocoding API

1. **No SLA** – The API is a free public service. Network flakiness is possible, especially in CI environments with restricted egress.
2. **`count=0` behaviour** – The spec requires HTTP 400. The API currently returns 400 with `{"error":true,"reason":"..."}` – asserted accordingly.
3. **`format=xml`** – Only `json` is documented. The invalid-format test asserts `< 500` rather than a specific code, as the API's behaviour for unsupported formats is undocumented.
4. **Weak-term test (`name=x`)** – The API may return results for single-character names in the future. The assertion that `results` is empty/missing reflects current behaviour.

---

## Non-functional testing discussion

### 1. API performance testing

**Approach (outside Playwright):**

For load/stress testing the Geocoding API use **[k6](https://k6.io)**:

```js
// k6 script sketch
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 50,            // 50 virtual users
  duration: '30s',
  thresholds: {
    http_req_duration: ['p(95)<500'], // 95th percentile < 500 ms
    http_req_failed:   ['rate<0.01'], // < 1 % error rate
  },
};

export default function () {
  const res = http.get(
    'https://geocoding-api.open-meteo.com/v1/search?name=Paris&count=1&language=en&format=json'
  );
  check(res, { 'status 200': (r) => r.status === 200 });
  sleep(1);
}
```

---

### 2. Test reliability & flakiness management

**Strategies applied in this project:**

- Retry on CI:  `retries: 2` in `playwright.config.ts` 
- Explicit waits `toBeVisible`, `waitFor` and never `waitForTimeout`
- Consent handlin : `acceptConsentIfPresent()` with  timeout
- Isolated state: Each test navigates fresh via the `mapsPage` fixture 

---

