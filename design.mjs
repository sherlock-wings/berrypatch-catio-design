// Every number the site shows comes from here. All dimensions are inches.
// Axes: X 0 = house side, 30 = yard side. Y 0 = front end, 54 = back end. Z = height above ground.
export const REV = { number: 2, date: 'December 20, 2026' };

export const T = 11 / 32;   // wall and roof plywood
export const F = 15 / 32;   // floor plywood
const S = 1.5;              // 2x2 actual
const I = T + S;            // inside face of the framing

export const D = {
  W: 30, L: 54, skinZ: 3.5, floorZ: 5.5, floor2Z: 23,
  houseTop: 44.5, yardTop: 39.5,
  roof: { yard: 4, end: 3, house: 1, deckL: 60, deckW: 35.5 },
  seamY: 27, notch: { x0: 2.25, x1: 12.25, y0: 27, y1: 44 },
  floor2: { x0: 2.25, x1: 27.75, y0: 3.0625, y1: 50.9375, panelX: 25.5, panelY: 23.875 },
  ramp: { footY: 22, topY: 44, w: 9.25, len: 28.125, treads: 7, pitch: 4 },
  prop: { from: 12, len: 14.625, angle: 75 },
  wheel: { y: 58.5, z: 4.5, d: 8 },
};
export const topAt = x => D.houseTop - (x * (D.houseTop - D.yardTop)) / D.W;

// Framing: n name, then X, Y and Z ranges, len = cut length.
const m = (n, x0, x1, y0, y1, z0, z1, len, stock = '2x2') => ({ n, x0, x1, y0, y1, z0, z1, len, stock });
const W = D.W, L = D.L;
export const skids = [3, 23.5].map(x => m('Skid', x, x + 3.5, 0, L, 0, 3.5, 54, '4x4 treated'));
export const cross = [0.375, 17, 33.5, 50.25].map(y => m('Crossmember', T, W - T, y, y + 3.5, 3.5, 5, 29.3125, '2x4 treated'));
const ends = [[T, I], [L - I, L - T]];
export const frame = [
  ...[[T, I], [W - I, W - T]].flatMap(([a, b], i) => {
    const top = i ? 38 : 43;
    return [
      m('Long bottom plate', a, b, T, L - T, 5.5, 7, 53.3125),
      m('Long top plate', a, b, T, L - T, top, top + 1.5, 53.3125),
      m('Long mid rail', a, b, I, L - I, 21, 22.5, 50.3125),
      ...ends.map(([c, d]) => m(i ? 'Yard corner post' : 'House corner post', a, b, c, d, 7, top, top - 7)),
    ];
  }),
  m('House stud, lower', T, I, 26.25, 27.75, 7, 21, 14),
  m('House stud, upper', T, I, 26.25, 27.75, 22.5, 43, 20.5),
  ...[13.5, 39].flatMap(y => [
    m('Yard stud, lower', W - I, W - T, y, y + S, 7, 21, 14),
    m('Yard stud, upper', W - I, W - T, y, y + S, 22.5, 38, 15.5)]),
  m('Upper yard sill', W - I, W - T, 15, 39, 24, 25.5, 24),
  ...ends.flatMap(([c, d]) => [
    m('End bottom plate', I, W - I, c, d, 5.5, 7, 26.3125),
    m('End rail', I, W - I, c, d, 21, 24.5, 26.3125, '2x4'),
    { ...m('Sloped end rail', I, W - I, c, d, 38, 44.2, 26.6875), slope: true },
    m('Mullion', 9.75, 11.25, c, d, 7, 21, 14),
    m('Lower window header', 11.25, W - I, c, d, 18, 19.5, 16.875),
    m('Upper window header', I, W - I, c, d, 35.5, 37, 26.3125),
    m('Cat door header', I, 9.75, c, d, 15.5, 17, 7.875)]),
];
export const ledges = [
  m('Long ledge', I, I + S, I, L - I, 21, 22.5, 50.3125),
  m('Long ledge', W - I - S, W - I, I, L - I, 21, 22.5, 50.3125),
  m('End ledge', I + S, W - I - S, I, I + 3.5, 21, 22.5, 23.3125, '2x4 laid flat'),
  m('End ledge', I + S, W - I - S, L - I - 3.5, L - I, 21, 22.5, 23.3125, '2x4 laid flat'),
];
export const beam = m('Second-floor beam', I, W - I, 26.25, 27.75, 21, 22.5, 26.25);
export const lidParts = [
  ...[0, 1].map(() => ({ n: 'Lid rail', len: 54, stock: '2x2' })),
  ...[0, 1, 2, 3].map(() => ({ n: 'Lid rafter', len: 27.375, stock: '2x2' })),
];
export const handles = [];
for (const y of [0, 1]) for (const x of [3, 17])
  handles.push(m('Handle', x, x + 10, y ? L : -1.5, y ? L + 1.5 : 0, 21.625, 24.375, 10, '2x4'));

// Openings. a = along the wall (X for ends, Y for long walls).
const o = (n, a0, a1, z0, z1, kind) => ({ n, a0, a1, z0, z1, kind });
export const openings = {
  end: [o('Cat door', 2.25, 9.25, 7.5, 15.5, 'cat'), o('Lower window', 11.75, 27.75, 8, 18, 'win'), o('Upper window', 11.75, 27.75, 25.5, 35.5, 'win')],
  yard: [o('Service door', 15, 39, 7, 21, 'door'), o('Upper window', 17, 37, 25.5, 35.5, 'win'), o('Vent, front', 3, 13, 35, 38, 'vent'), o('Vent, back', 41, 51, 35, 38, 'vent')],
  house: [o('Vent, front', 5, 23, 39, 42, 'vent'), o('Vent, back', 31, 49, 39, 42, 'vent')],
};
export const doorWindow = o('Window in service door', 17, 37, 9, 19, 'win');
export const door = { a0: 14.25, a1: 39.75, z0: 6.25, z1: 21.75 };
export const floorVents = [10.5, 27, 43.5].map(y => ({ x0: 10, x1: 20, y0: y - 2, y1: y + 2 }));

// Cut layouts: [label, x, y, width, height] on each sheet, 1/8 kerf minimum between parts.
export const sheets = [
  { n: '11/32 BC sanded plywood, sheet 1', w: 96, h: 48, parts: [['House wall', 0, 0, 54, 41], ['Front end wall', 54.25, 0, 29.3125, 41]] },
  { n: '11/32 BC sanded plywood, sheet 2', w: 96, h: 48, parts: [['Yard wall', 0, 0, 54, 36], ['Back end wall', 54.25, 0, 29.3125, 41]] },
  { n: '11/32 sheathing plywood', w: 96, h: 48, parts: [['Roof deck', 0, 0, 60, 35.5], ['Service door', 60.25, 0, 25.5, 15.5], ['Cover', 60.25, 16, 9, 10], ['Cover', 70, 16, 9, 10]] },
  { n: '15/32 sheathing plywood', w: 96, h: 48, parts: [['Lower floor', 0, 0, 53.3125, 29.3125], ['Floor 2, front', 53.5, 0, 25.5, 23.875], ['Floor 2, back', 53.5, 24.0625, 25.5, 23.875]] },
  { n: 'Clear acrylic', w: 48, h: 36, parts: [
    ['End pane', 0, 0, 18, 11.875], ['End pane', 18.125, 0, 18, 11.875], ['Flap', 36.25, 0, 6.75, 7.25],
    ['End pane', 0, 12, 18, 11.875], ['End pane', 18.125, 12, 18, 11.875], ['Flap', 36.25, 12, 6.75, 7.25],
    ['Yard pane', 0, 24, 22, 11.875], ['Yard pane', 22.125, 24, 22, 11.875]] },
];

// Shopping list: [quantity, item, what it is for, estimated dollars]
export const materials = [
  ['Wood and plywood', [
    ['2 sheets', '11/32 in. x 4 ft x 8 ft BC sanded pine plywood, exterior glue', 'Four walls', 74],
    ['1 sheet', '11/32 in. x 4 ft x 8 ft CDX pine sheathing plywood', 'Roof deck, service door, cat door covers', 24],
    ['1 sheet', '15/32 in. x 4 ft x 8 ft CDX pine sheathing plywood', 'Lower floor and second floor', 30],
    ['1', '4x4 x 10 ft pressure-treated pine, ground-contact rated (UC4A)', 'Two skids. Actual size 3-1/2 x 3-1/2 in.', 17],
    ['1', '2x4 x 10 ft pressure-treated pine, ground-contact rated (UC4A)', 'Four crossmembers. Actual size 1-1/2 x 3-1/2 in.', 8],
    ['1', '2x6 x 8 ft pressure-treated pine, ground-contact rated (UC4A)', 'Wheel arms. Actual size 1-1/2 x 5-1/2 in. Only 3 ft is needed, so a short piece is fine', 10],
    ['9', '2x4 x 8 ft kiln-dried spruce-pine-fir, untreated, No. 2 or better', 'All framing, ledges and handles. Pick straight ones. Includes 1 spare if you cut carefully', 38],
    ['3', '1x2 x 8 ft pine board', 'Service door frame, ramp treads, lid props, floor stiffener. Actual size 3/4 x 1-1/2 in.', 8],
    ['1', '1x10 x 4 ft pine board', 'Ramp and two cat door hoods. Actual size 3/4 x 9-1/4 in.', 12]]],
  ['Windows and cat flaps', [
    ['1 sheet', 'Clear acrylic, 36 x 48 in., 0.093 in. (3/32) thick, UV-resistant', 'Six window panes and two cat flaps', 50],
    ['4 rolls', 'Closed-cell foam weatherstrip, adhesive-backed, 3/8 in. wide x 3/16 in. thick x 17 ft', 'Behind panes, service door and lid', 16],
    ['1', 'Zinc-plated steel rod, smooth, 3/16 in. diameter x 36 in.', 'Cat flap pivots, cut into two 8-5/8 in. lengths', 4],
    ['4', 'Nylon cable clamps (P-clips) for 3/16 in. cable, with a #8 or #10 screw hole', 'Two per cat flap', 3],
    ['4', '#8-32 x 1/2 in. stainless machine screws, each with a washer and nylon lock nut', 'Clamps to cat flaps', 2],
    ['4', 'Plastic turn buttons, 2 in. long, single center screw hole', 'Hold the cat door covers on, two per door', 4],
    ['2', 'Plastic snap hooks, 2 in. long, for 1/8 in. cord', 'Hold the cat flaps open', 3],
    ['3 ft', 'Braided nylon cord, 1/8 in. diameter', 'Ties the snap hooks to the end ledges', 2],
    ['4', 'Disc magnets, adhesive-backed, 1/2 in. diameter x 1/16 in. thick', 'One pair per cat flap', 4]]],
  ['Finish and weatherproofing', [
    ['1 gallon', 'Exterior 100% acrylic latex paint, self-priming, satin, light color', 'All untreated wood, two coats', 35],
    ['1 gallon', 'White acrylic elastomeric roof coating', 'Roof deck, two coats. Check that the label allows plywood, or add the primer it calls for', 42],
    ['2', 'White aluminum drip edge, L-shaped, about 1-1/2 x 1-1/2 in. x 10 ft', 'All four roof edges', 18],
    ['1 tube', 'Paintable exterior polyurethane sealant, 10 oz cartridge', 'Outside corners, hoods and fastener holes', 6],
    ['1 bottle', 'Waterproof wood glue, Type I, 8 oz', 'Floor and wall plywood', 6],
    ['1 roll', 'Galvanized hardware cloth, 1/2 in. mesh, 19 gauge, 24 in. x 5 ft', 'Seven vents', 12]]],
  ['Hardware', [
    ['3', 'Loose-pin butt hinges, 3 x 3 in. (opened flat), galvanized, with screws', 'Roof lid. Each leaf is 1-1/2 in., the same height as the lid rail', 12],
    ['2', 'Safety hasps with fixed staple, 3 in. long, galvanized, with screws', 'Yard side of the lid', 8],
    ['2', 'Spring snap links (carabiners), 2 in. long, 3/16 in. thick, zinc-plated', 'Keep the hasps shut', 3],
    ['2', 'Light-duty T-hinges, 3 in. strap, galvanized, with screws', 'Service door', 6],
    ['2', 'Surface-mount barrel bolts, 3 in. long, galvanized, with screws', 'Service door', 7],
    ['8', '1/4-20 x 4 in. galvanized carriage bolts, each with one 1/4 in. flat washer and hex nut', 'Four handles', 9],
    ['2', '1/4-20 x 3 in. galvanized hex bolts, each with two 1/4 in. flat washers and a nylon lock nut', 'Lid prop pivots', 3],
    ['2', '1/4 x 3 in. zinc-plated clevis pins, each with a hairpin clip', 'Hold the lid props open', 4],
    ['2', 'Corner braces (L-brackets), 3 x 3 in., 3/4 in. wide, zinc-plated, with screws', 'Ramp hooks', 4],
    ['2', 'Flat-free wheels, 8 in. diameter, 1/2 in. bore, hub no wider than 2-1/4 in., rated 100 lb or more each', 'Wheel kit', 20],
    ['1', '1/2-13 x 24 in. galvanized threaded rod, with eight 1/2 in. hex nuts and eight 1/2 in. flat washers', 'Wheel axle', 9],
    ['4', '3/8-16 x 6 in. galvanized hex bolts, each with two 3/8 in. flat washers and a wing nut', 'Wheel arms to skids', 8]]],
  ['Fasteners', [
    ['300', '#8 x 1-1/4 in. exterior coated deck screws', 'Plywood to framing, ramp treads, turn buttons', 14],
    ['20', '#8 x 1 in. exterior coated deck screws', 'Service door frame and floor stiffener. Longer screws will poke through', 3],
    ['150', '#8 x 2-1/2 in. exterior coated deck screws', 'Framing and ledges', 13],
    ['25', '#10 x 3-1/2 in. exterior coated deck screws, rated for treated wood', 'Crossmembers to skids', 7],
    ['60', '#8 x 1/2 in. stainless pan-head sheet metal screws', 'Window panes (40) and drip edge (20). Longer screws will poke through inside', 8],
    ['1 box', 'Galvanized T50 staples, 3/8 in. leg, 1,000 count', 'Hardware cloth', 4]]],
];
export const optional = 'Two 15 in. screw-in steel ground anchors and one 1 in. x 15 ft ratchet strap, about $20. Recommended: the box is light enough to tip in a strong storm.';

export const tools = [
  ['Cutting and shaping', ['Table saw, to rip 2x4s and bevel the top plates', 'Miter saw', 'Circular saw or track saw', 'Jigsaw, or the CNC for all plywood openings', 'Router with roundover bit, for handle grips', 'Fine-tooth plastic blade, for acrylic', 'Tin snips, for hardware cloth and drip edge', 'Hacksaw, for the rods']],
  ['Drilling and fastening', ['Drill and impact driver', 'Bits: 3/16, 1/4, 3/8, 1/2 in., countersink, and a pilot bit for the screws', 'Staple gun that takes T50 staples', 'Wrench or socket set', 'Clamps, at least six']],
  ['Measuring', ['Tape measure', 'Framing square', 'Level', 'Bevel gauge or digital angle finder']],
  ['Finishing', ['Sander with 80 and 120 grit', 'Brushes and roller', 'Caulk gun']],
  ['Safety', ['Eye and ear protection', 'Dust mask', 'Gloves for hardware cloth']],
];

export const steps = [
  { t: 'Cut the parts', d: 'rip', use: 'All plywood and lumber', body: ['Cut the plywood and acrylic to the cut layouts on the Design tab.', 'Rip seven 2x4s down the middle into 2x2s, 1-1/2 x 1-1/2. Rip the seventh only as far as you need, and keep the rest whole for the end ledges.', 'Cut the framing to the cut list. Bevel the tops of the two long top plates 9.5 degrees to match the roof slope.', 'Dry-fit, then brush paint onto every cut plywood edge.'] },
  { t: 'Build the base', d: 'base', use: '2 skids, 4 crossmembers, lower floor, hardware cloth, 2 wheel arms', body: ['Bevel the bottom of each skid end 2-1/2 in. at 45 degrees.', 'Clamp each wheel arm to the inner face of its skid and drill the two 3/8 in. holes through both. Set the arms aside.', 'Fix each crossmember to the skids with two 3-1/2 in. screws per joint.', 'Cut the three floor vents, staple hardware cloth to the underside, then glue and screw the floor down with 1-1/4 in. screws every 6 in.'] },
  { t: 'Frame the walls', d: 'frame', use: 'All 2x2 framing, two 2x4 end rails', body: ['Screw the bottom plates to the floor edges, then stand the corner posts. House posts are 36 in., yard posts are 31 in.', 'Add top plates, mid rails, studs, mullions and headers. Use 2-1/2 in. screws and drill pilot holes, because 2x2s split easily.', 'The end rails are 2x4s on edge. They carry the handles, so use two screws at each end.', 'Measure both diagonals of every wall. They should match within 1/8 in.'] },
  { t: 'Put on the walls', d: 'skins', use: '4 wall panels', body: ['Cut the openings first. Round the cat door corners and sand every edge a cat can touch.', 'Attach the two end panels, then the two long panels, which cover the end panel edges.', 'Glue every contact face and screw every 6 in. with 1-1/4 in. screws. The glued plywood is what makes the box stiff enough to carry.', 'Keep the bottom edges 3-1/2 in. above the ground so water drips clear of the floor. Seal the outside corners.'] },
  { t: 'Add ledges, vents and handles', d: 'ledges', use: '4 ledges, 4 handles, 8 carriage bolts, 2 hoods, hardware cloth', body: ['Screw the ledges to the rails with their tops at 22-1/2 in. above the ground. End ledges are 2x4s laid flat.', 'Staple hardware cloth inside the four high vents. Fold all cut wire ends away from the inside.', 'Bolt on the handles through the end rails, with the round bolt heads inside.', 'Screw a hood above each cat door from inside, sloping down and away. Seal its top edge.'] },
  { t: 'Paint', d: 'paint', use: 'Exterior acrylic paint, 1 gallon', body: ['Fill gaps, sand, and wipe off the dust.', 'Paint inside and out, two coats. Paint the loose floor panels, ramp, door and covers too.', 'Use a light color. It keeps the box cooler in the morning sun.'] },
  { t: 'Fit windows, service door and cat flaps', d: 'flap', use: '6 panes, 2 flaps, 2 covers, service door, plastic fixings', body: ['Run foam tape around each window. Drill oversize holes in the acrylic and fix each pane with #8 x 1/2 in. screws, snug but not tight.', 'Glue a 1x2 frame to the back of the service door and fix it with 1 in. screws. Hang it with the T-hinges and fit both barrel bolts. Pack each bolt keeper out with an 11/32 in. plywood scrap, because the door sits proud of the wall.', 'Hang each flap from a 3/16 in. rod with two nylon clamps. Set the rod 1/4 in. below the cat door header, with its ends in the post and mullion. Stick one magnet to the bottom of the flap and its pair to a 15/32 in. plywood scrap on the bottom plate, so they just attract.', 'Drill a 3/8 in. hole near the flap bottom and tie a snap hook to the end ledge, to hold the flap open. Fit two turn buttons outside, on 11/32 in. plywood scraps, to hold the cover on.', 'Test each flap three ways: swinging, held open, and covered.'] },
  { t: 'Build and hang the roof lid', d: 'lidopen', use: '2 lid rails, 4 rafters, roof deck, drip edge, 3 hinges, 2 hasps, 2 props', body: ['Screw the lid frame together, then glue and screw the deck on. Overhang is 4 in. on the yard side, 3 in. at each end and 1 in. on the house side.', 'Fit the drip edge with 1/2 in. pan-head screws, file off any tips that show underneath, then roll on two coats of roof coating.', 'Put foam tape on the wall tops. Hang the lid on the house side with the three loose-pin hinges, and fit both hasps on the yard side, in line with the studs on each side of the upper window.', 'Pivot a prop 12 in. from the hinge line at each end. Pin it to the lid to hold it open at 75 degrees.'] },
  { t: 'Make the second floor and ramp', d: 'inside', use: 'Beam, 2 floor panels, ramp board, 7 treads, 2 corner braces', body: ['Half-lap the ends of the beam 3/4 in. deep and cut matching notches in the long ledges, so its top sits flush with them.', 'Cut the 10 x 17 in. ramp opening in the back panel. Glue a 1x2 under its long edge and fix it with 1 in. screws.', 'Glue and screw the treads to the ramp, 4 in. apart. Screw the two corner braces to the top end so they hook over the floor edge.', 'Drop everything in without fasteners. Check that the ramp, both panels and the beam lift out by hand.'] },
  { t: 'Fit the wheels and test everything', d: 'roll', use: '2 wheel arms, axle, 2 wheels, 4 bolts with wing nuts', body: ['Bolt the arms to the skids and fit the axle and wheels. They should hang 1/2 in. off the ground when the box is level.', 'Lift the front end by its handles and roll the box. Take the wheel kit off once it is in place, because it blocks the back cat door.', 'Spray the roof and walls with a hose and look for leaks. Feel the whole inside for sharp points.', 'Lift it with two people, with the lid, second floor and ramp removed.', 'Let it air out until the paint smell is gone before cats use it.'] },
];
