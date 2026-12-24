# Home V2 — Premium Artwork & Songket Refinement

## 1. Purpose

This is an incremental refinement of the existing landing page.

Read this document alongside home.md and the existing wedding
design documentation.

Where this document explicitly changes a previous visual requirement,
this document takes precedence.

Retain the existing implementation wherever changes are unnecessary.

## 2. Creative direction

Theme: Serene Heirloom — The Songket Collection

Contemporary Malay elegance, woven into every memory.

Elevate the existing design through three artistic influences:

- Contemporary Malaysian wedding architecture.
- Traditional Malay songket craftsmanship.
- European fine-art wedding stationery.

The final experience should feel like bespoke wedding stationery
commissioned from a premium Malaysian wedding planner.

Draw inspiration from the couple's actual wedding:

- Powder blue traditional Malay wedding attire.
- Champagne-gold and silver songket embroidery.
- Scattered floral embroidery across the groom's sampin.
- Intricate triangular embroidery along the sampin border.
- White architectural pelamin with layered arches.
- White floral arrangements and natural greenery.

Preserve the existing colour palette and overall visual hierarchy.

## 3. Current design review

The existing implementation has a strong foundation.

Retain:

- Ivory and powder blue palette.
- Editorial serif typography.
- Wedding calligraphy.
- Overall layout and content hierarchy.
- Camera and upload action hierarchy.
- Asymmetric gallery preview.
- Bottom navigation.

Areas requiring improvement:

- Floral illustrations appear blurry and artificial.
- Floral arrangements appear mechanically mirrored.
- Architectural arches feel visually flat.
- The decorative diamond divider lacks cultural identity.
- Songket motifs are insufficiently recognisable.
- Guestbook cards feel like standard application components.
- Written wishes resemble ordinary comment cards.
- Audio messages resemble settings menu items.
- The ampersand between the couple's names is difficult to recognise.

Prioritise artistic craftsmanship over structural redesign.

---

## 4. Artwork generation strategy

Use the available image-generation capability through delegated
artwork generation tasks.

Generate independent, reusable production assets.

Do not generate a flattened screenshot of the entire interface.

Do not embed names, dates, typography or functional controls
inside generated artwork.

Use image generation for:

- Botanical illustrations.
- Songket textile artwork.
- Editorial illustrations.
- Paper and fabric textures.

Use custom SVG for:

- Architectural arches.
- Precise geometric motifs.
- Embroidered dividers.
- Repeating geometric patterns.

Do not recreate detailed botanical illustrations using basic
programmatic SVG shapes.

All generated artwork must belong to the same artistic collection.

Use the approved artwork from earlier generation tasks as style
references for subsequent tasks where supported.

### Required artwork assets

| Asset | Production method | Priority |
|---|---|---|
| Botanical arrangement left | Image generation | Critical |
| Botanical arrangement right | Image generation | Critical |
| Songket corner ornaments | Image generation | Critical |
| Woven songket texture | Image generation | High |
| Handwritten letter | Image generation | High |
| Vintage microphone | Image generation | High |
| Empty wedding album | Image generation | Medium |
| Ivory paper texture | Image generation | Medium |
| Bunga tabur | Custom SVG | High |
| Bunga pecah lapan | Custom SVG | High |
| Pucuk rebung | Custom SVG | High |
| Embroidered divider | Custom SVG | High |
| Pelamin arches | Custom SVG | High |

Follow existing repository conventions for asset organisation.

---

## 5. Image-generation briefs

### 5.1 Premium botanical arrangements

Generate two complementary arrangements.

IMAGE GENERATION PROMPT:

Create an exceptionally refined luxury botanical illustration
for bespoke Malaysian wedding stationery.

Create an isolated corner floral arrangement featuring exquisite
ivory garden roses, white hydrangeas, delicate jasmine-inspired
blossoms, white filler flowers and muted eucalyptus foliage.

The arrangement is inspired by a contemporary Malaysian wedding
pelamin with lush white flowers and natural greenery.

Combine museum-quality botanical watercolour illustration,
fine botanical engraving, delicate pencil linework and restrained
champagne-gold foil detailing.

Each flower must have individually defined petals, realistic
botanical anatomy, carefully illustrated stamens, subtle tonal
variation and natural organic imperfections.

Introduce delicate dusty powder-blue shadows within the white
petals to complement powder blue bridal attire.

Include muted sage leaves with detailed veins, slender stems,
small buds and delicate trailing foliage.

Create varying flower sizes with a clear focal flower,
supporting flowers and fine botanical details.

Maintain visible negative space between selected flowers.

The artwork should resemble an original illustration commissioned
from a luxury international wedding stationery artist.

Composition:

- Horizontal corner arrangement.
- Flowers concentrated towards the lower outer corner.
- Delicate foliage extending inward and upward.
- Approximately 3:2 aspect ratio.
- Entire artwork visible without accidental cropping.
- High-resolution production quality.

Colour palette:

- Pearl white
- Porcelain ivory
- Pale powder blue
- Dusty blue shadows
- Muted sage
- Champagne gold

Output:

- Genuine transparent background.
- No visible checkerboard.
- No paper background.
- No typography.
- No architectural elements.
- No frames.
- No watermark.

Avoid cartoon flowers, plastic-looking petals, artificial glow,
blurry details, generic clip art, excessive saturation and
photographic flower cut-outs.

ADDITIONAL REQUIREMENTS:

Generate the left arrangement first.

Use the selected illustration as a style reference for the
right arrangement.

The right arrangement should have a naturally different
composition while maintaining the same artistic style.

Do not simply mirror the left illustration.

### 5.2 Malaysian songket corner ornaments

IMAGE GENERATION PROMPT:

Create an exceptionally detailed traditional Malaysian bridal
songket corner ornament for luxury wedding stationery.

The artwork is inspired by premium handwoven Malay songket
in very pale powder blue silk with champagne-gold and silver
metallic threads.

Create a refined triangular textile ornament suitable for
the upper corner of an elegant wedding invitation.

Feature traditional Malay textile-inspired craftsmanship:

- Pucuk rebung triangular borders.
- Bunga tabur scattered woven flowers.
- Eight-petal geometric floral motifs.
- Fine diamond lattice weaving.
- Repeating miniature geometric embroidery.
- Delicate metallic thread outlines.
- Fine interwoven silk fibres.

The embroidery should exhibit textile-like construction with
subtle stepped geometric edges and interlocking woven threads.

Create beautiful tonal variation between powder blue silk,
pale silver thread and champagne-gold embroidery.

The gold should resemble fine antique metallic thread catching
soft diffused daylight.

The ornament should feel like a precious fragment of luxury
Malaysian bridal songket.

Composition:

- Isolated triangular corner decoration.
- Concentrated along two perpendicular outer edges.
- Decorative elements gradually become lighter towards the centre.
- Delicate individual motifs extending beyond the main border.
- Designed for upper wedding stationery corners.
- Approximately square source canvas.
- High-resolution production quality.

Colour palette:

- Very pale powder blue silk
- Champagne-gold metallic thread
- Silver embroidery
- Ivory highlights
- Muted blue shadows

Output:

- Genuine transparent background.
- Isolated decorative ornament.
- No full fabric background.
- No lettering or typography.
- No watermarks.
- No invitation mockup.

Avoid generic geometric wallpaper, Moroccan tile patterns,
mandalas, bright yellow metallic effects, artificial glitter,
heavy gold ornamentation and saturated colours.

The result should be recognisably inspired by Malaysian bridal
songket and suitable for contemporary luxury wedding branding.

ADDITIONAL REQUIREMENTS:

Generate complementary upper-left and upper-right ornaments.

Geometric symmetry is acceptable for these textile assets.

Use the supplied wedding attire photograph as a visual reference
where available.

### 5.3 Woven songket texture

IMAGE GENERATION PROMPT:

Create a seamless, exceptionally fine Malaysian songket textile
texture in muted slate blue with lighter powder blue embroidery.

The textile should resemble expensive handwoven Malay silk.

Include miniature geometric flowers, eight-petal woven floral
diamonds, fine repeating lattice structures, subtle silk fibre
texture and restrained champagne-gold thread accents.

Create a straight-on, perfectly flat textile scan.

Maintain consistent even lighting.

No folds, perspective distortion, fabric draping or dramatic
shadows.

The composition should repeat seamlessly horizontally and
vertically.

Keep visual contrast subtle enough for white typography
to remain readable over the texture.

Use a restrained palette centred around slate blue #405F78.

No typography, clothing, physical objects, borders or watermarks.

ADDITIONAL REQUIREMENTS:

Validate seamless repetition before integration.

If the generated texture cannot repeat cleanly, use it as a
visual reference for a custom repeating SVG texture.

### 5.4 Handwritten wedding letter

IMAGE GENERATION PROMPT:

Create a miniature luxury wedding stationery illustration of
an elegant ivory envelope containing a partially visible
handwritten letter.

The envelope is crafted from premium textured ivory paper
with delicate powder blue lining.

Include a small champagne-gold wax seal embossed with a
traditional Malay eight-petal geometric floral motif.

Add a tiny botanical sprig with muted sage leaves and one
small white blossom.

The artistic style should match luxury botanical watercolour
wedding stationery.

Use delicate ink outlines, powder-blue shadows, realistic
paper texture and restrained metallic accents.

Maintain a clear and immediately recognisable silhouette
when displayed at approximately 40–48px.

Transparent background.

No readable words, typography, names, watermarks or interface
elements.

Avoid cartoon illustrations and glossy plastic rendering.

### 5.5 Personal voice message

IMAGE GENERATION PROMPT:

Create a miniature fine-art wedding stationery illustration
of an elegant vintage-inspired microphone.

The microphone features a powder-blue enamel body, fine
silver grille, champagne-gold detailing and a curved stand.

Include delicate hand-drawn sound-wave lines.

Add a miniature geometric embroidery detail inspired by
Malaysian bridal songket.

Use refined botanical watercolour techniques, delicate ink
outlines, realistic material details and soft powder-blue
shadows.

Maintain a clear silhouette when displayed at approximately
40–48px.

Match the artistic treatment and visual weight of the
handwritten envelope illustration.

Transparent background.

No typography, musical notes, headphones, people,
watermarks or interface elements.

Avoid cartoon rendering and glossy plastic surfaces.

### 5.6 Empty wedding album

IMAGE GENERATION PROMPT:

Create a delicate fine-art illustration of a partially opened
luxury wedding photograph album.

The album is covered in powder blue silk with intricate
champagne-gold Malaysian songket embroidery along its spine.

The pages are warm ivory textured paper with gold corner
details.

Include two empty instant photograph frames, a small white
flower and a muted eucalyptus sprig.

Use soft botanical watercolour painting, refined ink linework
and restrained metallic gold highlights.

Create an intimate and romantic composition with generous
negative space.

Match the established wedding artwork collection.

Transparent background.

No photographs of people, written text, names, dates,
lettering or watermarks.

### 5.7 Ivory paper texture

IMAGE GENERATION PROMPT:

Create a seamless, extremely subtle luxury ivory cotton
paper texture.

Fine natural paper fibres, delicate irregularities and
a premium letterpress wedding stationery finish.

The base colour should closely match porcelain ivory #FAF9F6.

Use uniform lighting with extremely low contrast.

The texture should be visible only upon close inspection.

No stains, folds, gradients, decorative motifs,
dramatic shadows or typography.

The texture must be seamless and tileable.

---

## 6. Artwork quality review

Before final integration, review generated artwork individually
and as a cohesive collection.

Inspect each asset at:

- Original resolution.
- Intended mobile display size.
- Against the actual application background.

Evaluate:

- Botanical accuracy and detail.
- Natural floral composition.
- Songket craftsmanship.
- Metallic thread quality.
- Colour consistency.
- Transparency quality.
- Visual sophistication.
- Recognisability at mobile sizes.
- Consistency across the collection.

Regenerate artwork where necessary.

Reject artwork containing:

- Blurry or plastic-looking flowers.
- Artificially duplicated botanical arrangements.
- Generic geometric patterns.
- Excessively yellow gold.
- Accidental typography.
- Fake transparent backgrounds.
- White halos or dark edges.
- Inconsistent illustration styles.

Generate an artwork contact sheet for final review.

---

## 7. Wedding masthead refinement

Retain the existing wedding content and compact layout.

Introduce independent visual layers:

1. Porcelain ivory paper background.
2. Subtle scattered bunga tabur motifs.
3. Powder blue songket upper corner ornaments.
4. Three nested architectural pelamin arches.
5. Premium botanical arrangements at the lower sides.
6. Live wedding typography.
7. Gold embroidered decorative divider.

### Architectural arches

Refine the existing arches using layered ivory surfaces,
fine powder blue lines and champagne-gold detailing.

Introduce subtle embossed depth.

Avoid thick outlines and heavy shadows.

### Botanical arrangements

Position generated floral arrangements naturally at the
base of the architectural arches.

Allow selected leaves to overlap architectural lines.

Keep flowers away from wedding names and the date.

### Songket corners

Position generated textile ornaments at the upper corners.

Initial target width of approximately 16–22% of the mobile
viewport per ornament.

Adjust after visual inspection.

Preserve generous negative space around the typography.

### Wedding typography

Retain elegant calligraphy.

Improve the legibility of the ampersand.

Consider a complementary italic serif ampersand where
appropriate.

Keep the couple's names visually dominant.

Maintain approximately the existing masthead height.

---

## 8. Songket design system

Create reusable SVG motifs inspired by the approved generated
textile artwork and actual wedding attire.

### Bunga tabur

Small isolated geometric floral embroidery.

Use sparingly as scattered decorative background elements.

Suggested opacity: 3–6%.

### Bunga pecah lapan

Intricate eight-petal geometric flower with stepped woven edges.

Use as the central decorative medallion beneath the wedding date.

Suggested display size: 18–24px.

### Pucuk rebung

Repeating triangular border inspired by traditional Malay weaving.

Use selectively in decorative separators and textile edges.

### Embroidered divider

Create a custom decorative horizontal divider featuring:

- Central woven floral medallion.
- Small geometric diamonds.
- Fine champagne-gold threads.
- Delicate symmetrical detailing.

Use the elaborate variation beneath the masthead.

Use a simpler variation above the shared memories section.

Avoid excessive repetition throughout the page.

---

## 9. Camera refinement

Retain the existing camera structure and functionality.

Refine the remaining-shot indicator:

- Slightly thinner segments.
- Refined spacing.
- Less visually heavy counter typography.

### Take a photo

Introduce:

- Rich slate blue base.
- Approved woven songket texture.
- Fine powder blue embroidery.
- Restrained champagne-gold detailing along the outer edges.
- Clear centre around the camera icon and label.

The button should resemble a piece of premium bridal songket.

Maintain strong readability.

### Upload photos

Retain the existing pale powder blue treatment.

Keep this button visually restrained.

---

## 10. Guestbook action cards

Retain the existing two-column layout.

### Write a wish

- Warm pearl ivory background.
- Fine pale champagne border.
- Generated handwritten letter illustration.
- Subtle embroidered corner detailing.

### Record a message

- Very pale powder blue background.
- Fine silver blue border.
- Generated microphone illustration.
- Subtle songket corner detailing.

Both illustrations must have consistent dimensions,
visual weight and alignment.

Target illustration size of 36–48px.

Preserve immediate action recognisability.

---

## 11. Privacy information

Recommended wording:

Anyone with the album link can enjoy your shared memories.
You can also leave a private voice message just for us.

Ensure this accurately represents existing privacy behaviour.

Preserve readable font sizing and sufficient contrast.

---

## 12. Shared memories

Replace the existing plain horizontal separator with a
simplified embroidered songket divider.

### Photo preview

Retain the existing asymmetric photo layout.

Introduce:

- Fine ivory photographic borders.
- Slightly reduced corner radii.
- Consistent spacing.
- Careful image cropping.

Avoid displaying identical assets multiple times when
alternatives exist.

### Written wishes

Style written wishes as personal guestbook entries.

Use:

- Warm ivory paper surface.
- Subtle paper texture.
- Refined serif italic typography.
- Decorative champagne-gold quotation marks.
- Guest attribution with a delicate preceding dash.

Preserve the exact user-submitted content.

### Audio messages

Improve the presentation through:

- Circular play button where supported.
- Delicate waveform where supported.
- Guest attribution.
- Recording duration when available.
- Soft powder blue background.
- Restrained embroidered detailing.

Preserve existing playback behaviour and privacy restrictions.

### Empty state

Use the generated empty wedding album illustration.

---

## 13. Bottom navigation

Retain the existing navigation design.

No additional ornamentation is required.

---

## 14. Additional performance requirements

- Optimise raster illustrations using WebP or AVIF.
- Preserve genuine alpha transparency.
- Maintain high-density mobile display quality.
- Keep high-resolution masters separate from production assets.
- Reserve image dimensions to prevent layout shifts.
- Lazy-load non-critical below-the-fold artwork.
- Avoid unnecessary duplicate downloads.
- Ensure artwork cannot intercept pointer events.
- Ensure the page remains functional if decorative assets fail.

Target an additional initial decorative asset payload below
500KB where practical without materially compromising quality.

Measure and report actual asset sizes.

---

## 15. Additional acceptance criteria

In addition to existing QA requirements, verify:

- Botanical illustrations are sharp at actual display size.
- Songket ornaments do not overlap wedding typography.
- Transparent artwork has clean edges.
- Textile patterns do not produce visible seams.
- Metallic detailing remains restrained.
- Generated artwork belongs to a consistent collection.
- The primary camera action remains immediately accessible.
- The layout remains usable on narrow mobile screens.
- Existing functionality is preserved.
- Other pages remain unaffected.

The implementation should deliver a visibly more premium
experience without introducing unnecessary visual clutter.

The final visual identity should reflect the couple's actual
wedding attire, white architectural pelamin and traditional
Malay craftsmanship.