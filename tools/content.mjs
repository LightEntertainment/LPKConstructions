// Page copy. Plain text only: the build script escapes it.
// a = the moment in the building film (0 to 1) when this stage starts
export const journey = [
  { a: 0, t: 'Planning and architectural design', d: 'Your plot, your needs and your budget come first. You see drawings, a 3D view and a written estimate.' },
  { a: 0.02, t: 'Site preparation and foundation', d: 'The building is set out on the ground from the approved plan. Pits are excavated to firm soil, then footings and column starter bars go in.' },
  { a: 0.165, t: 'Structural development', d: 'Columns, beams and slabs follow the structural drawings. Steel is checked against the drawing before any concrete is poured.' },
  { a: 0.42, t: 'Construction and engineering', d: 'Brickwork, electrical conduits and plumbing move together, floor by floor, with helmets, vests and safe scaffolding on site.' },
  { a: 0.68, t: 'Exterior and interior finishing', d: 'Plaster, waterproofing, windows, tiles, joinery and paint. You approve samples before work begins.' },
  { a: 0.86, t: 'Final inspection and handover', d: 'We check every room with you, correct what is listed, and hand over keys, drawings and warranty papers.' }
];
export const values = [
  ['Quality First', 'Materials are checked when they arrive and work is checked before it is covered up.', 'M4 20h16M6 20V9l6-5 6 5v11M9.5 13l2 2 3.5-4'],
  ['Safety Always', 'Helmets, vests, guarded edges and stable scaffolding, on small sites as well as large ones.', 'M4 16h16M6 16v-2a6 6 0 0 1 12 0v2M10 8.3V5h4v3.3M3 19h18'],
  ['Transparent Execution', 'A written, itemised estimate and stage-wise payments, so you know what each amount covers.', 'M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7'],
  ['Skilled Professionals', 'Architects, structural engineers, supervisors and trades working from the same drawings.', 'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2.5 20c0-3.5 2.4-6 5.5-6s5.5 2.5 5.5 6M14.5 14.3c3.8-.8 7 1.900 7 5.700'],
  ['Modern Construction Technology', '3D design before building, laser levels, and mechanical mixing and compaction on site.', 'M12 3l8 4.500v9L12 21l-8-4.500v-9zM12 12l8-4.500M12 12v9M12 12L4 7.500'],
  ['Commitment to Timelines', 'A stage-by-stage schedule agreed at the start, with progress photos as each stage closes.', 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3.500 2']
];
export const services = [
  { slug: 'residential-construction-coimbatore', name: 'Residential Construction', img: 'residential', alt: 'White two-storey villa with an exposed brick stair tower and teak screen',
    short: 'Independent houses, duplexes and villas, planned around how your family lives and built stage by stage.',
    title: 'House Construction in Coimbatore', desc: 'Independent house, duplex and villa construction in Coimbatore by LPK Construction. Planning, structure, finishing and handover, with an itemised estimate.',
    intro: 'Building a house is usually the largest decision a family makes. We take it from an empty plot to a finished home, and explain each step in plain language as we go.',
    inc: ['Independent houses, duplex homes and villas', 'Ground, G+1 and G+2 homes, with provision for a future floor', 'Rental portions with separate entrances and meters', 'Vastu-aware room planning when you ask for it', 'Compound wall, gate, sump, septic tank and borewell coordination'],
    how: 'Coimbatore plots range from red soil to deep black cotton soil, and the foundation should follow the ground, not a standard drawing. We recommend a soil test before the footing design is fixed, and we plan openings and overhangs for the afternoon sun.',
    faq: [['Can I build the ground floor now and add a floor later?', 'Yes. The foundation and columns must be designed for the extra floor from the start, so tell us at the planning stage.'], ['Do you build on plots outside the corporation limits?', 'We take enquiries from across Coimbatore district. Share the plot location and we will confirm.']] },
  { slug: 'commercial-construction-coimbatore', name: 'Commercial Construction', img: 'office', alt: 'Seven-storey glass office building with a tall brick core',
    short: 'Offices, showrooms, clinics and mixed-use buildings designed for daily use, parking and easy upkeep.',
    title: 'Commercial Building Contractors in Coimbatore', desc: 'Commercial building construction in Coimbatore: offices, shops, clinics and mixed-use buildings. Planning, structure, services and finishing by LPK Construction.',
    intro: 'A commercial building has to earn its keep. We plan for clear floor space, parking, services and maintenance before we talk about the front elevation.',
    inc: ['Office buildings and business centres', 'Shops, showrooms and mixed-use buildings', 'Clinics, schools and institutional buildings', 'Lift, fire safety, power backup and air-conditioning provisions', 'Parking layout, access ramps and accessible toilets'],
    how: 'Column spacing, floor height and the position of lifts and toilets decide how lettable a building is. We fix these with you first, then develop the structure and façade around them.',
    faq: [['Can work be phased so part of the building opens early?', 'Often, yes. It needs separate access, services and safety barriers, so we plan the phases before work starts.'], ['Do you handle interiors as well?', 'Yes, as part of a turnkey contract or as a separate scope.']] },
  { slug: 'industrial-construction-coimbatore', name: 'Industrial Construction', img: 'factory', alt: 'Factory building with saw-tooth roof, loading bays and a glazed office block',
    short: 'Factories, warehouses and workshops with floors, roofs and yards sized for your machines and vehicles.',
    title: 'Industrial and Factory Construction in Coimbatore', desc: 'Factory, warehouse and industrial shed construction in Coimbatore. Foundations, heavy-duty floors, steel and concrete structures by LPK Construction.',
    intro: 'Coimbatore runs on workshops, foundries, textile units and pump makers. An industrial building should be planned from the process outward: machine layout first, walls second.',
    inc: ['Factory buildings, workshops and warehouses', 'Pre-engineered steel and concrete structures', 'Machine foundations and heavy-duty floors', 'Loading bays, yards, drains and compound walls', 'Attached offices, canteens and staff facilities'],
    how: 'Before design starts we ask for machine loads, crane requirements, vehicle sizes and power demand. These set the foundation, floor thickness, roof height and yard turning space.',
    faq: [['Should I choose a steel shed or a concrete building?', 'Steel suits wide spans and quick erection. Concrete suits multi-floor units and heavy suspended loads. Many sites use both.'], ['Can you extend a working factory?', 'Yes, with the new structure kept independent where possible and work timed around your production.']] },
  { slug: 'architectural-design-coimbatore', name: 'Architectural Design', img: 'design', alt: 'White architectural study model of a house seen from above',
    short: 'Floor plans, elevations and 3D views that let you walk through the building before it is built.',
    title: 'House Plan and Architectural Design in Coimbatore', desc: 'House plans, elevation design, 3D views and approval drawings in Coimbatore. Architectural design by LPK Construction, planned for climate, plot and budget.',
    intro: 'Changing a line on a drawing is easy. Changing a wall is not. Good design time is the best value in the whole project.',
    inc: ['Floor plans with furniture layout', 'Front elevation options and 3D exterior views', 'Interior views for key rooms', 'Working drawings for site use', 'Drawings prepared for plan approval'],
    how: 'We design for Coimbatore’s climate: cross-ventilation, shaded west walls, good daylight and rainwater harvesting. You review the plan in 3D and approve it before estimates are finalised.',
    faq: [['Can I bring my own architect’s plan?', 'Yes. We will review it for buildability and cost, and build from it.'], ['What do you need from me to start?', 'Plot dimensions, a site photo, the road direction, your room list and a budget range.']] },
  { slug: 'structural-engineering-coimbatore', name: 'Structural Engineering', img: 'structural', alt: 'Concrete columns with projecting reinforcement bars above a newly cast slab',
    short: 'Foundation, column, beam and slab design suited to your soil and your floors, with checks on site.',
    title: 'Structural Engineering Services in Coimbatore', desc: 'Structural design for houses and commercial buildings in Coimbatore: foundations, RCC frames, steel detailing and site checks by LPK Construction.',
    intro: 'The parts of a building you never see are the parts that matter most. Structural design decides safety, crack control and a good share of the cost.',
    inc: ['Foundation design based on soil conditions', 'Column, beam and slab design', 'Bar bending schedules and steel quantities', 'Reinforcement checks before concreting', 'Advice on adding a floor to an existing building'],
    how: 'Design follows the relevant Indian Standards, including IS 456 for concrete and IS 1893 for earthquake loads. On site, cover, spacing and lap lengths are checked before every pour.',
    faq: [['Is a soil test really needed for a house?', 'It is strongly recommended. It is a small cost, and it prevents both unsafe and oversized foundations.'], ['Can you check whether my house can take another floor?', 'We can inspect the building and review its drawings, then advise which tests are needed.']] },
  { slug: 'turnkey-construction-coimbatore', name: 'Turnkey Construction', img: 'interior', alt: 'Finished living room with sofa, teak panelling, stone floor and garden glazing',
    short: 'One contract from design and approval through to interiors, so you deal with a single team.',
    title: 'Turnkey Construction in Coimbatore', desc: 'Turnkey house and building construction in Coimbatore. Design, approvals, construction and interiors under one contract with LPK Construction.',
    intro: 'If you live away from Coimbatore, or simply do not have time to coordinate ten suppliers, a turnkey contract puts one team in charge of the whole job.',
    inc: ['Design, approval drawings and permit support', 'Complete civil construction', 'Electrical, plumbing and waterproofing', 'Flooring, doors, windows, kitchen and wardrobes', 'Painting, landscaping and final cleaning'],
    how: 'You approve one specification that names materials and brands room by room. Payments follow completed stages, and photo updates let you follow progress from anywhere.',
    faq: [['What happens if I change my mind during construction?', 'Changes are priced in writing and agreed before the work is done, so the final bill holds no surprises.'], ['Is turnkey suitable for NRIs?', 'Yes. Regular photo updates and video calls make it a practical choice for owners living abroad.']] }
];
export const extras = [
  ['2D plan', 'Detailed building plans'], ['3D elevation', 'Realistic front views'], ['Estimation', 'Itemised cost assessment'], ['Structural design', 'Stability and analysis'], ['Electrical diagram', 'Wiring and safety planning'],
  ['Plumbing drawing', 'Systematic pipe layouts'], ['Plan approval', 'Drawings and documents'], ['Bank loan', 'Assistance and guidance'], ['Bore well', 'Drilling and installation'], ['Interior design', 'Living spaces, finished']
];
export const faq = [
  ['How much does it cost to build a house in Coimbatore?', 'Our packages run from ₹1,950 to ₹2,450 per square foot, depending on materials. A 1,200 sq ft house in the Premium package works out to about ₹25.2 lakh. Soil, site access and extras can change this, so we confirm it with an itemised estimate after a site visit.'],
  ['How long does a house take to build?', 'A typical two-storey house is planned over many months, not weeks, because concrete, masonry and plaster each need curing time. You receive a stage-by-stage schedule before work begins.'],
  ['Do you help with building plan approval?', 'Yes. We prepare the drawings and guide you through the online application. Our guide explains which route applies to your plot.', 'guides/house-plan-approval-coimbatore.html'],
  ['Can you help with a home loan?', 'Yes. We guide you through the bank loan process and prepare the plans and estimate the bank asks for.'],
  ['Which areas do you serve?', 'Coimbatore city and nearby areas across the district. If your site is further out, send the location and we will tell you whether we can take it on.'],
  ['How do I start?', 'Send your plot location, size and a rough budget on the form below. We will arrange a call, then a site visit.']
];
export const guides = [
  { slug: 'house-plan-approval-coimbatore', title: 'House plan approval in Coimbatore: which route applies to you', desc: 'How building plan approval works for a house in Coimbatore: the self-certification route, its plot and height limits, the documents to collect, and where to apply.',
    lead: 'You need permission before you build. For smaller homes, Tamil Nadu offers a faster self-certified route. This guide explains the limits so you can plan your floor area before you pay for drawings.',
    body: [
      ['h', 'The self-certification route'], ['p', 'Since July 2024, the state’s single window portal has offered instant approval for small houses based on the applicant’s own certification. It covers homes that meet all of these limits:'],
      ['ul', ['Plot of up to 2,500 sq ft', 'Built-up area of up to 3,500 sq ft', 'Ground floor, or ground plus one floor', 'Height of no more than 7 metres', 'No more than two dwelling units']],
      ['p', 'The plot normally has to be in an approved or regularised layout. Setback and road-width rules still apply, and you are responsible for the accuracy of what you certify.'],
      ['h', 'If your house is larger'], ['p', 'Homes above those limits go through normal scrutiny. The local body, such as Coimbatore City Municipal Corporation, or the Directorate of Town and Country Planning handles the application, depending on size and location.'],
      ['h', 'Papers to collect first'], ['ul', ['Sale deed and parent documents', 'Patta or town survey extract', 'Layout approval or plot regularisation order', 'Encumbrance certificate', 'Site plan and building plan with dimensions', 'Owner’s identity proof and photographs']],
      ['p', 'The portal shows the exact list for your category. Compare names and survey numbers across all papers before you apply, because mismatches are a common cause of delay.'],
      ['h', 'Before you apply'], ['p', 'Rules and fees are revised from time to time. Confirm the current position on the official portal or with your local body. This guide is general information, not legal advice.'],
      ['links', [['Tamil Nadu single window portal', 'https://www.onlineppa.tn.gov.in/'], ['Self-certification user manual (PDF)', 'https://www.onlineppa.tn.gov.in/sites/default/files/2024-07/self_certification_user_manual.pdf'], ['Coimbatore Corporation online plan approval', 'https://ccmc.gov.in/index.php/createpage/online-plan-approval']]]
    ] },
  { slug: 'compare-construction-quotes-coimbatore', title: 'How to compare house construction quotes in Coimbatore', desc: 'Two square-foot rates are rarely for the same house. Use this checklist to compare building contractor quotes in Coimbatore item by item.',
    lead: 'A lower rate per square foot can cost more by the end. The difference is almost always in what the rate leaves out. Ask every contractor the same questions, ours included.',
    body: [
      ['h', 'First, agree what a square foot means'], ['p', 'Ask how the area is measured. Balconies, car porch, staircase headroom, sump and terrace may be counted in full, in part or not at all. Two quotes can only be compared on the same measured area.'],
      ['h', 'Check what is included'], ['ul', ['Soil test, structural design and approval drawings', 'Foundation depth assumed, and the rate if you must go deeper', 'Compound wall, gate, sump, septic tank and borewell', 'Electrical points per room, and the brand of wire and switches', 'Tile, door, window and paint allowances as a rupee value', 'Water and electricity used during construction', 'Goods and Services Tax']],
      ['h', 'Ask for grades, not adjectives'], ['p', '“Best quality steel” cannot be checked. “Fe 550D TMT, brand named, M20 concrete” can. Have the grade and brand of cement, steel, bricks, wire and pipes written into the agreement.'],
      ['h', 'Tie payments to finished stages'], ['p', 'A fair schedule pays for work you can see: plinth complete, first slab cast, brickwork complete, plaster complete, handover. Keep a final amount until the snag list is closed.'],
      ['h', 'Before you sign'], ['ul', ['Visit one site in progress and one finished building', 'Agree how extra work will be priced and approved', 'Write in the completion date, and what happens if it slips', 'Get the warranty period for structure and waterproofing in writing']]
    ] }
];
