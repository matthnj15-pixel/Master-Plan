// MP-110. A season depends only on earlier choices, so replaying a save
// reconstructs the same offers, including the price of a returning favor.
function seasonCard(turn, picks = []) {
  const jo = 'Jo Bell · Machinist';
  const tina = 'Tina Brandt · Diner owner';
  const hal = 'Hal Weaver · Dairy farmer';
  const ray = 'Ray Ortiz · Bus driver';
  const kit = 'Kit Bell · Student';
  const ruth = 'Ruth Reed · School nurse';
  const card = (site, title, speaker, quote, ...options) => ({site, title, speaker, quote, options});
  // Cost in thousands, followed by new jobs, new homes, charm and trust.
  const offer = (name, detail, cost, jobs, homes, charm, trust, role, result) =>
    ({name, detail, cost, jobs, homes, charm, trust, role, result});
  const mill = ['Foundry', 'Mill House', 'Riverworks'][picks[0]];
  switch (turn) {
    case 0:
      return card('oldmill', 'The last key to the mill', jo,
        'Dad kept this key on his belt for forty years. Who gets to turn it next, Mayor?',
        offer('Foundry', 'Refit the brick sheds for toolmakers who start work at dawn.', 165, 42, 0, -2, 2, 'workshop',
          'Jo punches in beside her dad’s old locker as the neighbors shut their windows.'),
        offer('Mill House', 'Keep the tall windows and rent the lofts at local wages.', 195, 4, 34, 3, 2, 'homes',
          'Thirty-four families hang curtains where the looms once stood.'),
        offer('Riverworks', 'Give the yard to a park trust and let the creek take back a bend.', 0, 3, 0, 6, -2, 'park',
          'Kids skip stones under the smokestack while Jo packs up the last lathe.'));
    case 1:
      return card('bridge', 'Two feet of daylight', ray,
        'That’s all the room between my mirror and a kid on a bike. I drive this bridge six times a day.',
        offer('Separate path', 'Hang a wide footpath off the iron span and keep both lanes.', 125, 2, 0, 4, 5, 'bridge',
          'Kit beats the bus across Kish Creek on a blue ten-speed.'),
        offer('Take a lane', 'Give walkers one lane and make drivers wait their turn.', 30, 0, 0, 2, 1, 'bridge',
          'Walkers get a view of the riffles and Ray gets a longer route.'),
        offer('Freight deal', 'Let a hauler pay for wider lanes and move bikes to the long way round.', -30, 14, 0, -4, -4, 'bridge',
          'The first convoy rolls through as Kit sets an earlier alarm.'));
    case 2:
      return card('storefront', 'The five-and-dime goes dark', tina,
        'I still have a nickel taped to my register from their first sale. What’ll keep folks on this block after lunch?',
        offer('Corner grocery', 'Back a grocer who buys produce from valley farms.', 85, 18, 0, 2, 3, 'shop',
          'Hal sells out of sweet corn before Tina can cross the street.'),
        offer('Flats over a café', 'Help a baker open downstairs and restore the upstairs rentals.', 110, 8, 9, 3, 1, 'mixed',
          'The upstairs tenants wake to the smell of sticky buns.'),
        offer('Parcel depot', 'Lease the whole building to a delivery firm with a night shift.', -35, 22, 0, -4, -2, 'workshop',
          'A line of vans takes the curb where Tina’s regulars used to park.'));
    case 3:
      return card('school_lot', 'The three o’clock scramble', ruth,
        'I’ve got six kids playing cards in my office until their folks clock out. We’re down to half a deck.',
        offer('After-school club', 'Build a warm room with paid staff and a supper table.', 95, 12, 0, 1, 5, 'civic',
          'Ruth gets her office back and the kids learn to play euchre.'),
        offer('Caretaker cottages', 'Give school staff cheap rent in exchange for running a homework room.', 75, 2, 12, 2, 2, 'homes',
          'A teacher puts a chalkboard on her porch and sets out a jar of pencils.'),
        offer('Volunteer rink', 'Let parents flood the field for skating whenever a chaperone can come.', 0, 0, 0, 4, -3, 'plaza',
          'Skates scrape under borrowed lights until a missed shift closes the gate.'));
    case 4:
      return card('creekside', 'Mud up to the sill', hal,
        ['I pulled oily rags out of the reeds below the Foundry. One more rise and that water’s in the shop.',
         'My niece at Mill House found a trout on the bottom stair. Her little boy wants to keep it.',
         'Riverworks caught most of the snowmelt. My boots still filled up fetching a picnic table.'][picks[0]],
        offer('Willow terraces', 'Cut steps into the bank to slow the water and open a fishing path.', picks[0] === 2 ? 45 : 110, 3, 0, 5, 3, 'green',
          'Hal nets a brown trout between the first willow shoots.'),
        offer('Raised river row', 'Put apartments on the high edge and leave room below for floodwater.', 145, 4, 22, -2, 2, 'homes',
          'Children mark the spring high water on the porch posts.'),
        offer('Sell gravel rights', 'Trade a season of dredging for a cleared channel and a royalty.', -45, 12, 0, -5, -2, 'workshop',
          'The water drops and gravel trucks rattle the diner spoons.'));
    case 5:
      if (picks[0] === 0) return card('oldmill', 'The Foundry’s second shift', jo,
        'A rail shop in Altoona wants our axles. My crew wants to know who’ll watch their kids at midnight.',
        offer('Night nursery', 'Take the order and staff a nursery across the yard.', 115, 32, 0, -2, 5, 'none',
          'Jo carries a sleeping toddler home under the last stars.'),
        offer('Teach the day crew', 'Buy faster lathes and train apprentices on a smaller order.', 65, 17, 0, 1, 2, 'none',
          'Kit turns a first axle with Jo watching every cut.'),
        offer('Rushed contract', 'Collect a signing bonus and leave night care to the crew.', -25, 24, 0, -3, -5, 'none',
          'A dozen parents trade shifts on a grease-stained calendar.'));
      if (picks[0] === 1) return card('oldmill', 'The attic at Mill House', jo,
        'We found a whole floor behind a plywood wall. My daughter’s got her eye on a window up there.',
        offer('Starter flats', 'Fit small apartments under the rafters for first-time renters.', 95, 2, 16, 1, 4, 'none',
          'Kit starts a list of neighbors who can help carry sofas.'),
        offer('Dressmakers’ loft', 'Bring sewing machines back to the mill and pay trainees.', 55, 18, 0, 2, 1, 'none',
          'A wedding dress takes shape against the round attic window.'),
        offer('Wedding suite', 'Lease the floor to an innkeeper for weekend parties.', -35, 9, 0, 2, -4, 'none',
          'The tenants downstairs learn every word of the wedding band’s set.'));
      return card('oldmill', 'A queue at Riverworks', jo,
        'Kit counted eighty boats on Saturday. Half the paddlers asked to use my bathroom.',
        offer('Public boathouse', 'Add showers, rentals, and a free ramp at the mill landing.', 95, 16, 0, 3, 4, 'none',
          'Jo gets her privacy back and Kit earns a first paycheck fitting life jackets.'),
        offer('Quiet launch', 'Install toilets and limit boats to mornings on the creek.', 35, 3, 0, 5, -1, 'none',
          'By noon the heron has the shallows to itself.'),
        offer('Private outfitter', 'Trade the landing for a staffed lodge with a launch fee.', -40, 23, 0, -2, -4, 'none',
          'New guides take visitors downstream while local kids count their quarters.'));
    case 6:
      return card('east_end', 'A field full of survey stakes', hal,
        'My sister’s selling the east field to retire. She promised me one last wagon ride through the corn.',
        offer('Porch rows', 'Lay out narrow houses around a common green.', 145, 2, 40, 2, 3, 'homes',
          'Hal parks his wagon where four porch swings face the green.'),
        offer('Orchard cottages', 'Plant apples between small homes and share the harvest.', 70, 5, 17, 5, 1, 'mixed',
          'Each new neighbor gets a pruning saw and a pie recipe.'),
        offer('Builder’s bid', 'Let a builder fill the field with rentals right up to the road.', -20, 1, 28, -5, -3, 'homes',
          'Families move in fast and the school bus stops in traffic.'));
    case 7:
      return card('route22', 'Snowbound on Route 22', ray,
        'I had a busload of folks sharing one thermos on Tuesday. We need somewhere to wait out the next squall.',
        offer('Valley terminal', 'Bring regional coaches to a heated station with a lunch counter.', 135, 27, 0, 1, 4, 'civic',
          'Ray meets the first coach from Lewistown with a pot of coffee.'),
        offer('Wayfarer inn', 'Help a family reopen a motel with apartments for staff.', 75, 13, 10, 2, 1, 'mixed',
          'The vacancy sign glows through the next whiteout.'),
        offer('Truck stop', 'Give a fuel chain the corner in return for a waiting room.', -45, 30, 0, -5, -2, 'shop',
          'Passengers stay warm under a sign bright enough to see from the ridge.'));
    case 8: {
      const bypass = picks[1] === 2;
      return card('bridge', 'The bell rings at eight', kit,
        ['I fly across that new path, then hit a wall of cars at the far end.',
         'Yesterday our whole bus watched a tractor take its turn on the bridge. I missed my chemistry quiz.',
         'I’ve ridden that detour for two years. This morning a milk truck clipped my book bag.'][picks[1]],
        bypass
          ? offer('Buy back the curb', 'Pay the hauler to make room for a protected bike lane.', 120, 1, 0, 4, 6, 'none',
            'Kit pedals over the creek in time for the first bell.')
          : offer('School crossing', 'Add a raised crossing and give the bus the first green light.', 65, 2, 0, 2, 5, 'none',
            'Ray makes the bell with enough time to finish his coffee.'),
        offer('Morning shuttle', 'Run a minibus from the west bank before and after school.', 40, 7, 0, 0, 3, 'none',
          'The driver saves the front seat for Kit’s cello.'),
        offer('Toll shortcut', 'Sell rush-hour priority to vans and use the tolls for crossing guards.', -25, 5, 0, -2, -3, 'none',
          'The guards wave the last kids across as the bell rings.'));
    }
    case 9:
      return card('campus_s', 'The summer lease gap', kit,
        'College starts in August and my lease starts in October. Mom’s clearing a spot between the mower and the freezer.',
        offer('Year-round hall', 'Build furnished rooms for students and seasonal workers.', 135, 6, 36, -1, 4, 'homes',
          'Kit wheels a bike into the hall and Jo reclaims her garage.'),
        offer('Live above the lab', 'Pair shared workshops with apartments for student makers.', 95, 20, 16, 2, 1, 'mixed',
          'A lamp made from mill scrap shines in every upstairs window.'),
        offer('Alumni lodge', 'Let boosters build a guest lodge with a handful of student rooms.', -30, 15, 6, 1, -4, 'mixed',
          'A brass donor plaque takes up half the student kitchen.'));
    case 10:
      return card('storefront', 'Who gets the curb?', tina,
        ['Our grocer’s got pumpkins piled three deep on the sidewalk. I can barely squeeze a pie past.',
         'The bakery line wraps around my diner. Last Sunday I sold coffee through the window.',
         'Those parcel vans are back on my curb. My breakfast crowd has to hike in from Pine.'][picks[2]],
        offer('Market mornings', 'Close the block to cars on Saturdays and rent stands to growers.', 50, 12, 0, 4, 1, 'none',
          'Hal trades the first jug of cider for two slices of pie.'),
        offer('Rear loading', 'Buy a strip behind the shops and move deliveries off Main.', picks[2] === 2 ? 55 : 90, 6, 0, 2, 5, 'none',
          'Tina’s oldest regular walks straight from the curb to his booth.'),
        offer('Meter the block', 'Charge by the hour and keep two spaces free for pickups.', -35, 2, 0, 0, -3, 'none',
          'Tina keeps a roll of quarters beside the ketchup.'));
    case 11:
      return card('pine_south', 'A light on Pine Street', ruth,
        'My dad’s knees can’t take another winter on those stairs. He wants to stay close enough to walk over for soup.',
        offer('Bungalow court', 'Build step-free cottages around a shared kitchen.', 120, 5, 25, 4, 4, 'homes',
          'Ruth’s father walks over with an empty pot and a loaf of rye.'),
        offer('Clinic and flats', 'Pair a walk-in clinic with a dozen accessible apartments.', 90, 23, 12, 0, 3, 'mixed',
          'Ruth can check on Dad between patients.'),
        offer('Private suites', 'Give a developer the field for premium senior rentals.', -25, 9, 20, 1, -4, 'homes',
          'Dad admires the level floors and folds the price sheet away.'));
    case 12:
      return card('ridge', 'The last clear view', hal,
        ['From my barn I can count every porch on the East End. Are we heading up the ridge too?',
         'Those new apple trees are blooming down east. I’d like to see them from the ridge once before I sell.',
         'The east field went so fast I never got that last ride. I still own the ridge.'][picks[6]],
        offer('Keep the skyline', 'Buy the development rights and cut a public overlook trail.', 95, 2, 0, 6, 3, 'green',
          'Hal takes his wagon to the top for a sunset picnic.'),
        offer('Hillside village', 'Tuck row homes below the crest and leave a path to the top.', 155, 8, 38, 1, 2, 'homes',
          'The first residents plant mountain laurel along the path.'),
        offer('Timber works', 'Lease the summit to a sawmill with a valley hiring pledge.', -50, 44, 0, -6, -4, 'workshop',
          'Hal watches a loaded log truck trace the new switchbacks.'));
    case 13: {
      const lab = picks[9] === 1;
      return card('campus_s', 'One summer to stay', kit,
        ['Half my hall goes home for summer work. I’d stay if I could earn my rent.',
         'We sold every lamp we made upstairs. Can we take on a crew this summer?',
         'I’m making beds for alumni who keep asking why graduates leave town.'][picks[9]],
        lab
          ? offer('Lamp cooperative', 'Help students buy the shop and share its profits.', 65, 26, 0, 3, 3, 'none',
            'Kit stamps Made in Millbrooke on a crate bound for Pittsburgh.')
          : offer('Paid placements', 'Match student wages at small employers across the valley.', 85, 28, 0, 0, 4, 'none',
            'Kit puts a first summer paycheck toward next year’s rent.'),
        offer('Room exchange', 'Pay homeowners to convert spare floors into student flats.', 60, 2, 18, 1, 2, 'none',
          'Eighteen new doorbells appear along the walk to campus.'),
        offer('Summer camp', 'Rent campus space to a sports camp until classes start.', -40, 11, 0, -2, -2, 'none',
          'The first whistle sounds at six and the neighbors start calling at seven.'));
    }
    case 14: {
      const tenants = picks[0] === 1;
      const park = picks[0] === 2;
      return card('oldmill', 'The mill bell comes home', jo,
        ['The Foundry crew found Dad’s bell in a scrap bin. They want to ring it at every shift change.',
         'The old bell is back at Mill House. My neighbors upstairs want a say in how early it rings.',
         'A paddler hauled Dad’s bell out of the creek at Riverworks. It still sounds like supper.'][picks[0]],
        offer('Rebuild the tower', 'Restore the brick tower and let a local crew ring in the noon hour.', 90, 6, 0, 6, 2, 'none',
          'Across town Tina hears the first peal and turns the lunch sign around.'),
        park
          ? offer('Landing concerts', 'Pay local bands to play by the bell on Friday evenings.', 50, 14, 0, 3, 2, 'none',
            'The first fiddler plays to a flotilla of canoes.')
          : tenants
            ? offer('Bell court', 'Hang the bell low in a courtyard beside new garden flats.', 75, 1, 12, 2, 4, 'none',
              'Toddlers reach the rope long before their parents finish unpacking.')
            : offer('Cast replicas', 'Hire the Foundry crew to make handbells for valley schools.', 60, 20, 0, 1, 3, 'none',
              'Jo delivers the first little bell to Ruth’s school.'),
        offer('Loan it out', 'Accept a ten-year loan fee from a railway museum in Altoona.', -40, 0, 0, -3, -3, 'none',
          'Jo wraps the clapper in Dad’s wool coat for the trip.'));
    }
    case 15:
      return card('oldmill', 'Who keeps the key?', kit,
        'Mom says Grandpa’s key still fits the side gate at ' + mill + '. When you hand it over tonight, who gets to open up tomorrow?',
        offer('Worker ownership', 'Give a local crew the gate contract and seed a repair shop.', 80, 24, 0, 1, 3, 'none',
          'Jo hangs the key beside a fresh list of apprentices.'),
        offer('Neighbors’ trust', 'Let neighbors manage the gate and restore the old watchmen’s row.', 85, 2, 16, 3, 3, 'none',
          'Sixteen porch lights come on as Kit locks the gate.'),
        offer('Public key', 'Put a spare at the library and open the yard for volunteer days.', 0, 0, 0, 3, 1, 'none',
          'Kit signs out the key and leads a mittened cleanup crew through the gate.'));
  }
}
