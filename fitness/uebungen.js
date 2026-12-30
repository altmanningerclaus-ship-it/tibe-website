/* Geräte zum Anhaken: [id, Name, kurzer Hinweis] */
const GERAETE = [
  { t: 'Kraft', l: [
    ['theraband', 'Theraband', 'flaches Gummiband'], ['tube', 'Widerstandsband mit Griffen', 'Tube, Expander'], ['loop', 'Miniband', 'kurze Gummischlaufe'],
    ['hantel', 'Kleine Hanteln', '1 bis 10 kg'], ['kettlebell', 'Kettlebell', 'Kugelhantel'], ['medball', 'Medizinball', 'oder Slamball'], ['manschette', 'Gewichtsmanschetten', 'für Fuß oder Hand']] },
  { t: 'Ziehen und Stützen', l: [
    ['klimmzug', 'Klimmzugstange', 'Türrahmen oder Wand'], ['schlinge', 'Schlingentrainer', 'z. B. TRX'], ['ringe', 'Turnringe', ''], ['griffe', 'Liegestützgriffe', ''], ['barren', 'Dip-Barren', 'oder hohe Parallettes']] },
  { t: 'Ausdauer', l: [
    ['stepper', 'Stepper', 'Mini- oder Swing-Stepper'], ['stepbrett', 'Step-Brett', 'Aerobic-Stepper'], ['seil', 'Springseil', ''], ['rad', 'Heimtrainer', 'Ergometer, Rollentrainer'], ['cross', 'Crosstrainer', ''], ['ruder', 'Rudergerät', ''], ['laufband', 'Laufband', ''], ['trampolin', 'Mini-Trampolin', ''], ['hula', 'Hula-Hoop-Reifen', '']] },
  { t: 'Rumpf und Balance', l: [
    ['ball', 'Gymnastikball', '55 bis 75 cm'], ['rad2', 'Bauchroller', 'Ab-Wheel'], ['pad', 'Balance-Pad', 'oder Wackelbrett'], ['gleiter', 'Gleitscheiben', 'Sliders'], ['rolle', 'Faszienrolle', '']] },
  { t: 'Aus dem Haushalt', l: [
    ['stuhl', 'Stabiler Stuhl', 'kippsicher'], ['stufe', 'Treppe oder Stufe', ''], ['tisch', 'Stabiler Tisch', 'hält dein Gewicht'], ['flaschen', 'Wasserflaschen', 'als Mini-Hanteln'], ['rucksack', 'Rucksack', 'mit Büchern gefüllt'], ['handtuch', 'Handtuch', 'auf glattem Boden']] },
];
const GNAME = Object.fromEntries(GERAETE.flatMap(g => g.l.map(x => [x[0], x[1]])));

/* Übungen: id, Name, Muster, Stufe 1–3, Gerät(e, eines genügt), Figur, Handgerät, Merkmale, Anleitung
   Muster: bein, hinten, druck, zug, rumpf, kardio, geraet (Ausdauergerät am Stück), warm, dehn
   Merkmale: s = Seitenwechsel, j = Sprung/laut, K/R/S/H = belastet Knie/Rücken/Schulter/Handgelenk */
const UEB = [
  // Beine
  ['kniebeuge','Kniebeuge','bein',1,'','squat','','','Füße schulterbreit. Gesäß nach hinten unten, als würdest du dich setzen. Knie zeigen über die Zehen.'],
  ['stuhlaufstehen','Aufstehen vom Stuhl','bein',1,'stuhl','squat','chair','','Setz dich langsam bis kurz über die Sitzfläche. Ohne Schwung wieder hochdrücken.'],
  ['ausfall','Ausfallschritt rückwärts','bein',2,'','lunge','','K','Großer Schritt zurück, hinteres Knie Richtung Boden. Über die vordere Ferse hoch, dann Seite wechseln.'],
  ['wandsitz','Wandsitzen','bein',1,'','wallsit','','K','Rücken an die Wand, Oberschenkel fast waagrecht. Ruhig weiteratmen.'],
  ['sprungbeuge','Sprungkniebeuge','bein',3,'','jumpsq','','jK','Tief gehen, kräftig abspringen, weich über den Vorfuß landen.'],
  ['bandbeuge','Kniebeuge mit Band','bein',1,'theraband,tube','goblet','band','','Auf das Band stellen, Enden auf Schulterhöhe halten. Langsam runter, zügig hoch.'],
  ['hantelbeuge','Kniebeuge mit Hantel','bein',1,'hantel,flaschen','goblet','db','','Gewicht dicht vor der Brust. Oberkörper bleibt aufrecht.'],
  ['kbbeuge','Kniebeuge mit Kettlebell','bein',2,'kettlebell','goblet','kb','','Kettlebell am Griff vor der Brust halten. Ellbogen gehen zwischen die Knie.'],
  ['packbeuge','Kniebeuge mit Rucksack','bein',2,'rucksack','squat','pack','','Rucksack eng schnallen. Tief beugen, Brust bleibt offen.'],
  ['hantelausfall','Ausfallschritt mit Hanteln','bein',2,'hantel','lunge','db','K','Hanteln hängen seitlich. Kontrolliert zurücksteigen und wieder aufrichten.'],
  ['aufsteigen','Aufsteigen auf die Stufe','bein',1,'stepbrett,stufe','stepup','','','Ganzen Fuß aufsetzen, über die Ferse hochdrücken, langsam absteigen. Nach der Hälfte das Bein wechseln.','s'],
  ['seitband','Seitschritte mit Miniband','bein',1,'loop','sidestep','','','Band über den Knien, leicht in die Hocke. Kleine Schritte, Spannung nie verlieren.'],
  ['ballwand','Kniebeuge mit Ball an der Wand','bein',1,'ball','ballwall','','','Ball zwischen unteren Rücken und Wand. Beim Beugen rollt er mit nach oben.'],
  ['gleitausfall','Gleitender Ausfallschritt','bein',2,'gleiter,handtuch','lunge','glide','K','Hinterer Fuß auf der Scheibe. Langsam zurückgleiten, mit dem vorderen Bein zurückziehen.'],
  ['waden','Wadenheben','bein',1,'','calf','','','Langsam auf die Zehenspitzen, oben eine Sekunde halten, langsam senken.'],
  // Körperrückseite
  ['bruecke','Schulterbrücke','hinten',1,'','bridge','','','Fersen in den Boden, Hüfte heben, Gesäß oben fest anspannen.'],
  ['loopbruecke','Schulterbrücke mit Miniband','hinten',1,'loop','bridge','loop','','Band über den Knien. Oben die Knie leicht nach außen drücken.'],
  ['kickback','Beinheben im Vierfüßler','hinten',1,'','donkey','','','Gebeugtes Bein nach oben drücken, unterer Rücken bleibt ruhig. Nach der Hälfte die Seite wechseln.','s'],
  ['mankick','Beinheben mit Manschette','hinten',2,'manschette','donkey','ankle','','Bein langsam nach oben führen, ohne ins Hohlkreuz zu fallen. Nach der Hälfte Seite wechseln.','s'],
  ['hantelkreuz','Kreuzheben mit Hanteln','hinten',2,'hantel','hinge','db','R','Knie leicht gebeugt, Hüfte weit nach hinten, Rücken gerade. Hanteln nah am Bein führen.'],
  ['bandkreuz','Kreuzheben mit Band','hinten',1,'theraband,tube','hinge','band','R','Auf dem Band stehen. Hüfte zurück, mit geradem Rücken aufrichten.'],
  ['swing','Kettlebell-Schwung','hinten',2,'kettlebell','swing','kb','R','Der Schwung kommt aus der Hüfte, die Arme führen nur. Höchstens bis Schulterhöhe.'],
  ['ballcurl','Beinbeugen mit Ball','hinten',2,'ball','ballcurl','','','Fersen auf den Ball, Hüfte oben halten. Ball heranziehen und langsam wegrollen.'],
  ['guterm','Hüftbeuge ohne Gewicht','hinten',1,'','hinge','','','Hüfte nach hinten schieben, Rücken lang lassen, bis es hinten im Bein zieht. Aufrichten.'],
  // Drücken
  ['knieliege','Liegestütz auf den Knien','druck',1,'','kneepush','','SH','Körper von Kopf bis Knie eine Linie. Brust Richtung Boden, Ellbogen schräg nach hinten.'],
  ['liege','Liegestütz','druck',2,'','pushup','','SH','Bauch und Gesäß fest. Langsam senken, zügig hochdrücken. Auf die Knie wechseln ist erlaubt.'],
  ['stuhlliege','Liegestütz erhöht am Stuhl','druck',1,'stuhl','incpush','','','Stuhl an die Wand stellen. Hände auf die Sitzfläche, Körper bleibt gerade.'],
  ['griffliege','Tiefer Liegestütz mit Griffen','druck',2,'griffe','pushup','grip','S','Handgelenke bleiben gerade. So tief gehen, wie es ohne Schmerz möglich ist.'],
  ['pike','Schulterdrücken im umgekehrten V','druck',3,'','pike','','SH','Hüfte hoch, Kopf zwischen die Arme. Scheitel Richtung Boden, wieder hochdrücken.'],
  ['stuhldip','Dips am Stuhl','druck',2,'stuhl','dip','','SH','Hände an die Stuhlkante, Stuhl an die Wand. Ellbogen nach hinten, nicht tiefer als 90 Grad.'],
  ['barrendip','Dips am Barren','druck',3,'barren','bardip','','S','Leicht nach vorn lehnen, langsam senken, kräftig hochdrücken. Füße dürfen helfen.'],
  ['hantelpress','Schulterdrücken mit Hanteln','druck',1,'hantel,flaschen','press','db','S','Hanteln auf Ohrhöhe, nach oben drücken. Bauch fest, kein Hohlkreuz.'],
  ['bandpress','Schulterdrücken mit Band','druck',1,'theraband,tube','press','band','S','Auf dem Band stehen, Enden nach oben drücken, langsam zurück.'],
  ['bodendruck','Brustdrücken am Boden','druck',1,'hantel','floorpress','db','','Auf dem Rücken liegen, Hanteln gerade nach oben drücken. Oberarme kurz ablegen.'],
  ['seitheben','Seitheben','druck',1,'hantel,flaschen','lateral','db','S','Arme fast gestreckt bis Schulterhöhe heben, langsam senken.'],
  ['trizeps','Trizepsdrücken mit Band','druck',1,'theraband,tube','tricep','','','Band oben in der Tür befestigen. Ellbogen am Körper, nur die Unterarme bewegen.'],
  ['medstoss','Medizinball-Stoßen in der Beuge','druck',2,'medball','goblet','med','','In der Beuge den Ball an der Brust, beim Aufrichten nach vorn schieben und zurückholen.'],
  // Ziehen
  ['bauchzug','Rückenzug in Bauchlage','zug',1,'','proneRow','','','Brust leicht heben, Ellbogen neben die Rippen ziehen, Schulterblätter zusammen.'],
  ['superman','Superman','zug',1,'','superman','','','Arme und Beine gleichzeitig wenig anheben, kurz halten, ablegen. Blick zum Boden.'],
  ['bandrudern','Rudern mit Band','zug',1,'theraband,tube','bandrow','','','Band auf Brusthöhe sicher befestigen. Ellbogen eng nach hinten, Schulterblätter zusammen.'],
  ['bandziehen','Band auseinanderziehen','zug',1,'theraband','apart','','','Band vor der Brust mit gestreckten Armen auseinanderziehen, langsam zurück.'],
  ['hantelrudern','Rudern mit Hanteln','zug',1,'hantel','row','db','R','Vorbeugen mit geradem Rücken. Hanteln zur Hüfte ziehen, langsam senken.'],
  ['kbrudern','Rudern mit Kettlebell','zug',2,'kettlebell','row','kb','R','Oberkörper stabil vorgebeugt. Ellbogen eng am Körper hochziehen. Nach der Hälfte Arm wechseln.','s'],
  ['packrudern','Rudern mit Rucksack','zug',1,'rucksack','row','kb','R','Rucksack an den Trägern fassen, Rücken gerade, zur Hüfte ziehen.'],
  ['curl','Bizepsbeugen mit Hanteln','zug',1,'hantel,flaschen','curl','db','','Ellbogen bleiben am Körper. Ohne Schwung heben, langsam senken.'],
  ['bandcurl','Bizepsbeugen mit Band','zug',1,'theraband,tube','curl','band','','Auf dem Band stehen, Hände zur Schulter ziehen, langsam zurück.'],
  ['klimm','Klimmzug','zug',3,'klimmzug,ringe','pullup','','S','Aus dem Hang Brust zur Stange ziehen. Wenn die Kraft endet, langsam ablassen und kurz pausieren.'],
  ['klimmneg','Klimmzug, nur ablassen','zug',2,'klimmzug','negpull','','S','Mit einem Hocker nach oben steigen, dann 4 bis 5 Sekunden lang ablassen.'],
  ['haengen','Aktiv hängen','zug',1,'klimmzug,ringe','hang','','S','An der Stange hängen, Schultern weg von den Ohren ziehen. Füße dürfen den Boden berühren.'],
  ['schlingrud','Rudern im Schlingentrainer','zug',2,'schlinge,ringe','incrow','','','Zurücklehnen, Körper gerade. Brust zu den Griffen ziehen. Steiler stehen macht es leichter.'],
  ['tischrud','Rudern unter dem Tisch','zug',2,'tisch','incrow','table','','Unter einen standfesten Tisch legen, Kante fassen, Brust hochziehen. Vorher Halt prüfen.'],
  // Rumpf
  ['plank','Unterarmstütz','rumpf',1,'','plank','','S','Ellbogen unter die Schultern, Körper gerade. Bauch fest, ruhig atmen. Knie ablegen ist erlaubt.'],
  ['seitst','Seitstütz','rumpf',2,'','sideplank','','SH','Hüfte hoch, Körper bleibt eine Linie. Nach der Hälfte die Seite wechseln.','s'],
  ['kaefer','Käfer','rumpf',1,'','deadbug','','','Unterer Rücken bleibt am Boden. Gegenüberliegenden Arm und Bein strecken, dann wechseln.'],
  ['vogelhund','Vierfüßler-Strecken','rumpf',1,'','birddog','','','Gegenüberliegenden Arm und Bein strecken, kurz halten. Nach der Hälfte die Seite wechseln.','s'],
  ['crunch','Bauchpresse','rumpf',1,'','crunch','','','Nur die Schulterblätter heben, Kinn weg von der Brust. Beim Hochkommen ausatmen.'],
  ['radfahr','Fahrrad-Crunch','rumpf',2,'','bicycle','','R','Ellbogen zum gegenüberliegenden Knie, langsam wechseln.'],
  ['beinheben','Beinheben liegend','rumpf',2,'','legraise','','R','Nur so tief senken, wie der untere Rücken am Boden bleibt.'],
  ['haengknie','Knieheben im Hang','rumpf',2,'klimmzug,ringe','hangknee','','S','Knie ohne Schwung zur Brust ziehen, langsam senken.'],
  ['twist','Rumpfdrehen mit Medizinball','rumpf',2,'medball','twist','med','R','Leicht zurücklehnen, Ball von einer Seite zur anderen führen.'],
  ['roller','Bauchroller','rumpf',3,'rad2','rollout','','RS','Auf den Knien langsam vorrollen, Bauch fest, nur so weit der Rücken gerade bleibt.'],
  ['ballcrunch','Bauchpresse auf dem Ball','rumpf',1,'ball','crunch','ballback','','Unterer Rücken liegt auf dem Ball. Klein und kontrolliert aufrollen.'],
  ['padstand','Einbeinstand auf dem Pad','rumpf',1,'pad','balance','','','Standbein leicht gebeugt, Bauch fest. Nach der Hälfte das Bein wechseln.','s'],
  ['gleitclimb','Knie heranziehen mit Gleitscheiben','rumpf',2,'gleiter,handtuch','climber','glide','SH','Im Liegestütz die Füße abwechselnd nach vorn und zurück gleiten lassen.'],
  // Ausdauer ohne Großgerät
  ['marsch','Marschieren mit Armschwung','kardio',1,'','march','','','Aufrecht gehen auf der Stelle, Knie bis Hüfthöhe, Arme kräftig mitnehmen.'],
  ['knieheber','Knieheberlauf','kardio',2,'','highknee','','jK','Schnell und leicht auf dem Vorfuß, Knie Richtung Hüfthöhe.'],
  ['hampel','Hampelmann','kardio',1,'','jack','','jK','Locker springen, Knie weich. Leise Variante: seitlich steigen statt springen.'],
  ['climber','Bergsteiger','kardio',2,'','climber','','SH','Im Liegestütz abwechselnd die Knie zur Brust ziehen, Hüfte bleibt tief.'],
  ['burpee','Burpee','kardio',3,'','burpee','','jKSH','In die Hocke, Füße zurück, wieder vor, aufspringen. Lieber gleichmäßig als hastig.'],
  ['skater','Skater-Schritte','kardio',2,'','skater','','K','Weite Schritte seitlich, hinterer Fuß kreuzt. Mit den Armen Schwung holen.'],
  ['boxen','Schattenboxen','kardio',1,'','box','','','Leicht in den Knien, abwechselnd gerade nach vorn schlagen. Fäuste zurück zum Kinn.'],
  ['hantelbox','Boxen mit leichten Hanteln','kardio',2,'hantel,flaschen','box','db','S','Höchstens 1 bis 2 kg. Schlagen, ohne den Ellbogen ganz durchzustrecken.'],
  ['seil','Seilspringen','kardio',2,'seil','rope','','jK','Kleine Sprünge auf dem Vorfuß, das Seil kommt aus dem Handgelenk.'],
  ['stepauf','Schnelles Auf und Ab am Step','kardio',1,'stepbrett,stufe','stepup','','','Rechts hoch, links hoch, rechts ab, links ab. Zügiger, gleichmäßiger Takt.'],
  ['stepint','Stepper zügig','kardio',1,'stepper','stepper','','','Tempo so wählen, dass du nur noch kurze Sätze sprechen kannst.'],
  ['huepf','Hüpfen am Trampolin','kardio',1,'trampolin','tramp','','','Kleine, schnelle Sprünge. Druck nach unten in die Matte.'],
  // Ausdauergeräte am Stück
  ['g_stepper','Stepper','geraet',1,'stepper','stepper','',''],
  ['g_rad','Heimtrainer','geraet',1,'rad','bike','',''],
  ['g_cross','Crosstrainer','geraet',1,'cross','cross','',''],
  ['g_ruder','Rudergerät','geraet',1,'ruder','rower','','R'],
  ['g_lauf','Laufband','geraet',1,'laufband','tread','',''],
  ['g_tramp','Mini-Trampolin','geraet',1,'trampolin','tramp','',''],
  ['g_hula','Hula-Hoop','geraet',1,'hula','hula','',''],
  // Aufwärmen
  ['w_marsch','Locker marschieren','warm',1,'','march','','','Auf der Stelle gehen und die Arme mitschwingen lassen.'],
  ['w_arm','Armkreisen','warm',1,'','armcirc','','','Große, langsame Kreise. Nach der Hälfte die Richtung wechseln.'],
  ['w_huefte','Hüftbeuge locker','warm',1,'','hinge','','','Hüfte nach hinten schieben, Rücken lang, wieder aufrichten.'],
  ['w_knie','Halbe Kniebeugen','warm',1,'','goblet','','','Nur halb tief, locker auf und ab.'],
  ['w_katze','Katze und Kuh','warm',1,'','catcow','','','Im Vierfüßler den Rücken rund machen, dann sanft durchhängen lassen.'],
  ['w_seit','Seitneigen','warm',1,'','sidebend','','','Einen Arm hoch, langsam zur Seite lehnen, Seite wechseln.'],
  // Dehnen
  ['d_vor','Vorbeuge','dehn',1,'','fold','','','Langsam nach vorn rollen, Knie dürfen gebeugt sein. Kopf hängen lassen.'],
  ['d_kind','Kindhaltung','dehn',1,'','child','','','Gesäß zu den Fersen, Arme lang nach vorn. In den Rücken atmen.'],
  ['d_quad','Oberschenkel vorn dehnen','dehn',1,'','quad','','','Ferse zum Gesäß ziehen, bei Bedarf festhalten. Nach der Hälfte wechseln.','s'],
  ['d_huefte','Hüftbeuger dehnen','dehn',1,'','hipflex','','','Tiefer Schritt, Hüfte nach vorn schieben. Nach der Hälfte wechseln.','s'],
  ['d_brust','Brust öffnen','dehn',1,'','chest','','','Arme weit nach hinten oben, Brust heben, ruhig atmen.'],
  ['d_kobra','Kobra','dehn',1,'','cobra','','R','Aus der Bauchlage den Oberkörper sanft hochdrücken, Hüfte bleibt am Boden.'],
  ['d_rolle','Rücken ausrollen','dehn',1,'rolle','foam','','','Rolle unter den oberen Rücken, langsam vor und zurück. Nicht über die Lendenwirbel.'],
].map(([id, name, m, lvl, eq, f, g, flags, txt, s]) => ({ id, name, m, lvl, eq: eq ? eq.split(',') : [], f, g, flags, txt, side: s === 's' }));
const UID = Object.fromEntries(UEB.map(x => [x.id, x]));
