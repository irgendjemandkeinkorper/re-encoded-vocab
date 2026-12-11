// Code Lab walkthrough content. Loaded as a classic script before js/app.js,
// so `CODE_WALKS` is a shared global.
// Each walk breaks down a real function (mostly from js/app.js) segment by
// segment, re-encoded through the same lenses used everywhere else.
// Code Lab authoring guide: when the source function changes, update its walk.
// Keep segments plain-language first, then provide all eight lens translations;
// see README.md#adding-or-editing-code-lab-walkthroughs for the content model.
const CODE_WALKS = [
  {
    id: 'get-lens-text',
    lang: 'javascript',
    title: 'getLensText(d, key)',
    summary: 'The heart of the whole site: turn one idea into whichever world you picked.',
    segments: [
      {
        code: 'function getLensText(d, key){',
        plain: 'Take a term (d) and a lens key like "f1", and hand back the right retelling of it.',
        lenses: {
          f1: 'The strategy call: given the car and the tyre compound you\'ve chosen, decide which race plan to run.',
          fandom: 'A spell that takes a subject and a House, and returns the version taught in that House.',
          gaming: 'A skin-swapper: feed it a character and a cosmetic, get back that character wearing it.',
          cooking: 'A recipe adapter: give it a dish and a cuisine, get the version cooked that way.',
          sports: 'The commentator: hand them a play and a sport, they call it in that sport\'s language.',
          medical: 'Intake: given a patient and a specialty, route them to the right specialist\'s notes.',
          ttrpg: 'The rules lookup: given a fantasy action and a tabletop system, find the rule describing that action in that system.',
          millennial: 'The filter: given a message and a group chat, translate the post to match that chat\'s exact vibe.'
        }
      },
      {
        code: '  if (key === \'medical\') return d.analogy;',
        plain: 'If the chosen lens is the default one, just return the original analogy unchanged.',
        lenses: {
          f1: 'No aero package selected — send the car out in base setup, exactly as it was built.',
          fandom: 'The plain incantation, before you Transfigure it into any other form.',
          gaming: 'Default skin requested — return the character with no cosmetic applied.',
          cooking: 'House style ordered — serve the dish the original way, no cuisine swap.',
          sports: 'The neutral call, before any sport-specific slang gets layered on.',
          medical: 'No specialist requested — retrieve the patient\'s standard primary care notes with no specialist routing.',
          ttrpg: 'Base rules requested — describe the generic action in plain English without any game-system mechanics.',
          millennial: 'No group chat specified — post the raw draft directly to your feed with no extra filters.'
        }
      },
      {
        code: '  return (d.lenses && d.lenses[key]) ? d.lenses[key] : d.analogy;',
        plain: 'Otherwise return that lens\'s translation — but if this term doesn\'t have one, fall back to the original so it\'s never blank.',
        lenses: {
          f1: 'Fit the compound you asked for — but if it\'s not in the garage, default to the mediums so the car still races.',
          fandom: 'Cast the House-specific version; no spell recorded for that House? Fall back to the standard one.',
          gaming: 'Equip the chosen skin, or the default if that skin was never unlocked — you\'re never left with no model.',
          cooking: 'Plate the chosen cuisine\'s version, or the house recipe if that kitchen never wrote one down.',
          sports: 'Use the sport\'s own term, or the neutral call if there isn\'t one — the play always gets described.',
          medical: 'Retrieve the requested specialist\'s assessment, or fall back to the primary care chart so the file is never empty.',
          ttrpg: 'Look up the rule in the chosen expansion compendium, or fall back to the core rulebook so the action still resolves.',
          millennial: 'Send the customized slang version, or fall back to the basic text message if you haven\'t written a custom one.'
        }
      },
      {
        code: '}',
        plain: 'That\'s the whole trick — four lines are the entire "same concept, different world" engine.',
        lenses: {
          f1: 'Lights out. One tiny pit-wall decision decides the look of every lap that follows.',
          fandom: 'And that small charm is what lets one idea appear in eight different disguises.',
          gaming: 'One function, and every concept in the game can wear any skin you own.',
          medical: 'That concludes intake — one simple routing rule ensures every patient is seamlessly directed across the clinic.',
          sports: 'And that is the game plan — one central playbook translates every play for any broadcast booth on the network.',
          cooking: 'The station is prepped — this basic conversion method lets your kitchen adapt any recipe to any cuisine on the fly.',
          ttrpg: 'Campaign prep done — this single lookup lets your tabletop party translate any classic concept into eight different rulesets.',
          millennial: 'Post complete — this one simple adapter ensures your messages are perfectly tailored to any social circle.'
        }
      }
    ]
  },
  {
    id: 'render-grid',
    lang: 'javascript',
    title: 'renderGrid()',
    summary: 'Rebuilds the whole card board from scratch every time a filter changes.',
    segments: [
      {
        code: 'const filtered = getFiltered();',
        plain: 'Ask for only the cards that survive the current subject, category, search, and star filters.',
        lenses: {
          f1: 'Scrutineering: only the cars that pass every check are allowed onto the grid.',
          fandom: 'The Sorting Hat runs first — only the terms belonging to this House make the list.',
          gaming: 'Apply the active filters, like showing only the items your search bar matches in the inventory.',
          cooking: 'Pull from the pantry only the ingredients tonight\'s menu actually calls for.',
          medical: 'Triage: query the medical database to isolate only the patients assigned to your department today.',
          sports: 'Selection: filter the active roster to find only the healthy players who match the starting positions.',
          ttrpg: 'Encounter Prep: scan the monster compendium to select only the creatures that match this dungeon\'s level.',
          millennial: 'Vibe Check: filter your phone\'s camera roll to show only the photos matching your curated aesthetic.'
        }
      },
      {
        code: 'grid.innerHTML = \'\';',
        plain: 'Wipe the board completely clean before repainting, so nothing from the last view lingers.',
        lenses: {
          f1: 'Clear the starting grid entirely before the new order is painted on.',
          fandom: 'Vanish everything on the board with a clean sweep before the next scene is set.',
          gaming: 'Clear the whole HUD before redrawing it — no ghost icons left from last frame.',
          cooking: 'Wipe the plate down to bare porcelain before you start plating again.',
          medical: 'Wipe the ward\'s master whiteboard completely clean before the morning shift handoff.',
          sports: 'Erase the playbook whiteboard completely before drawing up the next game\'s lineup.',
          ttrpg: 'Sweep the battlemap clear of all old miniatures and terrain before laying out the next combat encounter.',
          millennial: 'Wipe your Instagram feed completely clean of archived drafts before loading the new profile layout.'
        }
      },
      {
        code: 'filtered.forEach((d) => {',
        plain: 'Now walk through every surviving card, one at a time, and build it.',
        lenses: {
          f1: 'Go car by car down the grid, prepping each one in turn.',
          fandom: 'Call each student forward one by one to be placed.',
          gaming: 'Loop over every item that passed the filter and render its slot.',
          medical: 'Go down the filtered clinic schedule patient by patient to compile their files.',
          sports: 'Go down the filtered lineup player by player to prepare their active jersey cards.',
          cooking: 'Process each selected ingredient one by one to prepare it for plating.',
          ttrpg: 'Go through the prepared encounter roster monster by monster to compile their stat blocks.',
          millennial: 'Loop through the curated list of photos one by one to assemble each post.'
        }
      },
      {
        code: 'card.innerHTML = `<div class="face">${d.term}</div>\n                  <div class="face back">${lenses}</div>`;',
        plain: 'Stamp out the card\'s HTML: a front face showing the term, and a back face holding the lens translations.',
        lenses: {
          f1: 'Build the car: livery and number on the front, full telemetry readout on the back.',
          fandom: 'Enchant a two-sided card — the name shows face-up, the translations hidden on the flip side.',
          gaming: 'Assemble the item card: icon on the front, the full tooltip on the reverse.',
          cooking: 'Plate both sides of the tasting card — dish name up top, the flavor notes underneath.',
          medical: 'Print the double-sided chart: patient identity on the front page, and clinical vitals on the back cover.',
          sports: 'Configure the lineup magnet: player number on the front, and seasonal stats on the back.',
          ttrpg: 'Inscribe the battle token: monster name and artwork on the front face, and armor class on the underside.',
          millennial: 'Format the post template: the aesthetic photo on the front, and the comments and caption on the back.'
        }
      },
      {
        code: 'card.querySelector(\'.card-inner\').onclick = () => card.classList.toggle(\'flipped\');',
        plain: 'Wire the click so tapping the card flips it between the front and back faces.',
        lenses: {
          f1: 'Rig the switch on the wheel so one press flips the dash between lap time and tyre temps.',
          fandom: 'Charm the card so a single tap turns it over to reveal what\'s on the other side.',
          gaming: 'Bind the interact key so pressing it flips the card to its tooltip side.',
          medical: 'Clip the charts so the doctor can easily flip the page to toggle between identity and medical history.',
          sports: 'Mount the magnet so the coach can easily flip it to swap between field position and game stats.',
          cooking: 'Score the paper menu card so a diner can easily fold and flip it between the dish name and the allergen list.',
          ttrpg: 'Mount the double-sided token so the DM can easily flip it to toggle between monster artwork and raw stats.',
          millennial: 'Add a double-tap gesture so users can quickly toggle between the clean picture and the caption detail.'
        }
      },
      {
        code: 'grid.appendChild(card);',
        plain: 'Drop the finished card onto the board so it actually shows up on screen.',
        lenses: {
          f1: 'Roll the finished car out and park it in its grid slot.',
          fandom: 'Send the placed student to their House table where everyone can see them.',
          gaming: 'Commit the built slot into the visible inventory grid.',
          medical: 'Slide the completed folder into the active wall rack so the rounding nurse can read it.',
          sports: 'Stick the player\'s magnet onto the magnetic tactics board so they are active in the starting lineup.',
          cooking: 'Place the finished plate on the pass so the runner can serve it to the guest\'s table.',
          ttrpg: 'Place the finished miniature onto the dry-erase battle grid so it is active in the encounter.',
          millennial: 'Publish the formatted post so it appears at the top of your profile grid.'
        }
      }
    ]
  },
  {
    id: 'quiz-scoring',
    lang: 'javascript',
    title: 'submitQuizAnswer() — scoring',
    summary: 'How a single answer turns into points, streaks, and the streak multiplier.',
    segments: [
      {
        code: 'const correct = checkAnswer(quizInput.value, d.term, wordBank);',
        plain: 'Compare what the player typed against the real answer to decide right or wrong.',
        lenses: {
          f1: 'The stewards review the move: legal or not — that verdict drives everything after.',
          fandom: 'Check the wand movement against the spell\'s true form — cast correctly or not?',
          gaming: 'Hit-detection: did the input actually land on the target, yes or no?',
          sports: 'The ref makes the call — good or no good — before anything else happens.',
          medical: 'Verify the lab results: compare the patient\'s diagnosis against the clinical guidelines to determine if it is accurate.',
          ttrpg: 'Roll to hit: check your d20 roll against the monster\'s Armor Class to see if the attack lands.',
          cooking: 'Taste test: compare the seasoned dish against the head chef\'s standard recipe to see if the flavor is balanced.',
          millennial: 'Vibe check: compare their text reply to the unwritten rules of the group chat to see if it\'s a social win.'
        }
      },
      {
        code: 'if (correct) {\n  quizStreak++;\n  const multiplier = quizStreak >= 5 ? 2 : 1;',
        plain: 'On a right answer, grow the streak; once it hits 5 in a row, points start counting double.',
        lenses: {
          f1: 'String clean laps together — after five, you unlock a purple-sector bonus on every point.',
          fandom: 'Each flawless cast builds momentum; five straight and your spellwork starts scoring double.',
          gaming: 'Build the combo meter — at 5x it lights up and every hit is worth double.',
          sports: 'Keep the run alive — five unanswered scores and you\'re in bonus territory.',
          medical: 'If the diagnosis is correct, grow your clinical streak; five correct cases in a row earns a residency bonus that doubles your board score.',
          ttrpg: 'On a hit, advance your combat streak; five consecutive hits unlock an Action Surge that doubles all XP gains.',
          cooking: 'If the dish is perfect, grow your successful service streak; five perfect plates in a row earns a Michelin star bonus that doubles all tips.',
          millennial: 'If it\'s a hit, keep your daily streak alive; hit five days in a row and you unlock super-user status that doubles all engagement.'
        }
      },
      {
        code: '  quizScore += 10 * multiplier;',
        plain: 'Add the points — 10 normally, or 20 while the streak bonus is active.',
        lenses: {
          f1: 'Bank the points: standard haul, doubled once the bonus is live.',
          fandom: 'Award House points — ten, or twenty while your streak burns bright.',
          gaming: 'Add to the score, multiplied by whatever the combo meter is at.',
          medical: 'Add to your medical licensing score: 10 points standard, or 20 points while the residency bonus is active.',
          sports: 'Put points on the scoreboard: ten points standard, or twenty while you are hot in bonus territory.',
          ttrpg: 'Award combat experience points: 10 XP standard, or 20 XP while the Action Surge multiplier is active.',
          cooking: 'Add to the kitchen tips: ten dollars standard, or twenty dollars while the Michelin star bonus is active.',
          millennial: 'Grow your follower count: ten followers standard, or twenty while the algorithm has you trending.'
        }
      },
      {
        code: '} else {\n  quizStreak = 0;\n  quizScore = Math.max(0, quizScore - 5);\n}',
        plain: 'A miss resets the streak to zero and docks 5 points — but never lets the score go negative.',
        lenses: {
          f1: 'Spin off and the momentum\'s gone: streak wiped, a small time penalty, but you\'re never below zero on the board.',
          fandom: 'A botched spell breaks the run and costs a few House points — though you can\'t drop below nothing.',
          gaming: 'Take a hit and the combo drops to zero, minus a small score penalty floored at zero.',
          sports: 'Turnover: the run ends, a minor deduction, but the scoreboard won\'t go under zero.',
          medical: 'A misdiagnosis resets your clinical streak to zero and deducts 5 residency points, but your overall score cannot drop below zero.',
          ttrpg: 'A critical miss resets your combat streak to zero and deducts 5 gold, though your gold pouch can never drop below zero.',
          cooking: 'Sending out a bad plate resets your kitchen streak to zero and docks 5 tip dollars, though your total tips can never go negative.',
          millennial: 'Getting left on read resets your daily streak to zero and costs you 5 followers, though your follower count can never drop below zero.'
        }
      }
    ]
  },
  {
    id: 'card-flip',
    lang: 'css',
    title: 'CSS 3D Card Flip',
    summary: 'The perspective, backface-visibility, and 3D transform trick that makes our cards spin.',
    segments: [
      {
        code: '.card {\n  perspective: 1200px;\n}',
        plain: 'Establish a 3D viewing box on the container so its contents have real-world depth and realistic proportion.',
        lenses: {
          medical: 'Adjust the focal length of the ophthalmic slit lamp to give the doctor proper depth perception inside the eye chamber.',
          sports: 'Mount the stadium camera on a high boom crane to capture the physical depth of the play across the pitch.',
          fandom: 'Enchant the room with an expansion charm, ensuring there is physical depth for objects to fly through without hitting walls.',
          ttrpg: 'Place the battle map under a transparent grid dome so players can gauge high ground and vertical distance accurately.',
          cooking: 'Adjust the height of the kitchen display heat lamp so the plates below are bathed in even, three-dimensional warmth.',
          millennial: 'Put on a pair of vintage red-and-cyan paper 3D glasses to make the flat cinema screen pop with physical depth.',
          f1: 'Position the trackside camera at a wide-angle apex, giving viewers a sense of physical speed and distance as cars approach.',
          gaming: 'Configure the viewport\'s field of view in the graphics engine to prevent flat, orthographic rendering of the game world.'
        }
      },
      {
        code: '.card-inner {\n  transition: transform .5s;\n  transform-style: preserve-3d;\n}',
        plain: 'Keep the child elements in the same 3D room, and smooth out any rotation changes over half a second.',
        lenses: {
          medical: 'Maintain structural integrity of the joint capsule during rotation so tendons do not slip or compress flat.',
          sports: 'Coordinate a smooth body turn on the pitch while keeping the shoulders and hips aligned in three-dimensional motion.',
          fandom: 'Cast a stabilizing charm on the rotating staircases to keep the students standing upright in 3D space during the shift.',
          ttrpg: 'Keep the multi-tiered dice tower stable and moving smoothly as you rotate it to face another player at the table.',
          cooking: 'Set the rotisserie gear speed to turn the spit smoothly, keeping the meat roasting evenly in three-dimensional space.',
          millennial: 'Press play on the VHS player, letting the magnetic tape glide smoothly over the drum to prevent any jittery screen tracking.',
          f1: 'Calibrate the differential and suspension to keep the chassis balanced in 3D space during a high-speed weight transition.',
          gaming: 'Enable the physics engine\'s interpolation to render a smooth rotation animation of the mesh without flattening its polygons.'
        }
      },
      {
        code: '.card.flipped .card-inner {\n  transform: rotateY(180deg);\n}',
        plain: 'When the flipped state is active, swing the inner container halfway around on its vertical axis.',
        lenses: {
          medical: 'Pronate the patient\'s forearm to turn the palm from facing upward to facing completely downward.',
          sports: 'Execute a perfect half-turn spin on the heel to face the opposite direction and shield the ball from defenders.',
          fandom: 'Use a reversing charm to spin the hourglass completely upside down and start the next countdown.',
          ttrpg: 'Flip the double-sided cardboard terrain tile over to reveal the scorched, destroyed version of the same room.',
          cooking: 'Flip the pancake over with a quick flick of the wrist so the uncooked top lands face down on the griddle.',
          millennial: 'Rotate the cassette tape in the deck to play Side B after Side A finishes its run.',
          f1: 'Execute a sharp 180-degree spin on the skidpad to face the opposite direction after losing rear grip.',
          gaming: 'Rotate the character model by half a circle on the global Y-axis to face the camera after a custom emote trigger.'
        }
      },
      {
        code: '.face {\n  backface-visibility: hidden;\n}',
        plain: 'Hide the side of the card that is currently pointing away from the viewer, preventing mirrored, reversed text.',
        lenses: {
          medical: 'Apply an opaque medical backing patch so the treatment area remains fully isolated and unseen from the outside.',
          sports: 'Put on a solid-colored scrimmage vest so opponents cannot see your play sheet taped to the inside.',
          fandom: 'Enchant the back of the portrait with a concealing spell so students only see the painted figure, never the canvas backing.',
          ttrpg: 'Design the dungeon master\'s screen to be completely opaque, hiding the secret campaign notes from the players opposite.',
          cooking: 'Frost the outside of the cake thickly to fully conceal the colorful sponge layers baked inside.',
          millennial: 'Scribble on the back of the CD-R with a thick black permanent marker so nobody can read the handwritten tracklist from the underside.',
          f1: 'Fit a carbon-fibre heat shield behind the engine cover to completely block the hot exhaust glow from being visible from behind.',
          gaming: 'Enable backface culling in the render pipeline to skip drawing polygon sides that face away from the player\'s camera.'
        }
      },
      {
        code: '.face {\n  position: absolute;\n  inset: 0;\n}',
        plain: 'Stack both the front and back faces exactly on top of each other, filling the entire card area.',
        lenses: {
          medical: 'Align the diagnostic x-ray film exactly over the anatomical light board to compare the bone structures perfectly.',
          sports: 'Position the substitute defender exactly on the boundary line to cover the exact zone of the exiting player.',
          fandom: 'Cast a perfect duplication overlay so the illusionary copy sits directly inside the original object\'s physical footprint.',
          ttrpg: 'Stack the transparent reference overlays perfectly on top of the main map to reveal hidden trapdoors in the exact rooms.',
          cooking: 'Press two warm tortilla sheets perfectly flush together to seal the cheese inside the quesadilla border.',
          millennial: 'Lay the clear plastic overhead projector transparency directly onto the light glass to align the diagram perfectly.',
          f1: 'Stack the front wing element directly over the main nose box assembly to maintain a perfectly integrated aerodynamic profile.',
          gaming: 'Overlay the HUD inventory slots perfectly on top of the container grid so every item box aligns with its background frame.'
        }
      },
      {
        code: 'card.querySelector(\'.card-inner\').onclick = () =>\n  card.classList.toggle(\'flipped\');',
        plain: 'Use a simple JavaScript event listener to flip the class when clicked, letting CSS do all the hard animation work.',
        lenses: {
          medical: 'Tap the reflex hammer on the patellar tendon to automatically trigger the involuntary leg extension reflex.',
          sports: 'Blow the whistle to immediately trigger the players to stop running and turn toward the sideline.',
          fandom: 'Tap the magical brick with your wand to trigger the wall to peel back and open the secret alleyway.',
          ttrpg: 'Roll a natural 20 on your agility check to instantly trigger the rogue\'s backflip out of the trap\'s range.',
          cooking: 'Press the power button on the stand mixer to instantly start the planetary whisk rotation.',
          millennial: 'Press the eject button on the VCR to trigger the mechanical arms to lift and pop the tape out.',
          f1: 'Pull the gear paddle on the steering wheel to trigger the hydraulic actuator to instantly drop into the next gear.',
          gaming: 'Press the interaction button near the door to trigger the smooth opening animation scripted in the engine.'
        }
      }
    ]
  },
  {
    id: 'leaderboard-flow',
    lang: 'javascript',
    title: 'Leaderboard Round-Trip',
    summary: 'The complete async lifecycle of submitting high scores and fetching the top players.',
    segments: [
      {
        code: 'if(!supabaseClient) return;',
        plain: 'Check if the Supabase network client is loaded and ready before attempting any leaderboard database operations.',
        lenses: {
          medical: 'Before administering a vaccine or treatment, check that the hospital network is online so you can log the patient\'s record.',
          sports: 'Before starting the play, verify that the arena scoreboard is powered on and connected to the official game clock.',
          fandom: 'Before casting a spell, check that your wand is connected to the magical network so the Ministry can record your spellwork.',
          ttrpg: 'Before rolling the dice, make sure the digital campaign logger is active so all players can see the roll history.',
          cooking: 'Before opening the restaurant doors, confirm that the order ticket printer is plugged in and ready to print incoming orders.',
          millennial: 'Before sending your status update, ensure your phone has a strong Wi-Fi signal so the post doesn\'t get lost.',
          f1: 'Before releasing the car from the garage, check that the telemetry uplink to the pit wall is fully active.',
          gaming: 'Before searching for a match, check that you are connected to the game servers so your progress can be saved.'
        }
      },
      {
        code: 'await supabaseClient.rpc(\'submit_leaderboard_score\', {\n  p_session_name: payload.session_name,\n  p_subject: payload.subject,\n  p_score: payload.score,\n  p_correct_count: payload.correct_count,\n  p_total_questions: payload.total_questions,\n  p_best_streak: payload.best_streak,\n});',
        plain: 'Hand the player\'s name, subject, score, correct count, question total, and best streak to a server-side function — the database re-checks the values against the scoring rules and rate limits before accepting the row, because the browser can\'t be trusted.',
        lenses: {
          medical: 'Submit the patient\'s results through the records office, not straight into the chart — a clerk verifies the values are medically possible before filing them.',
          sports: 'Report the athlete\'s stat line to the official scorer\'s table — the league checks the numbers add up before they enter the record book.',
          fandom: 'Send the wizard\'s results to the Ministry examiner by owl — the registry verifies the spellwork was actually possible before recording it.',
          ttrpg: 'Hand your session results to the DM, not the campaign log — the DM checks the math against the dice before it becomes canon.',
          cooking: 'Send the chef\'s tally through the head chef\'s pass — the numbers are checked against the tickets before they reach the noticeboard.',
          millennial: 'Submit your score through the app\'s API, not straight into its database — the server validates it before your profile updates.',
          f1: 'Radio the lap data to race control — the stewards verify the telemetry is physically plausible before it enters the classification.',
          gaming: 'Send your match results to the game server — the anti-cheat verifies the score was achievable before the leaderboard updates.'
        }
      },
      {
        code: '} catch(e) {\n  console.warn(\'Could not submit score to leaderboard:\', e);\n}',
        plain: 'If a network error or connection failure occurs during submission, catch the exception and log a warning to keep the app running.',
        lenses: {
          medical: 'If the central database is offline during charting, note the connection warning and continue caring for the patient without interruption.',
          sports: 'If the arena network goes down mid-game, let the official scorer note the issue while play continues on the field.',
          fandom: 'If the Ministry registry connection is severed during an exam, log a magical warning but let the wizard complete their wizarding tests.',
          ttrpg: 'If the digital campaign logger drops offline during your turn, note the error but keep rolling physical dice at the table.',
          cooking: 'If the kitchen ticket printer jams during the dinner rush, warn the head chef but keep plating dishes for the hungry diners.',
          millennial: 'If the app fails to upload your post due to low signal, log a warning in the background while keeping the app from crashing.',
          f1: 'If the telemetry link fails during a hot lap, log a warning on the pit wall but keep the driver racing on track.',
          gaming: 'If saving your score to the cloud fails, log the network warning in the background so the game doesn\'t freeze mid-session.'
        }
      },
      {
        code: 'const { data, error } = await supabaseClient\n  .from(\'leaderboard\')\n  .select(\'session_name, score, correct_count, total_questions\')\n  .eq(\'subject\', leaderboardSubject)\n  .order(\'score\', { ascending: false })\n  .limit(10);',
        plain: 'Fetch the top 10 rows from the database, filtering by the selected subject and sorting by score in descending order.',
        lenses: {
          medical: 'Request the health records of the top 10 healthiest patients, filtering by their specific diagnosis and sorting by fitness score.',
          sports: 'Retrieve the league leaderboards for the top 10 athletes in this sport, sorted from highest points scored to lowest.',
          fandom: 'Consult the House Cup records to fetch the top 10 point earners, filtered by House and sorted from highest score to lowest.',
          ttrpg: 'Consult the adventurer tavern archives to find the top 10 heroes, filtered by class and sorted from highest level down.',
          cooking: 'Pull the leaderboard of the top 10 culinary masters, filtered by cuisine type and sorted from highest dish rating down.',
          millennial: 'Load the top 10 trending influencers, filtered by interest niche and sorted from most viral engagement to least.',
          f1: 'Retrieve the top 10 drivers from the standings, filtering by race category and sorting by championship points in descending order.',
          gaming: 'Query the database for the top 10 player profiles, filtering by game mode and sorting by high score from highest to lowest.'
        }
      },
      {
        code: 'if(error) throw error;',
        plain: 'If the database query encounters an issue, immediately throw an error to trigger the catch block and display a graceful error message.',
        lenses: {
          medical: 'If the lab analyzer malfunctions, halt the reporting flow immediately so incorrect results are not added to the patient\'s chart.',
          sports: 'If the scorekeeper registers a glaring referee error, raise an immediate objection to stop the official timer and investigate the call.',
          fandom: 'If the magical quill blots or tears the parchment, trigger a magical warning to stop the scroll from recording corrupt wizarding data.',
          ttrpg: 'If a player is caught using weighted dice, immediately call a foul to pause the game and verify the integrity of the board state.',
          cooking: 'If the sous chef spots a spoiled ingredient in the pan, sound the alarm immediately to stop that dish from being served to the guest.',
          millennial: 'If the network gateway returns a broken status code, trigger an immediate app error to alert the user that the feed is unavailable.',
          f1: 'If the engine telemetry detects a critical failure, immediately trigger a cockpit warning to abort the lap and return to the pits.',
          gaming: 'If the game detects a corrupt save file or hacked packet, trigger a connection error to prevent corrupt data from rendering.'
        }
      },
      {
        code: 'if(!data || !data.length){\n  listEl.textContent = \'No scores yet for this subject — be the first!\';\n  return;\n}',
        plain: 'If no score records are returned from the database, display a welcoming message inviting the player to be the first to set a record.',
        lenses: {
          medical: 'If the patient intake list is empty, display a notice letting the medical staff know there are currently no patients waiting to be seen.',
          sports: 'If the tournament bracket has no registered teams yet, display a flyer encouraging local clubs to sign up and start the season.',
          fandom: 'If the house scoreboard is completely empty at the start of term, display a prompt encouraging students to earn the first house points.',
          ttrpg: 'If the bounty board has no completed quests listed, show a message inviting your party to pick up the very first quest.',
          cooking: 'If the specials board has no dishes written on it yet, display a message letting diners know the first gourmet recipe is being prepped.',
          millennial: 'If the group chat has no comments or messages yet, show a placeholder prompt urging you to send the first meme to break the ice.',
          f1: 'If the qualifying timing sheet is blank at the start of the session, display a message waiting for the first car to leave pit lane.',
          gaming: 'If the competitive ladder has no ranked players yet, display a screen challenging you to play a match and claim the number one spot.'
        }
      },
      {
        code: 'listEl.innerHTML = data.map((row, i) => `\n  <div class="leaderboard-row">\n    <span class="rank">#\${i + 1}</span>\n    <span class="name">\${escHtml(row.session_name)}</span>\n    <span class="pts">\${parseInt(row.score, 10) || 0} pts</span>\n  </div>\n`).join(\'\');',
        plain: 'Convert the array of database score records into formatted HTML rows showing the rank number, player name, and their score.',
        lenses: {
          medical: 'Map the list of top patient outcomes to a waiting room screen displaying patient ranking, initials, and target recovery milestone.',
          sports: 'Convert the league statistics array into a stadium scoreboard displaying each athlete\'s rank, name, and total season points.',
          fandom: 'Transfigure the scroll of house achievements into a great hall banner showing each student\'s rank, name, and total points.',
          ttrpg: 'Scribe the adventurer guild records onto the parchment scroll, listing each hero\'s rank, name, and earned prestige points.',
          cooking: 'Format the chef rankings into a leaderboard poster for the restaurant wall, showing rank, chef name, and review score.',
          millennial: 'Map the trending profiles array into a live feed layout displaying rank, creator handle, and total follower count.',
          f1: 'Render the championship standings array onto the pitlane broadcast monitor displaying each driver\'s rank, three-letter code, and points.',
          gaming: 'Map the matchmaking rankings array into a lobby scoreboard showing each player\'s position rank, gamertag, and competitive rating.'
        }
      }
    ]
  },
  {
    id: 'click-decline-button',
    lang: 'javascript',
    title: 'clickDeclineButton()',
    summary: 'A Playwright interaction helper that iterates through candidate selectors to find and click a cookie decline/reject button.',
    segments: [
      {
        code: 'async function clickDeclineButton(page, selectors) {\n  for (const selector of selectors) {\n    const btn = await page.$(selector);\n    if (btn && await btn.isVisible()) {',
        plain: 'Iterate through a list of potential button selectors to find the first one that is present in the DOM and visible to the user.',
        lenses: {
          medical: 'Diagnostic triage: scan a sequence of diagnostic tests to find the first test that is active and returning clear clinical indicators.',
          sports: 'Playbook search: scan down the list of set plays to find the first play where the defense is out of position and the receiver is open.',
          fandom: 'Spell selection: browse your list of learned counter-spells until you find the first charm that is visible and active in your memory.',
          ttrpg: 'Action check: check your inventory for items, filtering for the first item that is actually usable in your current location.',
          cooking: 'Prep scanning: search your pantry shelves for ingredient substitutes until you find the first one that is fresh and ready to use.',
          millennial: 'Contact scrolling: browse down your group chat contact list to find the first friend who has a green online bubble visible.',
          f1: 'Tyre scanning: check your current tyre inventory for a set of dry-weather compounds that are visible and ready on the racks.',
          gaming: 'Target lock: cycle through nearby enemies to find the first hostile target that is in your line of sight and within range.'
        }
      },
      {
        code: '      await btn.click();\n      return true;\n    }\n  }\n  return false;\n}',
        plain: 'Click the visible button to trigger the rejection event and return true to indicate success, otherwise return false if no matching button is found.',
        lenses: {
          medical: 'Administer the targeted treatment to halt the symptom, marking the intake form as complete; otherwise report that no viable treatment was found.',
          sports: 'Execute the pass to the open player for a touchdown and record a successful play, or turn over the ball if no options exist.',
          fandom: 'Cast the selected spell to disarm the target and claim victory, or return empty-handed if no spells were cast.',
          ttrpg: 'Use the item to successfully disarm the trap and advance the party, or trigger a failure if no suitable gear is found in your pack.',
          cooking: 'Throw the ingredient into the pan to complete the dish and serve the customer, or cancel the order if the pantry is completely bare.',
          millennial: 'Tap the link to send a quick DM and get an immediate reply, or close the app in defeat if no one is online.',
          f1: 'Release the clutch to complete the pitstop and rejoin the track ahead, or abort the strategy if no suitable tyres are found.',
          gaming: 'Press the attack button to land a critical hit and clear the objective, or return failure if no targets are lockable.'
        }
      }
    ]
  },
  {
    id: 'detect-placebo-consent',
    lang: 'javascript',
    title: 'detectPlaceboConsent()',
    summary: 'The core placeholder/placebo cookie auditor that records cookies before and after clicking a rejection button to verify if user choices are ignored.',
    segments: [
      {
        code: 'async function detectPlaceboConsent(page, declineSelector) {\n  const beforeCookies = await page.context().cookies();\n  const beforeNames = beforeCookies.map(c => c.name);',
        plain: 'Fetch all currently set cookies in the browser context before any action is taken, and map their names into a lookup array.',
        lenses: {
          medical: 'Take a baseline patient blood sample and compile a list of all pre-existing antibodies present before administering any trial medication.',
          sports: 'Take a pre-match head count of all active players on the field and list their names on the official roster before kickoff.',
          fandom: 'Cast an auditing spell to reveal all active enchantments on a castle, cataloging their true names before performing any counter-curses.',
          ttrpg: 'Record your character sheet\'s active status conditions and inventory list before taking a short rest or choosing a combat action.',
          cooking: 'Audit the current prep table and write down every ingredient already open and out of the fridge before beginning the new recipe.',
          millennial: 'Take a screenshot of your current social media notification list to remember who is already following you before you post a controversial opinion.',
          f1: 'Log the initial telemetry data and tire wear status of all four tires before the car leaves the pit lane for its run.',
          gaming: 'Save a backup of your character\'s current inventory list and quest logs before talking to an untrusted NPC or merchant.'
        }
      },
      {
        code: '  await page.click(declineSelector);\n  await page.waitForTimeout(1000);',
        plain: 'Click the decline button to officially state that you reject tracking, then wait 1 second for any asynchronous network scripts to finish running.',
        lenses: {
          medical: 'Administer the patient\'s refusal of treatment forms, then wait in the observation room to see if the symptoms subside.',
          sports: 'Call a timeout to formally reject the referee\'s play ruling, then wait on the sideline while the replay booth reviews the footage.',
          fandom: 'Slam the heavy door to reject the dark wizard\'s offer, then wait under an invisibility cloak while the magical dust settles.',
          ttrpg: 'Formally refuse the shady merchant\'s deal, then wait in suspense while the DM rolls behind the screen to see how the guild responds.',
          cooking: 'Decline a delivery of substandard produce from the supplier, then wait at the back door for them to load the crate back onto their truck.',
          millennial: 'Double-tap to decline the suspicious event invite, then wait in silence for the group chat to notice your sudden absence.',
          f1: 'Reject the pit wall\'s recommendation to change tyres, then wait one full lap to see how the track temperature behaves.',
          gaming: 'Press the \'Decline\' button on the guild invite, then wait for the multiplayer lobby to refresh and update your status.'
        }
      },
      {
        code: '  const afterCookies = await page.context().cookies();\n  const placeboCookies = afterCookies.filter(c => !beforeNames.includes(c.name));\n  return placeboCookies.length > 0;\n}',
        plain: 'Re-fetch the active cookies and filter for any new ones that were set after declining, returning true if any tracking cookies were set despite our rejection.',
        lenses: {
          medical: 'Re-test the patient\'s blood sample; if any new unapproved toxins are found after they declined treatment, return true to report a placebo form violation.',
          sports: 'Re-count the players on the field; if new un-rostered players are found playing after you formally rejected them, report a roster violation.',
          fandom: 'Re-scan the castle for new curses; if any new tracking charms appeared after you cast a blocking spell, return true to report a dark magic breach.',
          ttrpg: 'Re-check your character sheet; if new hostile curses or tracking marks were added after you rolled a successful save, return true to flag a cheating DM.',
          cooking: 'Re-inspect the prep table; if any new unapproved allergens were opened after the chef explicitly banned them, return true to report a kitchen violation.',
          millennial: 'Re-examine your follower list; if new tracking bots appear on your feed after you blocked them, return true to report a privacy violation.',
          f1: 'Re-analyze the telemetry; if any new unauthorized engine adjustments were made after the driver rejected them, return true to flag a paddock rule breach.',
          gaming: 'Re-inspect your inventory; if new tracking tracking devices or debuffs appeared after you declined the quest, return true to flag a security exploit.'
        }
      }
    ]
  },
  {
    id: 'list-comprehension-python',
    lang: 'python',
    title: 'double_positives(numbers)',
    summary: 'A compact Python list comprehension that filters positive values and doubles them in a single expressive line.',
    segments: [
      {
        code: 'def double_positives(numbers):',
        plain: 'Define a function named double_positives that accepts a list of numbers to process.',
        lenses: {
          medical: 'Open a diagnostic protocol that takes a batch of incoming lab metrics for evaluation.',
          sports: 'Set up a stat calculation that accepts a player\'s game-by-game scoring history.',
          fandom: 'Announce a potion recipe that takes a vial of collected ingredients.',
          ttrpg: 'Establish a party spell that processes a list of encounter roll results.',
          cooking: 'Prepare a prep station routine that receives a crate of raw kitchen produce.',
          millennial: 'Open a group chat survey that takes a list of member ratings.',
          f1: 'Fire up a pit wall telemetry session that receives a driver\'s stint lap times.',
          gaming: 'Trigger a loot routine that receives a collection of item drop scores.'
        }
      },
      {
        code: '    return [',
        plain: 'Start building a new list container to hold all the resulting transformed values.',
        lenses: {
          medical: 'Prepare a new clean medical chart folder to hold the processed clinical findings.',
          sports: 'Clear a new column on the scoreboard to record the adjusted point totals.',
          fandom: 'Place a new parchment scroll on the desk to write down the refined enchantments.',
          ttrpg: 'Open a fresh combat log sheet to tally the total effective attack damage.',
          cooking: 'Line a fresh serving platter to arrange the finished dish portions.',
          millennial: 'Create a new highlight reel folder to store the curated vacation clips.',
          f1: 'Prepare a fresh timing sheet on the pit wall monitor for calculated lap deltas.',
          gaming: 'Open a new inventory bag slot to hold the upgraded gear items.'
        }
      },
      {
        code: '        n * 2',
        plain: 'Apply the transformation rule: double the magnitude of every item that passes through.',
        lenses: {
          medical: 'Apply a double-dosage multiplier to enhance the therapeutic potency of the compound.',
          sports: 'Apply the double-points bonus to double the value of each scoring play.',
          fandom: 'Cast a doubling charm to clone the power level of each magical artifact.',
          ttrpg: 'Apply critical hit damage to double the impact of each successful strike.',
          cooking: 'Double the spice measure to intensify the flavor profile of each batch.',
          millennial: 'Double-tap to amplify the aesthetic clout of every tagged post.',
          f1: 'Engage overtake mode to double the energy discharge down the main straight.',
          gaming: 'Apply a double-EXP booster to double the value of every experience drop.'
        }
      },
      {
        code: '        for n in numbers',
        plain: 'Walk through the incoming collection item by item, inspecting each value in sequence.',
        lenses: {
          medical: 'Examine each patient chart one by one down the admission queue.',
          sports: 'Review each play from the game tape in chronological sequence.',
          fandom: 'Scan each ancient rune in the spellbook from top to bottom.',
          ttrpg: 'Check each die result on the table one player at a time.',
          cooking: 'Inspect each piece of produce on the prep table individually.',
          millennial: 'Scroll through every notification in your inbox line by line.',
          f1: 'Step through every sector time from the session log lap by lap.',
          gaming: 'Scan every loot crate dropped during the raid one by one.'
        }
      },
      {
        code: '        if n > 0',
        plain: 'Filter out non-positive values, allowing only strictly positive items to pass through.',
        lenses: {
          medical: 'Isolate only positive diagnostic results, discarding negative or inconclusive findings.',
          sports: 'Keep only scoring drives, waving off penalties and incomplete attempts.',
          fandom: 'Select only light magic charms, discarding dark curses or neutral incantations.',
          ttrpg: 'Count only effective damage rolls, ignoring completely blocked or absorbed hits.',
          cooking: 'Select only ripe, high-grade produce, setting aside spoiled or underripe items.',
          millennial: 'Keep only high-vibe messages, ignoring spam or negative comments.',
          f1: 'Include only clean flying laps, discarding pit entry or yellow-flag laps.',
          gaming: 'Keep only rare equipment drops, discarding junk items and empty crates.'
        }
      }
    ]
  },
  {
    id: 'dict-get-fallback-python',
    lang: 'python',
    title: 'get_user_role(profiles, user_id)',
    summary: 'Safely retrieve a user\'s role from a dictionary using .get() with a default fallback to avoid KeyErrors.',
    segments: [
      {
        code: 'def get_user_role(profiles, user_id):',
        plain: 'Define a function named get_user_role that takes a collection of user profiles and a target user ID.',
        lenses: {
          medical: 'Establish an access protocol that receives a patient registry and a patient record number.',
          sports: 'Set up a roster query that takes the team database and a player jersey number.',
          fandom: 'Declare a House lookup spell that takes the student directory and a wizard\'s name.',
          ttrpg: 'Define a guild registry check that takes the adventurer roster and a character name.',
          cooking: 'Open a pantry inventory check that takes the ingredient list and an item tag.',
          millennial: 'Create a group chat status check that takes the member list and a handle.',
          f1: 'Set up a driver status inquiry that takes the paddock directory and a car number.',
          gaming: 'Establish a player rank query that takes the guild roster and a player ID.'
        }
      },
      {
        code: '    if not isinstance(profiles, dict):',
        plain: 'Verify that the provided profiles parameter is a valid structured mapping before proceeding.',
        lenses: {
          medical: 'Confirm that the incoming record cabinet is a certified medical database rather than an unverified file.',
          sports: 'Ensure the official roster binder is present and formatted correctly before checking player entries.',
          fandom: 'Verify that the magical directory scroll is authentic before reading student credentials.',
          ttrpg: 'Check that the guild master\'s ledger is properly bound before looking up character stats.',
          cooking: 'Verify that the pantry catalog is an active stock list before searching for ingredients.',
          millennial: 'Check that the contact list is synced properly before searching for a friend\'s profile.',
          f1: 'Confirm that the timing system feed is live before requesting car telemetry.',
          gaming: 'Verify that the server database is connected before querying player accounts.'
        }
      },
      {
        code: '        return \'guest\'',
        plain: 'If the catalog structure is invalid, immediately fall back to a safe default visitor status.',
        lenses: {
          medical: 'If the registry is unverified, assign temporary outpatient visitor status for safety.',
          sports: 'If the roster binder is missing, list the entry as an unassigned spectator.',
          fandom: 'If the scroll is unreadable, treat the newcomer as an unclassified visitor.',
          ttrpg: 'If the ledger is corrupted, register the traveler as an unaffiliated wanderer.',
          cooking: 'If the catalog is missing, label the ingredient as an unclassified item.',
          millennial: 'If the list won\'t load, tag the user with a default lurker badge.',
          f1: 'If the feed is offline, classify the entry as an unverified pit pass holder.',
          gaming: 'If the server fails, assign a default guest avatar status.'
        }
      },
      {
        code: '    user_data = profiles.get(user_id, {})',
        plain: 'Look up the specific user record by ID, falling back to an empty record if the user isn\'t found.',
        lenses: {
          medical: 'Search the database for the patient ID, retrieving a blank chart if no prior history exists.',
          sports: 'Search the roster for the jersey number, returning an empty card if the player is unlisted.',
          fandom: 'Search the directory for the wizard\'s name, opening a blank parchment if unrecorded.',
          ttrpg: 'Search the guild ledger for the character, pulling a blank sheet if they\'re a newcomer.',
          cooking: 'Check the catalog for the item tag, returning an empty bin card if it\'s unlisted.',
          millennial: 'Search the member list for the handle, returning a blank card if they haven\'t joined.',
          f1: 'Check the paddock list for the car number, returning an empty profile if unassigned.',
          gaming: 'Query the guild roster for the player ID, returning a default profile if unregistered.'
        }
      },
      {
        code: '    return user_data.get(\'role\', \'guest\')',
        plain: 'Extract the assigned role property from the record, defaulting to guest if no specific role is stored.',
        lenses: {
          medical: 'Retrieve the recorded privilege level from the patient file, defaulting to standard visitor if unlisted.',
          sports: 'Extract the designated squad role from the card, defaulting to bench reserve if unspecified.',
          fandom: 'Read the assigned House title from the parchment, defaulting to visitor status if unranked.',
          ttrpg: 'Read the rank title from the character sheet, defaulting to novice adventurer if unassigned.',
          cooking: 'Extract the storage shelf assignment, defaulting to general pantry if unclassified.',
          millennial: 'Retrieve the custom role badge, defaulting to spectator status if unassigned.',
          f1: 'Read the team role credential from the profile, defaulting to guest garage pass if unlisted.',
          gaming: 'Extract the guild rank title, defaulting to visitor status if unassigned.'
        }
      }
    ]
  },
  {
    id: 'try-except-block-python',
    lang: 'python',
    title: 'parse_payload(raw_data)',
    summary: 'Safely parse JSON data with exception handling, returning a default dictionary if decoding fails.',
    segments: [
      {
        code: 'def parse_payload(raw_data):',
        plain: 'Define a function named parse_payload that receives raw unparsed incoming data.',
        lenses: {
          medical: 'Establish an intake protocol that receives an unverified batch of incoming lab transmissions.',
          sports: 'Set up a statistics ingest route that receives raw game logs from an external stadium feed.',
          fandom: 'Declare a decryption spell that takes an encoded message delivered by owl post.',
          ttrpg: 'Define a deciphering ritual that receives an ancient cryptic inscription found in a dungeon.',
          cooking: 'Set up an ingredient inspection routine that takes an unverified shipment crate at the back door.',
          millennial: 'Create an unboxing routine that receives a raw encrypted file link in the group chat.',
          f1: 'Set up a telemetry ingest routine that receives raw radio telemetry bursts from the car.',
          gaming: 'Establish a network packet processor that receives raw game data from the server.'
        }
      },
      {
        code: '    try:',
        plain: 'Attempt the primary risky operation in a protected block that catches potential processing errors.',
        lenses: {
          medical: 'Proceed with high-precision lab analysis inside a sterile controlled environment.',
          sports: 'Process the raw statistical feed through the main automated engine with safety flags engaged.',
          fandom: 'Cast the complex unbinding spell inside a protective magical ward.',
          ttrpg: 'Attempt to translate the ancient runes while maintaining a protective magical shield.',
          cooking: 'Unpack and test the fragile shipment under strict kitchen inspection standards.',
          millennial: 'Open the mysterious file link inside a protected preview sandbox.',
          f1: 'Decode the incoming telemetry stream through the main pit wall decoder with error handling active.',
          gaming: 'Unpack the raw network packet inside a protected buffer stream.'
        }
      },
      {
        code: '        return json.loads(raw_data)',
        plain: 'Parse the raw formatted string into a structured dictionary and hand back the parsed result.',
        lenses: {
          medical: 'Translate the raw signals into a fully structured patient diagnostic summary.',
          sports: 'Convert the raw game log into a organized box score table.',
          fandom: 'Decipher the encoded owl message into a clear readable wizard parchment.',
          ttrpg: 'Translate the cryptic runes into a clear adventurer quest map.',
          cooking: 'Unpack the shipment into an organized pantry inventory list.',
          millennial: 'Extract the raw link into a clean formatted media card.',
          f1: 'Decode the raw radio signal into clear live lap speed telemetry.',
          gaming: 'Parse the raw server bytes into a structured player inventory list.'
        }
      },
      {
        code: '    except (ValueError, TypeError):',
        plain: 'Catch decoding or type mismatch errors if the incoming data format is corrupted or unexpected.',
        lenses: {
          medical: 'Intercept signal corruption or invalid medical sensor readouts before they affect clinical records.',
          sports: 'Catch transmission dropouts or garbled score entries before they corrupt team statistics.',
          fandom: 'Intercept magical interference or scrambled rune letters before the spell misfires.',
          ttrpg: 'Detect magical traps or damaged rune carvings before the translation ritual fails.',
          cooking: 'Identify damaged packaging or missing ingredient labels before items reach the kitchen line.',
          millennial: 'Catch broken links or corrupted media downloads before they crash your feed.',
          f1: 'Detect radio interference or dropped telemetry packets before they distort race strategy.',
          gaming: 'Intercept corrupted data packets or missing payload headers before they crash the game client.'
        }
      },
      {
        code: '        return {\'status\': \'error\', \'data\': None}',
        plain: 'Return a safe fallback structure indicating an error state without crashing the program.',
        lenses: {
          medical: 'File an error status report with null diagnostic data to safely alert the attending physician.',
          sports: 'Post an incomplete feed alert on the scoreboard with empty player metrics.',
          fandom: 'Send back a fizzled-spell scroll with empty message fields to notify the caster.',
          ttrpg: 'Hand the party a unreadable scroll warning while preserving character safety.',
          cooking: 'Mark the crate as rejected stock and log an empty inventory entry for the chef.',
          millennial: 'Display an error card with null media content so the chat timeline keeps scrolling.',
          f1: 'Display a telemetry loss warning on the pit wall dashboard with empty data channels.',
          gaming: 'Return a connection warning packet with empty inventory slots so gameplay continues smoothly.'
        }
      }
    ]
  },
  {
    id: 'debounce-js',
    lang: 'javascript',
    title: 'debounce(func, wait)',
    summary: 'Delay execution until user activity pauses, with a flush method to force immediate execution.',
    segments: [
      {
        code: 'function debounce(func, wait) {\n  let timeout, pendingArgs, pendingContext;',
        plain: 'Define a debouncer that accepts a target action and delay time, holding state variables for pending calls.',
        lenses: {
          medical: 'Establish a prescription delay protocol that buffers rapid doctor requests until dosage settles.',
          sports: 'Set up a whistle delay rule that holds referee calls until rapid player scuffles stabilize.',
          fandom: 'Cast a delayed incantation ward that holds spell energy until the wand movement stops shaking.',
          ttrpg: 'Establish a reaction queue rule that holds monster turns until all simultaneous player actions resolve.',
          cooking: 'Set up an order fire delay that holds kitchen tickets until the diner finishes ordering.',
          millennial: 'Create a text draft buffer that holds outgoing messages until you stop typing rapidly.',
          f1: 'Set up a radio transmission buffer that holds driver messages until engine noise dies down.',
          gaming: 'Establish an ability cooldown queue that holds rapid key presses until the input window closes.'
        }
      },
      {
        code: '  const debounced = function(...args) {\n    pendingContext = this;\n    pendingArgs = args;',
        plain: 'When the wrapped function is called, store the latest invocation context and arguments.',
        lenses: {
          medical: 'When a new request arrives, update the patient chart with the latest prescription dosage and attending notes.',
          sports: 'When a new play call comes in, update the clipboard with the latest tactical positions and player personnel.',
          fandom: 'When the wand moves, capture the latest spell target and magical intensity parameters.',
          ttrpg: 'When a action is declared, record the active character\'s target and die modifier values.',
          cooking: 'When the waiter updates the table, record the latest dish modifications and special requests.',
          millennial: 'When a new key is pressed, store the updated text draft and current group chat target.',
          f1: 'When the driver speaks, store the latest lap delta and tire state radio notes.',
          gaming: 'When a command is pressed, store the latest target location and skill parameter choices.'
        }
      },
      {
        code: '    clearTimeout(timeout);\n    timeout = setTimeout(() => {\n      func.apply(pendingContext, pendingArgs);\n      timeout = null;\n    }, wait);',
        plain: 'Reset any existing timer and schedule the action to execute after the specified quiet period.',
        lenses: {
          medical: 'Cancel the previous timer and set a new waiting countdown; execute the order once the patient stabilizes.',
          sports: 'Reset the play clock and restart the countdown; blow the whistle once the field settles down.',
          fandom: 'Quell the building spell charge and restart the timer; release the magic once the wand becomes steady.',
          ttrpg: 'Reset the initiative timer and restart the countdown; resolve the turn once all players pause.',
          cooking: 'Hold the order ticket and reset the timer; fire the dish to the kitchen once the table stops ordering.',
          millennial: 'Cancel the send timer and reset the countdown; post the message once you stop editing.',
          f1: 'Reset the radio delay timer; transmit the clear voice message once engine noise drops below threshold.',
          gaming: 'Reset the cast bar countdown; execute the ability once button mash pauses.'
        }
      },
      {
        code: '  debounced.flush = () => {\n    if (!timeout) return;',
        plain: 'Provide an emergency flush method that checks if an action is currently waiting in the queue.',
        lenses: {
          medical: 'Provide a STAT override control that checks if an urgent medical order is pending in queue.',
          sports: 'Provide an instant whistle option that checks if a play call is waiting on clock expiration.',
          fandom: 'Provide a instant charm release that checks if spell energy is waiting inside the wand.',
          ttrpg: 'Provide a quick-draw feat trigger that checks if an action is held in reserve.',
          cooking: 'Provide a rush order bell that checks if a dish ticket is holding in the queue.',
          millennial: 'Provide a send-now button that checks if a text draft is waiting on the auto-send timer.',
          f1: 'Provide an urgent pit button that checks if a radio message is holding in buffer.',
          gaming: 'Provide a priority queue trigger that checks if an ability cast is buffering.'
        }
      },
      {
        code: '    clearTimeout(timeout);\n    timeout = null;\n    func.apply(pendingContext, pendingArgs);',
        plain: 'Cancel the pending delay timer immediately and execute the saved action right away.',
        lenses: {
          medical: 'Cancel the delay timer instantly and deliver the pending medication order without waiting.',
          sports: 'Cancel the play clock immediately and signal the official call on the field right now.',
          fandom: 'Cancel the charge timer and release the stored magical charm instantly.',
          ttrpg: 'Cancel the initiative delay and resolve the held character action immediately.',
          cooking: 'Cancel the order delay and fire the ticket to the line instantly.',
          millennial: 'Bypass the send countdown and dispatch the pending text draft immediately.',
          f1: 'Cancel the radio buffer timer and blast the driver audio to the pit wall immediately.',
          gaming: 'Bypass the cast timer and unleash the buffered ability instantly.'
        }
      },
      {
        code: '  };\n  return debounced;\n}',
        plain: 'Return the complete debounced wrapper function equipped with timer management and flush capability.',
        lenses: {
          medical: 'Hand back the completed intake protocol ready to protect patient orders with timer and STAT controls.',
          sports: 'Hand back the official play call manager equipped with clock delays and instant whistle controls.',
          fandom: 'Hand back the stabilized wand enchantment ready to control spell release timing.',
          ttrpg: 'Hand back the action queue manager equipped with timing buffers and quick-draw overrides.',
          cooking: 'Hand back the ticket timing system equipped with order pauses and rush bells.',
          millennial: 'Hand back the chat draft controller equipped with auto-pause and instant send controls.',
          f1: 'Hand back the radio buffer pipeline ready to streamline pit wall communications.',
          gaming: 'Hand back the input buffer controller equipped with cooldown smoothing and priority triggers.'
        }
      }
    ]
  },
  {
    id: 'leaderboard-guard-js',
    lang: 'javascript',
    title: 'fetchAndRenderLeaderboard() — generation guard',
    summary: 'Prevent race conditions when switching subjects quickly by guarding async responses with a request generation counter.',
    segments: [
      {
        code: 'async function fetchAndRenderLeaderboard() {\n  const requestGeneration = ++leaderboardRequestGeneration;\n  const requestedSubject = leaderboardSubject;',
        plain: 'Increment the global request counter and capture current request generation and subject key snapshots.',
        lenses: {
          medical: 'Increment the hospital dispatch sequence and log exact timestamps and target ward identifiers.',
          sports: 'Increment the stadium scoreboard sequence number and record current play session keys.',
          fandom: 'Advance the House owl post sequence counter and note the exact destination parchment and house seal.',
          ttrpg: 'Advance the guild quest contract tracker and note the active dungeon level and party token.',
          cooking: 'Increment the kitchen order ticket sequence and note the table number and course seat.',
          millennial: 'Increment the story post upload sequence and save the target channel and draft timestamp.',
          f1: 'Advance the pit wall telemetry fetch counter and lock in current stint number and tire compound key.',
          gaming: 'Increment the match server query counter and capture active map zone and player session IDs.'
        }
      },
      {
        code: '  listEl.textContent = \'Loading…\';\n  listEl.className = \'leaderboard-state loading\';',
        plain: 'Update the user interface to display an active loading state while the network request is pending.',
        lenses: {
          medical: 'Display a processing badge on the clinic status board while patient charts are being retrieved.',
          sports: 'Display a checking-replay message on the stadium jumbotron while scores update.',
          fandom: 'Illuminate a shimmering orb on the Great Hall board while owl messages arrive.',
          ttrpg: 'Display a swirling scrying pool visual while the DM retrieves monster standings.',
          cooking: 'Flip the pass sign to kitchen working while orders cook on the line.',
          millennial: 'Show a pulsing loading spinner on your feed while stories sync from the server.',
          f1: 'Display a telemetry syncing indicator on the pit wall monitor during data transfer.',
          gaming: 'Show a fetching standings overlay on the scoreboard while match statistics sync.'
        }
      },
      {
        code: '  const { data, error } = await supabaseClient\n    .from(\'leaderboard\')\n    .select(\'session_name, score\')\n    .eq(\'subject\', requestedSubject);',
        plain: 'Fetch the top score records from the remote database asynchronously for the requested subject.',
        lenses: {
          medical: 'Query the central medical database for patient recovery scores under the active specialty department.',
          sports: 'Fetch the official season leader metrics from the league server for the selected sport.',
          fandom: 'Retrieve the top house point records from the central magical archive for the chosen house.',
          ttrpg: 'Query the guild master\'s remote vault for top adventurer honor scores in the chosen realm.',
          cooking: 'Fetch top recipe rating scores from the culinary database for the selected menu category.',
          millennial: 'Query the cloud database for top trending post scores in the active interest group.',
          f1: 'Fetch fast lap leaderboard records from the central timing server for the selected circuit.',
          gaming: 'Query the global ladder database for top player rankings in the active match mode.'
        }
      },
      {
        code: '  if (requestGeneration !== leaderboardRequestGeneration || requestedSubject !== leaderboardSubject) return;',
        plain: 'Check if a newer request was started while waiting; if so, abort to ignore stale outdated data.',
        lenses: {
          medical: 'Check if a newer patient transfer request was dispatched; if so, discard stale incoming charts immediately.',
          sports: 'Check if a newer play review was initiated; if so, discard outdated score updates to prevent confusion.',
          fandom: 'Check if a newer owl message was dispatched; if so, ignore old incoming spell updates.',
          ttrpg: 'Check if the party moved to a new dungeon level; if so, ignore old monster scrying results.',
          cooking: 'Check if the guest modified their order; if so, toss outdated kitchen tickets before cooking.',
          millennial: 'Check if you switched channels while loading; if so, ignore old feed responses silently.',
          f1: 'Check if a newer pit strategy call was issued; if so, drop outdated telemetry streams immediately.',
          gaming: 'Check if the player switched match lobbies; if so, drop outdated rank responses instantly.'
        }
      },
      {
        code: '  renderLeaderboardRows(listEl, data);\n}',
        plain: 'Render the fresh, verified score data into the display board once confirmed current.',
        lenses: {
          medical: 'Post the verified patient rankings onto the clinic department whiteboard.',
          sports: 'Update the stadium jumbotron with verified top scorer standings.',
          fandom: 'Display the confirmed house points on the Great Hall hourglass standings board.',
          ttrpg: 'Write the verified adventurer rankings onto the tavern guild board.',
          cooking: 'Display the top rated dishes on the restaurant specials chalkboard.',
          millennial: 'Publish the updated leader rankings to your profile feed.',
          f1: 'Display the live driver standings on the pit wall main screen.',
          gaming: 'Populate the verified top player rankings onto the leader HUD overlay.'
        }
      }
    ]
  },
  {
    id: 'tally-scores-python',
    lang: 'python',
    title: 'tally_scores(rounds)',
    summary: 'A tiny Python function that walks a list, keeps only what qualifies, and adds it up — loop, condition, and accumulator in six lines.',
    segments: [
      {
        code: 'def tally_scores(rounds):',
        plain: 'Define a function named tally_scores that takes one input: a list of round scores.',
        lenses: {
          medical: 'Open a new chart review: the reviewer is handed one stack of visit records to work through.',
          sports: 'The stats crew sets up for the game: they\'re handed the full play-by-play sheet to total up.',
          fandom: 'The Sorting begins: the judge is handed the complete scroll of House point awards for the term.',
          ttrpg: 'The DM opens the session ledger: one list of every roll made tonight, ready for tallying.',
          cooking: 'The head chef starts the till count: handed the full stack of the night\'s order tickets.',
          millennial: 'You open the group expenses app: one shared list of everything people claim they paid for.',
          f1: 'The pit wall opens the stint report: every lap time from the race, ready to be analyzed.',
          gaming: 'The post-match screen loads: the full match log is handed over for score calculation.'
        }
      },
      {
        code: '    total = 0',
        plain: 'Start an accumulator at zero — this variable will collect the running sum as we go.',
        lenses: {
          medical: 'The tally sheet starts blank: zero confirmed cases before any record is reviewed.',
          sports: 'The scoreboard is reset to 0–0 before the first play is counted.',
          fandom: 'Every House hourglass starts empty — no points until the first award is read out.',
          ttrpg: 'The damage counter starts at zero before any dice are added up.',
          cooking: 'The till starts empty: not a single ticket rung up yet.',
          millennial: 'The running total in the app starts at $0.00 before any receipt is added.',
          f1: 'The stopwatch reads zero before the first lap is clocked.',
          gaming: 'Your score starts at 0 the moment the match begins.'
        }
      },
      {
        code: '    for score in rounds:',
        plain: 'Loop through the list: each pass, one score from rounds is placed in the variable score.',
        lenses: {
          medical: 'The reviewer works the stack one chart at a time — each pass, the next record is on the desk.',
          sports: 'The crew replays the game one play at a time — each review handles exactly one play.',
          fandom: 'The judge reads the scroll one award at a time, calling each entry out in turn.',
          ttrpg: 'The DM picks up each die result in order — one roll considered per pass around the table.',
          cooking: 'The chef flips through the tickets one order at a time.',
          millennial: 'You scroll the expense list one receipt at a time, top to bottom.',
          f1: 'The engineer steps through the telemetry lap by lap — one lap on screen at a time.',
          gaming: 'The results screen ticks through the match log one event at a time.'
        }
      },
      {
        code: '        if score > 0:',
        plain: 'A filter inside the loop: only positive scores qualify; anything else is skipped.',
        lenses: {
          medical: 'Screening criteria: only records that meet the threshold count — the rest are set aside.',
          sports: 'Only completed plays make the stat sheet; broken plays are waved off.',
          fandom: 'Only points *awarded* go in the hourglass — deductions are handled by a different ledger.',
          ttrpg: 'Only hits count toward damage; misses are dropped from the tally.',
          cooking: 'Only paid tickets ring the till; comped orders are skipped.',
          millennial: 'Only receipts with an actual charge count — $0 pending entries get scrolled past.',
          f1: 'Only clean laps count for the average; in-laps and out-laps are excluded.',
          gaming: 'Only scoring events add points; neutral events scroll by without effect.'
        }
      },
      {
        code: '            total += score',
        plain: 'Add the qualifying score onto the running total — the accumulator grows as the loop runs.',
        lenses: {
          medical: 'Each qualifying case adds one tick to the tally sheet.',
          sports: 'Each counted play\'s yardage is added to the team total.',
          fandom: 'Each award pours its points into the House hourglass, sand piling up.',
          ttrpg: 'Each hit\'s damage is stacked onto the total — the monster\'s HP dwindles accordingly.',
          cooking: 'Each paid ticket\'s amount is rung into the till, the drawer total climbing.',
          millennial: 'Each valid receipt bumps the running total everyone will split.',
          f1: 'Each clean lap\'s time feeds the cumulative stint figure.',
          gaming: 'Each scoring event adds its points — the score counter climbs on screen.'
        }
      },
      {
        code: '    return total',
        plain: 'After the loop finishes, hand the final sum back to whoever called the function.',
        lenses: {
          medical: 'The review is complete: the final case count is filed back to the requesting physician.',
          sports: 'The final stat line is handed to the broadcast booth.',
          fandom: 'The final House totals are announced to the Great Hall.',
          ttrpg: 'The DM declares the total damage dealt this round.',
          cooking: 'The chef reports the night\'s takings to the owner.',
          millennial: 'The app posts the final split for everyone to see.',
          f1: 'The stint analysis lands in the race engineer\'s hands for the next call.',
          gaming: 'The final score flashes up on the results screen.'
        }
      }
    ]
  }
];
