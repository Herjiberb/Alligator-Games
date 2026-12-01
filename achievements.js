/* Alligator Games achievements catalog.
   Games never define achievements themselves; they only call the unlock hook:
     window.__ag.unlock('achievement-id')        (direct)
     parent.postMessage({ag:'unlock', id:'achievement-id'}, '*')   (fallback)
   Fields: id (unique), game (game id from catalog), name, desc, img (path/URL, optional), tokens (GGG-Tokens, any number >= 0), hidden (optional)
   Icons live in the achievements/ folder. If an icon is missing it simply shows blank. */
window.AG_ACHIEVEMENTS = [
  { id:'dirt-hat-trick', game:'earthy-racers', name:'Dirt Hat-Trick', desc:'Take 1st place on 3 different Earthy Racers courses.', img:'achievements/dirt-hat-trick.png', tokens:25 },
];
