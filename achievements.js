/* Alligator Games achievements catalog.
   Games never define achievements themselves; they only call the unlock hook:
     window.__ag.unlock('achievement-id')        (direct)
     parent.postMessage({ag:'unlock', id:'achievement-id'}, '*')   (fallback)
   Fields: id (unique), game (game id from catalog), name, desc, img (path/URL, optional), tokens (GGG-Tokens, any number >= 0), hidden (optional)
   Icons live in the achievements/ folder. If an icon is missing it simply shows blank. */
window.AG_ACHIEVEMENTS = [
   // Earthy Racers
  { id:'dirt-hat-trick', game:'earthy-racers', name:'Dirt Hat-Trick', desc:'Take 1st place on 3 different Earthy Racers courses.', img:'achievements/dirt-hat-trick.png', tokens:35 },
   // Thanksgiving Blast
  { id:'long-hard-trot', game:'thanksgiving-blast', name:'Long Hard Trot', desc:'Get 10,000 or more score on Hard Mode in Turkey Trot.', img:'achievements/long-hard-trot.png', tokens:25 },
  { id:'tough-trek', game:'thanksgiving-blast', name:'Tough Trek', desc:'Get 10,000 or more score on Normal Mode in Turkey Trot.', img:'achievements/tough-trek.png', tokens:15 },
  { id:'smooth-march', game:'thanksgiving-blast', name:'Smooth March', desc:'Get 10,000 or more score on Easy Mode in Turkey Trot.', img:'achievements/smooth-march.png', tokens:5 },
  { id:'space-elite', game:'thanksgiving-blast', name:'Space Elite', desc:'Get 30,000 or more score on Hard Mode in Space Turkey.', img:'achievements/space-elite.png', tokens:25 },
  { id:'gobbles-unheard', game:'thanksgiving-blast', name:'Gobbles Unheard', desc:'Get 30,000 or more score on Normal Mode in Space Turkey.', img:'achievements/gobbles-unheard.png', tokens:15 },
   // Gatorade Boil
  { id:'citrus-sweeper', game:'gatorade-boil', name:'Citrus Sweeper', desc:'Complete all 3 Easy levels in Gatorade Boil.', img:'achievements/citrus-sweeper.png', tokens:5 },
  { id:'hydration-nation', game:'gatorade-boil', name:'Hydration Nation', desc:'Complete all 3 Normal levels in Gatorade Boil.', img:'achievements/hydration-nation.png', tokens:10 },
  { id:'pucker-up', game:'gatorade-boil', name:'Pucker Up', desc:'Complete all 3 Hard levels in Gatorade Boil.', img:'achievements/pucker-up.png', tokens:20 },
  { id:'hazmat-certified', game:'gatorade-boil', name:'Hazmat Certified', desc:'Complete all 3 Insane levels in Gatorade Boil.', img:'achievements/hazmat-certified.png', tokens:40 },
  { id:'literally-boiling', game:'gatorade-boil', name:'Literally Boiling', desc:'Complete all 3 Demon levels in Gatorade Boil.', img:'achievements/literally-boiling.png', tokens:75 },
  { id:'mildly-shaken', game:'gatorade-boil', name:'Mildly Shaken', desc:'Complete all 3 Easy maps in DiZy Maps.', img:'achievements/mildly-shaken.png', tokens:5 },
  { id:'motion-sickness', game:'gatorade-boil', name:'Motion Sickness', desc:'Complete all 3 Normal maps in DiZy Maps.', img:'achievements/motion-sickness.png', tokens:15 },
  { id:'vertigo-veteran', game:'gatorade-boil', name:'Vertigo Veteran', desc:'Complete all 3 Hard maps in DiZy Maps.', img:'achievements/vertigo-veteran.png', tokens:35 },
  { id:'brain-smoothie', game:'gatorade-boil', name:'Brain Smoothie', desc:'Complete all 3 Insane maps in DiZy Maps.', img:'achievements/brain-smoothie.png', tokens:60 },
  { id:'the-dizzy-devil', game:'gatorade-boil', name:'The Dizzy Devil', desc:'Complete all 3 Demon maps in DiZy Maps.', img:'achievements/the-dizzy-devil.png', tokens:100 },
   // Sanguine Descent
  { id:'sleuth-slaughter', game:'sanguine-descent', name:'Sleuth Slaughter', desc:'Slaughter the basically innocent and helpless sky baby. Seems pretty messed up, especially for how easy it was...', img:'achievements/sleuth-slaughter.png', tokens:3 },
  { id:'lettuce-landlord', game:'sanguine-descent', name:'Lettuce Landlord', desc:'Conquer the green monarch and prove that even the gentlest-looking nightmare can be brought to heel.', img:'achievements/lettuce-landlord.png', tokens:10 },
  { id:'classic-champion', game:'sanguine-descent', name:'Classic Champion', desc:'Defeat the Radiant Flesh Titan on the classic path and survive the full descent into the dream.', img:'achievements/classic-champion.png', tokens:15 },
  { id:'demon-destroyer', game:'sanguine-descent', name:'Demon Destroyer', desc:'Shatter the Void Demon Titan after the battlefield mutates into its darker, more aggressive form.', img:'achievements/demon-destroyer.png', tokens:20 },
  { id:'literal-demon-literal-destroyer', game:'sanguine-descent', name:'Literal Demon Literal Destroyer', desc:'Overcome the literal demon variant, where the pace gets hotter, faster, and substantially less forgiving.', img:'achievements/literal-demon-literal-destroyer.png', tokens:25 },
  { id:'killer-killer', game:'sanguine-descent', name:'Killer Killer', desc:'1, 2, 5... Destroy the top secret killer, the most cruel creature there has ever been, buffed like hell.', img:'achievements/killer-killer.png', tokens:35 },
  { id:'dread-drencher', game:'sanguine-descent', name:'Dread Drencher', desc:'Conquer Dread mode after surviving its overlapping attacks and three brutal phase intermissions.', img:'achievements/dread-drencher.png', tokens:45 },
  { id:'quicksilver-quarry', game:'sanguine-descent', name:'Quicksilver Quarry', desc:'Hunt down the 800-point Quicksilver core through every accelerating phase. Break through its magnetic defenses, catch your quarry, and claim the target.', img:'achievements/quicksilver-quarry.png', tokens:50 },
  { id:'sleuth-slipping', game:'sanguine-descent', name:'Sleuth Slipping', desc:"Get slippery and slip out of the grasp of the sleuth... turns out it didn't take very much slipping.", img:'achievements/sleuth-slipping.png', tokens:5 },
  { id:'lettuce-dodge-stuff', game:'sanguine-descent', name:'Lettuce Dodge Stuff', desc:'Finish a full Lettuce run without taking a single hit. Precision, movement, and nerve carry the whole fight.', img:'achievements/lettuce-dodge-stuff.png', tokens:15 },
  { id:'classic-crunchy-criminal', game:'sanguine-descent', name:'Classic Crunchy Criminal', desc:"Once you pop, that's great, but it ain't too great! Don't get crunched and use your sneaky bandit moves to achieve it!", img:'achievements/classic-crunchy-criminal.png', tokens:20 },
  { id:'demonic-dodging', game:'sanguine-descent', name:'Demonic Dodging', desc:'Curve around and hop and get down to destroy a powered demon, without even taking a taste of its powerful wrath and vengeance.', img:'achievements/demonic-dodging.png', tokens:25 },
  { id:'literally-demonic-literally-dodging', game:'sanguine-descent', name:'Literally Demonic Literally Dodging', desc:'Fire and fury are sent towards you but you must not fall to your knees, escape the fiery depths and overcome this literal demon.', img:'achievements/literally-demonic-literally-dodging.png', tokens:30 },
  { id:'killer-moves', game:'sanguine-descent', name:'Killer Moves', desc:'3 sir. Defeat Killer Mode without being touched once. Every dodge counts when the Void turns the arena into a bullet storm.', img:'achievements/killer-moves.png', tokens:40 },
  { id:'dread-duck-dip-dive-and-dodge', game:'sanguine-descent', name:'Dread Duck Dip Dive And Dodge', desc:"Defeat Dread Mode, by dancing and dodging and spinning around, up and down 'til the light is all that can be found. You made it to the ADAA!", img:'achievements/dread-duck-dip-dive-and-dodge.png', tokens:50 },
  { id:'questionably-slivered-quicksilver', game:'sanguine-descent', name:'Questionably Slivered Quicksilver', desc:'Defeat Quicksilver without taking a single hit. Thread every faster attack, outrun the magnetic shards, and leave only a flawless silver afterimage.', img:'achievements/questionably-slivered-quicksilver.png', tokens:60 },
  { id:'menu-mortar', game:'sanguine-descent', name:'Menu Mortar', desc:'Survive Dread Stacker all the way to Wave 50. Keep the crooked tower together through its nastiest late-game drops; when the stack finally fails, the hidden mortar is yours.', img:'achievements/menu-mortar.png', tokens:5 },
  { id:'stacked-soil', game:'sanguine-descent', name:'Stacked Soil', desc:'Master the Dread Stacker rhythm through the full climb. Control the tower at the edge of collapse, then finish the run and claim the dirt left underneath.', img:'achievements/stacked-soil.png', tokens:10 },
   // Rogue Ladybird
  { id:'poo-stinker', game:'rogue-ladybird', name:'Poo Stinker', desc:'Defeat the Dung Beetle Brute and put an end to its filthy rampage.', img:'achievements/poo-stinker.png', tokens:5 },
  { id:'im-david', game:'rogue-ladybird', name:"I'm David", desc:'Defeat the mighty Goliath Beetle. Turns out size does not matter.', img:'achievements/im-david.png', tokens:10 },
  { id:'butterflames', game:'rogue-ladybird', name:'Butterflames', desc:'Defeat the Monarch Butterfly and extinguish its fiery reign.', img:'achievements/butterflames.png', tokens:15 },
  { id:'raw-and-wriggling', game:'rogue-ladybird', name:'Raw and Wriggling', desc:'Take down the Earthworm. A truly slimy opponent, but no match for you.', img:'achievements/raw-and-wriggling.png', tokens:20 },
  { id:'big-boy-ascared', game:'rogue-ladybird', name:'Big Boy Ascared', desc:'Defeat the Giant Hornet and prove that even the biggest sting can be silenced.', img:'achievements/big-boy-ascared.png', tokens:25 },
  { id:'praying-for-mercy', game:'rogue-ladybird', name:'Praying for Mercy', desc:'Defeat the Praying Mantis. This predator has finally met its match.', img:'achievements/praying-for-mercy.png', tokens:30 },
  { id:'too-many-legs', game:'rogue-ladybird', name:'Too Many Legs', desc:'Defeat the Giant Centipede and put an end to its many-legged reign of terror.', img:'achievements/too-many-legs.png', tokens:35 },
];
