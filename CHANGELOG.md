# Changelog

## [0.3.0] - 2026-06-20

### Added

- **Typography extraction:** `extractTypography()` now extracts font families and heading/body styles from any website
- `BrandExtractionResult.typography` field is now part of the standard response shape (non-optional; defaults to `{ fonts: [], styles: {} }` for legacy cache entries)
- Each font asset includes `family`, `source` (`google-fonts` | `typekit` | `self-hosted` | `system`), optional `weights`, and optional `url` (omitted when multiple URLs are present)
- New `TypographyDisplay` component in the web UI renders fonts and live heading/body samples
- New `mcp` tool description mentions typography as part of the brand asset extraction surface

### Scope

- CSS sources: inline `<style>` blocks, Google Fonts (`fonts.googleapis.com` / `fonts.gstatic.com`), Typekit (`use.typekit.net`), and same-origin stylesheets
- Generic CSS family names (sans-serif, serif, monospace, system-ui, etc.) are filtered
- Fonts are deduplicated case-insensitively with weights merged across `@font-face` rules
- External CSS fetches are bounded by a 5-second timeout via `Promise.allSettled` (failures are silently tolerated)

## [0.2.0] - 2026-03-14

### Changed

- **Breaking:** `extractBrandAssets()` now returns `{ ok: true, data }` or `{ ok: false, error }` instead of `data | null`
- Error responses include structured codes: `ACCESS_BLOCKED`, `NOT_FOUND`, `SERVER_ERROR`, `NETWORK_ERROR`, `EMPTY_CONTENT`
- Each error includes a human-readable `message` explaining the issue

## [0.1.1] - 2026-03-07

### Fixed

- Initial stable release with brand asset extraction (logos, colors, backdrops)
