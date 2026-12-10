---
trigger: always_on
---

# CareersCloud Brand Logo Standard

1. **Common Logo Component (Remotion Videos & Stills)**
   - Always import and use `BrandLogo` or `BrandWatermark` from `src/components/BrandLogo.tsx` (also re-exported from `src/components/BrandIdentity.tsx`).
   - Do **not** hardcode logo image paths (`Final Logo Svg white (1).svg` or `official_logo.svg`) or use plain-text placeholders like `"CAREERSCLOUD"` in place of the official logo.
   - Use `variant="dark"` (white SVG: `assets/images/Final Logo Svg white (1).svg`) on dark backgrounds and `variant="light"` (color SVG: `assets/images/official_logo.svg`) on light backgrounds.

2. **Whenever Creating an Image, Add the Logo**
   - Every generated or created image in this workspace (Remotion `<Still>` thumbnails, social graphics, posters, or AI-generated/edited images) **must** include the official CareersCloud logo.
   - For Remotion `<Still>` compositions: render `<BrandLogo />` or `<BrandWatermark />`.
   - For standalone raster images (PNG/JPG): composite the official CareersCloud logo onto the image (in a clean safe-zone corner or footer with subtle drop shadow, matching the background contrast) using `scripts/add_logo.py` before delivering the final image.
