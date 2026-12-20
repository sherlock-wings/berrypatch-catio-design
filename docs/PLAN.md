# Catio design and website plan

All dimensions are inches. The current numbers live in `design.mjs`; where this plan differs, `design.mjs` wins.

## 1. Decisions for you

I filled each gap with a default, and the plan works as written if you accept them all.

1. **Size: I shrank the body from 36 x 66 to 30 x 54.** At 36 x 66 I estimate 270 lb, or 210 lb with the loose parts out. That conflicts with "pushable by one, carryable by two". At 30 x 54 it is about 215 lb, or 170 lb stripped (85 lb each). It still gives about 17 sq ft over two floors. **Approved.**
2. **Pushing is still the weak spot.** Expect a hard shove on grass for one person, even stripped. **Decided: add wheels.** A removable wheel kit goes on the back end. One person lifts the front and rolls it like a wheelbarrow, lifting about 85 lb stripped or 110 lb fully loaded. It adds about $47 and 12 lb, and comes off so it doesn't block the back cat door.
3. **The README never says how cats get in.** I added two 7 x 8 cat doors, one at each end, so no cat gets cornered. **Decided: each gets a push-open flap that swings shut, and can be fixed open or closed.** Raccoons and opossums can still push through a flap. Wary strays often refuse flaps at first, so start with them fixed open, and keep them open in hot weather for airflow.
4. **Daily feeding through the roof means reaching down about 3 ft.** I added a 24 x 14 service door on the yard side, with the lower side window built into it. The roof is then only for deep cleaning. **Approved.**
5. **Not quite flush to the house.** I left a 3 gap so the wall can dry, the vents work and the lid can swing. **Approved.**
6. **Windows are clear acrylic, not mesh.** Mesh lets rain in. Screened vents placed out of the rain handle airflow. **Approved.**
7. **Budget: about $561 before sales tax with the wheels and cat flaps, which is over $500.** **Approved: going over $500 is fine, and the better wall plywood stays.** If needed later, using sheathing-grade plywood for the walls saves about $26. Screws, glue and sealant he already owns save up to about $54. Doing both brings it to about $481 before tax.
8. **Getting it into place.** **Resolved: no fence or gate to fit through.** It will sit in the open against the side of the house, visible from the street.
9. **Address in the repo name.** **Resolved: you removed the street number from the repo name.** The site will not mention the address either, and hosting stays on Cloudflare, so the repo never needs to be public.
10. **Where it sits.** **Resolved: on the ground on the southeast side of the house, with morning sun and shade most of the day.** The yard-side windows will face that morning sun, so in summer fix the cat flaps open and hang a light shade cloth over those windows if it feels hot inside. Vents keep it near outdoor temperature, not below it. Pick a level spot that doesn't puddle or sit under roof runoff. Still to check on site: the open lid reaches about 76 high, so it needs to clear any eaves or windows above.

## 2. Design

**Coordinates:** X runs 0 (house side) to 30 (yard side). Y runs 0 (front end) to 54 (back end). Z is height above ground.

### Overall
- Body 30 x 54. Roof 35 x 60 in plan. Height about 46.5 at the house side, 41.5 at the yard side.
- Roof slopes 5 over 30 (2:12), draining away from the house.
- Wall skin is 11/32 plywood. Framing is 2x2, ripped from 2x4s (actual 1-1/2 x 1-1/2).

### Base
- Two 4x4 skids, 54 long, at X 3 to 6.5 and 23.5 to 27. Bevel the bottom of each end 2-1/2 at 45 degrees.
- Four treated 2x4 crossmembers laid flat, 29-5/16 long, starting at Y 3/8, 17, 33-1/2 and 50-1/4.
- Fixed lower floor: 15/32 plywood, 29-5/16 x 53-5/16, top at Z 5-1/2.
- Three 4 x 10 floor vents centered at X 15 and Y 10-1/2, 27, 43-1/2, with 1/2 hardware cloth underneath. These draw shaded air and stay out of the rain.

### Removable wheel kit (back end)
- Two arms cut from treated 2x6, 18 long, on the inner faces of the skids, Y 42 to 60. Cut them to an L: Z 1/2 to 3-1/2 under the body, rising to Z 6 past the back wall.
- Each arm bolts through its skid with two 3/8 x 6 bolts and wing nuts, at Y 44 and 50.
- A 1/2 x 24 threaded rod axle at Y 58-1/2, Z 4-1/2, carries two 8 flat-free wheels directly behind the skids.
- Wheels hang 1/2 off the ground when the box is level, so it rests on its skids. They take the weight once the front is lifted about 4.

### Walls
- House wall skin 54 x 41. Yard wall skin 54 x 36. Both start at Z 3-1/2 so water drips clear of the floor edge.
- End wall skins 29-5/16 wide, sloping from 40-15/16 tall to 36-1/16.
- Bottom plates Z 5-1/2 to 7. House posts 36, yard posts 31. Bevel the long top plates 9.5 degrees.
- Mid rails: 2x4 on edge at each end (Z 21 to 24-1/2), 2x2 on the long walls (Z 21 to 22-1/2).

### Openings
- End windows, 4 total, 16 wide x 10 tall: X 11-3/4 to 27-3/4. Lower Z 8 to 18, upper Z 25-1/2 to 35-1/2.
- Yard windows, 2 total, 20 wide x 10 tall: Y 17 to 37. Upper Z 25-1/2 to 35-1/2. Lower Z 9 to 19, in the service door.
- Panes lap each opening by about 1 on the outside, over foam tape, held by 1/2 screws so no tips poke inside.
- Cat doors, 2: X 2-1/4 to 9-1/4, Z 7-1/2 to 15-1/2, with rounded corners and a sloped 5-deep hood. The sill sits 2 above the floor to keep water out.
- Cat door flaps: clear acrylic, 6-3/4 x 7-3/4, rounded edges, cut from the window sheet's leftovers. Each hangs from a 3/16 rod by two nylon clamps, swings both ways, and falls shut by gravity. A small magnet at the bottom stops wind rattle.
- Fixed open: swing the flap up and inward, then clip it to the end rail with a plastic snap hook on a nylon cord. Reach it through the service door.
- Fixed closed: a 9 x 10 plywood cover fits over the outside, held by two plastic turn buttons. It blocks both directions. Always check that no cat is inside first.
- Service door opening: Y 15 to 39, Z 7 to 21. Door panel 25-1/2 x 15-1/2, side-hinged, 1x2 frame on the back, two barrel bolts.
- High vents, screened: house wall two 18 x 3 (Y 5 to 23 and 31 to 49, Z 39 to 42). Yard wall two 10 x 3 (Y 3 to 13 and 41 to 51, Z 35 to 38, trimmed to clear the plate).
- Air path: in through the floor vents (and the cat doors when fixed open), up the ramp opening, across the top floor, out the high vents.

### Removable second floor and ramp
- Top surface at Z 23, giving 17 clear below and 15 to 20 above.
- Two loose 15/32 panels, each 25-1/2 x 23-7/8, meeting over a lift-out 2x2 beam at Y 27.
- They rest on ledges: 2x2 on the long walls, 2x4 laid flat at the ends, tops at Z 22-1/2.
- Ramp opening: 10 x 17 notch in the back panel, house side, Y 27 to 44. Stiffen its long edge with a 1x2.
- Ramp: 1x10, 28-1/8 long, about 38 degrees, foot at Y 22. Seven 1x2 treads, 4 apart. Two corner braces hook over the floor edge, with no fasteners into the floor.

### Roof lid
- One 11/32 plywood deck, 60 x 35-1/2, on a 2x2 frame: two 54 rails and four 27-3/8 rafters.
- Overhang: 4 yard side, 3 each end, 1 house side. Drip edge all round, two coats of white elastomeric roof coating.
- Three loose-pin hinges on the house side, so the lid comes off for carrying. Two hasps on the yard side against wind.
- Two 1x2 props, 14-5/8 between holes, pivoting 12 from the hinge line. They pin the lid open at 75 degrees, clear of the house.

### Handles
- Four handles, two per end, shaped from 2x4 offcuts: 10 long with a routed finger groove.
- Centered at X 8 and 22, Z 23-5/8, each through-bolted to the end 2x4 rail with two carriage bolts, heads inside.

## 3. Materials (estimated prices)

Plywood and roof coating prices come from web listings. The rest are my estimates, to be checked at a local store before the list goes live.

- 11/32 x 4x8 BC sanded exterior plywood: 2 sheets, $74
- 11/32 x 4x8 exterior sheathing plywood: 1 sheet, $24
- 15/32 x 4x8 exterior sheathing plywood: 1 sheet, $30
- 4x4x10 ground-contact treated: 1, $17
- 2x4x10 treated: 1, $8
- 2x6x8 treated: 1, $10 (wheel arms; a 4 ft piece is enough if sold)
- 2x4x8 untreated, straight: 9 (includes 1 spare), $38
- 1x2x8: 3, $8
- 1x10x4: 1, $12
- Clear acrylic 36 x 48, about 0.093 thick: 1, $50 (polycarbonate is tougher but listed near $109)
- Exterior acrylic paint, light color: 1 gal, $35
- White elastomeric roof coating: 1 gal, $42 (confirm the label allows plywood, or add the primer it calls for)
- Drip edge, 10 ft: 2, $18
- 1/2 hardware cloth, 2 x 5 ft: 1, $12
- 3 loose-pin galvanized hinges: 3, $12. 3 T-hinges: 2, $6
- Barrel bolts: 2, $7. Hasps: 2, $8
- 1/4 x 4 carriage bolts with washers and nuts: 8, $9
- 3 corner braces: 2, $4
- Prop hardware: two 1/4 x 2-1/2 bolts with lock nuts, two 1/4 clevis pins with clips, $7
- Wheel kit: two 8 flat-free wheels with 1/2 bore, $20. One 1/2 x 24 galvanized threaded rod with lock nuts and washers, $9. Four 3/8 x 6 galvanized bolts with washers and wing nuts, $8
- Cat flaps: one 3/16 x 36 rod, four nylon cable clamps, four plastic turn buttons, two plastic snap hooks, 3 ft nylon cord, two small magnet-and-plate sets, $19
- Exterior screws: 300 at 1-1/4, 150 at 2-1/2, 25 at 3-1/2, plus 60 stainless pan-head #8 x 1/2, $42
- Foam weatherstrip, 17 ft rolls: 4, $16
- Waterproof wood glue 8 oz, $6. Exterior sealant: 1 tube, $6. Staples 3/8: 1 box, $4
- **Total: about $561 before tax**
- Optional, not included: two ground anchors and a strap for storms, about $20. I recommend them, since the box is light enough to tip in strong wind.

### Sheet layout
- BC sheet 1: house wall + one end. BC sheet 2: yard wall + other end.
- 11/32 sheathing: roof deck + service door. 15/32: lower floor + both second-floor panels.
- Acrylic: four 18 x 11-7/8 and two 22 x 11-7/8, in three rows. Both cat flaps come from the ends of the first two rows. The two cat door covers come from plywood offcuts.

### Framing cut list (2x2 unless noted)
- Long plates: 4 at 53-5/16. End bottom plates: 2 at 26-5/16. Sloped end rails: 2 at 26-11/16.
- Posts: 2 at 36, 2 at 31. Long mid rails: 2 at 50-5/16. Long ledges: 2 at 50-5/16. Beam: 1 at 26-1/4.
- House center studs: 14 and 20-1/2. Yard studs: 2 at 14, 2 at 15-1/2. Upper yard sill: 1 at 24.
- Mullions: 2 at 14. Window headers: 2 at 16-7/8, 2 at 26-5/16. Cat door headers: 2 at 7-7/8.
- Lid: 2 at 54, 4 at 27-3/8. 2x4: 2 end rails at 26-5/16, 2 end ledges at 23-5/16.

## 4. Tools

Table saw, circular or track saw, miter saw, jigsaw or CNC, drill and driver with bits, router, clamps, staple gun, tin snips, fine-tooth plastic blade, caulk gun, square, level, tape, sander, brushes and roller, eye, ear and dust protection.

## 5. Build order (becomes the step-by-step tab)

1. Cut plywood, then rip and cut framing. Dry-fit. Seal all cut plywood edges with paint.
2. Build the base: bevel skids, screw on crossmembers, staple vent mesh under the floor, glue and screw the floor down. Cut the wheel arms and drill them together with the skids so the holes line up.
3. Frame the four walls on the floor. Check diagonals for square.
4. Cut openings in the skins, then glue and screw them on. The skin is what makes it stiff enough to carry.
5. Add ledges, vent mesh, cat door hoods and handles.
6. Paint inside and out, two coats, and let it dry.
7. Fit panes, service door, cat flaps, covers, hinges and bolts. Test each flap swinging, fixed open and fixed closed.
8. Build, coat and hang the lid. Fit props and hasps. Test the opening angle.
9. Make the beam, two floor panels and ramp. Check they lift out without tools.
10. Final check: hose test, no sharp points inside, two-person lift, skid push test, and a roll test with the wheel kit on. Air it out until the paint smell is gone before cats use it.

## 6. Website

- One static page with four tabs: Materials, Tools, Design, Build Steps. No framework and no database.
- `design.mjs` holds dimensions, materials and steps. `build.mjs` turns it into `public/index.html` with inline SVG drawings, so a changed number updates every drawing and list.
- Design tab drawings: overall 3D view, front, back, yard side, house side, both floor plans, cross-section with airflow, lid, ramp, wheel kit, and cut layouts.
- Build tab: one IKEA-style panel per step, with a drawing, parts used, fasteners and short text.
- Mobile: tabs fit at 375 px, drawings scale, dimension text stays readable. Materials get checkboxes.
- Print: a "Save as PDF" button prints all four tabs in order on letter paper with 1/2 margins. Each drawing or step stays whole on its page, dimension text is at least 9 pt, and it reads in black and white.
- Show a revision number and date on screen and on the printout, so he can tell which copy is current.

## 7. Deployment

Use Cloudflare Workers static assets. Your domain's DNS is already on Cloudflare, `wrangler` is logged in here, and munkey already uses the same custom-domain setup.

1. Add `wrangler.jsonc`: name `catio-design`, assets directory `./public`, `workers_dev` false, `preview_urls` false, and route `catio.patrick-f-callahan.net` with `custom_domain` true.
2. Add `public/_headers` with `X-Robots-Tag: noindex`. Anyone with the link can still open the page, so it carries no address or personal details.
3. Run `node build.mjs`, then `wrangler deploy` once you approve. Cloudflare creates the DNS record and certificate. That subdomain has no DNS record today, and the main site is untouched.
4. To edit later: change `design.mjs`, then repeat step 3.
5. When the catio is built: run `wrangler delete`, then check that the subdomain's DNS record is gone.

## 8. Order of work and checks

1. Point the local git remote at the renamed repo. Copy this plan to `docs/PLAN.md` with your answers applied.
2. Write `design.mjs`, with checks that parts fit their sheets and openings do not hit framing. Fix any clash before drawing.
3. Build the page. Check it at 375 px and desktop width.
4. Print to PDF with the installed Chromium, render the pages to images and inspect each for cut-offs and legibility.
5. Show you the local version, then deploy on your OK and test the live address.
6. Have your friend review the structure before buying anything. These are calculated dimensions, not a tested build.

## 9. Changes made while building the site

- Cat flaps are 6-3/4 x 7-1/4, not 7-3/4 tall. The taller flap would have hit the sill below its rod.
- Handles are 2-3/4 tall, centered at Z 23. A full-height 2x4 handle would have overlapped the upper window panes.
- Lid prop bolts and pins are 3 long, not 2-1/2, so they reach through the prop, rail and wall panel.
- Only the two long top plates get the 9.5 degree bevel.
- The shopping list now gives a size or spec for every item, and adds parts the first list missed: cat flap machine screws, snap links for the hasps and 1 in. screws for the service door frame. `design.mjs` has the current list. The total is $570 before tax.
