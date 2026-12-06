// The site logo lives here — and only here — so swapping the logo file
// later means replacing these two assets and touching nothing else.
//   logoMark: emblem only (falcon + ring), used in the header and footer
//             next to the site-name text.
//   logoFull: the full logo including the «صقر الجزيرة للزجاج» wordmark,
//             used on the loading splash.
//   falconOnly: the crystal falcon on its own (no ring, island or
//             wordmark) — the bird that flies in the intro splash before
//             it settles and the full logo appears.
// The PNGs are transparent, derived from the owner's supplied logo at
// ~/workspace/user/brand/saqr_aljazira/logo_saqr_transparent.png; the
// falcon is the owner's falcon_only_transparent.webp (600×531, ~63KB).
import logoMark from "./assets/logo-saqr-mark.png";
import logoFull from "./assets/logo-saqr.png";
import falconOnly from "./assets/falcon-only.webp";

export { logoMark, logoFull, falconOnly };
