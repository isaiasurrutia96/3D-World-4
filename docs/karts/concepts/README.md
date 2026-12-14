# Kart concept pictures and lessons

Saved 14 December 2026 from the owner's kart design conversation with Claude
(22 to 24 November 2026), so nothing is lost when that chat is deleted. These
are **concept pictures only**: they show style and ideas, not exact sizes.
Exact sizes come from `docs/KART-DESIGN.md` and the 3D build. Read this file
before making any new kart pictures.

## A. What is in this folder

1. `1-S-Karts/`, `2-GT-Karts/`, `3-F1-Karts/`: the 24 "coolest looking"
   concept karts the owner asked for on 24 November (8 per class, free
   colours, Higgsfield `gpt_image_2_6`). Each kart has its original picture
   (`S-Kart-1.png` and so on) and a five-view sheet (`-all-views.jpg`: front
   angle, side, back, back angle, top). Each folder also has one sheet of all
   8 karts and a PDF of all the five-view sheets. The owner liked them overall
   but has not picked favourites or tiers from this set.
2. `4-Stock-F1-Kart/`: one plain stock F1 Kart in four views (front, angled,
   side, back) with no parts-kit add-ons, made with the fixed method in
   section C. `F1-stock-3D-blockout.jpg` is the 3D model the views were
   traced from.
3. `f1-blockout/`: the code for that 3D model (section C).

## B. What went wrong with the 24-kart multi-view test (diagnosis)

The owner tested whether Claude could make the same 24 karts from four more
angles. The owner's finding: on most karts, parts were on different sides or
in different places, and many parts changed shape between views. Claude's
diagnosis, in developer terms:

1. **No shared 3D geometry.** Every view was a separate image-to-image job
   conditioned only on the one front three-quarter picture and a text prompt.
   The image model has no 3D representation, no shared seed and no
   cross-view consistency, so each view is an independent guess that only
   resembles the reference.
2. **Hidden geometry is invented each time.** The reference shows only the
   front and one side. The far side, the rear, the underside and the top are
   made up separately in every view, so rear wings change from one element to
   two, endplates change shape, diffusers grow extra fins and tail lights move.
3. **Left and right are not fixed.** Asymmetric parts swap sides between
   views. Single exhausts are the worst case (S Karts 1, 4 and 5). Side
   shocks, intakes and light bars wander too, and some top views are mirrored
   against the side view.
4. **Counts are not kept.** Despite "exactly the same number of exhaust
   pipes" in the prompt, GT Kart 1 shows 2, 3 and 4 pipes. Rim spoke counts
   (about 5 to 10), vents, diffuser strakes, light cells and wing elements
   drift the same way.
5. **Front and back get confused.** Some back views drew the front: S Kart 1
   had headlights and a grille on its back, and GT Kart 4's back angle showed
   its front. Both were redone. Back views also drift toward a generic
   sports-car rear (quad exhausts, LED bars, big diffusers).
6. **Proportions drift and cameras are ignored.** Wheelbase, length, nose
   length, pod depth, cockpit and wing height do not match between the side
   and top views, and the avatar's scale changes. "Side" views still have
   perspective and "top" views are tilted, so nothing can be measured.
7. **Small parts are redrawn freely.** Mirrors, steering wheels, seats, light
   bars, mud flaps and push-bar lights are a few pixels wide and change shape
   or position between views.
8. **The parts kit is not enforced.** The parts list in the prompt is only a
   suggestion: there are no attachment points, separate parts fuse into one
   shell, and karts gain parts outside the kit or miss parts in it.
9. **Sizes.** The S Karts came out close to the locked size, but the GT and F1
   karts came out too big next to the avatar (wings above the head instead of
   at the agreed height).

**Conclusion:** none of these multi-view pictures, and nothing measured from
them, should be used as blueprints.

## C. The method that fixed it (use this for new kart views)

1. **Geometry first.** Build the kart once as a simple 3D model (a
   *blockout*) at the approved dimensions, with every part as a separate
   piece at a fixed spot. The stock F1 blockout in `f1-blockout/f1.js` uses
   `docs/KART-DESIGN.md`: 4,315 mm long, 1,500 mm wide, 2,650 mm wheelbase,
   1,200 / 1,150 mm tracks, 565 × 225 / 570 × 300 mm tires, rear wing 780 mm,
   roll hoop 1,170 mm, avatar 1,894 mm.
2. **Render every view from that one model,** with true orthographic cameras
   for the front, side and back, and a perspective camera for the angled view.
3. **Let the image tool only restyle.** Upload each render and ask Higgsfield
   to trace it exactly and change only materials and lighting. Style the
   angled view first, then give each other view two references: its own
   render (for shape) and the styled angled view (for look).
4. **Make the stock kart symmetric** where possible (one centre exhaust, one
   centre rear light, matching sides), so nothing can swap sides.
5. **Result:** the four stock F1 views match in part positions, shapes and
   counts, with no redos needed. Remaining weaknesses: the blockout looks
   plain (flat wing endplates, plain roll hoop), and Higgsfield shifted the
   side view's framing slightly (kart size unchanged).

**To re-render the blockout** (from the repository root):

```
npx esbuild docs/karts/concepts/f1-blockout/f1.js --bundle --format=esm --outfile=docs/karts/concepts/f1-blockout/f1.bundle.js
node docs/karts/concepts/f1-blockout/shoot.cjs
```

This writes `block-front.png`, `block-angled.png`, `block-side.png` and
`block-back.png` next to the script (ignored by git). Checked on 14 December
2026: the saved code reproduces the original renders pixel for pixel.

## D. Higgsfield recipe and lessons

1. Model `gpt_image_2_6`, aspect ratio 3:2, reference images with role
   `image_references`. About 0.75 credits per image.
2. **At most 4 images can run at the same time.** Extra jobs in a batch fail
   with a rate-limit error, so send them in groups of four.
3. Keep one setup for every picture: same camera angle, slate blue
   background, the grey mannequin avatar beside the kart, size described in
   body terms, and "No text, no labels, no logos, no numbers, no driver".
4. Add "no measurement lines or labels": without it the model sometimes adds
   dimension lines and text (F1 style 5 in the 20-style set).
5. For back views, say what the back shows ("rear bumper, red tail lights,
   diffuser and the back of the rear wing, not the headlights"); otherwise the
   model sometimes draws the front on the back.
6. Higgsfield sometimes adds a laid-out parts catalogue under the kart. It is
   useful for building, but say "kart only" when you do not want it.
7. Pictures of real cars or characters can be style references for body-kit
   ideas only: crop out characters, and ask for no brands, badges, plates or
   real liveries.

## E. Open decisions for the owner

1. **F1 rear wing height.** `docs/KARTS.md` section G (22 November) says the
   F1 wing reaches the avatar's neck. The later approved dimensions in
   `docs/KART-DESIGN.md` put it at 780 mm, about hip height. The stock F1
   blockout follows the 780 mm figure. The owner has not said which to keep.
2. **Favourites and tiers** from the 24 concept karts in this folder, and for
   the GT and F1 20-style sets in `docs/karts/styles/`, are not picked yet.
3. **Hidden cannons** are reserved for later (`PARTS-KIT.md`, F).
