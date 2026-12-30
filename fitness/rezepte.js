/* Lebensmittel: Name, kcal, Eiweiß, Kohlenhydrate, Fett je 100 g (gerundete Richtwerte),
   Regal, Merkmale (F Fleisch/Fisch, T tierisch, L Laktose, G Gluten, N Nüsse), Stückgewicht in g */
const LM = Object.fromEntries(`
haferflocken|Haferflocken|370|13|59|7|Vorrat|G
gfhafer|Haferflocken glutenfrei|370|13|59|7|Vorrat|
topfen|Magertopfen (Magerquark)|67|12|4|0.2|Kühlregal|TL
skyr|Skyr natur|63|11|4|0.2|Kühlregal|TL
sojajog|Sojajoghurt natur|50|4|2|2.3|Kühlregal|
sojadrink|Sojadrink ungesüßt|33|3.3|0.5|1.8|Kühlregal|
ei|Eier|140|12.5|0.7|9.7|Kühlregal|T|60
feta|Feta light|180|17|1|12|Kühlregal|TL
mozz|Mozzarella light|165|20|1|9|Kühlregal|TL
huetten|Hüttenkäse|90|12|3|3.5|Kühlregal|TL
parmesan|Hartkäse Parmesan-Art|390|36|0|28|Kühlregal|T
tofu|Tofu natur|130|14|2|8|Kühlregal|
raeucher|Räuchertofu|165|17|2|10|Kühlregal|
hummus|Hummus|240|8|13|16|Kühlregal|
huhn|Hühnerbrust|107|23|0|1.5|Fleisch und Fisch|FT
pute|Putenbrust|105|24|0|1|Fleisch und Fisch|FT
faschiert|Rinderfaschiertes mager|155|21|0|8|Fleisch und Fisch|FT
lachs|Lachsfilet|200|20|0|13|Fleisch und Fisch|FT
fisch|Seelachs oder Kabeljau|78|18|0|0.7|Fleisch und Fisch|FT
thun|Thunfisch im eigenen Saft|110|25|0|1|Vorrat|FT
brot|Vollkornbrot|215|8|39|2|Brot|G|50
gfbrot|Brot glutenfrei|230|5|43|4|Brot||45
wrap|Vollkorn-Wrap|290|9|46|6|Brot|G|60
nudeln|Vollkornnudeln (trocken)|345|14|62|2.5|Vorrat|G
reis|Naturreis (trocken)|350|7.5|73|2.8|Vorrat|
quinoa|Quinoa (trocken)|365|14|60|6|Vorrat|
couscous|Couscous (trocken)|355|12|70|1.5|Vorrat|G
linsen|Rote Linsen (trocken)|340|25|50|2|Vorrat|
kicher|Kichererbsen (Dose)|125|7|17|2.5|Vorrat|
bohnen|Kidneybohnen (Dose)|105|8|15|0.6|Vorrat|
passata|Passierte Paradeiser (Tomaten)|32|1.5|5|0.3|Vorrat|
kokos|Kokosmilch light|75|0.8|2|7|Vorrat|
nuesse|Walnüsse|680|15|10|65|Vorrat|N
mandeln|Mandeln|600|21|9|50|Vorrat|N
erdnuss|Erdnussmus|610|26|14|50|Vorrat|N
kerne|Kürbiskerne|570|30|6|47|Vorrat|
lein|Leinsamen geschrotet|490|22|8|37|Vorrat|
oel|Olivenöl|880|0|0|100|Vorrat|
honig|Honig|320|0|80|0|Vorrat|T
soja|Sojasauce glutenfrei (Tamari)|60|9|6|0|Vorrat|
eiweiss|Erbsenprotein-Pulver|380|78|5|6|Vorrat|
erdaepfel|Erdäpfel (Kartoffeln)|75|2|16|0.1|Obst und Gemüse|
suess|Süßkartoffel|86|1.6|18|0.1|Obst und Gemüse|
brokkoli|Brokkoli|34|3.5|3|0.4|Obst und Gemüse|
paprika|Paprika|30|1|5|0.3|Obst und Gemüse||150
zucchini|Zucchini|20|1.5|2.2|0.3|Obst und Gemüse||200
karotte|Karotten|38|1|7|0.2|Obst und Gemüse||80
paradeiser|Paradeiser (Tomaten)|20|1|3|0.2|Obst und Gemüse||80
gurke|Gurke|13|0.6|2|0.1|Obst und Gemüse|
spinat|Blattspinat|22|2.8|0.6|0.4|Obst und Gemüse|
salat|Blattsalat|15|1.3|1.5|0.2|Obst und Gemüse|
pilze|Champignons|24|3|1|0.3|Obst und Gemüse|
zwiebel|Zwiebel|35|1.2|6|0.2|Obst und Gemüse||80
kraut|Weißkraut|25|1.3|4.5|0.2|Obst und Gemüse|
kuerbis|Hokkaidokürbis|40|1.5|7|0.4|Obst und Gemüse|
avocado|Avocado|160|2|3|15|Obst und Gemüse|
apfel|Apfel|53|0.3|12|0.2|Obst und Gemüse||150
banane|Banane|90|1.1|20|0.3|Obst und Gemüse||110
beeren|Beeren (frisch oder tiefgekühlt)|42|1|7|0.4|Obst und Gemüse|
edamame|Edamame (tiefgekühlt)|125|11|8|5|Tiefkühler|
erbsen|Erbsen (tiefgekühlt)|75|5.5|10|0.6|Tiefkühler|
`.trim().split('\n').map(r => { const [id, name, k, p, c, f, reg, tag, st] = r.split('|'); return [id, { id, name, k: +k, p: +p, c: +c, f: +f, reg, tag, st: +st || 0 }]; }));

/* Rezepte: Typ f Frühstück, m Mittag, a Abend, s Snack. Mengen für eine Person in g. */
const REZ = [
  ['fr_overnight','f','Overnight Oats mit Beeren',5,'haferflocken 50,skyr 150,beeren 120,lein 10','Alles mit einem Schuss Wasser verrühren.|Über Nacht in den Kühlschrank stellen.|In der Früh Beeren darauf geben.'],
  ['fr_topfen','f','Topfen mit Apfel und Walnüssen',5,'topfen 250,apfel 150,nuesse 15','Topfen mit etwas Wasser cremig rühren.|Apfel würfeln, mit Nüssen darüberstreuen.'],
  ['fr_eier','f','Gemüse-Omelett mit Brot',12,'ei 120,paprika 100,zwiebel 40,oel 5,brot 50','Gemüse klein schneiden und im Öl 4 Minuten anbraten.|Verquirlte Eier dazu, bei kleiner Hitze stocken lassen.|Mit dem Brot essen.'],
  ['fr_huetten','f','Brot mit Hüttenkäse und Paradeisern',5,'brot 100,huetten 120,paradeiser 160','Brot mit Hüttenkäse bestreichen.|Paradeiser in Scheiben darauf, mit Pfeffer würzen.'],
  ['fr_porridge','f','Warmer Haferbrei mit Banane',8,'haferflocken 50,sojadrink 250,banane 110,lein 8','Haferflocken im Sojadrink 5 Minuten leise köcheln.|Banane in Scheiben und Leinsamen darüber.'],
  ['fr_gfoats','f','Beeren-Haferbrei mit Protein',8,'gfhafer 45,sojadrink 250,beeren 120,eiweiss 20','Haferflocken im Sojadrink weich köcheln.|Vom Herd nehmen, Proteinpulver einrühren.|Beeren darüber geben.'],
  ['fr_tofu','f','Tofu-Rührei mit Spinat',12,'tofu 180,spinat 80,paradeiser 160,oel 5,gfbrot 45','Tofu zerkrümeln und im Öl 5 Minuten braten, mit Salz und Kurkuma würzen.|Spinat und Paradeiser zugeben, 2 Minuten mitgaren.|Mit Brot essen.'],
  ['fr_soja','f','Sojajoghurt mit Apfel und Kernen',5,'sojajog 250,apfel 150,kerne 15,eiweiss 15','Joghurt mit Proteinpulver glatt rühren.|Apfelwürfel und Kürbiskerne darüber.'],
  ['fr_hummus','f','Hummusbrot mit Gurke und Ei',10,'gfbrot 90,hummus 40,gurke 120,ei 60','Ei 8 Minuten kochen.|Brot mit Hummus bestreichen, mit Gurke und Ei belegen.'],
  ['ma_huhnreis','ma','Hühnerpfanne mit Brokkoli und Reis',25,'huhn 150,reis 60,brokkoli 200,paprika 100,soja 15,oel 7','Reis nach Packung kochen.|Huhn in Streifen im Öl 5 Minuten braten.|Gemüse dazu, 5 Minuten garen, mit Sojasauce ablöschen.'],
  ['ma_linsensuppe','ma','Rote-Linsen-Suppe mit Kokos',25,'linsen 80,karotte 160,zwiebel 80,kokos 100,passata 100,oel 5','Zwiebel und Karotten würfeln, im Öl anschwitzen.|Linsen, Passata und 400 ml Wasser zugeben, 15 Minuten köcheln.|Kokosmilch einrühren, mit Curry und Salz würzen.'],
  ['ma_thunsalat','m','Thunfisch-Bohnen-Salat',10,'thun 130,bohnen 150,paprika 150,zwiebel 40,salat 80,oel 10','Bohnen abspülen, Gemüse schneiden.|Alles mit Öl, Essig, Salz und Pfeffer mischen.'],
  ['ma_wrap','m','Puten-Wrap mit Salat',12,'wrap 60,pute 140,salat 60,gurke 100,paradeiser 80,hummus 40','Pute in Streifen 6 Minuten braten.|Wrap mit Hummus bestreichen, füllen und einrollen.'],
  ['ma_quinoa','m','Quinoa-Salat mit Feta',20,'quinoa 65,feta 80,gurke 150,paradeiser 160,oel 7','Quinoa 15 Minuten kochen, auskühlen lassen.|Mit Gemüse, Feta, Öl und Zitronensaft mischen.'],
  ['ma_couscous','m','Couscous mit Kichererbsen',12,'couscous 55,kicher 150,zucchini 200,paradeiser 160,oel 8','Couscous mit heißem Wasser übergießen, 5 Minuten quellen lassen.|Zucchini im Öl braten, Kichererbsen und Paradeiser zugeben.|Alles vermengen und würzen.'],
  ['ma_ofenerd','ma','Ofenerdäpfel mit Kräutertopfen',45,'erdaepfel 350,topfen 200,gurke 150,salat 60,oel 8','Erdäpfel halbieren, mit Öl bei 200 Grad 35 Minuten backen.|Topfen mit Kräutern, Salz und geriebener Gurke verrühren.|Mit Salat anrichten.'],
  ['ma_tofupf','ma','Tofu-Gemüse-Pfanne mit Reis',25,'tofu 180,reis 55,brokkoli 150,karotte 80,soja 20,oel 5','Reis kochen.|Tofu würfeln und im Öl knusprig braten.|Gemüse dazu, 6 Minuten garen, mit Sojasauce würzen.'],
  ['ma_chilisin','ma','Chili sin Carne',30,'bohnen 200,linsen 40,passata 250,paprika 150,zwiebel 80,oel 7','Zwiebel und Paprika im Öl anbraten.|Linsen, Passata und 200 ml Wasser zugeben, 15 Minuten köcheln.|Bohnen dazu, mit Chili und Kreuzkümmel würzen.'],
  ['ma_bowl','m','Edamame-Quinoa-Bowl',20,'quinoa 55,edamame 150,karotte 80,gurke 100,soja 15,kerne 10','Quinoa kochen, Edamame 5 Minuten garen.|Gemüse raspeln, alles in eine Schüssel geben.|Sojasauce und Kerne darüber.'],
  ['ab_lachs','a','Ofenlachs mit Gemüse und Erdäpfeln',35,'lachs 130,erdaepfel 200,zucchini 200,paradeiser 160,oel 3','Erdäpfel in Spalten bei 200 Grad 15 Minuten vorbacken.|Lachs und Gemüse dazu, weitere 15 Minuten garen.|Mit Zitrone servieren.'],
  ['ab_fisch','ma','Fisch auf Blattspinat',25,'fisch 200,spinat 250,erdaepfel 220,zwiebel 40,oel 10','Erdäpfel kochen.|Zwiebel und Spinat dünsten, würzen.|Fisch im Öl von jeder Seite 3 Minuten braten.'],
  ['ab_zucchini','a','Gefüllte Zucchini mit Faschiertem',40,'faschiert 130,zucchini 400,passata 150,zwiebel 80,mozz 40','Zucchini halbieren und aushöhlen.|Faschiertes mit Zwiebel anbraten, Passata einrühren.|Füllen, Mozzarella darüber, 20 Minuten bei 190 Grad backen.'],
  ['ab_puten','a','Putenstreifen auf buntem Salat',15,'pute 170,salat 120,paprika 150,gurke 100,oel 10,kerne 10,gfbrot 45','Pute würzen und 6 Minuten braten.|Salat mit Öl und Essig marinieren.|Pute und Kerne darauf, Brot dazu.'],
  ['ab_kuerbis','a','Kürbissuppe mit Kernen',30,'kuerbis 400,karotte 80,tofu 120,kokos 80,kerne 12','Kürbis und Karotte würfeln, mit 400 ml Wasser 15 Minuten kochen.|Mit Kokosmilch pürieren, würzen.|Gebratene Tofuwürfel und Kerne darauf.'],
  ['ab_shak','a','Shakshuka mit Brot',25,'ei 120,passata 250,paprika 150,zwiebel 80,oel 5,brot 50','Zwiebel und Paprika im Öl anbraten, Passata zugeben, 10 Minuten köcheln.|Mulden drücken, Eier hineinschlagen, zugedeckt stocken lassen.|Mit Brot essen.'],
  ['ab_kraut','a','Krautpfanne mit Räuchertofu',25,'raeucher 150,kraut 300,karotte 80,erdaepfel 150,oel 6','Kraut fein schneiden, mit Karotte im Öl 10 Minuten braten.|Gekochte Erdäpfelwürfel und Räuchertofu zugeben.|Mit Kümmel und Salz würzen.'],
  ['ab_nudeln','a','Vollkornnudeln mit Linsen-Bolognese',25,'nudeln 55,linsen 45,passata 200,karotte 80,zwiebel 40,oel 5','Zwiebel und Karotte im Öl anbraten.|Linsen, Passata und 200 ml Wasser 12 Minuten köcheln.|Nudeln kochen und mit der Sauce mischen.'],
  ['ab_pilze','a','Pilz-Omelett mit Salat',15,'ei 180,pilze 200,salat 80,parmesan 15,oel 6','Pilze im Öl kräftig anbraten.|Verquirlte Eier darüber, stocken lassen, Hartkäse darauf.|Mit Salat servieren.'],
  ['ab_curry','a','Kichererbsen-Curry mit Spinat',20,'kicher 200,spinat 200,passata 150,kokos 100,tofu 80','Passata mit Curry und Kokosmilch aufkochen.|Kichererbsen und Tofuwürfel 8 Minuten mitgaren.|Spinat unterheben, abschmecken.'],
  ['ab_suess','a','Süßkartoffel mit Bohnenfülle',40,'suess 300,bohnen 150,paradeiser 160,avocado 40,salat 60','Süßkartoffel bei 200 Grad 35 Minuten backen.|Bohnen mit Paradeisern erwärmen und würzen.|Süßkartoffel füllen, Avocado darauf, Salat dazu.'],
  ['sn_apfel','s','Apfel mit Mandeln',1,'apfel 150,mandeln 12','Apfel schneiden, Mandeln dazu.'],
  ['sn_skyr','s','Skyr mit Beeren',2,'skyr 170,beeren 100','Beides verrühren.'],
  ['sn_ei','s','Gekochtes Ei mit Paprika',10,'ei 60,paprika 150','Ei 9 Minuten kochen, Paprika in Streifen schneiden.'],
  ['sn_hummus','s','Karottensticks mit Hummus',5,'karotte 160,hummus 40','Karotten in Stifte schneiden und dippen.'],
  ['sn_edamame','s','Edamame mit Salz',6,'edamame 120','5 Minuten in Salzwasser kochen und aus der Schote essen.'],
  ['sn_shake','s','Protein-Shake mit Banane',3,'sojadrink 200,eiweiss 15,banane 60','Alles mixen und kalt trinken.'],
  ['sn_huetten','s','Hüttenkäse mit Gurke',3,'huetten 120,gurke 150','Gurke würfeln, untermischen, salzen und pfeffern.'],
  ['sn_kerne','s','Beeren mit Kürbiskernen',2,'beeren 150,kerne 15','Kerne über die Beeren streuen.'],
].map(([id, typ, name, min, z, steps]) => {
  const zut = z.split(',').map(x => { const [i, g] = x.split(' '); if (!LM[i]) throw Error('Zutat fehlt: ' + i); return [i, +g]; });
  return { id, typ, name, min, zut, steps: steps.split('|'), tags: [...new Set(zut.map(([i]) => LM[i].tag).join(''))].join('') };
});
const RID = Object.fromEntries(REZ.map(r => [r.id, r]));
const naehr = zut => zut.reduce((s, [i, g]) => { const l = LM[i]; s.k += l.k * g / 100; s.p += l.p * g / 100; s.c += l.c * g / 100; s.f += l.f * g / 100; return s; }, { k: 0, p: 0, c: 0, f: 0 });
