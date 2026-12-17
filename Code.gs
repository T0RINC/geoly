/**
 * Geoly: question bank and leaderboard, kept in a Google Sheet.
 *
 * Set-up (once):
 *   1. Create a Google Sheet. Extensions > Apps Script. Paste this whole file in, replacing the default code.
 *   2. Run setupSheets() from the editor (approve the permissions). It writes the Prompts, Answers, Maps,
 *      Riders and Scores tabs from the starting bank. Run it again only if you want to reset the tabs:
 *      it clears Prompts, Answers, Maps and Riders, so edit them in the Sheet after the first run.
 *   3. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone. Copy the web app URL.
 *   4. Paste the URL into API_URL at the top of the Geoly page's script.
 *
 * Bank rules (enforced when the page loads):
 *   - Prompts: one row each. Answers: at least 3 rows per prompt. Row order is the play order.
 *   - Maps: a place round has lat and lon. A country round has countries as "Name:points | Name:points".
 *   - Riders: 5 clues, hardest first. Aliases separated by " | ".
 *   - Themes: comma-separated. A stage never repeats a theme.
 */

const BANK_SEED = {
"prompts":[
{"id":"p01","q":"Name a mineral that scores 7 or more on Mohs’ scale.","themes":["minerals"],"a":[
{"n":"Quartz","p":5,"al":["quartz","rock crystal"]},
{"n":"Diamond","p":10,"al":["diamond","carbon"]},
{"n":"Topaz","p":15,"al":["topaz"]},
{"n":"Garnet","p":25,"al":["garnet","almandine","pyrope"]},
{"n":"Corundum","p":30,"al":["corundum","ruby","sapphire","emery"]},
{"n":"Beryl","p":40,"al":["beryl","emerald","aquamarine","morganite"]},
{"n":"Zircon","p":60,"al":["zircon"]},
{"n":"Tourmaline","p":55,"al":["tourmaline","schorl","elbaite"]},
{"n":"Spinel","p":70,"al":["spinel"]},
{"n":"Chrysoberyl","p":90,"al":["chrysoberyl","alexandrite","cymophane"]},
{"n":"Moissanite","p":95,"al":["moissanite","silicon carbide"]}]},
{"id":"p02","q":"Name a mineral with a Mohs hardness of 3 or 4.","themes":["minerals"],"a":[
{"n":"Calcite","p":10,"al":["calcite","iceland spar"]},
{"n":"Fluorite","p":10,"al":["fluorite","fluorspar","fluor"]},
{"n":"Malachite","p":25,"al":["malachite"]},
{"n":"Azurite","p":40,"al":["azurite"]},
{"n":"Sphalerite","p":35,"al":["sphalerite","zinc blende","blende"]},
{"n":"Chalcopyrite","p":65,"al":["chalcopyrite","copper pyrites"]},
{"n":"Rhodochrosite","p":60,"al":["rhodochrosite","inca rose"]},
{"n":"Aragonite","p":70,"al":["aragonite"]},
{"n":"Siderite","p":80,"al":["siderite","chalybite"]}]},
{"id":"p03","q":"Name a geological period of the Palaeozoic era.","themes":["periods"],"a":[
{"n":"Cambrian","p":5,"al":["cambrian"]},
{"n":"Ordovician","p":10,"al":["ordovician"]},
{"n":"Silurian","p":15,"al":["silurian"]},
{"n":"Devonian","p":10,"al":["devonian"]},
{"n":"Carboniferous","p":15,"al":["carboniferous","carbon"]},
{"n":"Permian","p":15,"al":["permian","perm"]}]},
{"id":"p04","q":"Name a period of the Proterozoic eon.","themes":["periods"],"a":[
{"n":"Ediacaran","p":40,"al":["ediacaran","vendian"]},
{"n":"Cryogenian","p":70,"al":["cryogenian","snowball earth period"]},
{"n":"Tonian","p":85,"al":["tonian"]},
{"n":"Stenian","p":95,"al":["stenian"]},
{"n":"Ectasian","p":98,"al":["ectasian"]},
{"n":"Calymmian","p":98,"al":["calymmian"]},
{"n":"Statherian","p":98,"al":["statherian"]},
{"n":"Orosirian","p":98,"al":["orosirian"]},
{"n":"Rhyacian","p":98,"al":["rhyacian"]},
{"n":"Siderian","p":98,"al":["siderian"]}]},
{"id":"p05","q":"Name a mass extinction event in Earth history.","themes":["extinction"],"a":[
{"n":"End-Permian","p":5,"al":["great dying","permian triassic","p t","permian extinction","end permian","p-t"]},
{"n":"End-Cretaceous","p":5,"al":["k pg","k-pg","cretaceous palaeogene","cretaceous paleogene","k t","chicxulub","dinosaur extinction","end cretaceous"]},
{"n":"End-Triassic","p":25,"al":["triassic jurassic","tj","end triassic"]},
{"n":"Late Devonian","p":40,"al":["kellwasser","frasnian famennian","late devonian"]},
{"n":"End-Ordovician","p":45,"al":["ordovician silurian","hirnantian","end ordovician"]},
{"n":"Pleistocene megafauna","p":60,"al":["megafauna","ice age extinction","megafaunal"]},
{"n":"Capitanian","p":75,"al":["guadalupian","capitanian"]},
{"n":"Toarcian","p":80,"al":["toarcian","early jurassic event"]},
{"n":"Eocene–Oligocene","p":90,"al":["eocene oligocene","grande coupure","eocene extinction"]}]},
{"id":"p06","q":"Name an animal from the Burgess Shale.","themes":["fossils"],"a":[
{"n":"Anomalocaris","p":5,"al":["anomalocaris"]},
{"n":"Marrella","p":10,"al":["marrella"]},
{"n":"Hallucigenia","p":20,"al":["hallucigenia"]},
{"n":"Opabinia","p":15,"al":["opabinia"]},
{"n":"Wiwaxia","p":45,"al":["wiwaxia"]},
{"n":"Pikaia","p":50,"al":["pikaia"]},
{"n":"Canadaspis","p":75,"al":["canadaspis"]},
{"n":"Waptia","p":70,"al":["waptia"]},
{"n":"Yohoia","p":80,"al":["yohoia"]},
{"n":"Sanctacaris","p":85,"al":["sanctacaris"]}]},
{"id":"p07","q":"Name a famous fossil from the Jurassic Coast of Dorset.","themes":["fossils","uk"],"a":[
{"n":"Ichthyosaur","p":5,"al":["ichthyosaur","ichthyosaurus","fish lizard"]},
{"n":"Plesiosaur","p":5,"al":["plesiosaur","plesiosaurus"]},
{"n":"Ammonite","p":10,"al":["ammonite","ammonites"]},
{"n":"Pterosaur","p":30,"al":["pterosaur","pterodactyl"]},
{"n":"Belemnite","p":35,"al":["belemnite","belemnites","thunderbolt"]},
{"n":"Megalosaurus","p":45,"al":["megalosaurus"]},
{"n":"Crinoid","p":40,"al":["crinoid","sea lily"]},
{"n":"Lepidotes","p":85,"al":["lepidotes"]},
{"n":"Dapedium","p":90,"al":["dapedium"]}]},
{"id":"p08","q":"Name a dinosaur named before 1900.","themes":["dinosaurs"],"a":[
{"n":"Megalosaurus","p":10,"al":["megalosaurus"]},
{"n":"Iguanodon","p":10,"al":["iguanodon"]},
{"n":"Stegosaurus","p":15,"al":["stegosaurus"]},
{"n":"Allosaurus","p":25,"al":["allosaurus"]},
{"n":"Hylaeosaurus","p":35,"al":["hylaeosaurus"]},
{"n":"Camarasaurus","p":40,"al":["camarasaurus"]},
{"n":"Compsognathus","p":45,"al":["compsognathus"]},
{"n":"Plateosaurus","p":50,"al":["plateosaurus"]},
{"n":"Hadrosaurus","p":70,"al":["hadrosaurus"]},
{"n":"Scelidosaurus","p":65,"al":["scelidosaurus"]},
{"n":"Dryosaurus","p":85,"al":["dryosaurus"]}]},
{"id":"p09","q":"Name an igneous rock that forms from volcanic lava.","themes":["rocks"],"a":[
{"n":"Basalt","p":5,"al":["basalt"]},
{"n":"Andesite","p":15,"al":["andesite"]},
{"n":"Rhyolite","p":20,"al":["rhyolite"]},
{"n":"Obsidian","p":30,"al":["obsidian","volcanic glass"]},
{"n":"Pumice","p":35,"al":["pumice"]},
{"n":"Dacite","p":60,"al":["dacite"]},
{"n":"Trachyte","p":75,"al":["trachyte"]},
{"n":"Phonolite","p":90,"al":["phonolite","clinkstone"]},
{"n":"Komatiite","p":95,"al":["komatiite"]}]},
{"id":"p10","q":"Name a sedimentary rock.","themes":["rocks"],"a":[
{"n":"Limestone","p":3,"al":["limestone"]},
{"n":"Sandstone","p":5,"al":["sandstone"]},
{"n":"Shale","p":5,"al":["shale"]},
{"n":"Conglomerate","p":10,"al":["conglomerate"]},
{"n":"Chalk","p":15,"al":["chalk"]},
{"n":"Coal","p":25,"al":["coal","lignite"]},
{"n":"Breccia","p":40,"al":["breccia"]},
{"n":"Rock salt","p":50,"al":["rock salt","halite rock","halite"]},
{"n":"Oolite","p":55,"al":["oolite","oolitic limestone","oolitic"]},
{"n":"Travertine","p":60,"al":["travertine","tufa"]},
{"n":"Banded iron formation","p":80,"al":["banded iron formation","bif","ironstone"]},
{"n":"Diatomite","p":85,"al":["diatomite","diatomaceous earth"]}]},
{"id":"p11","q":"Name a metamorphic rock.","themes":["rocks"],"a":[
{"n":"Slate","p":5,"al":["slate"]},
{"n":"Marble","p":5,"al":["marble"]},
{"n":"Schist","p":10,"al":["schist"]},
{"n":"Gneiss","p":10,"al":["gneiss"]},
{"n":"Quartzite","p":20,"al":["quartzite"]},
{"n":"Hornfels","p":50,"al":["hornfels"]},
{"n":"Serpentinite","p":55,"al":["serpentinite","serpentine"]},
{"n":"Eclogite","p":65,"al":["eclogite"]},
{"n":"Amphibolite","p":75,"al":["amphibolite"]},
{"n":"Migmatite","p":75,"al":["migmatite"]},
{"n":"Greenschist","p":80,"al":["greenschist"]},
{"n":"Granulite","p":85,"al":["granulite"]},
{"n":"Mylonite","p":88,"al":["mylonite"]}]},
{"id":"p12","q":"Name a geologist who worked on stratigraphy before 1850.","themes":["history","stratigraphy"],"a":[
{"n":"William Smith","p":5,"al":["smith","william smith","strata smith"]},
{"n":"Nicolas Steno","p":10,"al":["steno","niels stensen","nicolas steno"]},
{"n":"Charles Lyell","p":10,"al":["lyell","charles lyell"]},
{"n":"James Hutton","p":15,"al":["hutton","james hutton"]},
{"n":"Georges Cuvier","p":25,"al":["cuvier","georges cuvier"]},
{"n":"Abraham Werner","p":30,"al":["werner","abraham werner"]},
{"n":"Adam Sedgwick","p":40,"al":["sedgwick","adam sedgwick"]},
{"n":"Roderick Murchison","p":40,"al":["murchison","roderick murchison"]},
{"n":"Gideon Mantell","p":45,"al":["mantell","gideon mantell"]},
{"n":"Hugh Miller","p":70,"al":["hugh miller"]},
{"n":"Giovanni Arduino","p":90,"al":["arduino","giovanni arduino"]}]},
{"id":"p13","q":"Name a famous geology book published before 1900.","themes":["history"],"a":[
{"n":"Principles of Geology","p":10,"al":["principles of geology","lyell principles","principles"]},
{"n":"Theory of the Earth","p":25,"al":["theory of the earth","hutton theory"]},
{"n":"Strata Identified by Organized Fossils","p":70,"al":["strata identified by organized fossils","strata identified","smith 1816"]},
{"n":"Discours sur les révolutions de la surface du globe","p":85,"al":["discours sur les revolutions","cuvier discours","revolutions of the surface of the globe"]},
{"n":"Geological Observations on South America","p":90,"al":["geological observations on south america","darwin geology south america"]},
{"n":"De Solido intra Solidum","p":95,"al":["de solido","prodromus","steno 1669"]}]},
{"id":"p14","q":"Name a layer or boundary inside the Earth.","themes":["interior"],"a":[
{"n":"Crust","p":5,"al":["crust","continental crust"]},
{"n":"Mantle","p":5,"al":["mantle"]},
{"n":"Core","p":5,"al":["core","earth's core"]},
{"n":"Lithosphere","p":20,"al":["lithosphere"]},
{"n":"Outer core","p":25,"al":["outer core"]},
{"n":"Inner core","p":30,"al":["inner core"]},
{"n":"Asthenosphere","p":30,"al":["asthenosphere"]},
{"n":"Moho","p":40,"al":["moho","mohorovicic discontinuity","mohorovicic"]},
{"n":"Transition zone","p":60,"al":["transition zone","mantle transition zone"]},
{"n":"Gutenberg discontinuity","p":75,"al":["gutenberg discontinuity","gutenberg"]},
{"n":"Lehmann discontinuity","p":85,"al":["lehmann discontinuity","lehmann"]},
{"n":"D double prime layer","p":90,"al":["d double prime","d double prime layer","dpp layer","d layer"]}]},
{"id":"p15","q":"Name a seismologist or geophysicist who studied Earth’s interior before 1960.","themes":["interior","history"],"a":[
{"n":"Charles Richter","p":10,"al":["richter","charles richter"]},
{"n":"Inge Lehmann","p":20,"al":["lehmann","inge lehmann"]},
{"n":"Beno Gutenberg","p":40,"al":["gutenberg","beno gutenberg"]},
{"n":"Harold Jeffreys","p":45,"al":["jeffreys","harold jeffreys"]},
{"n":"Andrija Mohorovičić","p":60,"al":["mohorovicic","andrija mohorovicic","mohorovicic"]},
{"n":"John Milne","p":70,"al":["milne","john milne"]},
{"n":"Richard Dixon Oldham","p":85,"al":["oldham","richard oldham","dixon oldham"]},
{"n":"Emil Wiechert","p":85,"al":["wiechert","emil wiechert"]},
{"n":"Robert Mallet","p":92,"al":["mallet","robert mallet"]}]},
{"id":"p16","q":"Name a major tectonic plate.","themes":["tectonics"],"a":[
{"n":"Pacific","p":5,"al":["pacific","pacific plate"]},
{"n":"North American","p":5,"al":["north america","north american plate"]},
{"n":"Eurasian","p":5,"al":["eurasia","eurasian plate"]},
{"n":"African","p":5,"al":["africa","african plate"]},
{"n":"Antarctic","p":10,"al":["antarctica","antarctic plate"]},
{"n":"Indo-Australian","p":10,"al":["indo australian","australian plate","indian plate"]},
{"n":"South American","p":10,"al":["south america","south american plate"]},
{"n":"Arabian","p":45,"al":["arabian plate","arabia"]},
{"n":"Nazca","p":40,"al":["nazca plate"]},
{"n":"Cocos","p":60,"al":["cocos plate"]},
{"n":"Somali","p":60,"al":["somali plate"]},
{"n":"Caribbean","p":65,"al":["caribbean plate"]},
{"n":"Scotia","p":75,"al":["scotia plate"]},
{"n":"Philippine Sea","p":80,"al":["philippine sea plate"]},
{"n":"Juan de Fuca","p":85,"al":["juan de fuca plate","juan de fuca"]}]},
{"id":"p17","q":"Name a type of fault.","themes":["structure"],"a":[
{"n":"Normal","p":5,"al":["normal fault","normal"]},
{"n":"Reverse","p":5,"al":["reverse fault","reverse"]},
{"n":"Strike-slip","p":5,"al":["strike slip","strike slip fault","lateral fault"]},
{"n":"Thrust","p":15,"al":["thrust fault","thrust"]},
{"n":"Oblique","p":25,"al":["oblique","oblique slip"]},
{"n":"Transform","p":25,"al":["transform fault","transform"]},
{"n":"Detachment","p":40,"al":["detachment fault","detachment"]},
{"n":"Listric","p":60,"al":["listric","listric fault"]},
{"n":"Tear fault","p":70,"al":["tear fault","tear"]},
{"n":"Growth fault","p":80,"al":["growth fault"]},
{"n":"Blind thrust","p":85,"al":["blind thrust","blind thrust fault"]}]},
{"id":"p18","q":"Name a landform carved or left by glaciers.","themes":["glacial"],"a":[
{"n":"Moraine","p":5,"al":["moraine"]},
{"n":"Cirque","p":5,"al":["cirque","corrie","cwm"]},
{"n":"Arête","p":10,"al":["arete","arête","aretes"]},
{"n":"U-shaped valley","p":10,"al":["u shaped valley","glacial trough","u valley"]},
{"n":"Fjord","p":15,"al":["fjord","fiord"]},
{"n":"Horn","p":20,"al":["horn","matterhorn type horn"]},
{"n":"Drumlin","p":25,"al":["drumlin"]},
{"n":"Erratic","p":30,"al":["erratic","glacial erratic"]},
{"n":"Tarn","p":40,"al":["tarn"]},
{"n":"Roche moutonnée","p":60,"al":["roche moutonnee","roche moutonnée","sheepback"]},
{"n":"Esker","p":65,"al":["esker"]},
{"n":"Kame","p":75,"al":["kame"]},
{"n":"Nunatak","p":85,"al":["nunatak"]}]},
{"id":"p19","q":"Name a glaciation or interglacial of the Quaternary.","themes":["glacial"],"a":[
{"n":"Wisconsin","p":25,"al":["wisconsin","wisconsinan"]},
{"n":"Devensian","p":35,"al":["devensian"]},
{"n":"Würm","p":30,"al":["wurm","würm","wurmian"]},
{"n":"Saalian","p":55,"al":["saalian","riss"]},
{"n":"Eemian","p":60,"al":["eemian","last interglacial"]},
{"n":"Mindel","p":70,"al":["mindel"]},
{"n":"Elsterian","p":70,"al":["elsterian"]},
{"n":"Günz","p":80,"al":["gunz","günz"]},
{"n":"Holsteinian","p":85,"al":["holsteinian"]},
{"n":"Cromerian","p":85,"al":["cromerian"]}]},
{"id":"p20","q":"Name a volcano in Indonesia.","themes":["volcano"],"a":[
{"n":"Krakatoa","p":5,"al":["krakatoa","krakatau","anak krakatau"]},
{"n":"Tambora","p":15,"al":["tambora"]},
{"n":"Toba","p":25,"al":["toba","lake toba","supervolcano"]},
{"n":"Merapi","p":30,"al":["merapi","mount merapi"]},
{"n":"Agung","p":40,"al":["agung","gunung agung"]},
{"n":"Semeru","p":60,"al":["semeru"]},
{"n":"Kelud","p":70,"al":["kelud"]},
{"n":"Sinabung","p":80,"al":["sinabung"]},
{"n":"Ijen","p":85,"al":["ijen","kawah ijen"]},
{"n":"Rinjani","p":90,"al":["rinjani"]}]},
{"id":"p21","q":"Name a volcano in Iceland.","themes":["volcano"],"a":[
{"n":"Hekla","p":10,"al":["hekla"]},
{"n":"Eyjafjallajökull","p":10,"al":["eyjafjallajokull","eyjafjallajökull","eyjafjalla"]},
{"n":"Katla","p":25,"al":["katla"]},
{"n":"Laki","p":35,"al":["laki","lakagigar"]},
{"n":"Krafla","p":60,"al":["krafla"]},
{"n":"Grímsvötn","p":50,"al":["grimsvotn","grímsvötn","grimsvoetn"]},
{"n":"Askja","p":70,"al":["askja"]},
{"n":"Surtsey","p":75,"al":["surtsey"]},
{"n":"Bárðarbunga","p":80,"al":["bardarbunga","bárðarbunga"]},
{"n":"Eldfell","p":85,"al":["eldfell"]}]}
],
"maps":[
{"id":"m01","map":"europe","q":"Drop a pin on Mount Vesuvius.","ll":[40.82,14.43],"name":"Mount Vesuvius, Italy","themes":["volcano"]},
{"id":"m02","map":"europe","q":"Drop a pin on Mount Etna.","ll":[37.75,15.0],"name":"Mount Etna, Sicily","themes":["volcano"]},
{"id":"m03","map":"europe","q":"Drop a pin on Santorini, the drowned caldera of Thera.","ll":[36.4,25.4],"name":"Santorini, Greece","themes":["volcano"]},
{"id":"m04","map":"europe","q":"Drop a pin on the Puy de Dôme, a dormant volcano in the Massif Central.","ll":[45.77,2.96],"name":"Puy de Dôme, France","themes":["volcano"]},
{"id":"m05","map":"europe","q":"Drop a pin on Siccar Point, where James Hutton saw an unconformity.","ll":[55.96,-2.27],"name":"Siccar Point, Scotland","themes":["outcrop","uk","history"]},
{"id":"m06","map":"europe","q":"Drop a pin on the Giant’s Causeway of basalt columns.","ll":[55.24,-6.51],"name":"Giant’s Causeway, Northern Ireland","themes":["outcrop","uk"]},
{"id":"m07","map":"europe","q":"Drop a pin on the Messel Pit, a Eocene fossil lake.","ll":[49.87,8.77],"name":"Messel Pit, Germany","themes":["fossils"]},
{"id":"m08","map":"europe","q":"Drop a pin on Solnhofen, home of the famous Jurassic limestone plates.","ll":[48.88,10.99],"name":"Solnhofen, Germany","themes":["fossils"]},
{"id":"m09","map":"europe","q":"Drop a pin on the Jura Mountains, the type locality of the Jurassic.","ll":[46.8,6.4],"name":"Jura Mountains, Switzerland and France","themes":["typeloc","periods"]},
{"id":"m10","map":"europe","q":"Drop a pin on Devon, the type locality of the Devonian.","ll":[50.52,-3.9],"name":"Devon, England","themes":["typeloc","periods"]},
{"id":"m11","map":"europe","q":"Drop a pin on Bala, in the Ordovician type area of North Wales.","ll":[52.91,-3.6],"name":"Bala, Wales","themes":["typeloc","periods"]},
{"id":"m12","map":"americas","q":"Drop a pin on the Burgess Shale in the Canadian Rockies.","ll":[51.41,-116.44],"name":"Burgess Shale, British Columbia","themes":["fossils"]},
{"id":"m13","map":"americas","q":"Drop a pin on Mount St Helens, which erupted in 1980.","ll":[46.2,-122.18],"name":"Mount St Helens, Washington","themes":["volcano"]},
{"id":"m14","map":"americas","q":"Drop a pin on Popocatépetl, near Mexico City.","ll":[19.02,-98.62],"name":"Popocatépetl, Mexico","themes":["volcano"]},
{"id":"m15","map":"americas","q":"Drop a pin on the Chicxulub crater, the end-Cretaceous impact site.","ll":[21.4,-89.52],"name":"Chicxulub crater, Mexico","themes":["impact"]},
{"id":"m16","map":"world","q":"Drop a pin on Mount Fuji.","ll":[35.36,138.73],"name":"Mount Fuji, Japan","themes":["volcano"]},
{"id":"m17","map":"world","q":"Drop a pin on Krakatoa.","ll":[-6.1,105.42],"name":"Krakatoa, Indonesia","themes":["volcano"]},
{"id":"m18","map":"world","q":"Drop a pin on Tambora, whose 1815 eruption cooled the world.","ll":[-8.25,117.99],"name":"Tambora, Indonesia","themes":["volcano"]},
{"id":"m19","map":"world","q":"Drop a pin on Mount Pinatubo.","ll":[15.13,120.35],"name":"Mount Pinatubo, Philippines","themes":["volcano"]},
{"id":"m20","map":"world","q":"Pin a country with a volcano that erupted in the last 100 years.","countries":{"Indonesia":5,"Japan":10,"Italy":10,"Philippines":15,"United States":15,"Mexico":20,"Iceland":35,"Chile":35,"Colombia":55,"Ecuador":40,"Guatemala":45,"New Zealand":40,"Papua New Guinea":60,"Ethiopia":85},"themes":["volcano"]},
{"id":"m21","map":"world","q":"Pin a country with a famous outcrop of Ediacaran or Cambrian fossils.","countries":{"Canada":5,"Australia":15,"China":35,"Russia":40,"Namibia":60,"United Kingdom":75},"themes":["fossils"]}
],
"riders":[
{"id":"r01","name":"Mary Anning","al":["anning","mary anning"],"clues":["Found a huge ichthyosaur skeleton on the Dorset coast in 1811.","Her finds helped establish that extinction was real.","Lyme Regis is on the Jurassic Coast.","Sold fossils to tourists to support her family.","Born in Lyme Regis in 1799."]},
{"id":"r02","name":"William Smith","al":["smith","william smith","strata smith"],"clues":["Realised rock layers could be identified by their fossils.","Published a geological map of England and Wales in 1815.","Worked as a canal surveyor, cutting through rock layers.","Nicknamed Strata Smith.","Born in Oxfordshire in 1769."]},
{"id":"r03","name":"James Hutton","al":["hutton","james hutton"],"clues":["Trained as a doctor before turning to farming and chemistry.","His 1788 book Theory of the Earth argued for deep time.","His unconformity at Siccar Point is a famous example.","Often called the Father of Modern Geology.","Born in Edinburgh in 1726."]},
{"id":"r04","name":"Alfred Wegener","al":["wegener","alfred wegener"],"clues":["Wrote The Origin of Continents and Oceans in 1915.","Proposed in 1912 that the continents had once been joined.","His idea of continental drift was rejected for decades.","Died on an expedition across the Greenland ice sheet in 1930.","Trained in astronomy and meteorology in Berlin."]},
{"id":"r05","name":"Inge Lehmann","al":["lehmann","inge lehmann"],"clues":["Her 1936 paper overturned an old model of Earth’s core.","Her name is on a boundary inside the Earth.","Worked out from seismic waves that Earth has a solid inner core.","Lived to be over a hundred.","Danish seismologist, born in Copenhagen in 1888."]},
{"id":"r06","name":"Marie Tharp","al":["tharp","marie tharp"],"clues":["Her 1950s maps showed a rift valley running down the Atlantic.","Worked with Bruce Heezen at Columbia University.","Her work helped support plate tectonics.","Mapped the ocean floor using soundings collected at sea.","Born in Michigan in 1920."]},
{"id":"r07","name":"Nicolas Steno","al":["steno","nicolas steno","niels stensen"],"clues":["Beatified by the Catholic Church in 1988.","Later became a bishop.","Formulated the laws of superposition and original horizontality.","Studied shark teeth, which he called tongue stones.","Born in Copenhagen in 1638."]},
{"id":"r08","name":"Charles Lyell","al":["lyell","charles lyell"],"clues":["Coined the terms Eocene, Miocene and Pliocene.","His Principles of Geology argued for slow, gradual change.","Trained as a lawyer before turning to geology.","Hugely influenced Charles Darwin.","Born in Angus, Scotland, in 1797."]},
{"id":"r09","name":"Diamond","al":["diamond","the diamond"],"clues":["Forms roughly 150 km or more below the surface.","Carried up to the surface by kimberlite eruptions.","Scores 10 on Mohs’ scale.","Its name comes from the Greek for unconquerable.","Made of pure carbon."]},
{"id":"r10","name":"Obsidian","al":["obsidian","volcanic glass"],"clues":["Forms when lava cools so fast that crystals cannot grow.","Sharp flakes of it were used as blades by early toolmakers.","Found in volcanic regions around the world.","Usually black and glassy.","Is a volcanic rock."]},
{"id":"r11","name":"Gypsum","al":["gypsum"],"clues":["Forms when shallow seas evaporate.","Its clear variety is called selenite.","Heated, it becomes plaster of Paris.","Can be scratched with a fingernail.","Scores 2 on Mohs’ scale."]},
{"id":"r12","name":"Halite","al":["halite","rock salt"],"clues":["Thick beds formed in the Mediterranean during the Messinian salinity crisis.","Dissolves easily in water.","Its crystals are cubes.","Is the mineral behind table salt.","Tastes salty."]}
]
};

const TABS = { prompts: 'Prompts', answers: 'Answers', maps: 'Maps', riders: 'Riders', scores: 'Scores' };

function setupSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const b = BANK_SEED;
  writeTab_(ss, TABS.prompts, [['id', 'prompt', 'themes']].concat(
    b.prompts.map(p => [p.id, p.q, (p.themes || []).join(', ')])));
  const answers = [['promptId', 'answer', 'points', 'aliases']];
  b.prompts.forEach(p => p.a.forEach(a => answers.push([p.id, a.n, a.p, (a.al || []).join(' | ')])));
  writeTab_(ss, TABS.answers, answers);
  writeTab_(ss, TABS.maps, [['id', 'map', 'prompt', 'lat', 'lon', 'name', 'themes', 'countries']].concat(
    b.maps.map(m => [
      m.id, m.map, m.q,
      m.ll ? m.ll[0] : '', m.ll ? m.ll[1] : '',
      m.name || '', (m.themes || []).join(', '),
      m.countries ? Object.entries(m.countries).map(([c, p]) => c + ':' + p).join(' | ') : ''
    ])));
  writeTab_(ss, TABS.riders, [['id', 'name', 'aliases', 'clue1', 'clue2', 'clue3', 'clue4', 'clue5']].concat(
    b.riders.map(r => [r.id, r.name, (r.al || []).join(' | ')].concat(r.clues))));
  if (!ss.getSheetByName(TABS.scores)) {
    ss.insertSheet(TABS.scores).appendRow(['time', 'stage', 'name', 'score', 'hp']);
  }
}

function writeTab_(ss, name, rows) {
  const sh = ss.getSheetByName(name) || ss.insertSheet(name);
  sh.clear();
  sh.getRange(1, 1, rows.length, rows[0].length).setValues(rows);
  sh.setFrozenRows(1);
}

function rows_(ss, name) {
  const sh = ss.getSheetByName(name);
  if (!sh) return [];
  return sh.getDataRange().getValues().slice(1);
}

function split_(s, sep) {
  return String(s || '').split(sep).map(x => x.trim()).filter(x => x !== '');
}

function parseCountries_(s) {
  const out = {};
  split_(s, '|').forEach(pair => {
    const i = pair.lastIndexOf(':');
    if (i > 0) out[pair.slice(0, i).trim()] = Number(pair.slice(i + 1)) || 0;
  });
  return Object.keys(out).length ? out : null;
}

// The bank as the game reads it. Same shape as the built-in copy in the page.
function readBank_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const byId = {};
  const prompts = rows_(ss, TABS.prompts).filter(r => r[0] !== '').map(r => {
    const p = { id: String(r[0]), q: String(r[1]), themes: split_(r[2], ','), a: [] };
    byId[p.id] = p;
    return p;
  });
  rows_(ss, TABS.answers).forEach(r => {
    const p = byId[String(r[0])];
    if (p && r[1] !== '') p.a.push({ n: String(r[1]), p: Number(r[2]) || 0, al: split_(r[3], '|') });
  });
  const maps = rows_(ss, TABS.maps).filter(r => r[0] !== '').map(r => ({
    id: String(r[0]), map: String(r[1]), q: String(r[2]),
    ll: (r[3] !== '' && r[4] !== '') ? [Number(r[3]), Number(r[4])] : null,
    name: String(r[5] || '') || null,
    themes: split_(r[6], ','),
    countries: parseCountries_(r[7])
  }));
  const riders = rows_(ss, TABS.riders).filter(r => r[0] !== '').map(r => ({
    id: String(r[0]), name: String(r[1]), al: split_(r[2], '|'),
    clues: r.slice(3, 8).filter(c => c !== '').map(String)
  }));
  return {
    prompts: prompts.filter(p => p.a.length >= 3),
    maps: maps,
    riders: riders.filter(r => r.clues.length >= 3)
  };
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (p.bank) return json_(readBank_());
  const stage = Number(p.stage) || 0;
  const rows = rows_(ss, TABS.scores)
    .filter(r => Number(r[1]) === stage && String(r[2]) !== '')
    .map(r => ({ name: String(r[2]), score: Number(r[3]) || 0, hp: Number(r[4]) || 0 }));
  rows.sort((a, b) => (b.score - a.score) || (b.hp - a.hp));
  return json_({ rows: rows.slice(0, 50) });
}

function doPost(e) {
  let d = {};
  try { d = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (err) { return json_({ ok: false }); }
  const name = String(d.name || '').trim().slice(0, 20);
  const stage = Math.floor(Number(d.stage));
  const score = Math.max(0, Math.min(1000, Math.floor(Number(d.score) || 0)));
  const hp = Math.max(0, Math.min(21, Math.floor(Number(d.hp) || 0)));
  if (!name || !(stage > 0)) return json_({ ok: false });
  SpreadsheetApp.getActiveSpreadsheet().getSheetByName(TABS.scores).appendRow([new Date(), stage, name, score, hp]);
  return json_({ ok: true });
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
