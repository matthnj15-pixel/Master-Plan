// Cinema Dev. Option indices and research IDs persist in career decisions.
const CINEMA_KIT=(()=>{
  const groups=['Architecture','Auditoriums','Seating','Presentation','Room systems',
    'Utilities & access','Guest flow','Food & drink','Amenities','Box office'];
  const tech=[];
  // Each line gives the purchase price in thousands, weekly upkeep in dollars
  // and the tradeoff. The last two choices in each slot need research.
  function part(name,price,weekly,desc,study,points,requires=[]){
    return {name,cost:price*1000,weekly,desc,study,points,requires};
  }
  function slot(id,name,...parts){
    const options=parts.map(({name,cost,weekly,desc,study,points,requires},option)=>{
      const key=study?id+option:null;
      if(study)tech.push({id:key,name:study,cost:points,slot:id,option,desc:'Unlock '+name+'. '+desc,
        requires:option===3?[id+'2',...requires]:requires});
      return {name,cost,weekly,desc,tech:key};
    });
    return {id,name,options};
  }
  const slots=[
    slot('shell','Building',
      part('Restore brick',55,570,'Keep the original floor area and the lowest building cost.'),
      part('Steel addition',85,710,'Gain 2,000 sq ft and a sturdier frame.'),
      part('Glass atrium',137,1050,'Gain 3,200 sq ft and a landmark entrance.','Glazed spans',4),
      part('Stacked deck',218,1260,'Gain 9,000 sq ft and support a rooftop venue.','Vertical expansion',8,['access2'])),
    slot('facade','Facade',
      part('Classic',16,115,'A simple frontage keeps lighting bills low.'),
      part('Art deco',27,155,'Ornate trim draws visitors on a modest budget.'),
      part('Neon',44,265,'Bright tubes draw the biggest crowds but cost more to run.','Neon bending',3),
      part('Modern',61,130,'Durable cladding cuts upkeep and protects the building.','Modular cladding',5,['shell2'])),
    slot('screens','Screens',
      part('Single screen',32,415,'One 210-seat room before seating changes.'),
      part('Twin screens',92,750,'Split the program across two rooms of up to 176 seats.'),
      part('Three screens',152,1120,'Three 158-seat rooms need better isolation.','Shared booths',5,['isolation2']),
      part('Five screens',240,1700,'Five rooms of up to 136 seats demand more power.','Multiplex routing',9,['power2'])),
    slot('format','Screen format',
      part('Standard',10,90,'Full seating capacity with a flat screen.'),
      part('Scope',22,135,'Wider images take up 5% of the seating area.'),
      part('Giant',56,240,'Trade 9% of seats for scale. Requires laser or dual projection.','Large optics',5,['projector2']),
      part('Immersive',97,365,'Wraparound images need dual projection and spatial or studio sound.','Panoramic mapping',9,['projector3','sound2'])),
    slot('seat','Seat type',
      part('Classic',22,180,'Fit the most guests with simple folding chairs.'),
      part('Club',35,220,'Padded upholstery costs 10% of capacity.'),
      part('Recliner',59,340,'Extra comfort costs 30% of capacity.','Seat motors',3),
      part('Pod',89,485,'Private booths give up 43% of capacity for comfort and appeal.','Private suites',6,['pitch2'])),
    slot('pitch','Row spacing',
      part('Compact',4,50,'Short rows preserve every seat.'),
      part('Regular',8,70,'More legroom costs 10% of seats.'),
      part('Wide',14,90,'Easier movement and more legroom cost 20% of seats.','Wide aisles',2),
      part('Terrace',26,135,'Stepped rows improve sight lines but cost 26% of seats.','Raked floors',5,['access2'])),
    slot('projector','Projection',
      part('Basic',28,325,'Low purchase price with frequent lamp changes.'),
      part('Digital',40,265,'Sharper detail and fewer repairs use extra power.'),
      part('Laser',76,205,'Brighter images and low upkeep enable giant screens.','Laser light',4),
      part('Dual',122,440,'Two synchronized beams bring the sharpest picture and highest power draw.','Beam alignment',8,['power2'])),
    slot('sound','Sound',
      part('Stereo',11,145,'Two channels keep upkeep low.'),
      part('Surround',25,205,'Rear channels improve sound without extra power capacity.'),
      part('Spatial',47,285,'Overhead speakers add depth and need more power.','Object audio',4,['isolation2']),
      part('Studio',78,415,'Calibrated arrays reward investment in room isolation.','Acoustic tuning',7,['isolation3'])),
    slot('isolation','Sound isolation',
      part('Curtains',6,45,'Low cost for one or two rooms.'),
      part('Panels',13,75,'Absorb echoes and separate three or more screens.'),
      part('Double wall',23,90,'Reduce sound bleed at a cost of 160 sq ft per screen.','Acoustic barriers',3),
      part('Floating room',42,115,'Block vibration with a 240 sq ft buffer per screen.','Vibration control',6)),
    slot('hvac','Climate',
      part('Fans',14,370,'Cheap to install but noisy and costly to run.'),
      part('Ducted air',24,315,'Quieter cooling improves comfort and sound.'),
      part('Zoned air',40,260,'Cool each room separately at the cost of electrical headroom.','Zone control',3),
      part('Heat recovery',67,175,'Reuse waste heat to lower bills and protect equipment.','Heat exchange',6,['power2'])),
    slot('power','Power',
      part('City line',9,210,'Supply up to 3 load units on a small budget.'),
      part('Three phase',18,280,'Supply up to 10 load units with fewer outages.'),
      part('Battery bank',38,235,'Supply up to 19 load units and smooth out power cuts.','Energy storage',4),
      part('Microgrid',74,165,'Supply up to 32 load units while cutting utility bills.','Local generation',8,['hvac2'])),
    slot('access','Accessibility',
      part('Entry ramp',6,35,'A step-free entrance takes little space.'),
      part('Hearing loop',14,65,'Assist more guests without losing seats.'),
      part('Platform lift',26,110,'Improve access to upper floors and stepped rows.','Lift engineering',3),
      part('Universal access',46,145,'Add tactile routes, captions and wheelchair bays in every room.','Inclusive rooms',5,['ticketing2'])),
    slot('lobby','Lobby',
      part('Foyer',12,100,'A 680 sq ft entrance suits smaller crowds.'),
      part('Grand hall',21,175,'Use 1,060 sq ft to move more guests between shows.'),
      part('Lounge',37,235,'A 1,800 sq ft waiting area encourages snack purchases.','Lounge design',3),
      part('Gallery',58,355,'A 2,400 sq ft exhibition space attracts visitors and eases queues.','Curated displays',6,['signage2'])),
    slot('counter','Food service',
      part('Snack cart',6,65,'A single line serves small shows.'),
      part('Twin counters',14,110,'Two queues serve crowds faster.'),
      part('Island bar',29,185,'Four serving faces maximize throughput in 500 sq ft.','Parallel service',3),
      part('Table service',41,245,'Seat delivery earns more per guest but slows service.','Seat delivery',6,['ticketing2'])),
    slot('menu','Menu',
      part('Popcorn',3,25,'Quick snacks with little preparation.'),
      part('Combos',7,55,'Bundled drinks raise spending with a short delay.'),
      part('Hot meals',15,120,'A grill or chef kitchen earns more on slower orders.','Hot food',4,['kitchen2']),
      part('Tasting menu',24,185,'The highest spending per guest needs a chef kitchen.','Seasonal menus',7,['kitchen3'])),
    slot('kitchen','Kitchen',
      part('Warmer',5,85,'Keep snacks ready in 100 sq ft.'),
      part('Oven',13,150,'A 360 sq ft prep room supports a café.'),
      part('Grill',28,230,'Use 640 sq ft for hot meals and faster prep.','Ventilated cooking',3),
      part('Chef kitchen',51,335,'A full 1,080 sq ft kitchen handles tasting menus.','Kitchen workflow',6,['counter2'])),
    slot('attraction','Attraction',
      part('None',0,0,'Keep more room and cash for screenings.'),
      part('Arcade',16,165,'Games draw visitors and occupy 630 sq ft.'),
      part('Café',34,265,'Encourage spending in 1,050 sq ft. Requires an oven or better.','Coffee service',4,['lobby2']),
      part('Rooftop',64,405,'Use a stacked deck for an outdoor lounge with a small indoor footprint.','Roof gardens',7,['shell3'])),
    slot('parking','Parking',
      part('Street',4,35,'12 nearby spaces use no floor area.'),
      part('Shared lot',10,95,'Reserve 55 spaces with a 2,400 sq ft site allocation.'),
      part('Garage',38,190,'Provide 112 spaces with a 3,300 sq ft site allocation.','Parking decks',4,['shell2']),
      part('Valet',60,325,'Use off-site storage for 165 cars and 1,000 sq ft for drop-off.','Valet dispatch',6,['ticketing2'])),
    slot('ticketing','Tickets',
      part('Booth',4,65,'A single box office has the slowest admissions.'),
      part('Kiosks',9,105,'Self-service terminals speed up admission.'),
      part('Mobile',17,80,'Phone tickets speed up entry and free up floor space.','Mobile passes',2),
      part('Timed entry',31,135,'Stagger arrivals to serve larger crowds in a small lobby.','Arrival scheduling',5,['lobby2'])),
    slot('signage','Signage',
      part('Poster',3,75,'Printed listings have a low upfront price.'),
      part('Marquee',8,115,'A lit canopy makes the entrance easier to find.'),
      part('Digital',16,85,'Change programs quickly and reduce printing costs.','Digital displays',2),
      part('Motion',30,180,'Animated listings maximize visibility at higher running cost.','Motion graphics',5,['facade2']))
  ];
  const defaults=Object.fromEntries(slots.map(s=>[s.id,0]));
  const studyNames=Object.fromEntries(tech.map(t=>[t.id,t.name]));
  function plan(design,area,unlocked=[],owned=[]){
    const errors=[],d={...defaults};
    if(!Number.isInteger(area) || area<=0){
      errors.push('Choose a site with a valid floor area.');
      area=0;
    }
    if(!design || typeof design!=='object' || Array.isArray(design) ||
        Object.keys(design).some(k=>!Object.hasOwn(defaults,k))){
      errors.push('Choose a complete cinema design.');
    }
    // At each location the first entry for a slot is installed. Later entries
    // are stored equipment. Refitting costs 10% even when reusing old stock.
    const stock=new Set(owned),installed=new Set(owned.slice(0,slots.length));
    let cost=0,weekly=0;
    for(const {id,name,options} of slots){
      const index=design?.[id];
      if(!Number.isInteger(index) || !Object.hasOwn(design,id) || index<0 || index>=options.length){
        errors.push('Choose a valid option for '+name+'.');
      }else d[id]=index;
      const option=options[d[id]],key=id+':'+d[id];
      if(option.tech && !unlocked.includes(option.tech)){
        errors.push('Research '+studyNames[option.tech]+' to use '+option.name+'.');
      }
      weekly+=option.weekly;
      if(!installed.has(key))cost+=option.cost/10;
      if(!stock.has(key))cost+=option.cost;
    }

    // Larger multiplexes split the floor into smaller rooms. Seats lost to
    // extra legroom and sight lines cannot be reclaimed as lobby space.
    const screens=[1,2,3,5][d.screens];
    const seats=screens*Math.floor([210,176,158,136][d.screens]*[1,.9,.7,.57][d.seat]*
      [1,.9,.8,.74][d.pitch]*[1,.95,.91,.87][d.format]*[1,1,.99,.98][d.access]);
    const space=area+[0,2000,3200,9000][d.shell];
    const room=[3900,3490,3050,2700][d.screens]+[0,120,360,500][d.format]+
      [0,80,160,240][d.isolation]+[0,0,50,110][d.access];
    const used=1200+screens*room+[680,1060,1800,2400][d.lobby]+[80,240,500,200][d.counter]+
      [100,360,640,1080][d.kitchen]+[0,630,1050,360][d.attraction]+[50,90,180,300][d.power]+
      [40,170,230,340][d.hvac]+[0,2400,3300,1000][d.parking]+[100,140,80,50][d.ticketing];
    if(used>space)errors.push('Short by '+(used-space)+' sq ft. Expand the building or free up floor area.');
    const load=screens*(1+d.projector+Number(d.sound>=2))+d.kitchen+Number(d.hvac>=2)+[0,1,1,2][d.attraction];
    const supply=[3,10,19,32][d.power];
    if(load>supply)errors.push('Power load is '+load+' of '+supply+'. Upgrade power or reduce equipment.');
    if(screens>2 && !d.isolation)errors.push('For three or more screens, upgrade sound isolation to panels or better.');
    if(d.format===2 && d.projector<2)errors.push('Giant screens need laser or dual projection.');
    if(d.format===3 && (d.projector!==3 || d.sound<2))errors.push('Immersive screens need dual projection and spatial or studio sound.');
    if(d.menu>=2 && d.kitchen<d.menu)errors.push(d.menu===2?
      'Hot meals need a grill or chef kitchen.':'The tasting menu needs a chef kitchen.');
    if(d.attraction===2 && !d.kitchen)errors.push('A café needs an oven or better.');
    if(d.attraction===3 && d.shell!==3)errors.push('Choose a stacked deck to support a rooftop lounge.');

    const comfort=42+[0,8,18,25][d.seat]+[0,5,11,16][d.pitch]+[0,5,12,16][d.hvac];
    const picture=44+[0,12,22,34][d.projector]+[0,6,12,18][d.format]+[0,0,0,4][d.pitch];
    const audio=40+[0,12,24,36][d.sound]+[0,6,10,16][d.isolation]+[0,2,5,8][d.hvac];
    const access=42+[0,10,20,30][d.access]+[0,4,8,12][d.parking]+[0,2,5,8][d.ticketing]+
      [0,2,3,5][d.signage]+[0,0,3,3][d.pitch];
    const appeal=Math.min(100,40+[0,6,14,10][d.facade]+[0,4,8,12][d.signage]+[0,6,10,16][d.attraction]+
      [0,3,7,10][d.lobby]+[0,0,8,5][d.shell]+[0,0,0,7][d.seat]);
    const reliability=64+[0,3,4,6][d.shell]+[0,0,0,3][d.facade]+[0,5,10,14][d.power]+
      [0,2,5,6][d.projector]+[0,2,4,6][d.hvac];
    const concession=(325+[0,150,300,500][d.menu]+[0,25,45,75][d.kitchen]+
      [0,0,50,125][d.counter]+[0,0,25,25][d.lobby]+[0,0,100,50][d.attraction])/100;
    const service=140+[0,50,150,115][d.counter]+[0,25,65,125][d.kitchen]+
      [0,30,80,125][d.ticketing]+[0,15,30,50][d.lobby]-[0,10,35,55][d.menu];
    const parking=[12,55,112,165][d.parking];
    const weeks=Math.max(1,Math.min(8,Math.ceil(cost/125000)));
    return {errors,screens,seats,used,space,load,supply,cost,weekly,weeks,comfort,picture,audio,access,
      appeal,concession,service,parking,reliability};
  }
  return {groups,slots,tech,defaults,plan};
})();
