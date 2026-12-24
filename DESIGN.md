# Christmas Atelier

A relaxed, silent Christmas tree decorating game. Choose a decoration, tap a branch, turn the tree, and celebrate. No scoring, clock, account, saving, downloads, or sharing. Each visit starts fresh.

## Art direction

Reference: [Festive 3D Illustration for Christmas and New Year, Shakuro Graphics](https://dribbble.com/shots/23304525-Festive-3D-Illustration-for-Christmas-and-New-Year).

Borrow the coral setting, cream editorial lettering, rounded mint foliage, toy-like materials, and gold accents. Geometry is original and procedural; the reference artwork is not bundled. The tree sits inside a transparent bell jar with gold trim, matching the reference composition. DOM placement controls project over the glass.

| Token | Value | Use |
| --- | --- | --- |
| Coral | #E37A83 | Main backdrop sampled from reference |
| Cream | #FFF5E5 | Panels, display lettering |
| Plum | #492C3B | Functional text, focus, primary button |
| Mint | #83CDA4 | Tree foliage |
| Gold | #E7B65A | 3D metallic details |
| Cherry | #C8455C | Ornaments |
| Spacing | 8px base | Layout rhythm |
| Radius | 16–28px | Rounded cards, stage, tray |

Display headings use locally hosted, OFL-licensed Bodoni Moda: a 90–154px Merry line and 52–86px Christmas line. Panel titles use 25px Georgia. Controls use the existing Roboto. Cream display lettering is decorative large text; functional instructions use plum. Minimum control target: 44px. Selected choices have a visible border and aria-pressed state, not color alone.

## Composition

Desktop (900px and above): two columns, heading and cream ornament box at left, tree and pedestal at right. Tree stage is 610px high. Keep surrounding site navigation and footer unchanged.

Tablet: stacked heading, 540px stage, rotation, tray, finish action. Mobile below 600px: 16px padding, 400px stage, two-column ornament grid. No fixed overlays obscure the tree. Celebration is a cream panel; reduced motion replaces animated sparkles with a static flourish.

## Interaction contract

- 24 fixed branch positions, six per tier, plus a dedicated star slot.
- Cherry, cream, gold baubles, candy cane, ribbon bow, star topper; unlimited reuse.
- Select then tap. Occupied slots replace their ornament; Remove clears one slot; Undo reverses the latest decoration change.
- Horizontal drag rotates the tree. Left/right buttons ease through 45-degree turns. Gentle auto-rotation begins on arrival and resumes for celebration; Pause rotation stops it. Selecting an ornament pauses rotation. Reduced motion disables auto-rotation and uses immediate turns. Vertical touch scrolling remains available.
- Replace plus signs and dashed markers with subtle cream light points. Reveal a soft halo on hover/focus and hide placement cues during auto-rotation. Only front-facing compatible slots are interactive. DOM slot buttons align with projected 3D positions and have tier/position/current-content labels.
- Finish enables after one decoration; celebration never grades the result. Keep decorating resumes. Start a new tree clears immediately; Start over during editing asks for confirmation.
- State is in memory only. Reload starts bare. No audio.
- Loading announces progress. Failure or context loss retains readable content and provides Retry. Optional authored fallback image appears on failure.
- Keyboard operation uses ordinary buttons, visible focus, a native confirmation dialog, and polite placement announcements.

## EDS content model

Create a one-column **Christmas Tree** table with a heading and instruction paragraph in its content cell. An optional picture supplies a failure-state illustration. Heading, paragraph and picture may be split across rows/cells; omitted content gets defaults. Extra cells do not become configuration. Keep decoration inventory and geometry in code.

DA page: https://da.live/edit#/royincog/xmasplay/christmas-atelier

Working local preview: http://localhost:3000/drafts/tmp/christmas-atelier

DA source creation succeeded; the MCP preview request returned 401 Unauthorized. The remote page requires authenticated preview access before `/christmas-atelier` is available through the local content proxy.

Local fixture: `/drafts/tmp/christmas-atelier`. Run `aem up --html-folder drafts --no-open` to use it. Drafts and Markdown are excluded through `.hlxignore`.

## Engineering and validation

One `christmas-tree` block, scoped styles, scene/state utilities under `/scripts/`. Three.js 0.180.0 is pinned and served locally with its MIT license. No build step or production npm dependencies. Vendor files are excluded from project lint.

Pixel ratio capped at 1.5; a controlled animation loop while auto-rotating or easing a turn. Pause on hidden tabs and stop the loop when resting. Dispose scene resources and listeners when removed. Check 360, 768, and 1440px widths; placement/replacement/undo/removal, star restriction, reset, keyboard access, rotation, celebration, reload, reduced motion, failed loading and context loss.

Run `npm run lint` and `node --test test/christmas-tree.test.mjs`. Browser checks must exercise real AEM-decorated markup. Physical mid-range mobile FPS and assistive-technology checks require device validation.

Skills: content-driven-development, content-modeling, building-blocks, testing-blocks, plus Three.js fundamentals, geometry, materials, lighting, interaction, performance. The requested find-skills search could not reach npm; relevant skills were already installed.

Code deployment and content preview/publication are separate. A PR must link `https://{branch}--xmasplay--Royincog.aem.page/christmas-atelier`; do not present a preview with unshipped code as the finished game.

## Validation record

Passed repository lint and three state tests. Real-browser checks passed placement, replacement, undo, removal, topper, rotation, reset/cancel, celebration/resume, keyboard Enter, fresh reload, and simulated context-loss retry. No page errors during the gameplay flow. No horizontal overflow at 360, 768, or 1440px. Desktop and mobile screenshots were visually inspected. Reduced-motion mode exercised. Physical-device FPS and a full screen-reader audit remain unmeasured.

## Festive refinement

Added original procedural cotton-candy props, two miniature Santas, ribboned presents, and a pink-topped gold-rimmed pedestal. Softer foliage profiles and matte materials reduce harsh highlights. Replaced text-symbol ornament icons with illustrated CSS baubles, candy cane and bow. Coral radial backdrop retains the original palette. Smooth rotation uses frame-independent damping and pauses for decorating. The DA heading was subsequently updated to Merry Christmas for the closer reference composition.

Verified auto-rotation, selection pause, eased turn controls, celebration/resume, and reduced-motion stop in the browser. Rechecked state tests and lint. Responsive resizing is tested for internal canvas clipping as well as page overflow.

## Reference fidelity pass

The full Dribbble artwork was inspected directly. The scene now uses a three-level coral podium, rounded rims, a curved ribbon ramp and gold rail, steps, a transparent bell jar, cotton candy, toy characters, candy canes, loose baubles and ribboned gifts. Main heading reads Merry Christmas in Bodoni Moda.

Material/rendering decisions: MeshPhysicalMaterial with separate metalness and roughness, clearcoat on toy surfaces; a generated studio environment with three softbox panels; ACES filmic tone mapping; warm directional light with blurred VSM shadows; a transparent shadow receiver plus radial contact shadow; glass transmission with low opacity and narrow vertical reflection accents. Ambient rotation and reduced-motion controls remain intact. Guard zero-sized rendering before AEM reveals the section. Dispose environment, contact texture, shadow targets and scene resources.

This is a procedural real-time recreation of the reference art direction, not the original authored model or offline renderer. Exact pixel equivalence has not been established.

## Podium geometry and color comparison

Replaced the twisting Frenet-frame ribbon with indexed radial U-channel geometry: the floor stays horizontal across its width, the outer/inner lips remain continuous, and the upper handrail follows the actual channel. The staircase now reaches its landing; helper feet and loose props align to supporting surfaces.

Reduced hemispheric fill, lowered the vertical reflection cards to cover the cylindrical walls, adjusted coral lacquer roughness/clearcoat, increased shadow blur and lowered distant cast-shadow opacity while retaining the contact shadow. Curved white glass glints sit on the bell-jar surface.

Measured median RGB samples from the 1024×768 reference and a 1440px browser render (different compositions, manually selected comparable material patches):

| Patch | Reference | Render |
| --- | --- | --- |
| Backdrop | 227, 122, 131 | 227, 122, 131 |
| Podium base front | 230, 97, 112 | 234, 96, 112 |
| Shaded side | 208, 61, 72 | 206, 68, 88 |

These are local palette comparisons, not a whole-image pixel-difference score. Highlight placement and scene geometry still differ from the source artwork.
