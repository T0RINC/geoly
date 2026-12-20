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
 "prompts": [
  {
   "id": "p01",
   "q": "Name a mineral that scores 7 or more on Mohs’ scale.",
   "themes": [
    "minerals"
   ],
   "a": [
    {
     "n": "Quartz",
     "p": 5,
     "al": [
      "quartz",
      "rock crystal",
      "amethyst",
      "citrine"
     ]
    },
    {
     "n": "Diamond",
     "p": 10,
     "al": [
      "diamond",
      "carbon"
     ]
    },
    {
     "n": "Topaz",
     "p": 15,
     "al": [
      "topaz"
     ]
    },
    {
     "n": "Garnet",
     "p": 25,
     "al": [
      "garnet",
      "almandine",
      "pyrope",
      "grossular",
      "spessartine",
      "andradite",
      "uvarovite"
     ]
    },
    {
     "n": "Corundum",
     "p": 30,
     "al": [
      "corundum",
      "ruby",
      "sapphire",
      "emery"
     ]
    },
    {
     "n": "Beryl",
     "p": 40,
     "al": [
      "beryl",
      "emerald",
      "aquamarine",
      "morganite"
     ]
    },
    {
     "n": "Zircon",
     "p": 60,
     "al": [
      "zircon"
     ]
    },
    {
     "n": "Tourmaline",
     "p": 55,
     "al": [
      "tourmaline",
      "schorl",
      "elbaite"
     ]
    },
    {
     "n": "Spinel",
     "p": 70,
     "al": [
      "spinel"
     ]
    },
    {
     "n": "Chrysoberyl",
     "p": 90,
     "al": [
      "chrysoberyl",
      "alexandrite",
      "cymophane"
     ]
    },
    {
     "n": "Moissanite",
     "p": 95,
     "al": [
      "moissanite",
      "silicon carbide"
     ]
    },
    {
     "n": "Staurolite",
     "p": 70,
     "al": []
    },
    {
     "n": "Andalusite",
     "p": 75,
     "al": []
    },
    {
     "n": "Cordierite",
     "p": 80,
     "al": [
      "iolite"
     ]
    },
    {
     "n": "Danburite",
     "p": 85,
     "al": []
    },
    {
     "n": "Dumortierite",
     "p": 85,
     "al": []
    },
    {
     "n": "Gahnite",
     "p": 90,
     "al": []
    },
    {
     "n": "Euclase",
     "p": 90,
     "al": []
    },
    {
     "n": "Phenakite",
     "p": 90,
     "al": [
      "phenacite"
     ]
    },
    {
     "n": "Painite",
     "p": 95,
     "al": []
    },
    {
     "n": "Taaffeite",
     "p": 95,
     "al": []
    },
    {
     "n": "Rhodizite",
     "p": 95,
     "al": []
    },
    {
     "n": "Hambergite",
     "p": 95,
     "al": []
    },
    {
     "n": "Lonsdaleite",
     "p": 95,
     "al": []
    }
   ]
  },
  {
   "id": "p02",
   "q": "Name a mineral with a Mohs hardness of 3 or 4.",
   "themes": [
    "minerals"
   ],
   "a": [
    {
     "n": "Calcite",
     "p": 10,
     "al": [
      "calcite",
      "iceland spar"
     ]
    },
    {
     "n": "Fluorite",
     "p": 10,
     "al": [
      "fluorite",
      "fluorspar",
      "fluor"
     ]
    },
    {
     "n": "Malachite",
     "p": 25,
     "al": [
      "malachite"
     ]
    },
    {
     "n": "Azurite",
     "p": 40,
     "al": [
      "azurite"
     ]
    },
    {
     "n": "Sphalerite",
     "p": 35,
     "al": [
      "sphalerite",
      "zinc blende",
      "blende"
     ]
    },
    {
     "n": "Chalcopyrite",
     "p": 65,
     "al": [
      "chalcopyrite",
      "copper pyrites"
     ]
    },
    {
     "n": "Rhodochrosite",
     "p": 60,
     "al": [
      "rhodochrosite",
      "inca rose"
     ]
    },
    {
     "n": "Aragonite",
     "p": 70,
     "al": [
      "aragonite"
     ]
    },
    {
     "n": "Siderite",
     "p": 80,
     "al": [
      "siderite",
      "chalybite"
     ]
    },
    {
     "n": "Dolomite",
     "p": 15,
     "al": []
    },
    {
     "n": "Barite",
     "p": 30,
     "al": [
      "baryte"
     ]
    },
    {
     "n": "Anhydrite",
     "p": 40,
     "al": []
    },
    {
     "n": "Magnesite",
     "p": 45,
     "al": []
    },
    {
     "n": "Cerussite",
     "p": 55,
     "al": []
    },
    {
     "n": "Celestine",
     "p": 60,
     "al": [
      "celestite"
     ]
    },
    {
     "n": "Smithsonite",
     "p": 60,
     "al": []
    },
    {
     "n": "Bornite",
     "p": 55,
     "al": [
      "peacock ore"
     ]
    },
    {
     "n": "Cuprite",
     "p": 60,
     "al": []
    },
    {
     "n": "Native copper",
     "p": 60,
     "al": [
      "copper"
     ]
    },
    {
     "n": "Strontianite",
     "p": 75,
     "al": []
    },
    {
     "n": "Witherite",
     "p": 75,
     "al": []
    },
    {
     "n": "Ankerite",
     "p": 75,
     "al": []
    },
    {
     "n": "Pyromorphite",
     "p": 70,
     "al": []
    },
    {
     "n": "Vanadinite",
     "p": 65,
     "al": []
    },
    {
     "n": "Wulfenite",
     "p": 65,
     "al": []
    },
    {
     "n": "Tetrahedrite",
     "p": 70,
     "al": []
    },
    {
     "n": "Pentlandite",
     "p": 75,
     "al": []
    },
    {
     "n": "Pyrrhotite",
     "p": 70,
     "al": []
    },
    {
     "n": "Stilbite",
     "p": 80,
     "al": []
    },
    {
     "n": "Heulandite",
     "p": 80,
     "al": []
    },
    {
     "n": "Alunite",
     "p": 85,
     "al": []
    },
    {
     "n": "Millerite",
     "p": 85,
     "al": []
    },
    {
     "n": "Enargite",
     "p": 80,
     "al": []
    },
    {
     "n": "Antigorite",
     "p": 85,
     "al": [
      "serpentine"
     ]
    },
    {
     "n": "Platinum",
     "p": 90,
     "al": [
      "native platinum"
     ]
    }
   ]
  },
  {
   "id": "p03",
   "q": "Name a geological period of the Palaeozoic era.",
   "themes": [
    "periods"
   ],
   "a": [
    {
     "n": "Cambrian",
     "p": 5,
     "al": [
      "cambrian"
     ]
    },
    {
     "n": "Ordovician",
     "p": 10,
     "al": [
      "ordovician"
     ]
    },
    {
     "n": "Silurian",
     "p": 15,
     "al": [
      "silurian"
     ]
    },
    {
     "n": "Devonian",
     "p": 10,
     "al": [
      "devonian"
     ]
    },
    {
     "n": "Carboniferous",
     "p": 15,
     "al": [
      "carboniferous",
      "carbon"
     ]
    },
    {
     "n": "Permian",
     "p": 15,
     "al": [
      "permian",
      "perm"
     ]
    }
   ]
  },
  {
   "id": "p04",
   "q": "Name a period of the Proterozoic eon.",
   "themes": [
    "periods"
   ],
   "a": [
    {
     "n": "Ediacaran",
     "p": 40,
     "al": [
      "ediacaran",
      "vendian"
     ]
    },
    {
     "n": "Cryogenian",
     "p": 70,
     "al": [
      "cryogenian",
      "snowball earth period"
     ]
    },
    {
     "n": "Tonian",
     "p": 85,
     "al": [
      "tonian"
     ]
    },
    {
     "n": "Stenian",
     "p": 95,
     "al": [
      "stenian"
     ]
    },
    {
     "n": "Ectasian",
     "p": 98,
     "al": [
      "ectasian"
     ]
    },
    {
     "n": "Calymmian",
     "p": 98,
     "al": [
      "calymmian"
     ]
    },
    {
     "n": "Statherian",
     "p": 98,
     "al": [
      "statherian"
     ]
    },
    {
     "n": "Orosirian",
     "p": 98,
     "al": [
      "orosirian"
     ]
    },
    {
     "n": "Rhyacian",
     "p": 98,
     "al": [
      "rhyacian"
     ]
    },
    {
     "n": "Siderian",
     "p": 98,
     "al": [
      "siderian"
     ]
    }
   ]
  },
  {
   "id": "p05",
   "q": "Name a mass extinction event in Earth history.",
   "themes": [
    "extinction"
   ],
   "a": [
    {
     "n": "End-Permian",
     "p": 5,
     "al": [
      "great dying",
      "permian triassic",
      "p t",
      "permian extinction",
      "end permian",
      "p-t"
     ]
    },
    {
     "n": "End-Cretaceous",
     "p": 5,
     "al": [
      "k pg",
      "k-pg",
      "cretaceous palaeogene",
      "cretaceous paleogene",
      "k t",
      "chicxulub",
      "dinosaur extinction",
      "end cretaceous"
     ]
    },
    {
     "n": "End-Triassic",
     "p": 25,
     "al": [
      "triassic jurassic",
      "tj",
      "end triassic"
     ]
    },
    {
     "n": "Late Devonian",
     "p": 40,
     "al": [
      "kellwasser",
      "frasnian famennian",
      "late devonian"
     ]
    },
    {
     "n": "End-Ordovician",
     "p": 45,
     "al": [
      "ordovician silurian",
      "hirnantian",
      "end ordovician"
     ]
    },
    {
     "n": "Pleistocene megafauna",
     "p": 60,
     "al": [
      "megafauna",
      "ice age extinction",
      "megafaunal"
     ]
    },
    {
     "n": "Capitanian",
     "p": 75,
     "al": [
      "guadalupian",
      "capitanian"
     ]
    },
    {
     "n": "Toarcian",
     "p": 80,
     "al": [
      "toarcian",
      "early jurassic event"
     ]
    },
    {
     "n": "Eocene–Oligocene",
     "p": 90,
     "al": [
      "eocene oligocene",
      "grande coupure",
      "eocene extinction"
     ]
    },
    {
     "n": "Holocene extinction",
     "p": 30,
     "al": [
      "sixth mass extinction",
      "anthropocene extinction",
      "sixth extinction"
     ]
    },
    {
     "n": "Hangenberg event",
     "p": 80,
     "al": [
      "hangenberg",
      "end devonian"
     ]
    },
    {
     "n": "PETM benthic extinction",
     "p": 80,
     "al": [
      "petm",
      "paleocene eocene thermal maximum",
      "palaeocene eocene thermal maximum"
     ]
    },
    {
     "n": "Cenomanian–Turonian",
     "p": 85,
     "al": [
      "cenomanian turonian",
      "oae2"
     ]
    },
    {
     "n": "Carnian Pluvial Event",
     "p": 85,
     "al": [
      "carnian",
      "carnian pluvial"
     ]
    },
    {
     "n": "End-Ediacaran",
     "p": 85,
     "al": [
      "end ediacaran",
      "kotlin crisis"
     ]
    },
    {
     "n": "End-Botomian",
     "p": 90,
     "al": [
      "botomian",
      "sinsk event"
     ]
    },
    {
     "n": "Lau event",
     "p": 90,
     "al": [
      "lau"
     ]
    }
   ]
  },
  {
   "id": "p06",
   "q": "Name an animal from the Burgess Shale.",
   "themes": [
    "fossils"
   ],
   "a": [
    {
     "n": "Anomalocaris",
     "p": 5,
     "al": [
      "anomalocaris"
     ]
    },
    {
     "n": "Marrella",
     "p": 10,
     "al": [
      "marrella"
     ]
    },
    {
     "n": "Hallucigenia",
     "p": 20,
     "al": [
      "hallucigenia"
     ]
    },
    {
     "n": "Opabinia",
     "p": 15,
     "al": [
      "opabinia"
     ]
    },
    {
     "n": "Wiwaxia",
     "p": 45,
     "al": [
      "wiwaxia"
     ]
    },
    {
     "n": "Pikaia",
     "p": 50,
     "al": [
      "pikaia"
     ]
    },
    {
     "n": "Canadaspis",
     "p": 75,
     "al": [
      "canadaspis"
     ]
    },
    {
     "n": "Waptia",
     "p": 70,
     "al": [
      "waptia"
     ]
    },
    {
     "n": "Yohoia",
     "p": 80,
     "al": [
      "yohoia"
     ]
    },
    {
     "n": "Sanctacaris",
     "p": 85,
     "al": [
      "sanctacaris"
     ]
    },
    {
     "n": "Trilobite",
     "p": 15,
     "al": [
      "trilobites"
     ]
    },
    {
     "n": "Sponge",
     "p": 25,
     "al": [
      "sponges"
     ]
    },
    {
     "n": "Ottoia",
     "p": 70,
     "al": []
    },
    {
     "n": "Sidneyia",
     "p": 70,
     "al": []
    },
    {
     "n": "Aysheaia",
     "p": 70,
     "al": []
    },
    {
     "n": "Hurdia",
     "p": 75,
     "al": []
    },
    {
     "n": "Leanchoilia",
     "p": 75,
     "al": []
    },
    {
     "n": "Olenoides",
     "p": 75,
     "al": []
    },
    {
     "n": "Burgessia",
     "p": 80,
     "al": []
    },
    {
     "n": "Naraoia",
     "p": 80,
     "al": []
    },
    {
     "n": "Nectocaris",
     "p": 80,
     "al": []
    },
    {
     "n": "Titanokorys",
     "p": 80,
     "al": []
    },
    {
     "n": "Odaraia",
     "p": 85,
     "al": []
    },
    {
     "n": "Amiskwia",
     "p": 85,
     "al": []
    },
    {
     "n": "Emeraldella",
     "p": 85,
     "al": []
    },
    {
     "n": "Odontogriphus",
     "p": 85,
     "al": []
    },
    {
     "n": "Metaspriggina",
     "p": 85,
     "al": []
    },
    {
     "n": "Vauxia",
     "p": 85,
     "al": []
    },
    {
     "n": "Eldonia",
     "p": 85,
     "al": []
    },
    {
     "n": "Selkirkia",
     "p": 85,
     "al": []
    },
    {
     "n": "Haplophrentis",
     "p": 85,
     "al": []
    },
    {
     "n": "Tuzoia",
     "p": 85,
     "al": []
    },
    {
     "n": "Isoxys",
     "p": 85,
     "al": []
    },
    {
     "n": "Canadia",
     "p": 85,
     "al": []
    },
    {
     "n": "Cambroraster",
     "p": 85,
     "al": []
    },
    {
     "n": "Dinomischus",
     "p": 90,
     "al": []
    },
    {
     "n": "Habelia",
     "p": 90,
     "al": []
    },
    {
     "n": "Helmetia",
     "p": 90,
     "al": []
    },
    {
     "n": "Thaumaptilon",
     "p": 90,
     "al": []
    },
    {
     "n": "Orthrozanclus",
     "p": 90,
     "al": []
    },
    {
     "n": "Choia",
     "p": 90,
     "al": []
    },
    {
     "n": "Molaria",
     "p": 90,
     "al": []
    },
    {
     "n": "Perspicaris",
     "p": 90,
     "al": []
    },
    {
     "n": "Burgessochaeta",
     "p": 90,
     "al": []
    },
    {
     "n": "Kootenia",
     "p": 90,
     "al": []
    },
    {
     "n": "Ehmaniella",
     "p": 90,
     "al": []
    },
    {
     "n": "Banffia",
     "p": 95,
     "al": []
    }
   ]
  },
  {
   "id": "p07",
   "q": "Name a famous fossil from the Jurassic Coast of Dorset.",
   "themes": [
    "fossils",
    "uk"
   ],
   "a": [
    {
     "n": "Ichthyosaur",
     "p": 5,
     "al": [
      "ichthyosaur",
      "ichthyosaurus",
      "fish lizard"
     ]
    },
    {
     "n": "Plesiosaur",
     "p": 5,
     "al": [
      "plesiosaur",
      "plesiosaurus"
     ]
    },
    {
     "n": "Ammonite",
     "p": 10,
     "al": [
      "ammonite",
      "ammonites"
     ]
    },
    {
     "n": "Pterosaur",
     "p": 30,
     "al": [
      "pterosaur",
      "pterodactyl"
     ]
    },
    {
     "n": "Belemnite",
     "p": 35,
     "al": [
      "belemnite",
      "belemnites",
      "thunderbolt"
     ]
    },
    {
     "n": "Crinoid",
     "p": 40,
     "al": [
      "crinoid",
      "sea lily"
     ]
    },
    {
     "n": "Lepidotes",
     "p": 85,
     "al": [
      "lepidotes"
     ]
    },
    {
     "n": "Dapedium",
     "p": 90,
     "al": [
      "dapedium"
     ]
    },
    {
     "n": "Gryphaea",
     "p": 45,
     "al": [
      "devils toenail",
      "devil s toenail",
      "devil’s toenail"
     ]
    },
    {
     "n": "Sea urchin",
     "p": 45,
     "al": [
      "echinoid"
     ]
    },
    {
     "n": "Brachiopod",
     "p": 40,
     "al": []
    },
    {
     "n": "Pliosaur",
     "p": 50,
     "al": [
      "pliosaurus",
      "kimmeridge pliosaur"
     ]
    },
    {
     "n": "Coprolite",
     "p": 50,
     "al": []
    },
    {
     "n": "Dinosaur footprints",
     "p": 55,
     "al": [
      "footprints",
      "trackway",
      "dinosaur tracks"
     ]
    },
    {
     "n": "Fossil forest",
     "p": 60,
     "al": [
      "fossil trees",
      "lulworth fossil forest"
     ]
    },
    {
     "n": "Scelidosaurus",
     "p": 65,
     "al": []
    },
    {
     "n": "Shark",
     "p": 70,
     "al": [
      "hybodus"
     ]
    },
    {
     "n": "Crocodile",
     "p": 70,
     "al": [
      "crocodilian",
      "steneosaurus"
     ]
    },
    {
     "n": "Dimorphodon",
     "p": 75,
     "al": []
    },
    {
     "n": "Turtle",
     "p": 75,
     "al": []
    },
    {
     "n": "Temnodontosaurus",
     "p": 80,
     "al": []
    },
    {
     "n": "Mammal",
     "p": 80,
     "al": [
      "purbeck mammals"
     ]
    },
    {
     "n": "Insect",
     "p": 85,
     "al": [
      "dragonfly"
     ]
    },
    {
     "n": "Asteroceras",
     "p": 85,
     "al": []
    },
    {
     "n": "Promicroceras",
     "p": 90,
     "al": []
    }
   ]
  },
  {
   "id": "p08",
   "q": "Name a dinosaur named before 1900.",
   "themes": [
    "dinosaurs"
   ],
   "a": [
    {
     "n": "Megalosaurus",
     "p": 10,
     "al": [
      "megalosaurus"
     ]
    },
    {
     "n": "Iguanodon",
     "p": 10,
     "al": [
      "iguanodon"
     ]
    },
    {
     "n": "Stegosaurus",
     "p": 15,
     "al": [
      "stegosaurus"
     ]
    },
    {
     "n": "Allosaurus",
     "p": 25,
     "al": [
      "allosaurus"
     ]
    },
    {
     "n": "Hylaeosaurus",
     "p": 35,
     "al": [
      "hylaeosaurus"
     ]
    },
    {
     "n": "Camarasaurus",
     "p": 40,
     "al": [
      "camarasaurus"
     ]
    },
    {
     "n": "Compsognathus",
     "p": 45,
     "al": [
      "compsognathus"
     ]
    },
    {
     "n": "Plateosaurus",
     "p": 50,
     "al": [
      "plateosaurus"
     ]
    },
    {
     "n": "Hadrosaurus",
     "p": 70,
     "al": [
      "hadrosaurus"
     ]
    },
    {
     "n": "Scelidosaurus",
     "p": 65,
     "al": [
      "scelidosaurus"
     ]
    },
    {
     "n": "Dryosaurus",
     "p": 85,
     "al": [
      "dryosaurus"
     ]
    },
    {
     "n": "Triceratops",
     "p": 15,
     "al": []
    },
    {
     "n": "Diplodocus",
     "p": 15,
     "al": []
    },
    {
     "n": "Apatosaurus",
     "p": 20,
     "al": []
    },
    {
     "n": "Brontosaurus",
     "p": 20,
     "al": []
    },
    {
     "n": "Ceratosaurus",
     "p": 35,
     "al": []
    },
    {
     "n": "Archaeopteryx",
     "p": 40,
     "al": []
    },
    {
     "n": "Cetiosaurus",
     "p": 50,
     "al": []
    },
    {
     "n": "Hypsilophodon",
     "p": 55,
     "al": []
    },
    {
     "n": "Coelophysis",
     "p": 55,
     "al": []
    },
    {
     "n": "Ornithomimus",
     "p": 55,
     "al": []
    },
    {
     "n": "Troodon",
     "p": 60,
     "al": []
    },
    {
     "n": "Camptosaurus",
     "p": 65,
     "al": []
    },
    {
     "n": "Torosaurus",
     "p": 70,
     "al": []
    },
    {
     "n": "Anchisaurus",
     "p": 70,
     "al": []
    },
    {
     "n": "Dryptosaurus",
     "p": 70,
     "al": [
      "laelaps"
     ]
    },
    {
     "n": "Polacanthus",
     "p": 70,
     "al": []
    },
    {
     "n": "Titanosaurus",
     "p": 70,
     "al": []
    },
    {
     "n": "Thecodontosaurus",
     "p": 75,
     "al": []
    },
    {
     "n": "Barosaurus",
     "p": 75,
     "al": []
    },
    {
     "n": "Nodosaurus",
     "p": 80,
     "al": []
    },
    {
     "n": "Monoclonius",
     "p": 80,
     "al": []
    },
    {
     "n": "Pelorosaurus",
     "p": 80,
     "al": []
    },
    {
     "n": "Trachodon",
     "p": 80,
     "al": []
    },
    {
     "n": "Claosaurus",
     "p": 85,
     "al": []
    },
    {
     "n": "Struthiosaurus",
     "p": 85,
     "al": []
    },
    {
     "n": "Coelurus",
     "p": 85,
     "al": []
    },
    {
     "n": "Ammosaurus",
     "p": 90,
     "al": []
    }
   ]
  },
  {
   "id": "p09",
   "q": "Name an igneous rock that forms from volcanic lava.",
   "themes": [
    "rocks"
   ],
   "a": [
    {
     "n": "Basalt",
     "p": 5,
     "al": [
      "basalt"
     ]
    },
    {
     "n": "Andesite",
     "p": 15,
     "al": [
      "andesite"
     ]
    },
    {
     "n": "Rhyolite",
     "p": 20,
     "al": [
      "rhyolite"
     ]
    },
    {
     "n": "Obsidian",
     "p": 30,
     "al": [
      "obsidian",
      "volcanic glass"
     ]
    },
    {
     "n": "Pumice",
     "p": 35,
     "al": [
      "pumice"
     ]
    },
    {
     "n": "Dacite",
     "p": 60,
     "al": [
      "dacite"
     ]
    },
    {
     "n": "Trachyte",
     "p": 75,
     "al": [
      "trachyte"
     ]
    },
    {
     "n": "Phonolite",
     "p": 90,
     "al": [
      "phonolite",
      "clinkstone"
     ]
    },
    {
     "n": "Komatiite",
     "p": 95,
     "al": [
      "komatiite"
     ]
    },
    {
     "n": "Scoria",
     "p": 40,
     "al": []
    },
    {
     "n": "Basaltic andesite",
     "p": 50,
     "al": []
    },
    {
     "n": "Tholeiite",
     "p": 50,
     "al": [
      "tholeiitic basalt"
     ]
    },
    {
     "n": "Perlite",
     "p": 70,
     "al": []
    },
    {
     "n": "Carbonatite",
     "p": 70,
     "al": [
      "natrocarbonatite"
     ]
    },
    {
     "n": "Pitchstone",
     "p": 75,
     "al": []
    },
    {
     "n": "Trachyandesite",
     "p": 75,
     "al": []
    },
    {
     "n": "Basanite",
     "p": 80,
     "al": []
    },
    {
     "n": "Picrite",
     "p": 80,
     "al": [
      "picrobasalt"
     ]
    },
    {
     "n": "Tephrite",
     "p": 85,
     "al": []
    },
    {
     "n": "Latite",
     "p": 85,
     "al": []
    },
    {
     "n": "Boninite",
     "p": 85,
     "al": []
    },
    {
     "n": "Spilite",
     "p": 85,
     "al": []
    },
    {
     "n": "Nephelinite",
     "p": 85,
     "al": []
    },
    {
     "n": "Pantellerite",
     "p": 85,
     "al": []
    },
    {
     "n": "Mugearite",
     "p": 90,
     "al": []
    },
    {
     "n": "Hawaiite",
     "p": 90,
     "al": []
    },
    {
     "n": "Icelandite",
     "p": 90,
     "al": []
    },
    {
     "n": "Leucitite",
     "p": 90,
     "al": []
    },
    {
     "n": "Comendite",
     "p": 90,
     "al": []
    },
    {
     "n": "Shoshonite",
     "p": 90,
     "al": []
    },
    {
     "n": "Tachylyte",
     "p": 90,
     "al": [
      "tachylite"
     ]
    },
    {
     "n": "Benmoreite",
     "p": 95,
     "al": []
    }
   ]
  },
  {
   "id": "p10",
   "q": "Name a sedimentary rock.",
   "themes": [
    "rocks"
   ],
   "a": [
    {
     "n": "Limestone",
     "p": 3,
     "al": [
      "limestone",
      "fossiliferous limestone",
      "reef limestone",
      "lime mudstone"
     ]
    },
    {
     "n": "Sandstone",
     "p": 5,
     "al": [
      "sandstone",
      "arenite"
     ]
    },
    {
     "n": "Shale",
     "p": 5,
     "al": [
      "shale"
     ]
    },
    {
     "n": "Conglomerate",
     "p": 10,
     "al": [
      "conglomerate",
      "puddingstone"
     ]
    },
    {
     "n": "Chalk",
     "p": 15,
     "al": [
      "chalk"
     ]
    },
    {
     "n": "Coal",
     "p": 25,
     "al": [
      "coal",
      "lignite",
      "anthracite",
      "bituminous coal"
     ]
    },
    {
     "n": "Breccia",
     "p": 40,
     "al": [
      "breccia"
     ]
    },
    {
     "n": "Rock salt",
     "p": 50,
     "al": [
      "rock salt",
      "halite rock",
      "halite"
     ]
    },
    {
     "n": "Oolite",
     "p": 55,
     "al": [
      "oolite",
      "oolitic limestone",
      "oolitic"
     ]
    },
    {
     "n": "Travertine",
     "p": 60,
     "al": [
      "travertine",
      "tufa"
     ]
    },
    {
     "n": "Banded iron formation",
     "p": 80,
     "al": [
      "banded iron formation",
      "bif",
      "banded iron"
     ]
    },
    {
     "n": "Diatomite",
     "p": 85,
     "al": [
      "diatomite",
      "diatomaceous earth"
     ]
    },
    {
     "n": "Mudstone",
     "p": 10,
     "al": [
      "mudrock"
     ]
    },
    {
     "n": "Siltstone",
     "p": 15,
     "al": []
    },
    {
     "n": "Claystone",
     "p": 20,
     "al": []
    },
    {
     "n": "Dolostone",
     "p": 30,
     "al": [
      "dolomite",
      "dolomite rock"
     ]
    },
    {
     "n": "Chert",
     "p": 30,
     "al": [
      "jasper",
      "novaculite"
     ]
    },
    {
     "n": "Flint",
     "p": 30,
     "al": []
    },
    {
     "n": "Greywacke",
     "p": 35,
     "al": [
      "graywacke",
      "wacke"
     ]
    },
    {
     "n": "Arkose",
     "p": 40,
     "al": []
    },
    {
     "n": "Evaporite",
     "p": 40,
     "al": []
    },
    {
     "n": "Marl",
     "p": 45,
     "al": [
      "marlstone"
     ]
    },
    {
     "n": "Ironstone",
     "p": 45,
     "al": []
    },
    {
     "n": "Oil shale",
     "p": 50,
     "al": []
    },
    {
     "n": "Rock gypsum",
     "p": 50,
     "al": [
      "gypsum",
      "gypsum rock"
     ]
    },
    {
     "n": "Loess",
     "p": 55,
     "al": []
    },
    {
     "n": "Coquina",
     "p": 55,
     "al": []
    },
    {
     "n": "Turbidite",
     "p": 55,
     "al": []
    },
    {
     "n": "Quartz arenite",
     "p": 60,
     "al": [
      "orthoquartzite",
      "quartz sandstone"
     ]
    },
    {
     "n": "Micrite",
     "p": 65,
     "al": [
      "micritic limestone"
     ]
    },
    {
     "n": "Tillite",
     "p": 65,
     "al": []
    },
    {
     "n": "Grainstone",
     "p": 70,
     "al": []
    },
    {
     "n": "Packstone",
     "p": 70,
     "al": []
    },
    {
     "n": "Wackestone",
     "p": 70,
     "al": []
    },
    {
     "n": "Calcarenite",
     "p": 70,
     "al": []
    },
    {
     "n": "Anhydrite",
     "p": 70,
     "al": [
      "anhydrite rock"
     ]
    },
    {
     "n": "Laterite",
     "p": 70,
     "al": []
    },
    {
     "n": "Bauxite",
     "p": 70,
     "al": []
    },
    {
     "n": "Boundstone",
     "p": 75,
     "al": []
    },
    {
     "n": "Phosphorite",
     "p": 75,
     "al": [
      "phosphate rock"
     ]
    },
    {
     "n": "Diamictite",
     "p": 75,
     "al": []
    },
    {
     "n": "Calcrete",
     "p": 75,
     "al": [
      "caliche"
     ]
    },
    {
     "n": "Stromatolite",
     "p": 75,
     "al": [
      "stromatolitic limestone"
     ]
    },
    {
     "n": "Litharenite",
     "p": 80,
     "al": [
      "lithic sandstone",
      "lithic arenite"
     ]
    },
    {
     "n": "Calcirudite",
     "p": 80,
     "al": []
    },
    {
     "n": "Pisolite",
     "p": 80,
     "al": []
    },
    {
     "n": "Floatstone",
     "p": 85,
     "al": []
    },
    {
     "n": "Rudstone",
     "p": 85,
     "al": []
    },
    {
     "n": "Radiolarite",
     "p": 85,
     "al": []
    },
    {
     "n": "Silcrete",
     "p": 85,
     "al": []
    },
    {
     "n": "Ferricrete",
     "p": 85,
     "al": []
    },
    {
     "n": "Siliceous sinter",
     "p": 85,
     "al": [
      "sinter",
      "geyserite"
     ]
    },
    {
     "n": "Varvite",
     "p": 90,
     "al": []
    },
    {
     "n": "Tempestite",
     "p": 90,
     "al": []
    },
    {
     "n": "Sylvinite",
     "p": 90,
     "al": [
      "potash rock"
     ]
    }
   ]
  },
  {
   "id": "p11",
   "q": "Name a metamorphic rock.",
   "themes": [
    "rocks"
   ],
   "a": [
    {
     "n": "Slate",
     "p": 5,
     "al": [
      "slate"
     ]
    },
    {
     "n": "Marble",
     "p": 5,
     "al": [
      "marble"
     ]
    },
    {
     "n": "Schist",
     "p": 10,
     "al": [
      "schist"
     ]
    },
    {
     "n": "Gneiss",
     "p": 10,
     "al": [
      "gneiss"
     ]
    },
    {
     "n": "Quartzite",
     "p": 20,
     "al": [
      "quartzite"
     ]
    },
    {
     "n": "Hornfels",
     "p": 50,
     "al": [
      "hornfels"
     ]
    },
    {
     "n": "Serpentinite",
     "p": 55,
     "al": [
      "serpentinite",
      "serpentine"
     ]
    },
    {
     "n": "Eclogite",
     "p": 65,
     "al": [
      "eclogite"
     ]
    },
    {
     "n": "Amphibolite",
     "p": 75,
     "al": [
      "amphibolite"
     ]
    },
    {
     "n": "Migmatite",
     "p": 75,
     "al": [
      "migmatite"
     ]
    },
    {
     "n": "Greenschist",
     "p": 80,
     "al": [
      "greenschist"
     ]
    },
    {
     "n": "Granulite",
     "p": 85,
     "al": [
      "granulite"
     ]
    },
    {
     "n": "Mylonite",
     "p": 88,
     "al": [
      "mylonite"
     ]
    },
    {
     "n": "Phyllite",
     "p": 15,
     "al": []
    },
    {
     "n": "Soapstone",
     "p": 40,
     "al": [
      "steatite"
     ]
    },
    {
     "n": "Blueschist",
     "p": 60,
     "al": []
    },
    {
     "n": "Greenstone",
     "p": 65,
     "al": []
    },
    {
     "n": "Skarn",
     "p": 65,
     "al": []
    },
    {
     "n": "Metaconglomerate",
     "p": 75,
     "al": []
    },
    {
     "n": "Metabasalt",
     "p": 75,
     "al": [
      "metagabbro",
      "metabasite"
     ]
    },
    {
     "n": "Calc-silicate",
     "p": 80,
     "al": [
      "calc silicate"
     ]
    },
    {
     "n": "Metapelite",
     "p": 80,
     "al": []
    },
    {
     "n": "Cataclasite",
     "p": 80,
     "al": []
    },
    {
     "n": "Charnockite",
     "p": 85,
     "al": []
    },
    {
     "n": "Granofels",
     "p": 90,
     "al": []
    },
    {
     "n": "Jadeitite",
     "p": 90,
     "al": []
    },
    {
     "n": "Rodingite",
     "p": 90,
     "al": []
    },
    {
     "n": "Whiteschist",
     "p": 95,
     "al": []
    }
   ]
  },
  {
   "id": "p12",
   "q": "Name a mountain range.",
   "themes": [
    "history",
    "stratigraphy"
   ],
   "a": [
    {
     "n": "Himalaya",
     "p": 5,
     "al": [
      "himalayas",
      "the himalayas"
     ]
    },
    {
     "n": "Alps",
     "p": 5,
     "al": [
      "the alps"
     ]
    },
    {
     "n": "Andes",
     "p": 5,
     "al": []
    },
    {
     "n": "Rocky Mountains",
     "p": 8,
     "al": [
      "rockies"
     ]
    },
    {
     "n": "Appalachians",
     "p": 20,
     "al": [
      "appalachian mountains"
     ]
    },
    {
     "n": "Pyrenees",
     "p": 25,
     "al": []
    },
    {
     "n": "Urals",
     "p": 25,
     "al": [
      "ural mountains"
     ]
    },
    {
     "n": "Atlas Mountains",
     "p": 30,
     "al": [
      "atlas"
     ]
    },
    {
     "n": "Carpathians",
     "p": 35,
     "al": [
      "carpathian mountains"
     ]
    },
    {
     "n": "Caucasus",
     "p": 35,
     "al": []
    },
    {
     "n": "Sierra Nevada",
     "p": 40,
     "al": []
    },
    {
     "n": "Apennines",
     "p": 45,
     "al": []
    },
    {
     "n": "Karakoram",
     "p": 50,
     "al": []
    },
    {
     "n": "Southern Alps",
     "p": 50,
     "al": []
    },
    {
     "n": "Hindu Kush",
     "p": 55,
     "al": []
    },
    {
     "n": "Great Dividing Range",
     "p": 55,
     "al": []
    },
    {
     "n": "Zagros",
     "p": 60,
     "al": [
      "zagros mountains"
     ]
    },
    {
     "n": "Drakensberg",
     "p": 60,
     "al": []
    },
    {
     "n": "Tian Shan",
     "p": 65,
     "al": [
      "tien shan"
     ]
    },
    {
     "n": "Pamirs",
     "p": 70,
     "al": [
      "pamir",
      "pamir mountains"
     ]
    },
    {
     "n": "Dinarides",
     "p": 70,
     "al": [
      "dinaric alps"
     ]
    },
    {
     "n": "Altai",
     "p": 75,
     "al": [
      "altai mountains"
     ]
    },
    {
     "n": "Scandinavian Mountains",
     "p": 75,
     "al": [
      "scandes"
     ]
    },
    {
     "n": "Transantarctic Mountains",
     "p": 85,
     "al": []
    },
    {
     "n": "Brooks Range",
     "p": 85,
     "al": []
    },
    {
     "n": "Dolomites",
     "p": 30,
     "al": []
    },
    {
     "n": "Jura",
     "p": 30,
     "al": [
      "jura mountains"
     ]
    },
    {
     "n": "Pennines",
     "p": 30,
     "al": []
    },
    {
     "n": "Grampians",
     "p": 35,
     "al": [
      "grampian mountains"
     ]
    },
    {
     "n": "Cairngorms",
     "p": 35,
     "al": []
    },
    {
     "n": "Snowdonia",
     "p": 35,
     "al": [
      "snowdon massif",
      "eryri"
     ]
    },
    {
     "n": "Cascades",
     "p": 40,
     "al": [
      "cascade range"
     ]
    },
    {
     "n": "Scottish Highlands",
     "p": 40,
     "al": [
      "highlands"
     ]
    },
    {
     "n": "Lake District",
     "p": 40,
     "al": [
      "cumbrian mountains"
     ]
    },
    {
     "n": "Brecon Beacons",
     "p": 45,
     "al": [
      "bannau brycheiniog"
     ]
    },
    {
     "n": "Cambrian Mountains",
     "p": 45,
     "al": []
    },
    {
     "n": "Sierra Madre",
     "p": 50,
     "al": [
      "sierra madre occidental",
      "sierra madre oriental"
     ]
    },
    {
     "n": "Southern Uplands",
     "p": 50,
     "al": []
    },
    {
     "n": "Mourne Mountains",
     "p": 50,
     "al": [
      "mournes"
     ]
    },
    {
     "n": "Tatra",
     "p": 50,
     "al": [
      "tatras",
      "tatra mountains"
     ]
    },
    {
     "n": "Wicklow Mountains",
     "p": 55,
     "al": []
    },
    {
     "n": "Cheviot Hills",
     "p": 55,
     "al": [
      "cheviots"
     ]
    },
    {
     "n": "Massif Central",
     "p": 55,
     "al": []
    },
    {
     "n": "Alaska Range",
     "p": 60,
     "al": []
    },
    {
     "n": "Japanese Alps",
     "p": 60,
     "al": []
    },
    {
     "n": "Balkan Mountains",
     "p": 60,
     "al": [
      "stara planina"
     ]
    },
    {
     "n": "Black Forest",
     "p": 60,
     "al": [
      "schwarzwald"
     ]
    },
    {
     "n": "Vosges",
     "p": 60,
     "al": []
    },
    {
     "n": "Cantabrian Mountains",
     "p": 60,
     "al": []
    },
    {
     "n": "Adirondacks",
     "p": 60,
     "al": []
    },
    {
     "n": "Julian Alps",
     "p": 60,
     "al": []
    },
    {
     "n": "Taurus Mountains",
     "p": 65,
     "al": [
      "taurus"
     ]
    },
    {
     "n": "Western Ghats",
     "p": 65,
     "al": []
    },
    {
     "n": "Kunlun",
     "p": 70,
     "al": [
      "kunlun shan"
     ]
    },
    {
     "n": "Rwenzori",
     "p": 70,
     "al": [
      "ruwenzori"
     ]
    },
    {
     "n": "Ethiopian Highlands",
     "p": 70,
     "al": []
    },
    {
     "n": "Coast Mountains",
     "p": 70,
     "al": []
    },
    {
     "n": "Black Hills",
     "p": 70,
     "al": []
    },
    {
     "n": "Flinders Ranges",
     "p": 70,
     "al": []
    },
    {
     "n": "Snowy Mountains",
     "p": 70,
     "al": []
    },
    {
     "n": "Cordillera Blanca",
     "p": 70,
     "al": []
    },
    {
     "n": "Cape Fold Mountains",
     "p": 70,
     "al": [
      "cape fold belt"
     ]
    },
    {
     "n": "Ahaggar",
     "p": 70,
     "al": [
      "hoggar"
     ]
    },
    {
     "n": "Virunga",
     "p": 70,
     "al": []
    },
    {
     "n": "Betic Cordillera",
     "p": 70,
     "al": [
      "betics"
     ]
    },
    {
     "n": "MacGillycuddy’s Reeks",
     "p": 70,
     "al": [
      "macgillycuddys reeks"
     ]
    },
    {
     "n": "Harz",
     "p": 70,
     "al": []
    },
    {
     "n": "Alborz",
     "p": 75,
     "al": [
      "elburz"
     ]
    },
    {
     "n": "Wasatch",
     "p": 75,
     "al": [
      "wasatch range"
     ]
    },
    {
     "n": "Sangre de Cristo",
     "p": 75,
     "al": []
    },
    {
     "n": "Tibesti",
     "p": 75,
     "al": []
    },
    {
     "n": "Rif",
     "p": 75,
     "al": []
    },
    {
     "n": "Hajar",
     "p": 75,
     "al": [
      "hajar mountains"
     ]
    },
    {
     "n": "Rhodope",
     "p": 75,
     "al": []
    },
    {
     "n": "Pindus",
     "p": 75,
     "al": []
    },
    {
     "n": "Ore Mountains",
     "p": 75,
     "al": [
      "erzgebirge"
     ]
    },
    {
     "n": "Sperrins",
     "p": 75,
     "al": [
      "sperrin mountains"
     ]
    },
    {
     "n": "Guiana Highlands",
     "p": 75,
     "al": []
    },
    {
     "n": "Aravalli",
     "p": 80,
     "al": []
    },
    {
     "n": "Eastern Ghats",
     "p": 80,
     "al": []
    },
    {
     "n": "Pontic Mountains",
     "p": 80,
     "al": []
    },
    {
     "n": "Simien",
     "p": 80,
     "al": [
      "semien"
     ]
    },
    {
     "n": "Ouachita",
     "p": 80,
     "al": [
      "ouachita mountains"
     ]
    },
    {
     "n": "Serra do Mar",
     "p": 80,
     "al": []
    },
    {
     "n": "Hengduan",
     "p": 85,
     "al": []
    },
    {
     "n": "Qinling",
     "p": 85,
     "al": []
    },
    {
     "n": "Sudetes",
     "p": 85,
     "al": []
    },
    {
     "n": "Vindhya",
     "p": 85,
     "al": []
    },
    {
     "n": "Annamite",
     "p": 85,
     "al": [
      "annamite range",
      "truong son"
     ]
    },
    {
     "n": "Owen Stanley",
     "p": 85,
     "al": [
      "owen stanley range"
     ]
    },
    {
     "n": "MacDonnell Ranges",
     "p": 85,
     "al": []
    },
    {
     "n": "Mackenzie Mountains",
     "p": 85,
     "al": []
    },
    {
     "n": "Ellsworth Mountains",
     "p": 85,
     "al": []
    },
    {
     "n": "Sayan",
     "p": 85,
     "al": []
    },
    {
     "n": "Verkhoyansk",
     "p": 85,
     "al": []
    },
    {
     "n": "Aïr",
     "p": 85,
     "al": [
      "air mountains"
     ]
    },
    {
     "n": "Sierra Nevada de Santa Marta",
     "p": 85,
     "al": []
    },
    {
     "n": "Kaikoura Ranges",
     "p": 85,
     "al": []
    },
    {
     "n": "Sulaiman",
     "p": 90,
     "al": []
    },
    {
     "n": "Barisan",
     "p": 90,
     "al": [
      "bukit barisan"
     ]
    },
    {
     "n": "Torngat",
     "p": 90,
     "al": [
      "torngat mountains"
     ]
    },
    {
     "n": "Stanovoy",
     "p": 90,
     "al": []
    },
    {
     "n": "Chersky",
     "p": 90,
     "al": []
    },
    {
     "n": "Karawanks",
     "p": 90,
     "al": [
      "karavanke"
     ]
    }
   ]
  },
  {
   "id": "p13",
   "q": "Name a gemstone.",
   "themes": [
    "history"
   ],
   "a": [
    {
     "n": "Diamond",
     "p": 5,
     "al": []
    },
    {
     "n": "Ruby",
     "p": 8,
     "al": []
    },
    {
     "n": "Sapphire",
     "p": 8,
     "al": []
    },
    {
     "n": "Emerald",
     "p": 8,
     "al": []
    },
    {
     "n": "Amethyst",
     "p": 15,
     "al": []
    },
    {
     "n": "Opal",
     "p": 20,
     "al": []
    },
    {
     "n": "Topaz",
     "p": 25,
     "al": []
    },
    {
     "n": "Garnet",
     "p": 25,
     "al": []
    },
    {
     "n": "Aquamarine",
     "p": 30,
     "al": []
    },
    {
     "n": "Jade",
     "p": 35,
     "al": [
      "jadeite",
      "nephrite"
     ]
    },
    {
     "n": "Peridot",
     "p": 35,
     "al": [
      "olivine",
      "chrysolite"
     ]
    },
    {
     "n": "Turquoise",
     "p": 35,
     "al": []
    },
    {
     "n": "Lapis lazuli",
     "p": 45,
     "al": [
      "lapis"
     ]
    },
    {
     "n": "Tourmaline",
     "p": 50,
     "al": []
    },
    {
     "n": "Moonstone",
     "p": 55,
     "al": []
    },
    {
     "n": "Zircon",
     "p": 65,
     "al": []
    },
    {
     "n": "Tanzanite",
     "p": 60,
     "al": [
      "zoisite"
     ]
    },
    {
     "n": "Spinel",
     "p": 70,
     "al": []
    },
    {
     "n": "Alexandrite",
     "p": 75,
     "al": []
    },
    {
     "n": "Morganite",
     "p": 80,
     "al": []
    },
    {
     "n": "Kunzite",
     "p": 85,
     "al": []
    },
    {
     "n": "Iolite",
     "p": 85,
     "al": [
      "cordierite"
     ]
    },
    {
     "n": "Tsavorite",
     "p": 90,
     "al": []
    },
    {
     "n": "Benitoite",
     "p": 95,
     "al": []
    },
    {
     "n": "Citrine",
     "p": 25,
     "al": []
    },
    {
     "n": "Agate",
     "p": 25,
     "al": []
    },
    {
     "n": "Pearl",
     "p": 30,
     "al": []
    },
    {
     "n": "Amber",
     "p": 30,
     "al": []
    },
    {
     "n": "Onyx",
     "p": 30,
     "al": []
    },
    {
     "n": "Rose quartz",
     "p": 30,
     "al": []
    },
    {
     "n": "Tiger’s eye",
     "p": 35,
     "al": [
      "tigers eye",
      "tiger eye"
     ]
    },
    {
     "n": "Smoky quartz",
     "p": 40,
     "al": []
    },
    {
     "n": "Jasper",
     "p": 40,
     "al": []
    },
    {
     "n": "Beryl",
     "p": 40,
     "al": []
    },
    {
     "n": "Malachite",
     "p": 40,
     "al": []
    },
    {
     "n": "Carnelian",
     "p": 45,
     "al": [
      "cornelian"
     ]
    },
    {
     "n": "Corundum",
     "p": 45,
     "al": []
    },
    {
     "n": "Coral",
     "p": 50,
     "al": []
    },
    {
     "n": "Chalcedony",
     "p": 50,
     "al": []
    },
    {
     "n": "Bloodstone",
     "p": 55,
     "al": [
      "heliotrope"
     ]
    },
    {
     "n": "Labradorite",
     "p": 55,
     "al": []
    },
    {
     "n": "Jet",
     "p": 60,
     "al": []
    },
    {
     "n": "Aventurine",
     "p": 60,
     "al": []
    },
    {
     "n": "Amazonite",
     "p": 60,
     "al": []
    },
    {
     "n": "Chrysoprase",
     "p": 65,
     "al": []
    },
    {
     "n": "Sunstone",
     "p": 70,
     "al": []
    },
    {
     "n": "Ametrine",
     "p": 70,
     "al": []
    },
    {
     "n": "Sodalite",
     "p": 70,
     "al": []
    },
    {
     "n": "Pyrope",
     "p": 70,
     "al": []
    },
    {
     "n": "Almandine",
     "p": 70,
     "al": []
    },
    {
     "n": "Fluorite",
     "p": 70,
     "al": []
    },
    {
     "n": "Chrysoberyl",
     "p": 75,
     "al": [
      "cats eye",
      "cat’s eye"
     ]
    },
    {
     "n": "Chrysocolla",
     "p": 75,
     "al": []
    },
    {
     "n": "Moldavite",
     "p": 75,
     "al": []
    },
    {
     "n": "Rhodochrosite",
     "p": 75,
     "al": []
    },
    {
     "n": "Heliodor",
     "p": 80,
     "al": []
    },
    {
     "n": "Rubellite",
     "p": 80,
     "al": []
    },
    {
     "n": "Prasiolite",
     "p": 80,
     "al": []
    },
    {
     "n": "Spessartine",
     "p": 80,
     "al": []
    },
    {
     "n": "Diopside",
     "p": 80,
     "al": []
    },
    {
     "n": "Demantoid",
     "p": 85,
     "al": []
    },
    {
     "n": "Rhodolite",
     "p": 85,
     "al": []
    },
    {
     "n": "Hessonite",
     "p": 85,
     "al": []
    },
    {
     "n": "Indicolite",
     "p": 85,
     "al": []
    },
    {
     "n": "Kyanite",
     "p": 85,
     "al": []
    },
    {
     "n": "Andalusite",
     "p": 85,
     "al": []
    },
    {
     "n": "Titanite",
     "p": 85,
     "al": [
      "sphene"
     ]
    },
    {
     "n": "Charoite",
     "p": 85,
     "al": []
    },
    {
     "n": "Sugilite",
     "p": 85,
     "al": []
    },
    {
     "n": "Larimar",
     "p": 85,
     "al": []
    },
    {
     "n": "Red beryl",
     "p": 90,
     "al": [
      "bixbite"
     ]
    },
    {
     "n": "Danburite",
     "p": 90,
     "al": []
    },
    {
     "n": "Variscite",
     "p": 90,
     "al": []
    },
    {
     "n": "Sinhalite",
     "p": 95,
     "al": []
    },
    {
     "n": "Taaffeite",
     "p": 95,
     "al": []
    },
    {
     "n": "Grandidierite",
     "p": 95,
     "al": []
    },
    {
     "n": "Painite",
     "p": 95,
     "al": []
    }
   ]
  },
  {
   "id": "p14",
   "q": "Name a layer or boundary inside the Earth.",
   "themes": [
    "interior"
   ],
   "a": [
    {
     "n": "Crust",
     "p": 5,
     "al": [
      "crust",
      "continental crust"
     ]
    },
    {
     "n": "Mantle",
     "p": 5,
     "al": [
      "mantle"
     ]
    },
    {
     "n": "Core",
     "p": 5,
     "al": [
      "core",
      "earth's core"
     ]
    },
    {
     "n": "Lithosphere",
     "p": 20,
     "al": [
      "lithosphere"
     ]
    },
    {
     "n": "Outer core",
     "p": 25,
     "al": [
      "outer core"
     ]
    },
    {
     "n": "Inner core",
     "p": 30,
     "al": [
      "inner core"
     ]
    },
    {
     "n": "Asthenosphere",
     "p": 30,
     "al": [
      "asthenosphere"
     ]
    },
    {
     "n": "Moho",
     "p": 40,
     "al": [
      "moho",
      "mohorovicic discontinuity",
      "mohorovicic"
     ]
    },
    {
     "n": "Transition zone",
     "p": 60,
     "al": [
      "transition zone",
      "mantle transition zone"
     ]
    },
    {
     "n": "Gutenberg discontinuity",
     "p": 75,
     "al": [
      "gutenberg discontinuity",
      "gutenberg",
      "core mantle boundary",
      "core-mantle boundary",
      "cmb"
     ]
    },
    {
     "n": "Lehmann discontinuity",
     "p": 85,
     "al": [
      "lehmann discontinuity",
      "lehmann"
     ]
    },
    {
     "n": "D double prime layer",
     "p": 90,
     "al": [
      "d double prime",
      "d double prime layer",
      "dpp layer",
      "d layer"
     ]
    },
    {
     "n": "Oceanic crust",
     "p": 15,
     "al": []
    },
    {
     "n": "Upper mantle",
     "p": 20,
     "al": []
    },
    {
     "n": "Lower mantle",
     "p": 20,
     "al": []
    },
    {
     "n": "Mesosphere",
     "p": 45,
     "al": []
    },
    {
     "n": "Low-velocity zone",
     "p": 55,
     "al": [
      "low velocity zone",
      "lvz"
     ]
    },
    {
     "n": "Lithosphere–asthenosphere boundary",
     "p": 70,
     "al": [
      "lithosphere asthenosphere boundary",
      "lab"
     ]
    },
    {
     "n": "Inner core boundary",
     "p": 70,
     "al": [
      "icb"
     ]
    },
    {
     "n": "410 km discontinuity",
     "p": 75,
     "al": [
      "410",
      "410 discontinuity"
     ]
    },
    {
     "n": "660 km discontinuity",
     "p": 75,
     "al": [
      "660",
      "660 discontinuity"
     ]
    },
    {
     "n": "Conrad discontinuity",
     "p": 85,
     "al": [
      "conrad"
     ]
    },
    {
     "n": "Ultra-low velocity zone",
     "p": 90,
     "al": [
      "ultra low velocity zone",
      "ulvz"
     ]
    },
    {
     "n": "LLSVP",
     "p": 90,
     "al": [
      "large low shear velocity province",
      "superplume"
     ]
    },
    {
     "n": "Innermost inner core",
     "p": 90,
     "al": []
    },
    {
     "n": "Repetti discontinuity",
     "p": 95,
     "al": [
      "repetti"
     ]
    }
   ]
  },
  {
   "id": "p15",
   "q": "Name an element that makes up more than 1% of Earth’s crust by weight.",
   "themes": [
    "interior",
    "history"
   ],
   "a": [
    {
     "n": "Oxygen",
     "p": 5,
     "al": [
      "o"
     ]
    },
    {
     "n": "Silicon",
     "p": 5,
     "al": [
      "si"
     ]
    },
    {
     "n": "Aluminium",
     "p": 10,
     "al": [
      "aluminum",
      "al"
     ]
    },
    {
     "n": "Iron",
     "p": 10,
     "al": [
      "fe"
     ]
    },
    {
     "n": "Calcium",
     "p": 25,
     "al": [
      "ca"
     ]
    },
    {
     "n": "Sodium",
     "p": 35,
     "al": [
      "na"
     ]
    },
    {
     "n": "Potassium",
     "p": 35,
     "al": [
      "k"
     ]
    },
    {
     "n": "Magnesium",
     "p": 40,
     "al": [
      "mg"
     ]
    }
   ]
  },
  {
   "id": "p16",
   "q": "Name a tectonic plate.",
   "themes": [
    "tectonics"
   ],
   "a": [
    {
     "n": "Pacific",
     "p": 5,
     "al": [
      "pacific",
      "pacific plate"
     ]
    },
    {
     "n": "North American",
     "p": 5,
     "al": [
      "north america",
      "north american plate"
     ]
    },
    {
     "n": "Eurasian",
     "p": 5,
     "al": [
      "eurasia",
      "eurasian plate"
     ]
    },
    {
     "n": "African",
     "p": 5,
     "al": [
      "africa",
      "african plate"
     ]
    },
    {
     "n": "Antarctic",
     "p": 10,
     "al": [
      "antarctica",
      "antarctic plate"
     ]
    },
    {
     "n": "Indo-Australian",
     "p": 10,
     "al": [
      "indo australian",
      "indo-australian plate"
     ]
    },
    {
     "n": "South American",
     "p": 10,
     "al": [
      "south america",
      "south american plate"
     ]
    },
    {
     "n": "Arabian",
     "p": 45,
     "al": [
      "arabian plate",
      "arabia"
     ]
    },
    {
     "n": "Nazca",
     "p": 40,
     "al": [
      "nazca plate"
     ]
    },
    {
     "n": "Cocos",
     "p": 60,
     "al": [
      "cocos plate"
     ]
    },
    {
     "n": "Somali",
     "p": 60,
     "al": [
      "somali plate"
     ]
    },
    {
     "n": "Caribbean",
     "p": 65,
     "al": [
      "caribbean plate"
     ]
    },
    {
     "n": "Scotia",
     "p": 75,
     "al": [
      "scotia plate"
     ]
    },
    {
     "n": "Philippine Sea",
     "p": 80,
     "al": [
      "philippine sea plate"
     ]
    },
    {
     "n": "Juan de Fuca",
     "p": 85,
     "al": [
      "juan de fuca plate",
      "juan de fuca"
     ]
    },
    {
     "n": "Indian",
     "p": 15,
     "al": [
      "indian plate",
      "india"
     ]
    },
    {
     "n": "Australian",
     "p": 15,
     "al": [
      "australian plate",
      "australia"
     ]
    },
    {
     "n": "Anatolian",
     "p": 50,
     "al": [
      "anatolian plate",
      "turkish plate",
      "anatolia"
     ]
    },
    {
     "n": "Nubian",
     "p": 60,
     "al": [
      "nubian plate",
      "nubia"
     ]
    },
    {
     "n": "Sunda",
     "p": 60,
     "al": [
      "sunda plate",
      "sundaland"
     ]
    },
    {
     "n": "Adriatic",
     "p": 70,
     "al": [
      "apulian",
      "adria",
      "adriatic plate"
     ]
    },
    {
     "n": "Okhotsk",
     "p": 70,
     "al": [
      "okhotsk plate",
      "sea of okhotsk"
     ]
    },
    {
     "n": "Amur",
     "p": 75,
     "al": [
      "amurian",
      "amur plate"
     ]
    },
    {
     "n": "Tonga",
     "p": 75,
     "al": [
      "tonga plate"
     ]
    },
    {
     "n": "Aegean Sea",
     "p": 80,
     "al": [
      "aegean",
      "hellenic",
      "aegean plate"
     ]
    },
    {
     "n": "Burma",
     "p": 80,
     "al": [
      "burma plate",
      "burmese"
     ]
    },
    {
     "n": "Mariana",
     "p": 80,
     "al": [
      "mariana plate"
     ]
    },
    {
     "n": "Caroline",
     "p": 80,
     "al": [
      "caroline plate"
     ]
    },
    {
     "n": "Iranian",
     "p": 85,
     "al": [
      "iranian plate"
     ]
    },
    {
     "n": "Yangtze",
     "p": 85,
     "al": [
      "south china",
      "yangtze plate"
     ]
    },
    {
     "n": "Bismarck",
     "p": 85,
     "al": [
      "north bismarck",
      "south bismarck"
     ]
    },
    {
     "n": "Solomon Sea",
     "p": 85,
     "al": [
      "solomon sea plate"
     ]
    },
    {
     "n": "Kermadec",
     "p": 85,
     "al": [
      "kermadec plate"
     ]
    },
    {
     "n": "Rivera",
     "p": 85,
     "al": [
      "rivera plate"
     ]
    },
    {
     "n": "Panama",
     "p": 85,
     "al": [
      "panama plate"
     ]
    },
    {
     "n": "North Andes",
     "p": 85,
     "al": [
      "north andean",
      "north andes plate"
     ]
    },
    {
     "n": "Sandwich",
     "p": 85,
     "al": [
      "south sandwich",
      "sandwich plate"
     ]
    },
    {
     "n": "Okinawa",
     "p": 90,
     "al": [
      "okinawa plate"
     ]
    },
    {
     "n": "Woodlark",
     "p": 90,
     "al": [
      "woodlark plate"
     ]
    },
    {
     "n": "New Hebrides",
     "p": 90,
     "al": [
      "new hebrides plate"
     ]
    },
    {
     "n": "Gorda",
     "p": 90,
     "al": [
      "gorda plate"
     ]
    },
    {
     "n": "Explorer",
     "p": 90,
     "al": [
      "explorer plate"
     ]
    },
    {
     "n": "Galapagos",
     "p": 90,
     "al": [
      "galápagos",
      "galapagos microplate"
     ]
    },
    {
     "n": "Easter",
     "p": 90,
     "al": [
      "easter microplate",
      "easter plate"
     ]
    },
    {
     "n": "Juan Fernandez",
     "p": 90,
     "al": [
      "juan fernández"
     ]
    },
    {
     "n": "Shetland",
     "p": 90,
     "al": [
      "south shetland",
      "shetland plate"
     ]
    },
    {
     "n": "Timor",
     "p": 90,
     "al": [
      "timor plate"
     ]
    },
    {
     "n": "Banda Sea",
     "p": 90,
     "al": [
      "banda sea plate"
     ]
    },
    {
     "n": "Molucca Sea",
     "p": 90,
     "al": [
      "molucca sea plate"
     ]
    },
    {
     "n": "Bird's Head",
     "p": 90,
     "al": [
      "birds head",
      "bird s head plate"
     ]
    },
    {
     "n": "Manus",
     "p": 95,
     "al": [
      "manus plate"
     ]
    },
    {
     "n": "Maoke",
     "p": 95,
     "al": [
      "maoke plate"
     ]
    },
    {
     "n": "Altiplano",
     "p": 95,
     "al": [
      "altiplano plate"
     ]
    },
    {
     "n": "Conway Reef",
     "p": 95,
     "al": [
      "conway reef plate"
     ]
    },
    {
     "n": "Balmoral Reef",
     "p": 95,
     "al": [
      "balmoral reef plate"
     ]
    },
    {
     "n": "Futuna",
     "p": 98,
     "al": [
      "futuna plate"
     ]
    },
    {
     "n": "Niuafo'ou",
     "p": 98,
     "al": [
      "niuafoou",
      "niuafo ou"
     ]
    },
    {
     "n": "Capricorn",
     "p": 95,
     "al": [
      "capricorn plate"
     ]
    },
    {
     "n": "Macquarie",
     "p": 95,
     "al": [
      "macquarie plate"
     ]
    }
   ]
  },
  {
   "id": "p17",
   "q": "Name a type of fault.",
   "themes": [
    "structure"
   ],
   "a": [
    {
     "n": "Normal",
     "p": 5,
     "al": [
      "normal fault",
      "normal"
     ]
    },
    {
     "n": "Reverse",
     "p": 5,
     "al": [
      "reverse fault",
      "reverse"
     ]
    },
    {
     "n": "Strike-slip",
     "p": 5,
     "al": [
      "strike slip",
      "strike slip fault",
      "lateral fault"
     ]
    },
    {
     "n": "Thrust",
     "p": 15,
     "al": [
      "thrust fault",
      "thrust"
     ]
    },
    {
     "n": "Oblique",
     "p": 25,
     "al": [
      "oblique",
      "oblique slip"
     ]
    },
    {
     "n": "Transform",
     "p": 25,
     "al": [
      "transform fault",
      "transform"
     ]
    },
    {
     "n": "Detachment",
     "p": 40,
     "al": [
      "detachment fault",
      "detachment",
      "decollement",
      "décollement"
     ]
    },
    {
     "n": "Listric",
     "p": 60,
     "al": [
      "listric",
      "listric fault"
     ]
    },
    {
     "n": "Tear fault",
     "p": 70,
     "al": [
      "tear fault",
      "tear"
     ]
    },
    {
     "n": "Growth fault",
     "p": 80,
     "al": [
      "growth fault"
     ]
    },
    {
     "n": "Blind thrust",
     "p": 85,
     "al": [
      "blind thrust",
      "blind thrust fault"
     ]
    },
    {
     "n": "Dip-slip",
     "p": 15,
     "al": [
      "dip slip"
     ]
    },
    {
     "n": "Dextral",
     "p": 30,
     "al": [
      "right lateral",
      "right-lateral"
     ]
    },
    {
     "n": "Sinistral",
     "p": 30,
     "al": [
      "left lateral",
      "left-lateral"
     ]
    },
    {
     "n": "Overthrust",
     "p": 55,
     "al": []
    },
    {
     "n": "Wrench fault",
     "p": 60,
     "al": [
      "wrench"
     ]
    },
    {
     "n": "Low-angle normal fault",
     "p": 70,
     "al": [
      "low angle normal fault"
     ]
    },
    {
     "n": "Antithetic fault",
     "p": 70,
     "al": [
      "antithetic"
     ]
    },
    {
     "n": "Back thrust",
     "p": 70,
     "al": [
      "backthrust"
     ]
    },
    {
     "n": "Synthetic fault",
     "p": 75,
     "al": [
      "synthetic"
     ]
    },
    {
     "n": "Ring fault",
     "p": 75,
     "al": []
    },
    {
     "n": "Splay fault",
     "p": 80,
     "al": [
      "splay"
     ]
    },
    {
     "n": "Scissor fault",
     "p": 85,
     "al": [
      "hinge fault",
      "pivot fault"
     ]
    },
    {
     "n": "Cross fault",
     "p": 85,
     "al": []
    },
    {
     "n": "Strike fault",
     "p": 85,
     "al": []
    },
    {
     "n": "Underthrust",
     "p": 85,
     "al": []
    },
    {
     "n": "Out-of-sequence thrust",
     "p": 90,
     "al": [
      "out of sequence thrust"
     ]
    }
   ]
  },
  {
   "id": "p18",
   "q": "Name a landform carved or left by glaciers.",
   "themes": [
    "glacial"
   ],
   "a": [
    {
     "n": "Moraine",
     "p": 5,
     "al": [
      "moraine"
     ]
    },
    {
     "n": "Cirque",
     "p": 5,
     "al": [
      "cirque",
      "corrie",
      "cwm"
     ]
    },
    {
     "n": "Arête",
     "p": 10,
     "al": [
      "arete",
      "arête",
      "aretes"
     ]
    },
    {
     "n": "U-shaped valley",
     "p": 10,
     "al": [
      "u shaped valley",
      "glacial trough",
      "u valley"
     ]
    },
    {
     "n": "Fjord",
     "p": 15,
     "al": [
      "fjord",
      "fiord"
     ]
    },
    {
     "n": "Horn",
     "p": 20,
     "al": [
      "horn",
      "matterhorn type horn"
     ]
    },
    {
     "n": "Drumlin",
     "p": 25,
     "al": [
      "drumlin"
     ]
    },
    {
     "n": "Erratic",
     "p": 30,
     "al": [
      "erratic",
      "glacial erratic"
     ]
    },
    {
     "n": "Tarn",
     "p": 40,
     "al": [
      "tarn"
     ]
    },
    {
     "n": "Roche moutonnée",
     "p": 60,
     "al": [
      "roche moutonnee",
      "roche moutonnée",
      "sheepback"
     ]
    },
    {
     "n": "Esker",
     "p": 65,
     "al": [
      "esker"
     ]
    },
    {
     "n": "Kame",
     "p": 75,
     "al": [
      "kame"
     ]
    },
    {
     "n": "Nunatak",
     "p": 85,
     "al": [
      "nunatak"
     ]
    },
    {
     "n": "Hanging valley",
     "p": 20,
     "al": []
    },
    {
     "n": "Striations",
     "p": 30,
     "al": [
      "glacial striae",
      "striae"
     ]
    },
    {
     "n": "Kettle",
     "p": 35,
     "al": [
      "kettle hole",
      "kettle lake"
     ]
    },
    {
     "n": "Ribbon lake",
     "p": 35,
     "al": []
    },
    {
     "n": "Truncated spur",
     "p": 45,
     "al": []
    },
    {
     "n": "Outwash plain",
     "p": 45,
     "al": [
      "sandur"
     ]
    },
    {
     "n": "Crag and tail",
     "p": 50,
     "al": []
    },
    {
     "n": "Till plain",
     "p": 50,
     "al": [
      "till"
     ]
    },
    {
     "n": "Col",
     "p": 60,
     "al": []
    },
    {
     "n": "Proglacial lake",
     "p": 60,
     "al": []
    },
    {
     "n": "Paternoster lakes",
     "p": 70,
     "al": [
      "paternoster lake"
     ]
    },
    {
     "n": "Rock basin",
     "p": 70,
     "al": []
    },
    {
     "n": "Kame terrace",
     "p": 80,
     "al": []
    },
    {
     "n": "Nivation hollow",
     "p": 80,
     "al": []
    },
    {
     "n": "Rock step",
     "p": 85,
     "al": [
      "valley step"
     ]
    }
   ]
  },
  {
   "id": "p19",
   "q": "Name a glaciation or interglacial of the Quaternary.",
   "themes": [
    "glacial"
   ],
   "a": [
    {
     "n": "Wisconsin",
     "p": 25,
     "al": [
      "wisconsin",
      "wisconsinan"
     ]
    },
    {
     "n": "Devensian",
     "p": 35,
     "al": [
      "devensian"
     ]
    },
    {
     "n": "Würm",
     "p": 30,
     "al": [
      "wurm",
      "würm",
      "wurmian"
     ]
    },
    {
     "n": "Saalian",
     "p": 55,
     "al": [
      "saalian"
     ]
    },
    {
     "n": "Eemian",
     "p": 60,
     "al": [
      "eemian",
      "last interglacial",
      "mis 5e",
      "ipswichian",
      "sangamonian"
     ]
    },
    {
     "n": "Mindel",
     "p": 70,
     "al": [
      "mindel"
     ]
    },
    {
     "n": "Elsterian",
     "p": 70,
     "al": [
      "elsterian"
     ]
    },
    {
     "n": "Günz",
     "p": 80,
     "al": [
      "gunz",
      "günz"
     ]
    },
    {
     "n": "Holsteinian",
     "p": 85,
     "al": [
      "holsteinian"
     ]
    },
    {
     "n": "Cromerian",
     "p": 85,
     "al": [
      "cromerian"
     ]
    },
    {
     "n": "Holocene",
     "p": 10,
     "al": [
      "current interglacial",
      "flandrian"
     ]
    },
    {
     "n": "Last Glacial Period",
     "p": 10,
     "al": [
      "last ice age",
      "last glacial"
     ]
    },
    {
     "n": "Younger Dryas",
     "p": 20,
     "al": []
    },
    {
     "n": "Weichselian",
     "p": 35,
     "al": []
    },
    {
     "n": "Anglian",
     "p": 45,
     "al": []
    },
    {
     "n": "Riss",
     "p": 45,
     "al": [
      "riss glaciation"
     ]
    },
    {
     "n": "Illinoian",
     "p": 50,
     "al": []
    },
    {
     "n": "Loch Lomond Stadial",
     "p": 50,
     "al": [
      "loch lomond readvance"
     ]
    },
    {
     "n": "Wolstonian",
     "p": 55,
     "al": []
    },
    {
     "n": "Hoxnian",
     "p": 60,
     "al": []
    },
    {
     "n": "Kansan",
     "p": 70,
     "al": []
    },
    {
     "n": "Nebraskan",
     "p": 70,
     "al": []
    },
    {
     "n": "Yarmouthian",
     "p": 70,
     "al": []
    },
    {
     "n": "Bølling–Allerød",
     "p": 70,
     "al": [
      "bolling allerod",
      "allerod"
     ]
    },
    {
     "n": "Valdai",
     "p": 75,
     "al": []
    },
    {
     "n": "Pinedale",
     "p": 80,
     "al": []
    },
    {
     "n": "Aftonian",
     "p": 80,
     "al": []
    },
    {
     "n": "Llanquihue",
     "p": 85,
     "al": []
    },
    {
     "n": "Donau",
     "p": 90,
     "al": []
    },
    {
     "n": "Biber",
     "p": 95,
     "al": []
    }
   ]
  },
  {
   "id": "p20",
   "q": "Name a volcano in Indonesia.",
   "themes": [
    "volcano"
   ],
   "a": [
    {
     "n": "Krakatoa",
     "p": 5,
     "al": [
      "krakatoa",
      "krakatau",
      "anak krakatau"
     ]
    },
    {
     "n": "Tambora",
     "p": 15,
     "al": [
      "tambora"
     ]
    },
    {
     "n": "Toba",
     "p": 25,
     "al": [
      "toba",
      "lake toba",
      "supervolcano"
     ]
    },
    {
     "n": "Merapi",
     "p": 30,
     "al": [
      "merapi",
      "mount merapi"
     ]
    },
    {
     "n": "Agung",
     "p": 40,
     "al": [
      "agung",
      "gunung agung"
     ]
    },
    {
     "n": "Semeru",
     "p": 60,
     "al": [
      "semeru"
     ]
    },
    {
     "n": "Kelud",
     "p": 70,
     "al": [
      "kelud"
     ]
    },
    {
     "n": "Sinabung",
     "p": 80,
     "al": [
      "sinabung"
     ]
    },
    {
     "n": "Ijen",
     "p": 85,
     "al": [
      "ijen",
      "kawah ijen"
     ]
    },
    {
     "n": "Rinjani",
     "p": 90,
     "al": [
      "rinjani"
     ]
    },
    {
     "n": "Bromo",
     "p": 15,
     "al": [
      "tengger"
     ]
    },
    {
     "n": "Batur",
     "p": 40,
     "al": []
    },
    {
     "n": "Kelimutu",
     "p": 50,
     "al": []
    },
    {
     "n": "Galunggung",
     "p": 70,
     "al": []
    },
    {
     "n": "Kerinci",
     "p": 70,
     "al": []
    },
    {
     "n": "Marapi",
     "p": 70,
     "al": []
    },
    {
     "n": "Dieng",
     "p": 75,
     "al": []
    },
    {
     "n": "Tangkuban Perahu",
     "p": 75,
     "al": []
    },
    {
     "n": "Gede",
     "p": 75,
     "al": []
    },
    {
     "n": "Raung",
     "p": 75,
     "al": []
    },
    {
     "n": "Papandayan",
     "p": 80,
     "al": []
    },
    {
     "n": "Salak",
     "p": 80,
     "al": []
    },
    {
     "n": "Ruang",
     "p": 80,
     "al": []
    },
    {
     "n": "Slamet",
     "p": 80,
     "al": []
    },
    {
     "n": "Lewotobi",
     "p": 85,
     "al": []
    },
    {
     "n": "Soputan",
     "p": 85,
     "al": []
    },
    {
     "n": "Karangetang",
     "p": 85,
     "al": []
    },
    {
     "n": "Sindoro",
     "p": 85,
     "al": [
      "sundoro"
     ]
    },
    {
     "n": "Sumbing",
     "p": 85,
     "al": []
    },
    {
     "n": "Lawu",
     "p": 85,
     "al": []
    },
    {
     "n": "Dukono",
     "p": 85,
     "al": []
    },
    {
     "n": "Gamalama",
     "p": 85,
     "al": []
    },
    {
     "n": "Banda Api",
     "p": 85,
     "al": []
    },
    {
     "n": "Lokon",
     "p": 85,
     "al": []
    },
    {
     "n": "Lamongan",
     "p": 90,
     "al": []
    },
    {
     "n": "Arjuno",
     "p": 90,
     "al": []
    },
    {
     "n": "Ibu",
     "p": 90,
     "al": []
    },
    {
     "n": "Egon",
     "p": 90,
     "al": []
    },
    {
     "n": "Rokatenda",
     "p": 90,
     "al": [
      "paluweh"
     ]
    },
    {
     "n": "Inierie",
     "p": 95,
     "al": []
    },
    {
     "n": "Ebulobo",
     "p": 95,
     "al": []
    },
    {
     "n": "Iya",
     "p": 95,
     "al": []
    }
   ]
  },
  {
   "id": "p21",
   "q": "Name a volcano in Iceland.",
   "themes": [
    "volcano"
   ],
   "a": [
    {
     "n": "Hekla",
     "p": 10,
     "al": [
      "hekla"
     ]
    },
    {
     "n": "Eyjafjallajökull",
     "p": 10,
     "al": [
      "eyjafjallajokull",
      "eyjafjallajökull",
      "eyjafjalla"
     ]
    },
    {
     "n": "Katla",
     "p": 25,
     "al": [
      "katla"
     ]
    },
    {
     "n": "Laki",
     "p": 35,
     "al": [
      "laki",
      "lakagigar"
     ]
    },
    {
     "n": "Krafla",
     "p": 60,
     "al": [
      "krafla"
     ]
    },
    {
     "n": "Grímsvötn",
     "p": 50,
     "al": [
      "grimsvotn",
      "grímsvötn",
      "grimsvoetn"
     ]
    },
    {
     "n": "Askja",
     "p": 70,
     "al": [
      "askja"
     ]
    },
    {
     "n": "Surtsey",
     "p": 75,
     "al": [
      "surtsey"
     ]
    },
    {
     "n": "Bárðarbunga",
     "p": 80,
     "al": [
      "bardarbunga",
      "bárðarbunga"
     ]
    },
    {
     "n": "Eldfell",
     "p": 85,
     "al": [
      "eldfell"
     ]
    },
    {
     "n": "Fagradalsfjall",
     "p": 20,
     "al": []
    },
    {
     "n": "Snæfellsjökull",
     "p": 35,
     "al": [
      "snaefellsjokull"
     ]
    },
    {
     "n": "Sundhnúkur",
     "p": 40,
     "al": [
      "svartsengi",
      "reykjanes",
      "sundhnukur",
      "grindavik"
     ]
    },
    {
     "n": "Holuhraun",
     "p": 55,
     "al": []
    },
    {
     "n": "Öræfajökull",
     "p": 60,
     "al": [
      "oraefajokull"
     ]
    },
    {
     "n": "Herðubreið",
     "p": 70,
     "al": [
      "herdubreid"
     ]
    },
    {
     "n": "Eldgjá",
     "p": 70,
     "al": [
      "eldgja"
     ]
    },
    {
     "n": "Vestmannaeyjar",
     "p": 70,
     "al": [
      "heimaey",
      "westman islands"
     ]
    },
    {
     "n": "Hengill",
     "p": 75,
     "al": []
    },
    {
     "n": "Torfajökull",
     "p": 75,
     "al": [
      "torfajokull"
     ]
    },
    {
     "n": "Helgafell",
     "p": 80,
     "al": []
    },
    {
     "n": "Kverkfjöll",
     "p": 85,
     "al": [
      "kverkfjoll"
     ]
    },
    {
     "n": "Krýsuvík",
     "p": 85,
     "al": [
      "krysuvik"
     ]
    },
    {
     "n": "Tindfjallajökull",
     "p": 85,
     "al": [
      "tindfjallajokull"
     ]
    },
    {
     "n": "Theistareykir",
     "p": 90,
     "al": [
      "þeistareykir"
     ]
    },
    {
     "n": "Ljósufjöll",
     "p": 90,
     "al": [
      "ljosufjoll"
     ]
    },
    {
     "n": "Brennisteinsfjöll",
     "p": 90,
     "al": [
      "brennisteinsfjoll"
     ]
    },
    {
     "n": "Hofsjökull",
     "p": 90,
     "al": [
      "hofsjokull"
     ]
    },
    {
     "n": "Langjökull",
     "p": 90,
     "al": [
      "langjokull"
     ]
    },
    {
     "n": "Prestahnúkur",
     "p": 95,
     "al": [
      "prestahnukur"
     ]
    },
    {
     "n": "Hrómundartindur",
     "p": 95,
     "al": [
      "hromundartindur"
     ]
    }
   ]
  },
  {
   "id": "p22",
   "q": "Name a feldspar mineral.",
   "themes": [
    "silicates"
   ],
   "a": [
    {
     "n": "Orthoclase",
     "p": 10,
     "al": [
      "orthoclase",
      "k feldspar",
      "potassium feldspar"
     ]
    },
    {
     "n": "Albite",
     "p": 10,
     "al": [
      "albite"
     ]
    },
    {
     "n": "Microcline",
     "p": 25,
     "al": [
      "microcline"
     ]
    },
    {
     "n": "Sanidine",
     "p": 40,
     "al": [
      "sanidine"
     ]
    },
    {
     "n": "Anorthite",
     "p": 30,
     "al": [
      "anorthite"
     ]
    },
    {
     "n": "Labradorite",
     "p": 35,
     "al": [
      "labradorite"
     ]
    },
    {
     "n": "Oligoclase",
     "p": 45,
     "al": [
      "oligoclase"
     ]
    },
    {
     "n": "Bytownite",
     "p": 60,
     "al": [
      "bytownite"
     ]
    },
    {
     "n": "Celsian",
     "p": 95,
     "al": [
      "celsian"
     ]
    },
    {
     "n": "Plagioclase",
     "p": 5,
     "al": []
    },
    {
     "n": "Alkali feldspar",
     "p": 15,
     "al": []
    },
    {
     "n": "Andesine",
     "p": 50,
     "al": []
    },
    {
     "n": "Moonstone",
     "p": 50,
     "al": []
    },
    {
     "n": "Amazonite",
     "p": 60,
     "al": []
    },
    {
     "n": "Perthite",
     "p": 60,
     "al": []
    },
    {
     "n": "Anorthoclase",
     "p": 65,
     "al": []
    },
    {
     "n": "Adularia",
     "p": 70,
     "al": []
    },
    {
     "n": "Sunstone",
     "p": 70,
     "al": []
    },
    {
     "n": "Hyalophane",
     "p": 95,
     "al": []
    },
    {
     "n": "Buddingtonite",
     "p": 95,
     "al": []
    },
    {
     "n": "Reedmergnerite",
     "p": 98,
     "al": []
    }
   ]
  },
  {
   "id": "p23",
   "q": "Name a member of the garnet group.",
   "themes": [
    "silicates"
   ],
   "a": [
    {
     "n": "Almandine",
     "p": 10,
     "al": [
      "almandine",
      "almandite"
     ]
    },
    {
     "n": "Pyrope",
     "p": 20,
     "al": [
      "pyrope"
     ]
    },
    {
     "n": "Grossular",
     "p": 30,
     "al": [
      "grossular",
      "grossularite",
      "hessonite"
     ]
    },
    {
     "n": "Andradite",
     "p": 40,
     "al": [
      "andradite",
      "demantoid"
     ]
    },
    {
     "n": "Spessartine",
     "p": 50,
     "al": [
      "spessartine",
      "spessartite"
     ]
    },
    {
     "n": "Uvarovite",
     "p": 85,
     "al": [
      "uvarovite"
     ]
    },
    {
     "n": "Hydrogrossular",
     "p": 85,
     "al": []
    },
    {
     "n": "Majorite",
     "p": 90,
     "al": []
    },
    {
     "n": "Katoite",
     "p": 95,
     "al": []
    },
    {
     "n": "Hibschite",
     "p": 95,
     "al": []
    },
    {
     "n": "Knorringite",
     "p": 95,
     "al": []
    },
    {
     "n": "Kimzeyite",
     "p": 95,
     "al": []
    },
    {
     "n": "Schorlomite",
     "p": 95,
     "al": []
    },
    {
     "n": "Calderite",
     "p": 98,
     "al": []
    },
    {
     "n": "Goldmanite",
     "p": 98,
     "al": []
    }
   ]
  },
  {
   "id": "p24",
   "q": "Name a pyroxene mineral.",
   "themes": [
    "silicates"
   ],
   "a": [
    {
     "n": "Augite",
     "p": 10,
     "al": [
      "augite"
     ]
    },
    {
     "n": "Diopside",
     "p": 15,
     "al": [
      "diopside"
     ]
    },
    {
     "n": "Enstatite",
     "p": 25,
     "al": [
      "enstatite"
     ]
    },
    {
     "n": "Jadeite",
     "p": 30,
     "al": [
      "jadeite",
      "jade"
     ]
    },
    {
     "n": "Hedenbergite",
     "p": 45,
     "al": [
      "hedenbergite"
     ]
    },
    {
     "n": "Spodumene",
     "p": 40,
     "al": [
      "spodumene",
      "kunzite"
     ]
    },
    {
     "n": "Aegirine",
     "p": 60,
     "al": [
      "aegirine",
      "aegirite"
     ]
    },
    {
     "n": "Omphacite",
     "p": 70,
     "al": [
      "omphacite"
     ]
    },
    {
     "n": "Orthopyroxene",
     "p": 15,
     "al": [
      "opx"
     ]
    },
    {
     "n": "Clinopyroxene",
     "p": 15,
     "al": [
      "cpx"
     ]
    },
    {
     "n": "Hypersthene",
     "p": 30,
     "al": []
    },
    {
     "n": "Pigeonite",
     "p": 35,
     "al": []
    },
    {
     "n": "Ferrosilite",
     "p": 55,
     "al": []
    },
    {
     "n": "Bronzite",
     "p": 60,
     "al": []
    },
    {
     "n": "Diallage",
     "p": 70,
     "al": []
    },
    {
     "n": "Johannsenite",
     "p": 85,
     "al": []
    },
    {
     "n": "Kosmochlor",
     "p": 90,
     "al": []
    },
    {
     "n": "Esseneite",
     "p": 95,
     "al": []
    },
    {
     "n": "Petedunnite",
     "p": 98,
     "al": []
    }
   ]
  },
  {
   "id": "p25",
   "q": "Name a mica mineral.",
   "themes": [
    "silicates"
   ],
   "a": [
    {
     "n": "Muscovite",
     "p": 5,
     "al": [
      "muscovite",
      "white mica"
     ]
    },
    {
     "n": "Biotite",
     "p": 5,
     "al": [
      "biotite"
     ]
    },
    {
     "n": "Phlogopite",
     "p": 35,
     "al": [
      "phlogopite"
     ]
    },
    {
     "n": "Lepidolite",
     "p": 40,
     "al": [
      "lepidolite"
     ]
    },
    {
     "n": "Glauconite",
     "p": 45,
     "al": [
      "glauconite"
     ]
    },
    {
     "n": "Paragonite",
     "p": 70,
     "al": [
      "paragonite"
     ]
    },
    {
     "n": "Margarite",
     "p": 75,
     "al": [
      "margarite"
     ]
    },
    {
     "n": "Celadonite",
     "p": 85,
     "al": [
      "celadonite"
     ]
    },
    {
     "n": "Sericite",
     "p": 40,
     "al": []
    },
    {
     "n": "Phengite",
     "p": 45,
     "al": []
    },
    {
     "n": "Illite",
     "p": 50,
     "al": []
    },
    {
     "n": "Fuchsite",
     "p": 60,
     "al": [
      "chrome muscovite"
     ]
    },
    {
     "n": "Zinnwaldite",
     "p": 70,
     "al": []
    },
    {
     "n": "Annite",
     "p": 80,
     "al": []
    },
    {
     "n": "Siderophyllite",
     "p": 85,
     "al": []
    },
    {
     "n": "Polylithionite",
     "p": 90,
     "al": []
    },
    {
     "n": "Clintonite",
     "p": 90,
     "al": []
    },
    {
     "n": "Roscoelite",
     "p": 90,
     "al": []
    },
    {
     "n": "Trilithionite",
     "p": 95,
     "al": []
    },
    {
     "n": "Tainiolite",
     "p": 95,
     "al": []
    },
    {
     "n": "Preiswerkite",
     "p": 98,
     "al": []
    }
   ]
  },
  {
   "id": "p26",
   "q": "Name a carbonate mineral.",
   "themes": [
    "carbonates"
   ],
   "a": [
    {
     "n": "Calcite",
     "p": 5,
     "al": [
      "calcite"
     ]
    },
    {
     "n": "Dolomite",
     "p": 5,
     "al": [
      "dolomite mineral"
     ]
    },
    {
     "n": "Aragonite",
     "p": 20,
     "al": [
      "aragonite"
     ]
    },
    {
     "n": "Siderite",
     "p": 25,
     "al": [
      "siderite"
     ]
    },
    {
     "n": "Magnesite",
     "p": 40,
     "al": [
      "magnesite"
     ]
    },
    {
     "n": "Cerussite",
     "p": 60,
     "al": [
      "cerussite"
     ]
    },
    {
     "n": "Smithsonite",
     "p": 55,
     "al": [
      "smithsonite"
     ]
    },
    {
     "n": "Witherite",
     "p": 85,
     "al": [
      "witherite"
     ]
    },
    {
     "n": "Rhodochrosite",
     "p": 25,
     "al": []
    },
    {
     "n": "Malachite",
     "p": 25,
     "al": []
    },
    {
     "n": "Azurite",
     "p": 30,
     "al": []
    },
    {
     "n": "Ankerite",
     "p": 50,
     "al": []
    },
    {
     "n": "Trona",
     "p": 60,
     "al": []
    },
    {
     "n": "Natron",
     "p": 65,
     "al": []
    },
    {
     "n": "Strontianite",
     "p": 70,
     "al": []
    },
    {
     "n": "Bastnäsite",
     "p": 70,
     "al": [
      "bastnasite"
     ]
    },
    {
     "n": "Vaterite",
     "p": 75,
     "al": []
    },
    {
     "n": "Hydromagnesite",
     "p": 80,
     "al": []
    },
    {
     "n": "Nahcolite",
     "p": 85,
     "al": []
    },
    {
     "n": "Ikaite",
     "p": 85,
     "al": []
    },
    {
     "n": "Aurichalcite",
     "p": 85,
     "al": []
    },
    {
     "n": "Hydrozincite",
     "p": 85,
     "al": []
    },
    {
     "n": "Dawsonite",
     "p": 85,
     "al": []
    },
    {
     "n": "Huntite",
     "p": 90,
     "al": []
    },
    {
     "n": "Rosasite",
     "p": 90,
     "al": []
    },
    {
     "n": "Kutnohorite",
     "p": 95,
     "al": []
    },
    {
     "n": "Otavite",
     "p": 95,
     "al": []
    },
    {
     "n": "Gaylussite",
     "p": 95,
     "al": []
    },
    {
     "n": "Barytocalcite",
     "p": 95,
     "al": []
    },
    {
     "n": "Norsethite",
     "p": 95,
     "al": []
    },
    {
     "n": "Shortite",
     "p": 95,
     "al": []
    }
   ]
  },
  {
   "id": "p27",
   "q": "Name a sulfide mineral.",
   "themes": [
    "sulfides"
   ],
   "a": [
    {
     "n": "Pyrite",
     "p": 5,
     "al": [
      "pyrite",
      "fools gold",
      "fool’s gold"
     ]
    },
    {
     "n": "Galena",
     "p": 10,
     "al": [
      "galena"
     ]
    },
    {
     "n": "Sphalerite",
     "p": 15,
     "al": [
      "sphalerite",
      "blende"
     ]
    },
    {
     "n": "Chalcopyrite",
     "p": 15,
     "al": [
      "chalcopyrite"
     ]
    },
    {
     "n": "Molybdenite",
     "p": 40,
     "al": [
      "molybdenite"
     ]
    },
    {
     "n": "Cinnabar",
     "p": 50,
     "al": [
      "cinnabar"
     ]
    },
    {
     "n": "Stibnite",
     "p": 60,
     "al": [
      "stibnite"
     ]
    },
    {
     "n": "Arsenopyrite",
     "p": 70,
     "al": [
      "arsenopyrite"
     ]
    },
    {
     "n": "Pentlandite",
     "p": 85,
     "al": [
      "pentlandite"
     ]
    },
    {
     "n": "Pyrrhotite",
     "p": 30,
     "al": []
    },
    {
     "n": "Marcasite",
     "p": 30,
     "al": []
    },
    {
     "n": "Bornite",
     "p": 30,
     "al": []
    },
    {
     "n": "Chalcocite",
     "p": 35,
     "al": []
    },
    {
     "n": "Covellite",
     "p": 40,
     "al": []
    },
    {
     "n": "Realgar",
     "p": 45,
     "al": []
    },
    {
     "n": "Orpiment",
     "p": 45,
     "al": []
    },
    {
     "n": "Acanthite",
     "p": 55,
     "al": [
      "argentite"
     ]
    },
    {
     "n": "Cobaltite",
     "p": 60,
     "al": []
    },
    {
     "n": "Tetrahedrite",
     "p": 60,
     "al": []
    },
    {
     "n": "Millerite",
     "p": 70,
     "al": []
    },
    {
     "n": "Troilite",
     "p": 70,
     "al": []
    },
    {
     "n": "Enargite",
     "p": 70,
     "al": []
    },
    {
     "n": "Tennantite",
     "p": 75,
     "al": []
    },
    {
     "n": "Bismuthinite",
     "p": 75,
     "al": []
    },
    {
     "n": "Wurtzite",
     "p": 75,
     "al": []
    },
    {
     "n": "Greigite",
     "p": 75,
     "al": []
    },
    {
     "n": "Proustite",
     "p": 80,
     "al": []
    },
    {
     "n": "Pyrargyrite",
     "p": 80,
     "al": []
    },
    {
     "n": "Mackinawite",
     "p": 80,
     "al": []
    },
    {
     "n": "Stannite",
     "p": 80,
     "al": []
    },
    {
     "n": "Greenockite",
     "p": 85,
     "al": []
    },
    {
     "n": "Cubanite",
     "p": 85,
     "al": []
    },
    {
     "n": "Digenite",
     "p": 85,
     "al": []
    },
    {
     "n": "Alabandite",
     "p": 90,
     "al": []
    },
    {
     "n": "Linnaeite",
     "p": 90,
     "al": []
    },
    {
     "n": "Violarite",
     "p": 90,
     "al": []
    },
    {
     "n": "Djurleite",
     "p": 95,
     "al": []
    }
   ]
  },
  {
   "id": "p28",
   "q": "Name an oxide mineral that is not quartz.",
   "themes": [
    "oxides"
   ],
   "a": [
    {
     "n": "Hematite",
     "p": 5,
     "al": [
      "hematite"
     ]
    },
    {
     "n": "Magnetite",
     "p": 10,
     "al": [
      "magnetite"
     ]
    },
    {
     "n": "Goethite",
     "p": 35,
     "al": [
      "goethite"
     ]
    },
    {
     "n": "Rutile",
     "p": 25,
     "al": [
      "rutile"
     ]
    },
    {
     "n": "Ilmenite",
     "p": 30,
     "al": [
      "ilmenite"
     ]
    },
    {
     "n": "Cassiterite",
     "p": 40,
     "al": [
      "cassiterite"
     ]
    },
    {
     "n": "Chromite",
     "p": 55,
     "al": [
      "chromite"
     ]
    },
    {
     "n": "Gibbsite",
     "p": 75,
     "al": [
      "gibbsite"
     ]
    },
    {
     "n": "Brucite",
     "p": 90,
     "al": [
      "brucite"
     ]
    },
    {
     "n": "Corundum",
     "p": 15,
     "al": []
    },
    {
     "n": "Cuprite",
     "p": 35,
     "al": []
    },
    {
     "n": "Spinel",
     "p": 40,
     "al": []
    },
    {
     "n": "Uraninite",
     "p": 40,
     "al": [
      "pitchblende"
     ]
    },
    {
     "n": "Limonite",
     "p": 40,
     "al": []
    },
    {
     "n": "Pyrolusite",
     "p": 45,
     "al": []
    },
    {
     "n": "Opal",
     "p": 45,
     "al": []
    },
    {
     "n": "Perovskite",
     "p": 50,
     "al": []
    },
    {
     "n": "Cristobalite",
     "p": 50,
     "al": []
    },
    {
     "n": "Anatase",
     "p": 55,
     "al": []
    },
    {
     "n": "Chrysoberyl",
     "p": 55,
     "al": []
    },
    {
     "n": "Tridymite",
     "p": 55,
     "al": []
    },
    {
     "n": "Periclase",
     "p": 60,
     "al": []
    },
    {
     "n": "Columbite",
     "p": 60,
     "al": [
      "coltan"
     ]
    },
    {
     "n": "Maghemite",
     "p": 60,
     "al": []
    },
    {
     "n": "Coesite",
     "p": 60,
     "al": []
    },
    {
     "n": "Tantalite",
     "p": 65,
     "al": []
    },
    {
     "n": "Brookite",
     "p": 65,
     "al": []
    },
    {
     "n": "Zincite",
     "p": 70,
     "al": []
    },
    {
     "n": "Stishovite",
     "p": 70,
     "al": []
    },
    {
     "n": "Wüstite",
     "p": 75,
     "al": [
      "wustite"
     ]
    },
    {
     "n": "Baddeleyite",
     "p": 75,
     "al": []
    },
    {
     "n": "Boehmite",
     "p": 75,
     "al": []
    },
    {
     "n": "Diaspore",
     "p": 75,
     "al": []
    },
    {
     "n": "Lepidocrocite",
     "p": 75,
     "al": []
    },
    {
     "n": "Tenorite",
     "p": 75,
     "al": []
    },
    {
     "n": "Franklinite",
     "p": 80,
     "al": []
    },
    {
     "n": "Psilomelane",
     "p": 80,
     "al": [
      "romanechite"
     ]
    },
    {
     "n": "Gahnite",
     "p": 80,
     "al": []
    },
    {
     "n": "Hercynite",
     "p": 80,
     "al": []
    },
    {
     "n": "Manganite",
     "p": 80,
     "al": []
    },
    {
     "n": "Hausmannite",
     "p": 85,
     "al": []
    },
    {
     "n": "Ulvöspinel",
     "p": 85,
     "al": [
      "ulvospinel"
     ]
    },
    {
     "n": "Bixbyite",
     "p": 90,
     "al": []
    },
    {
     "n": "Thorianite",
     "p": 90,
     "al": []
    },
    {
     "n": "Ice",
     "p": 90,
     "al": [
      "water ice"
     ]
    }
   ]
  },
  {
   "id": "p29",
   "q": "Name a phosphate mineral.",
   "themes": [
    "phosphates"
   ],
   "a": [
    {
     "n": "Apatite",
     "p": 5,
     "al": [
      "apatite"
     ]
    },
    {
     "n": "Turquoise",
     "p": 20,
     "al": [
      "turquoise"
     ]
    },
    {
     "n": "Monazite",
     "p": 40,
     "al": [
      "monazite"
     ]
    },
    {
     "n": "Vivianite",
     "p": 45,
     "al": [
      "vivianite"
     ]
    },
    {
     "n": "Xenotime",
     "p": 60,
     "al": [
      "xenotime"
     ]
    },
    {
     "n": "Wavellite",
     "p": 70,
     "al": [
      "wavellite"
     ]
    },
    {
     "n": "Pyromorphite",
     "p": 80,
     "al": [
      "pyromorphite"
     ]
    },
    {
     "n": "Fluorapatite",
     "p": 35,
     "al": []
    },
    {
     "n": "Hydroxylapatite",
     "p": 40,
     "al": [
      "hydroxyapatite"
     ]
    },
    {
     "n": "Autunite",
     "p": 55,
     "al": []
    },
    {
     "n": "Torbernite",
     "p": 55,
     "al": []
    },
    {
     "n": "Variscite",
     "p": 60,
     "al": []
    },
    {
     "n": "Chlorapatite",
     "p": 60,
     "al": []
    },
    {
     "n": "Struvite",
     "p": 60,
     "al": []
    },
    {
     "n": "Lazulite",
     "p": 70,
     "al": []
    },
    {
     "n": "Amblygonite",
     "p": 70,
     "al": []
    },
    {
     "n": "Collophane",
     "p": 70,
     "al": []
    },
    {
     "n": "Triphylite",
     "p": 75,
     "al": []
    },
    {
     "n": "Francolite",
     "p": 75,
     "al": []
    },
    {
     "n": "Whitlockite",
     "p": 75,
     "al": []
    },
    {
     "n": "Brushite",
     "p": 75,
     "al": []
    },
    {
     "n": "Merrillite",
     "p": 80,
     "al": []
    },
    {
     "n": "Lithiophilite",
     "p": 85,
     "al": []
    },
    {
     "n": "Crandallite",
     "p": 85,
     "al": []
    },
    {
     "n": "Strengite",
     "p": 85,
     "al": []
    },
    {
     "n": "Libethenite",
     "p": 85,
     "al": []
    },
    {
     "n": "Pseudomalachite",
     "p": 85,
     "al": []
    },
    {
     "n": "Purpurite",
     "p": 85,
     "al": []
    },
    {
     "n": "Heterosite",
     "p": 85,
     "al": []
    },
    {
     "n": "Childrenite",
     "p": 90,
     "al": []
    },
    {
     "n": "Scorzalite",
     "p": 90,
     "al": []
    },
    {
     "n": "Herderite",
     "p": 90,
     "al": []
    },
    {
     "n": "Rockbridgeite",
     "p": 90,
     "al": []
    }
   ]
  },
  {
   "id": "p30",
   "q": "Name a mineral that marks high-pressure metamorphism.",
   "themes": [
    "metamorphism"
   ],
   "a": [
    {
     "n": "Jadeite",
     "p": 10,
     "al": [
      "jadeite"
     ]
    },
    {
     "n": "Glaucophane",
     "p": 20,
     "al": [
      "glaucophane"
     ]
    },
    {
     "n": "Lawsonite",
     "p": 40,
     "al": [
      "lawsonite"
     ]
    },
    {
     "n": "Coesite",
     "p": 50,
     "al": [
      "coesite"
     ]
    },
    {
     "n": "Omphacite",
     "p": 60,
     "al": [
      "omphacite"
     ]
    },
    {
     "n": "Phengite",
     "p": 35,
     "al": [
      "phengite"
     ]
    },
    {
     "n": "Stishovite",
     "p": 90,
     "al": [
      "stishovite"
     ]
    },
    {
     "n": "Kyanite",
     "p": 25,
     "al": []
    },
    {
     "n": "Diamond",
     "p": 30,
     "al": []
    },
    {
     "n": "Pyrope",
     "p": 50,
     "al": []
    },
    {
     "n": "Aragonite",
     "p": 55,
     "al": []
    },
    {
     "n": "Pumpellyite",
     "p": 60,
     "al": []
    },
    {
     "n": "Chloritoid",
     "p": 70,
     "al": []
    },
    {
     "n": "Ringwoodite",
     "p": 75,
     "al": []
    },
    {
     "n": "Carpholite",
     "p": 80,
     "al": []
    },
    {
     "n": "Wadsleyite",
     "p": 80,
     "al": []
    },
    {
     "n": "Majorite",
     "p": 80,
     "al": []
    },
    {
     "n": "Bridgmanite",
     "p": 85,
     "al": []
    },
    {
     "n": "Crossite",
     "p": 85,
     "al": []
    }
   ]
  },
  {
   "id": "p31",
   "q": "Name a radioactive isotope used to date rocks.",
   "themes": [
    "geochronology"
   ],
   "a": [
    {
     "n": "Uranium-238",
     "p": 5,
     "al": [
      "uranium 238",
      "u 238",
      "u-238",
      "uranium"
     ]
    },
    {
     "n": "Potassium-40",
     "p": 10,
     "al": [
      "potassium 40",
      "k 40",
      "k-40"
     ]
    },
    {
     "n": "Rubidium-87",
     "p": 15,
     "al": [
      "rubidium 87",
      "rb 87",
      "rb-87"
     ]
    },
    {
     "n": "Thorium-232",
     "p": 35,
     "al": [
      "thorium 232",
      "th 232",
      "thorium"
     ]
    },
    {
     "n": "Samarium-147",
     "p": 45,
     "al": [
      "samarium 147",
      "sm 147",
      "sm-147"
     ]
    },
    {
     "n": "Lutetium-176",
     "p": 60,
     "al": [
      "lutetium 176",
      "lu 176",
      "lu-176"
     ]
    },
    {
     "n": "Beryllium-10",
     "p": 70,
     "al": [
      "beryllium 10",
      "be 10",
      "be-10"
     ]
    },
    {
     "n": "Chlorine-36",
     "p": 85,
     "al": [
      "chlorine 36",
      "cl 36",
      "cl-36"
     ]
    },
    {
     "n": "Aluminium-26",
     "p": 90,
     "al": [
      "aluminium 26",
      "aluminum 26",
      "al 26",
      "al-26"
     ]
    },
    {
     "n": "Carbon-14",
     "p": 10,
     "al": [
      "carbon 14",
      "c 14",
      "c-14",
      "radiocarbon"
     ]
    },
    {
     "n": "Uranium-235",
     "p": 10,
     "al": [
      "uranium 235",
      "u 235",
      "u-235"
     ]
    },
    {
     "n": "Thorium-230",
     "p": 60,
     "al": [
      "thorium 230",
      "th 230"
     ]
    },
    {
     "n": "Rhenium-187",
     "p": 65,
     "al": [
      "rhenium 187",
      "re 187",
      "re-187"
     ]
    },
    {
     "n": "Uranium-234",
     "p": 70,
     "al": [
      "uranium 234",
      "u 234"
     ]
    },
    {
     "n": "Lead-210",
     "p": 70,
     "al": [
      "lead 210",
      "pb 210",
      "pb-210"
     ]
    },
    {
     "n": "Caesium-137",
     "p": 80,
     "al": [
      "cesium 137",
      "caesium 137",
      "cs 137"
     ]
    },
    {
     "n": "Protactinium-231",
     "p": 80,
     "al": [
      "protactinium 231",
      "pa 231"
     ]
    },
    {
     "n": "Iodine-129",
     "p": 90,
     "al": [
      "iodine 129",
      "i 129"
     ]
    },
    {
     "n": "Platinum-190",
     "p": 95,
     "al": [
      "platinum 190",
      "pt 190"
     ]
    },
    {
     "n": "Lanthanum-138",
     "p": 95,
     "al": [
      "lanthanum 138",
      "la 138"
     ]
    },
    {
     "n": "Samarium-146",
     "p": 95,
     "al": [
      "samarium 146",
      "sm 146"
     ]
    }
   ]
  },
  {
   "id": "p32",
   "q": "Name a ratio or element measured in fossil shells or foram tests to reconstruct past oceans.",
   "themes": [
    "geochemistry",
    "palaeoclimate"
   ],
   "a": [
    {
     "n": "Magnesium",
     "p": 5,
     "al": [
      "mg",
      "mg/ca",
      "magnesium",
      "mg ca"
     ]
    },
    {
     "n": "Strontium",
     "p": 15,
     "al": [
      "sr",
      "sr/ca",
      "strontium",
      "87sr 86sr",
      "strontium isotopes"
     ]
    },
    {
     "n": "Uranium",
     "p": 50,
     "al": [
      "u/ca",
      "uranium",
      "u ca"
     ]
    },
    {
     "n": "Boron",
     "p": 35,
     "al": [
      "b",
      "boron isotopes",
      "boron",
      "b ca",
      "b/ca",
      "d11b",
      "boron isotope"
     ]
    },
    {
     "n": "Lithium",
     "p": 55,
     "al": [
      "li",
      "lithium",
      "li ca",
      "li/ca"
     ]
    },
    {
     "n": "Cadmium",
     "p": 60,
     "al": [
      "cd",
      "cadmium"
     ]
    },
    {
     "n": "Barium",
     "p": 70,
     "al": [
      "ba",
      "barium"
     ]
    },
    {
     "n": "Zinc",
     "p": 80,
     "al": [
      "zn",
      "zinc"
     ]
    },
    {
     "n": "Oxygen isotopes",
     "p": 5,
     "al": [
      "oxygen",
      "d18o",
      "δ18o",
      "delta 18o",
      "oxygen isotope"
     ]
    },
    {
     "n": "Carbon isotopes",
     "p": 10,
     "al": [
      "carbon",
      "d13c",
      "δ13c",
      "carbon isotope"
     ]
    },
    {
     "n": "Clumped isotopes",
     "p": 50,
     "al": [
      "clumped",
      "d47",
      "δ47",
      "delta 47"
     ]
    },
    {
     "n": "Neodymium isotopes",
     "p": 70,
     "al": [
      "neodymium",
      "nd",
      "nd isotopes",
      "εnd",
      "end"
     ]
    },
    {
     "n": "Sodium",
     "p": 70,
     "al": [
      "na",
      "na ca",
      "na/ca"
     ]
    },
    {
     "n": "Nitrogen isotopes",
     "p": 70,
     "al": [
      "nitrogen",
      "d15n",
      "δ15n"
     ]
    },
    {
     "n": "Manganese",
     "p": 75,
     "al": [
      "mn",
      "mn ca",
      "mn/ca"
     ]
    },
    {
     "n": "Iodine",
     "p": 75,
     "al": [
      "i ca",
      "i/ca"
     ]
    },
    {
     "n": "Calcium isotopes",
     "p": 80,
     "al": [
      "calcium",
      "d44ca",
      "δ44ca"
     ]
    },
    {
     "n": "Sulfur",
     "p": 85,
     "al": [
      "s ca",
      "s/ca"
     ]
    },
    {
     "n": "Chromium",
     "p": 90,
     "al": [
      "cr",
      "chromium isotopes"
     ]
    }
   ]
  },
  {
   "id": "p33",
   "q": "Name a plutonic (intrusive) igneous rock.",
   "themes": [
    "petrology"
   ],
   "a": [
    {
     "n": "Granite",
     "p": 5,
     "al": [
      "granite"
     ]
    },
    {
     "n": "Diorite",
     "p": 15,
     "al": [
      "diorite"
     ]
    },
    {
     "n": "Gabbro",
     "p": 15,
     "al": [
      "gabbro"
     ]
    },
    {
     "n": "Granodiorite",
     "p": 30,
     "al": [
      "granodiorite"
     ]
    },
    {
     "n": "Pegmatite",
     "p": 45,
     "al": [
      "pegmatite"
     ]
    },
    {
     "n": "Syenite",
     "p": 40,
     "al": [
      "syenite"
     ]
    },
    {
     "n": "Monzonite",
     "p": 55,
     "al": [
      "monzonite"
     ]
    },
    {
     "n": "Anorthosite",
     "p": 65,
     "al": [
      "anorthosite"
     ]
    },
    {
     "n": "Tonalite",
     "p": 75,
     "al": [
      "tonalite"
     ]
    },
    {
     "n": "Peridotite",
     "p": 60,
     "al": [
      "peridotite"
     ]
    },
    {
     "n": "Pyroxenite",
     "p": 80,
     "al": [
      "pyroxenite"
     ]
    },
    {
     "n": "Dolerite",
     "p": 25,
     "al": [
      "diabase",
      "microgabbro"
     ]
    },
    {
     "n": "Aplite",
     "p": 55,
     "al": []
    },
    {
     "n": "Carbonatite",
     "p": 65,
     "al": []
    },
    {
     "n": "Quartz diorite",
     "p": 70,
     "al": []
    },
    {
     "n": "Norite",
     "p": 70,
     "al": []
    },
    {
     "n": "Nepheline syenite",
     "p": 70,
     "al": []
    },
    {
     "n": "Leucogranite",
     "p": 70,
     "al": []
    },
    {
     "n": "Dunite",
     "p": 60,
     "al": []
    },
    {
     "n": "Kimberlite",
     "p": 50,
     "al": []
    },
    {
     "n": "Quartz monzonite",
     "p": 75,
     "al": []
    },
    {
     "n": "Monzogranite",
     "p": 75,
     "al": []
    },
    {
     "n": "Troctolite",
     "p": 75,
     "al": []
    },
    {
     "n": "Charnockite",
     "p": 75,
     "al": []
    },
    {
     "n": "Alkali feldspar granite",
     "p": 80,
     "al": []
    },
    {
     "n": "Trondhjemite",
     "p": 80,
     "al": []
    },
    {
     "n": "Monzodiorite",
     "p": 80,
     "al": []
    },
    {
     "n": "Syenogranite",
     "p": 85,
     "al": []
    },
    {
     "n": "Ijolite",
     "p": 85,
     "al": []
    },
    {
     "n": "Lamproite",
     "p": 85,
     "al": []
    },
    {
     "n": "Rapakivi granite",
     "p": 85,
     "al": []
    },
    {
     "n": "Hornblendite",
     "p": 85,
     "al": []
    },
    {
     "n": "Harzburgite",
     "p": 85,
     "al": []
    },
    {
     "n": "Lherzolite",
     "p": 85,
     "al": []
    },
    {
     "n": "Adamellite",
     "p": 85,
     "al": []
    },
    {
     "n": "Granophyre",
     "p": 85,
     "al": []
    },
    {
     "n": "Essexite",
     "p": 90,
     "al": []
    },
    {
     "n": "Websterite",
     "p": 90,
     "al": []
    },
    {
     "n": "Shonkinite",
     "p": 95,
     "al": []
    }
   ]
  },
  {
   "id": "p34",
   "q": "Name an ultramafic rock.",
   "themes": [
    "petrology"
   ],
   "a": [
    {
     "n": "Peridotite",
     "p": 5,
     "al": [
      "peridotite"
     ]
    },
    {
     "n": "Dunite",
     "p": 20,
     "al": [
      "dunite"
     ]
    },
    {
     "n": "Lherzolite",
     "p": 45,
     "al": [
      "lherzolite"
     ]
    },
    {
     "n": "Harzburgite",
     "p": 55,
     "al": [
      "harzburgite"
     ]
    },
    {
     "n": "Pyroxenite",
     "p": 40,
     "al": [
      "pyroxenite"
     ]
    },
    {
     "n": "Wehrlite",
     "p": 85,
     "al": [
      "wehrlite"
     ]
    },
    {
     "n": "Kimberlite",
     "p": 35,
     "al": [
      "kimberlite"
     ]
    },
    {
     "n": "Serpentinite",
     "p": 35,
     "al": []
    },
    {
     "n": "Komatiite",
     "p": 40,
     "al": []
    },
    {
     "n": "Picrite",
     "p": 50,
     "al": []
    },
    {
     "n": "Hornblendite",
     "p": 70,
     "al": []
    },
    {
     "n": "Websterite",
     "p": 70,
     "al": []
    },
    {
     "n": "Lamproite",
     "p": 70,
     "al": []
    },
    {
     "n": "Chromitite",
     "p": 70,
     "al": []
    },
    {
     "n": "Glimmerite",
     "p": 85,
     "al": []
    },
    {
     "n": "Meimechite",
     "p": 95,
     "al": []
    }
   ]
  },
  {
   "id": "p35",
   "q": "Name a pyroclastic rock.",
   "themes": [
    "petrology",
    "volcano"
   ],
   "a": [
    {
     "n": "Tuff",
     "p": 5,
     "al": [
      "tuff"
     ]
    },
    {
     "n": "Ignimbrite",
     "p": 15,
     "al": [
      "ignimbrite"
     ]
    },
    {
     "n": "Scoria",
     "p": 25,
     "al": [
      "scoria",
      "cinder"
     ]
    },
    {
     "n": "Agglomerate",
     "p": 30,
     "al": [
      "agglomerate",
      "volcanic agglomerate"
     ]
    },
    {
     "n": "Volcanic breccia",
     "p": 35,
     "al": [
      "volcanic breccia"
     ]
    },
    {
     "n": "Welded tuff",
     "p": 40,
     "al": [
      "welded tuff"
     ]
    },
    {
     "n": "Lapilli tuff",
     "p": 55,
     "al": [
      "lapilli tuff",
      "lapillistone"
     ]
    },
    {
     "n": "Pumice",
     "p": 10,
     "al": []
    },
    {
     "n": "Volcanic ash",
     "p": 10,
     "al": [
      "ash"
     ]
    },
    {
     "n": "Tephra",
     "p": 15,
     "al": []
    },
    {
     "n": "Lapilli",
     "p": 30,
     "al": []
    },
    {
     "n": "Hyaloclastite",
     "p": 60,
     "al": []
    },
    {
     "n": "Tuff breccia",
     "p": 60,
     "al": []
    },
    {
     "n": "Pele’s hair",
     "p": 70,
     "al": [
      "peles hair"
     ]
    },
    {
     "n": "Spatter",
     "p": 70,
     "al": [
      "agglutinate"
     ]
    },
    {
     "n": "Crystal tuff",
     "p": 70,
     "al": []
    },
    {
     "n": "Lithic tuff",
     "p": 70,
     "al": []
    },
    {
     "n": "Vitric tuff",
     "p": 70,
     "al": []
    },
    {
     "n": "Palagonite",
     "p": 75,
     "al": []
    },
    {
     "n": "Accretionary lapilli",
     "p": 75,
     "al": []
    },
    {
     "n": "Bentonite",
     "p": 75,
     "al": []
    },
    {
     "n": "Peperite",
     "p": 85,
     "al": []
    },
    {
     "n": "Reticulite",
     "p": 85,
     "al": []
    },
    {
     "n": "Pozzolana",
     "p": 85,
     "al": [
      "pozzolan"
     ]
    },
    {
     "n": "Tonstein",
     "p": 90,
     "al": []
    },
    {
     "n": "Trass",
     "p": 90,
     "al": []
    }
   ]
  },
  {
   "id": "p36",
   "q": "Name a type of fold.",
   "themes": [
    "structure"
   ],
   "a": [
    {
     "n": "Anticline",
     "p": 5,
     "al": [
      "anticline"
     ]
    },
    {
     "n": "Syncline",
     "p": 5,
     "al": [
      "syncline"
     ]
    },
    {
     "n": "Dome",
     "p": 20,
     "al": [
      "dome"
     ]
    },
    {
     "n": "Monocline",
     "p": 25,
     "al": [
      "monocline"
     ]
    },
    {
     "n": "Basin",
     "p": 30,
     "al": [
      "basin",
      "structural basin"
     ]
    },
    {
     "n": "Recumbent fold",
     "p": 35,
     "al": [
      "recumbent"
     ]
    },
    {
     "n": "Chevron fold",
     "p": 40,
     "al": [
      "chevron"
     ]
    },
    {
     "n": "Kink fold",
     "p": 45,
     "al": [
      "kink fold",
      "kink"
     ]
    },
    {
     "n": "Overturned fold",
     "p": 55,
     "al": [
      "overturned"
     ]
    },
    {
     "n": "Isoclinal fold",
     "p": 65,
     "al": [
      "isoclinal"
     ]
    },
    {
     "n": "Box fold",
     "p": 75,
     "al": [
      "box fold"
     ]
    },
    {
     "n": "Sheath fold",
     "p": 80,
     "al": [
      "sheath fold",
      "sheath"
     ]
    },
    {
     "n": "Antiform",
     "p": 30,
     "al": []
    },
    {
     "n": "Synform",
     "p": 30,
     "al": []
    },
    {
     "n": "Plunging fold",
     "p": 40,
     "al": []
    },
    {
     "n": "Upright fold",
     "p": 40,
     "al": []
    },
    {
     "n": "Symmetric fold",
     "p": 40,
     "al": [
      "symmetrical fold"
     ]
    },
    {
     "n": "Open fold",
     "p": 45,
     "al": []
    },
    {
     "n": "Asymmetric fold",
     "p": 45,
     "al": [
      "asymmetrical fold"
     ]
    },
    {
     "n": "Nappe",
     "p": 50,
     "al": []
    },
    {
     "n": "Inclined fold",
     "p": 50,
     "al": []
    },
    {
     "n": "Tight fold",
     "p": 50,
     "al": []
    },
    {
     "n": "Gentle fold",
     "p": 55,
     "al": []
    },
    {
     "n": "Parasitic fold",
     "p": 60,
     "al": []
    },
    {
     "n": "Drag fold",
     "p": 60,
     "al": []
    },
    {
     "n": "Parallel fold",
     "p": 65,
     "al": []
    },
    {
     "n": "Similar fold",
     "p": 70,
     "al": []
    },
    {
     "n": "Concentric fold",
     "p": 70,
     "al": []
    },
    {
     "n": "Fault-bend fold",
     "p": 70,
     "al": [
      "fault bend fold"
     ]
    },
    {
     "n": "Fault-propagation fold",
     "p": 70,
     "al": [
      "fault propagation fold"
     ]
    },
    {
     "n": "Slump fold",
     "p": 70,
     "al": []
    },
    {
     "n": "Crenulation",
     "p": 70,
     "al": []
    },
    {
     "n": "Cylindrical fold",
     "p": 70,
     "al": []
    },
    {
     "n": "Ptygmatic fold",
     "p": 75,
     "al": [
      "ptygmatic"
     ]
    },
    {
     "n": "Disharmonic fold",
     "p": 75,
     "al": []
    },
    {
     "n": "Conical fold",
     "p": 75,
     "al": []
    },
    {
     "n": "Fan fold",
     "p": 75,
     "al": []
    },
    {
     "n": "Detachment fold",
     "p": 80,
     "al": []
    },
    {
     "n": "Pericline",
     "p": 80,
     "al": [
      "periclinal fold"
     ]
    },
    {
     "n": "Convolute fold",
     "p": 80,
     "al": []
    },
    {
     "n": "Refolded fold",
     "p": 85,
     "al": [
      "fold interference"
     ]
    },
    {
     "n": "Rootless fold",
     "p": 85,
     "al": []
    },
    {
     "n": "Intrafolial fold",
     "p": 90,
     "al": []
    },
    {
     "n": "Polyclinal fold",
     "p": 95,
     "al": []
    }
   ]
  },
  {
   "id": "p37",
   "q": "Name a fabric or texture produced by deformation in rocks.",
   "themes": [
    "structure",
    "metamorphism"
   ],
   "a": [
    {
     "n": "Foliation",
     "p": 5,
     "al": [
      "foliation"
     ]
    },
    {
     "n": "Cleavage",
     "p": 5,
     "al": [
      "slaty cleavage",
      "cleavage"
     ]
    },
    {
     "n": "Schistosity",
     "p": 10,
     "al": [
      "schistosity"
     ]
    },
    {
     "n": "Lineation",
     "p": 15,
     "al": [
      "stretching lineation",
      "lineation"
     ]
    },
    {
     "n": "Boudinage",
     "p": 25,
     "al": [
      "boudinage",
      "boudins"
     ]
    },
    {
     "n": "Stylolite",
     "p": 35,
     "al": [
      "stylolite",
      "stylolites"
     ]
    },
    {
     "n": "Porphyroclast",
     "p": 50,
     "al": [
      "porphyroclast",
      "porphyroclasts"
     ]
    },
    {
     "n": "Pressure shadow",
     "p": 65,
     "al": [
      "pressure shadows",
      "pressure shadow"
     ]
    },
    {
     "n": "Kink band",
     "p": 75,
     "al": [
      "kink band"
     ]
    },
    {
     "n": "Gneissic banding",
     "p": 20,
     "al": [
      "gneissosity",
      "gneissic layering"
     ]
    },
    {
     "n": "Slickensides",
     "p": 30,
     "al": [
      "slickenlines",
      "slickenside"
     ]
    },
    {
     "n": "Mylonitic foliation",
     "p": 40,
     "al": []
    },
    {
     "n": "Crenulation cleavage",
     "p": 40,
     "al": []
    },
    {
     "n": "Tension gashes",
     "p": 40,
     "al": [
      "en echelon veins",
      "tension gash"
     ]
    },
    {
     "n": "S-C fabric",
     "p": 45,
     "al": [
      "s c fabric",
      "sc fabric"
     ]
    },
    {
     "n": "Augen",
     "p": 45,
     "al": [
      "augen structure"
     ]
    },
    {
     "n": "Shear bands",
     "p": 55,
     "al": [
      "c prime",
      "shear band"
     ]
    },
    {
     "n": "Mica fish",
     "p": 60,
     "al": []
    },
    {
     "n": "Pencil cleavage",
     "p": 60,
     "al": []
    },
    {
     "n": "Fracture cleavage",
     "p": 60,
     "al": []
    },
    {
     "n": "Spaced cleavage",
     "p": 60,
     "al": []
    },
    {
     "n": "Undulose extinction",
     "p": 60,
     "al": [
      "undulatory extinction"
     ]
    },
    {
     "n": "Deformation twins",
     "p": 60,
     "al": [
      "mechanical twins"
     ]
    },
    {
     "n": "Mullions",
     "p": 70,
     "al": [
      "mullion"
     ]
    },
    {
     "n": "Intersection lineation",
     "p": 70,
     "al": []
    },
    {
     "n": "Rotated porphyroblasts",
     "p": 70,
     "al": [
      "snowball garnet"
     ]
    },
    {
     "n": "Rods",
     "p": 75,
     "al": [
      "rodding"
     ]
    },
    {
     "n": "L-tectonite",
     "p": 75,
     "al": [
      "l tectonite",
      "s tectonite"
     ]
    },
    {
     "n": "Subgrains",
     "p": 75,
     "al": [
      "subgrain"
     ]
    },
    {
     "n": "Deformation lamellae",
     "p": 85,
     "al": []
    },
    {
     "n": "Core-mantle structure",
     "p": 85,
     "al": [
      "core and mantle structure"
     ]
    }
   ]
  },
  {
   "id": "p38",
   "q": "Name a fault rock.",
   "themes": [
    "structure"
   ],
   "a": [
    {
     "n": "Fault breccia",
     "p": 10,
     "al": [
      "fault breccia"
     ]
    },
    {
     "n": "Fault gouge",
     "p": 10,
     "al": [
      "gouge",
      "fault gouge"
     ]
    },
    {
     "n": "Mylonite",
     "p": 20,
     "al": [
      "mylonite"
     ]
    },
    {
     "n": "Cataclasite",
     "p": 25,
     "al": [
      "cataclasite"
     ]
    },
    {
     "n": "Pseudotachylite",
     "p": 50,
     "al": [
      "pseudotachylite",
      "pseudotachylyte"
     ]
    },
    {
     "n": "Ultracataclasite",
     "p": 75,
     "al": [
      "ultracataclasite"
     ]
    },
    {
     "n": "Phyllonite",
     "p": 85,
     "al": [
      "phyllonite"
     ]
    },
    {
     "n": "Tectonic breccia",
     "p": 50,
     "al": []
    },
    {
     "n": "Protomylonite",
     "p": 60,
     "al": []
    },
    {
     "n": "Ultramylonite",
     "p": 60,
     "al": []
    },
    {
     "n": "Crush breccia",
     "p": 70,
     "al": []
    },
    {
     "n": "Microbreccia",
     "p": 75,
     "al": []
    },
    {
     "n": "Blastomylonite",
     "p": 85,
     "al": []
    },
    {
     "n": "Protocataclasite",
     "p": 85,
     "al": []
    },
    {
     "n": "Foliated cataclasite",
     "p": 85,
     "al": []
    }
   ]
  },
  {
   "id": "p39",
   "q": "Name a type of plate boundary.",
   "themes": [
    "tectonics"
   ],
   "a": [
    {
     "n": "Divergent",
     "p": 5,
     "al": [
      "divergent",
      "divergent boundary",
      "constructive",
      "spreading",
      "mid ocean ridge",
      "spreading ridge"
     ]
    },
    {
     "n": "Convergent",
     "p": 5,
     "al": [
      "convergent",
      "convergent boundary",
      "destructive",
      "subduction",
      "subduction zone",
      "oceanic continental"
     ]
    },
    {
     "n": "Transform",
     "p": 5,
     "al": [
      "transform",
      "transform boundary",
      "conservative"
     ]
    },
    {
     "n": "Collisional",
     "p": 25,
     "al": [
      "collisional",
      "continental collision"
     ]
    },
    {
     "n": "Accretionary",
     "p": 40,
     "al": [
      "accretionary",
      "accretionary margin"
     ]
    },
    {
     "n": "Obductional",
     "p": 60,
     "al": [
      "obductional",
      "obduction"
     ]
    },
    {
     "n": "Rift",
     "p": 25,
     "al": [
      "continental rift",
      "rift zone"
     ]
    },
    {
     "n": "Triple junction",
     "p": 60,
     "al": []
    },
    {
     "n": "Diffuse boundary",
     "p": 70,
     "al": [
      "diffuse plate boundary"
     ]
    }
   ]
  },
  {
   "id": "p40",
   "q": "Name a type of seismic wave.",
   "themes": [
    "geophysics"
   ],
   "a": [
    {
     "n": "P-wave",
     "p": 5,
     "al": [
      "p wave",
      "primary wave",
      "p"
     ]
    },
    {
     "n": "S-wave",
     "p": 5,
     "al": [
      "s wave",
      "secondary wave",
      "s"
     ]
    },
    {
     "n": "Rayleigh wave",
     "p": 15,
     "al": [
      "rayleigh",
      "rayleigh wave"
     ]
    },
    {
     "n": "Love wave",
     "p": 15,
     "al": [
      "love",
      "love wave"
     ]
    },
    {
     "n": "Pn wave",
     "p": 60,
     "al": [
      "pn"
     ]
    },
    {
     "n": "PKP wave",
     "p": 70,
     "al": [
      "pkp"
     ]
    },
    {
     "n": "Lg wave",
     "p": 80,
     "al": [
      "lg"
     ]
    },
    {
     "n": "Sn wave",
     "p": 85,
     "al": [
      "sn"
     ]
    },
    {
     "n": "Surface wave",
     "p": 10,
     "al": [
      "surface waves"
     ]
    },
    {
     "n": "Body wave",
     "p": 10,
     "al": [
      "body waves"
     ]
    },
    {
     "n": "Stoneley wave",
     "p": 75,
     "al": [
      "stoneley"
     ]
    },
    {
     "n": "ScS wave",
     "p": 80,
     "al": [
      "scs"
     ]
    },
    {
     "n": "T-wave",
     "p": 80,
     "al": [
      "t wave",
      "tertiary wave"
     ]
    },
    {
     "n": "PKIKP wave",
     "p": 85,
     "al": [
      "pkikp"
     ]
    },
    {
     "n": "SKS wave",
     "p": 85,
     "al": [
      "sks"
     ]
    },
    {
     "n": "PcP wave",
     "p": 85,
     "al": [
      "pcp"
     ]
    }
   ]
  },
  {
   "id": "p41",
   "q": "Name an earthquake magnitude or intensity scale.",
   "themes": [
    "geophysics"
   ],
   "a": [
    {
     "n": "Richter scale",
     "p": 5,
     "al": [
      "richter",
      "richter scale",
      "local magnitude"
     ]
    },
    {
     "n": "Mercalli scale",
     "p": 10,
     "al": [
      "mercalli",
      "modified mercalli",
      "mmi"
     ]
    },
    {
     "n": "Moment magnitude scale",
     "p": 15,
     "al": [
      "moment magnitude",
      "mw",
      "moment magnitude scale"
     ]
    },
    {
     "n": "Shindo scale",
     "p": 70,
     "al": [
      "shindo",
      "jma intensity"
     ]
    },
    {
     "n": "Rossi-Forel scale",
     "p": 85,
     "al": [
      "rossi forel",
      "rossi-forel"
     ]
    },
    {
     "n": "MSK scale",
     "p": 90,
     "al": [
      "msk",
      "medvedev sponheuer karnik"
     ]
    },
    {
     "n": "Surface-wave magnitude",
     "p": 60,
     "al": [
      "ms",
      "surface wave magnitude"
     ]
    },
    {
     "n": "Body-wave magnitude",
     "p": 60,
     "al": [
      "mb",
      "body wave magnitude"
     ]
    },
    {
     "n": "European Macroseismic Scale",
     "p": 85,
     "al": [
      "ems",
      "ems 98",
      "ems-98"
     ]
    },
    {
     "n": "Energy magnitude",
     "p": 85,
     "al": [
      "me"
     ]
    },
    {
     "n": "Duration magnitude",
     "p": 85,
     "al": [
      "md"
     ]
    },
    {
     "n": "Chinese seismic intensity scale",
     "p": 95,
     "al": [
      "csis"
     ]
    }
   ]
  },
  {
   "id": "p42",
   "q": "Name a body in the Solar System, other than Earth, that is volcanically active.",
   "themes": [
    "planetary"
   ],
   "a": [
    {
     "n": "Io",
     "p": 5,
     "al": [
      "io"
     ]
    },
    {
     "n": "Venus",
     "p": 25,
     "al": [
      "venus"
     ]
    },
    {
     "n": "Enceladus",
     "p": 35,
     "al": [
      "enceladus"
     ]
    },
    {
     "n": "Titan",
     "p": 70,
     "al": [
      "titan"
     ]
    },
    {
     "n": "Triton",
     "p": 60,
     "al": [
      "triton"
     ]
    },
    {
     "n": "Europa",
     "p": 50,
     "al": []
    },
    {
     "n": "Ceres",
     "p": 75,
     "al": []
    }
   ]
  },
  {
   "id": "p43",
   "q": "Name a class of meteorite.",
   "themes": [
    "planetary"
   ],
   "a": [
    {
     "n": "Chondrite",
     "p": 5,
     "al": [
      "chondrite",
      "chondrites",
      "ordinary chondrite"
     ]
    },
    {
     "n": "Iron meteorite",
     "p": 10,
     "al": [
      "iron",
      "iron meteorite"
     ]
    },
    {
     "n": "Achondrite",
     "p": 15,
     "al": [
      "achondrite"
     ]
    },
    {
     "n": "Stony-iron",
     "p": 25,
     "al": [
      "stony iron",
      "stony-iron",
      "mesosiderite"
     ]
    },
    {
     "n": "Carbonaceous chondrite",
     "p": 30,
     "al": [
      "carbonaceous chondrite",
      "carbonaceous"
     ]
    },
    {
     "n": "Lunar meteorite",
     "p": 70,
     "al": [
      "lunar meteorite",
      "lunar"
     ]
    },
    {
     "n": "Angrite",
     "p": 85,
     "al": [
      "angrite"
     ]
    },
    {
     "n": "Ureilite",
     "p": 85,
     "al": [
      "ureilite"
     ]
    },
    {
     "n": "Howardite",
     "p": 90,
     "al": [
      "howardite"
     ]
    },
    {
     "n": "Stony meteorite",
     "p": 10,
     "al": [
      "stony",
      "stone"
     ]
    },
    {
     "n": "Pallasite",
     "p": 30,
     "al": []
    },
    {
     "n": "Martian meteorite",
     "p": 50,
     "al": [
      "snc",
      "mars meteorite"
     ]
    },
    {
     "n": "Enstatite chondrite",
     "p": 60,
     "al": []
    },
    {
     "n": "Octahedrite",
     "p": 70,
     "al": []
    },
    {
     "n": "H chondrite",
     "p": 70,
     "al": []
    },
    {
     "n": "L chondrite",
     "p": 70,
     "al": []
    },
    {
     "n": "Eucrite",
     "p": 70,
     "al": [
      "hed"
     ]
    },
    {
     "n": "LL chondrite",
     "p": 75,
     "al": []
    },
    {
     "n": "Shergottite",
     "p": 75,
     "al": []
    },
    {
     "n": "Diogenite",
     "p": 75,
     "al": []
    },
    {
     "n": "Hexahedrite",
     "p": 75,
     "al": []
    },
    {
     "n": "Nakhlite",
     "p": 80,
     "al": []
    },
    {
     "n": "Ataxite",
     "p": 80,
     "al": []
    },
    {
     "n": "CI chondrite",
     "p": 80,
     "al": [
      "ci"
     ]
    },
    {
     "n": "CM chondrite",
     "p": 80,
     "al": [
      "cm"
     ]
    },
    {
     "n": "CV chondrite",
     "p": 80,
     "al": [
      "cv"
     ]
    },
    {
     "n": "Chassignite",
     "p": 85,
     "al": []
    },
    {
     "n": "Aubrite",
     "p": 85,
     "al": []
    },
    {
     "n": "Primitive achondrite",
     "p": 85,
     "al": []
    },
    {
     "n": "Rumuruti chondrite",
     "p": 90,
     "al": [
      "r chondrite"
     ]
    },
    {
     "n": "Brachinite",
     "p": 90,
     "al": []
    },
    {
     "n": "Acapulcoite",
     "p": 90,
     "al": []
    },
    {
     "n": "Lodranite",
     "p": 90,
     "al": []
    },
    {
     "n": "Winonaite",
     "p": 95,
     "al": []
    }
   ]
  },
  {
   "id": "p44",
   "q": "Name a type of aquifer.",
   "themes": [
    "hydrogeology"
   ],
   "a": [
    {
     "n": "Confined aquifer",
     "p": 5,
     "al": [
      "confined aquifer",
      "confined"
     ]
    },
    {
     "n": "Unconfined aquifer",
     "p": 5,
     "al": [
      "unconfined aquifer",
      "unconfined",
      "water table aquifer"
     ]
    },
    {
     "n": "Artesian aquifer",
     "p": 15,
     "al": [
      "artesian aquifer",
      "artesian"
     ]
    },
    {
     "n": "Perched aquifer",
     "p": 25,
     "al": [
      "perched aquifer",
      "perched"
     ]
    },
    {
     "n": "Karst aquifer",
     "p": 30,
     "al": [
      "karst aquifer",
      "karst"
     ]
    },
    {
     "n": "Fractured-rock aquifer",
     "p": 45,
     "al": [
      "fractured rock aquifer",
      "fractured aquifer",
      "fissured aquifer"
     ]
    },
    {
     "n": "Porous aquifer",
     "p": 25,
     "al": [
      "granular aquifer",
      "intergranular aquifer"
     ]
    },
    {
     "n": "Alluvial aquifer",
     "p": 30,
     "al": []
    },
    {
     "n": "Sandstone aquifer",
     "p": 35,
     "al": []
    },
    {
     "n": "Chalk aquifer",
     "p": 40,
     "al": []
    },
    {
     "n": "Coastal aquifer",
     "p": 40,
     "al": []
    },
    {
     "n": "Fossil aquifer",
     "p": 45,
     "al": [
      "paleo aquifer",
      "palaeo aquifer"
     ]
    },
    {
     "n": "Leaky aquifer",
     "p": 50,
     "al": [
      "semi confined aquifer",
      "semi-confined aquifer"
     ]
    },
    {
     "n": "Saline aquifer",
     "p": 50,
     "al": []
    },
    {
     "n": "Basalt aquifer",
     "p": 55,
     "al": [
      "volcanic aquifer"
     ]
    },
    {
     "n": "Glacial aquifer",
     "p": 55,
     "al": [
      "buried valley aquifer"
     ]
    },
    {
     "n": "Geothermal aquifer",
     "p": 60,
     "al": []
    }
   ]
  },
  {
   "id": "p45",
   "q": "Name a karst landform.",
   "themes": [
    "geomorphology"
   ],
   "a": [
    {
     "n": "Cave",
     "p": 5,
     "al": [
      "cave",
      "caves"
     ]
    },
    {
     "n": "Sinkhole",
     "p": 5,
     "al": [
      "sinkhole",
      "sink hole"
     ]
    },
    {
     "n": "Swallow hole",
     "p": 30,
     "al": [
      "swallow hole",
      "swallet",
      "ponor"
     ]
    },
    {
     "n": "Doline",
     "p": 20,
     "al": [
      "doline",
      "dolina"
     ]
    },
    {
     "n": "Cenote",
     "p": 35,
     "al": [
      "cenote",
      "cenotes"
     ]
    },
    {
     "n": "Tower karst",
     "p": 45,
     "al": [
      "tower karst",
      "fengcong"
     ]
    },
    {
     "n": "Uvala",
     "p": 60,
     "al": [
      "uvala"
     ]
    },
    {
     "n": "Polje",
     "p": 55,
     "al": [
      "polje"
     ]
    },
    {
     "n": "Karren",
     "p": 70,
     "al": [
      "karren",
      "lapiaz",
      "solution flutes"
     ]
    },
    {
     "n": "Stalactite",
     "p": 10,
     "al": []
    },
    {
     "n": "Stalagmite",
     "p": 10,
     "al": []
    },
    {
     "n": "Limestone pavement",
     "p": 15,
     "al": [
      "clints",
      "grykes",
      "clints and grykes",
      "grike"
     ]
    },
    {
     "n": "Speleothem",
     "p": 25,
     "al": []
    },
    {
     "n": "Pothole",
     "p": 30,
     "al": [
      "shaft"
     ]
    },
    {
     "n": "Karst spring",
     "p": 35,
     "al": [
      "resurgence",
      "rising"
     ]
    },
    {
     "n": "Dry valley",
     "p": 40,
     "al": []
    },
    {
     "n": "Flowstone",
     "p": 40,
     "al": []
    },
    {
     "n": "Natural bridge",
     "p": 45,
     "al": [
      "natural arch"
     ]
    },
    {
     "n": "Blind valley",
     "p": 60,
     "al": []
    },
    {
     "n": "Collapse gorge",
     "p": 60,
     "al": []
    },
    {
     "n": "Cockpit karst",
     "p": 70,
     "al": []
    },
    {
     "n": "Mogote",
     "p": 70,
     "al": [
      "haystack hill"
     ]
    },
    {
     "n": "Helictite",
     "p": 70,
     "al": []
    },
    {
     "n": "Cave pearl",
     "p": 75,
     "al": []
    },
    {
     "n": "Turlough",
     "p": 80,
     "al": []
    },
    {
     "n": "Tiankeng",
     "p": 80,
     "al": []
    },
    {
     "n": "Fenglin",
     "p": 85,
     "al": []
    },
    {
     "n": "Karst window",
     "p": 85,
     "al": []
    },
    {
     "n": "Labyrinth karst",
     "p": 90,
     "al": []
    }
   ]
  },
  {
   "id": "p46",
   "q": "Name a river landform.",
   "themes": [
    "geomorphology"
   ],
   "a": [
    {
     "n": "Meander",
     "p": 5,
     "al": [
      "meander",
      "meanders"
     ]
    },
    {
     "n": "Floodplain",
     "p": 5,
     "al": [
      "floodplain",
      "flood plain"
     ]
    },
    {
     "n": "Delta",
     "p": 5,
     "al": [
      "delta"
     ]
    },
    {
     "n": "Oxbow lake",
     "p": 10,
     "al": [
      "oxbow lake",
      "oxbow"
     ]
    },
    {
     "n": "Alluvial fan",
     "p": 15,
     "al": [
      "alluvial fan"
     ]
    },
    {
     "n": "Levee",
     "p": 20,
     "al": [
      "levee",
      "natural levee"
     ]
    },
    {
     "n": "River terrace",
     "p": 25,
     "al": [
      "river terrace",
      "terrace"
     ]
    },
    {
     "n": "Knickpoint",
     "p": 50,
     "al": [
      "knickpoint",
      "nick point"
     ]
    },
    {
     "n": "Ria",
     "p": 65,
     "al": [
      "ria"
     ]
    },
    {
     "n": "Waterfall",
     "p": 5,
     "al": []
    },
    {
     "n": "Gorge",
     "p": 10,
     "al": []
    },
    {
     "n": "V-shaped valley",
     "p": 10,
     "al": [
      "v shaped valley"
     ]
    },
    {
     "n": "Plunge pool",
     "p": 15,
     "al": []
    },
    {
     "n": "Rapids",
     "p": 15,
     "al": []
    },
    {
     "n": "Canyon",
     "p": 15,
     "al": []
    },
    {
     "n": "Estuary",
     "p": 15,
     "al": []
    },
    {
     "n": "Braided channel",
     "p": 20,
     "al": [
      "braided river",
      "braiding"
     ]
    },
    {
     "n": "Point bar",
     "p": 25,
     "al": [
      "slip off slope"
     ]
    },
    {
     "n": "River cliff",
     "p": 30,
     "al": [
      "cut bank"
     ]
    },
    {
     "n": "Interlocking spurs",
     "p": 30,
     "al": []
    },
    {
     "n": "Gully",
     "p": 30,
     "al": []
    },
    {
     "n": "Pothole",
     "p": 35,
     "al": []
    },
    {
     "n": "Riffle",
     "p": 45,
     "al": []
    },
    {
     "n": "Incised meander",
     "p": 45,
     "al": [
      "entrenched meander"
     ]
    },
    {
     "n": "Mid-channel bar",
     "p": 50,
     "al": [
      "braid bar",
      "channel bar"
     ]
    },
    {
     "n": "Badlands",
     "p": 50,
     "al": []
    },
    {
     "n": "Bluff",
     "p": 60,
     "al": []
    },
    {
     "n": "Backswamp",
     "p": 60,
     "al": []
    },
    {
     "n": "Crevasse splay",
     "p": 70,
     "al": []
    },
    {
     "n": "Scroll bars",
     "p": 70,
     "al": [
      "meander scrolls"
     ]
    },
    {
     "n": "Water gap",
     "p": 70,
     "al": []
    },
    {
     "n": "Wind gap",
     "p": 80,
     "al": []
    }
   ]
  },
  {
   "id": "p47",
   "q": "Name a coastal landform.",
   "themes": [
    "coast"
   ],
   "a": [
    {
     "n": "Sea stack",
     "p": 5,
     "al": [
      "sea stack",
      "stack"
     ]
    },
    {
     "n": "Sea arch",
     "p": 5,
     "al": [
      "sea arch",
      "arch"
     ]
    },
    {
     "n": "Spit",
     "p": 30,
     "al": [
      "spit",
      "sand spit"
     ]
    },
    {
     "n": "Wave-cut platform",
     "p": 20,
     "al": [
      "wave cut platform",
      "wave-cut platform",
      "shore platform"
     ]
    },
    {
     "n": "Blowhole",
     "p": 25,
     "al": [
      "blowhole"
     ]
    },
    {
     "n": "Geo",
     "p": 40,
     "al": [
      "geo",
      "geos"
     ]
    },
    {
     "n": "Tombolo",
     "p": 55,
     "al": [
      "tombolo"
     ]
    },
    {
     "n": "Cliff",
     "p": 5,
     "al": [
      "sea cliff"
     ]
    },
    {
     "n": "Beach",
     "p": 5,
     "al": []
    },
    {
     "n": "Sea cave",
     "p": 10,
     "al": [
      "cave"
     ]
    },
    {
     "n": "Headland",
     "p": 10,
     "al": []
    },
    {
     "n": "Bay",
     "p": 10,
     "al": []
    },
    {
     "n": "Stump",
     "p": 15,
     "al": [
      "sea stump"
     ]
    },
    {
     "n": "Cove",
     "p": 20,
     "al": []
    },
    {
     "n": "Sand dune",
     "p": 20,
     "al": [
      "dunes",
      "coastal dunes"
     ]
    },
    {
     "n": "Delta",
     "p": 25,
     "al": []
    },
    {
     "n": "Estuary",
     "p": 25,
     "al": []
    },
    {
     "n": "Bar",
     "p": 30,
     "al": [
      "sand bar"
     ]
    },
    {
     "n": "Lagoon",
     "p": 30,
     "al": []
    },
    {
     "n": "Salt marsh",
     "p": 30,
     "al": [
      "saltmarsh"
     ]
    },
    {
     "n": "Fjord",
     "p": 30,
     "al": []
    },
    {
     "n": "Barrier island",
     "p": 35,
     "al": []
    },
    {
     "n": "Mudflat",
     "p": 35,
     "al": []
    },
    {
     "n": "Raised beach",
     "p": 45,
     "al": []
    },
    {
     "n": "Berm",
     "p": 45,
     "al": []
    },
    {
     "n": "Atoll",
     "p": 45,
     "al": []
    },
    {
     "n": "Barrier reef",
     "p": 45,
     "al": []
    },
    {
     "n": "Ria",
     "p": 45,
     "al": []
    },
    {
     "n": "Fringing reef",
     "p": 50,
     "al": []
    },
    {
     "n": "Beach cusps",
     "p": 55,
     "al": [
      "cusp"
     ]
    },
    {
     "n": "Shingle ridge",
     "p": 55,
     "al": []
    },
    {
     "n": "Notch",
     "p": 60,
     "al": [
      "wave cut notch"
     ]
    },
    {
     "n": "Tidal inlet",
     "p": 60,
     "al": []
    },
    {
     "n": "Cuspate foreland",
     "p": 70,
     "al": []
    },
    {
     "n": "Sabkha",
     "p": 70,
     "al": []
    },
    {
     "n": "Washover fan",
     "p": 75,
     "al": []
    },
    {
     "n": "Machair",
     "p": 85,
     "al": []
    },
    {
     "n": "Chenier",
     "p": 85,
     "al": []
    },
    {
     "n": "Strandflat",
     "p": 90,
     "al": []
    }
   ]
  },
  {
   "id": "p48",
   "q": "Name a sedimentary structure.",
   "themes": [
    "sedimentology"
   ],
   "a": [
    {
     "n": "Ripple marks",
     "p": 5,
     "al": [
      "ripples",
      "ripple marks"
     ]
    },
    {
     "n": "Cross-bedding",
     "p": 10,
     "al": [
      "cross bedding",
      "crossbedding",
      "cross-stratification"
     ]
    },
    {
     "n": "Mud cracks",
     "p": 10,
     "al": [
      "mud cracks",
      "desiccation cracks"
     ]
    },
    {
     "n": "Graded bedding",
     "p": 15,
     "al": [
      "graded bedding",
      "normal grading"
     ]
    },
    {
     "n": "Bioturbation",
     "p": 45,
     "al": [
      "bioturbation",
      "burrows"
     ]
    },
    {
     "n": "Load casts",
     "p": 25,
     "al": [
      "load casts",
      "load cast"
     ]
    },
    {
     "n": "Flute casts",
     "p": 35,
     "al": [
      "flute casts",
      "flutes"
     ]
    },
    {
     "n": "Scour marks",
     "p": 40,
     "al": [
      "scour marks",
      "scour"
     ]
    },
    {
     "n": "Dewatering pipes",
     "p": 60,
     "al": [
      "dewatering pipes"
     ]
    },
    {
     "n": "Herringbone cross-stratification",
     "p": 80,
     "al": [
      "herringbone cross stratification",
      "herringbone"
     ]
    },
    {
     "n": "Bedding",
     "p": 5,
     "al": [
      "beds",
      "strata"
     ]
    },
    {
     "n": "Lamination",
     "p": 10,
     "al": [
      "laminae",
      "parallel lamination"
     ]
    },
    {
     "n": "Trace fossils",
     "p": 35,
     "al": [
      "ichnofossils"
     ]
    },
    {
     "n": "Imbrication",
     "p": 35,
     "al": []
    },
    {
     "n": "Flame structures",
     "p": 35,
     "al": []
    },
    {
     "n": "Concretions",
     "p": 40,
     "al": [
      "nodules"
     ]
    },
    {
     "n": "Trough cross-bedding",
     "p": 40,
     "al": [
      "trough cross bedding"
     ]
    },
    {
     "n": "Planar cross-bedding",
     "p": 40,
     "al": [
      "planar cross bedding",
      "tabular cross bedding"
     ]
    },
    {
     "n": "Sole marks",
     "p": 40,
     "al": []
    },
    {
     "n": "Dunes",
     "p": 40,
     "al": [
      "bedforms"
     ]
    },
    {
     "n": "Hummocky cross-stratification",
     "p": 50,
     "al": [
      "hcs",
      "hummocky"
     ]
    },
    {
     "n": "Ball and pillow",
     "p": 50,
     "al": []
    },
    {
     "n": "Convolute bedding",
     "p": 50,
     "al": [
      "convolute lamination"
     ]
    },
    {
     "n": "Rain prints",
     "p": 50,
     "al": [
      "raindrop impressions"
     ]
    },
    {
     "n": "Groove casts",
     "p": 50,
     "al": []
    },
    {
     "n": "Bouma sequence",
     "p": 50,
     "al": []
    },
    {
     "n": "Reverse grading",
     "p": 50,
     "al": [
      "inverse grading"
     ]
    },
    {
     "n": "Stromatolites",
     "p": 45,
     "al": []
    },
    {
     "n": "Tool marks",
     "p": 55,
     "al": []
    },
    {
     "n": "Climbing ripples",
     "p": 55,
     "al": []
    },
    {
     "n": "Flaser bedding",
     "p": 55,
     "al": []
    },
    {
     "n": "Lenticular bedding",
     "p": 60,
     "al": []
    },
    {
     "n": "Wavy bedding",
     "p": 65,
     "al": []
    },
    {
     "n": "Sand volcanoes",
     "p": 65,
     "al": []
    },
    {
     "n": "Antidunes",
     "p": 70,
     "al": []
    },
    {
     "n": "Parting lineation",
     "p": 70,
     "al": []
    },
    {
     "n": "Fenestrae",
     "p": 70,
     "al": [
      "birdseye",
      "fenestral"
     ]
    },
    {
     "n": "Mud drapes",
     "p": 70,
     "al": []
    },
    {
     "n": "Clastic dykes",
     "p": 70,
     "al": [
      "sandstone dykes",
      "clastic dikes"
     ]
    },
    {
     "n": "Salt casts",
     "p": 70,
     "al": [
      "halite pseudomorphs"
     ]
    },
    {
     "n": "Swaley cross-stratification",
     "p": 75,
     "al": [
      "scs",
      "swaley"
     ]
    },
    {
     "n": "Prod marks",
     "p": 75,
     "al": []
    },
    {
     "n": "Tidal bundles",
     "p": 75,
     "al": []
    },
    {
     "n": "Geopetal",
     "p": 75,
     "al": [
      "geopetal structure"
     ]
    },
    {
     "n": "Hardground",
     "p": 75,
     "al": []
    },
    {
     "n": "Tepee structures",
     "p": 80,
     "al": [
      "tepees"
     ]
    },
    {
     "n": "Syneresis cracks",
     "p": 80,
     "al": []
    },
    {
     "n": "Reactivation surfaces",
     "p": 85,
     "al": []
    }
   ]
  },
  {
   "id": "p49",
   "q": "Name a sedimentary depositional environment.",
   "themes": [
    "sedimentology"
   ],
   "a": [
    {
     "n": "Alluvial fan",
     "p": 10,
     "al": [
      "alluvial fan"
     ]
    },
    {
     "n": "Delta",
     "p": 10,
     "al": [
      "deltaic",
      "delta"
     ]
    },
    {
     "n": "Reef",
     "p": 15,
     "al": [
      "reef",
      "coral reef"
     ]
    },
    {
     "n": "Lagoon",
     "p": 20,
     "al": [
      "lagoon"
     ]
    },
    {
     "n": "Aeolian dune field",
     "p": 25,
     "al": [
      "aeolian",
      "dune field",
      "sand dunes"
     ]
    },
    {
     "n": "Tidal flat",
     "p": 25,
     "al": [
      "tidal flat",
      "mudflat"
     ]
    },
    {
     "n": "Lacustrine",
     "p": 35,
     "al": [
      "lacustrine",
      "lake"
     ]
    },
    {
     "n": "Evaporite basin",
     "p": 40,
     "al": [
      "evaporite basin",
      "evaporite"
     ]
    },
    {
     "n": "Turbidite fan",
     "p": 45,
     "al": [
      "turbidite fan",
      "submarine fan"
     ]
    },
    {
     "n": "Glacial outwash",
     "p": 50,
     "al": [
      "outwash",
      "glacial outwash plain"
     ]
    },
    {
     "n": "Fluvial",
     "p": 5,
     "al": [
      "river",
      "rivers"
     ]
    },
    {
     "n": "Beach",
     "p": 10,
     "al": []
    },
    {
     "n": "Desert",
     "p": 10,
     "al": []
    },
    {
     "n": "Shallow marine",
     "p": 15,
     "al": [
      "marine",
      "shelf sea"
     ]
    },
    {
     "n": "Estuary",
     "p": 15,
     "al": [
      "estuarine"
     ]
    },
    {
     "n": "Glacial",
     "p": 15,
     "al": [
      "till"
     ]
    },
    {
     "n": "Deep marine",
     "p": 20,
     "al": [
      "deep sea",
      "abyssal"
     ]
    },
    {
     "n": "Braided river",
     "p": 25,
     "al": []
    },
    {
     "n": "Meandering river",
     "p": 25,
     "al": []
    },
    {
     "n": "Floodplain",
     "p": 25,
     "al": []
    },
    {
     "n": "Continental shelf",
     "p": 25,
     "al": []
    },
    {
     "n": "Swamp",
     "p": 30,
     "al": [
      "mire",
      "peat bog",
      "marsh"
     ]
    },
    {
     "n": "Barrier island",
     "p": 35,
     "al": []
    },
    {
     "n": "Abyssal plain",
     "p": 35,
     "al": []
    },
    {
     "n": "Carbonate platform",
     "p": 35,
     "al": []
    },
    {
     "n": "Alluvial plain",
     "p": 35,
     "al": []
    },
    {
     "n": "Continental slope",
     "p": 40,
     "al": []
    },
    {
     "n": "Pelagic",
     "p": 40,
     "al": []
    },
    {
     "n": "Sabkha",
     "p": 45,
     "al": []
    },
    {
     "n": "Salt marsh",
     "p": 45,
     "al": []
    },
    {
     "n": "Playa",
     "p": 50,
     "al": [
      "salt pan"
     ]
    },
    {
     "n": "Shoreface",
     "p": 50,
     "al": []
    },
    {
     "n": "Offshore",
     "p": 50,
     "al": []
    },
    {
     "n": "Mangrove",
     "p": 50,
     "al": []
    },
    {
     "n": "Wadi",
     "p": 55,
     "al": []
    },
    {
     "n": "Tidal channel",
     "p": 55,
     "al": []
    },
    {
     "n": "Fjord",
     "p": 60,
     "al": []
    },
    {
     "n": "Foreshore",
     "p": 60,
     "al": []
    },
    {
     "n": "Submarine canyon",
     "p": 60,
     "al": []
    },
    {
     "n": "Proglacial lake",
     "p": 65,
     "al": []
    },
    {
     "n": "Cave",
     "p": 70,
     "al": [
      "speleothem"
     ]
    },
    {
     "n": "Contourite drift",
     "p": 70,
     "al": [
      "contourite"
     ]
    },
    {
     "n": "Glaciomarine",
     "p": 75,
     "al": [
      "glacimarine"
     ]
    },
    {
     "n": "Hemipelagic",
     "p": 75,
     "al": []
    }
   ]
  },
  {
   "id": "p50",
   "q": "Name a limestone texture in the Dunham classification.",
   "themes": [
    "sedimentology",
    "carbonates"
   ],
   "a": [
    {
     "n": "Mudstone",
     "p": 10,
     "al": [
      "mudstone",
      "lime mudstone",
      "carbonate mudstone"
     ]
    },
    {
     "n": "Wackestone",
     "p": 10,
     "al": [
      "wackestone"
     ]
    },
    {
     "n": "Packstone",
     "p": 15,
     "al": [
      "packstone"
     ]
    },
    {
     "n": "Grainstone",
     "p": 15,
     "al": [
      "grainstone"
     ]
    },
    {
     "n": "Boundstone",
     "p": 25,
     "al": [
      "boundstone"
     ]
    },
    {
     "n": "Floatstone",
     "p": 40,
     "al": [
      "floatstone"
     ]
    },
    {
     "n": "Rudstone",
     "p": 45,
     "al": [
      "rudstone"
     ]
    },
    {
     "n": "Bindstone",
     "p": 65,
     "al": [
      "bindstone"
     ]
    },
    {
     "n": "Framestone",
     "p": 70,
     "al": [
      "framestone"
     ]
    },
    {
     "n": "Bafflestone",
     "p": 80,
     "al": [
      "bafflestone"
     ]
    },
    {
     "n": "Crystalline carbonate",
     "p": 70,
     "al": [
      "crystalline"
     ]
    }
   ]
  },
  {
   "id": "p51",
   "q": "Name a grain-size class in the sedimentary grain-size scale.",
   "themes": [
    "sedimentology"
   ],
   "a": [
    {
     "n": "Sand",
     "p": 5,
     "al": [
      "sand"
     ]
    },
    {
     "n": "Clay",
     "p": 5,
     "al": [
      "clay"
     ]
    },
    {
     "n": "Pebble",
     "p": 5,
     "al": [
      "pebble"
     ]
    },
    {
     "n": "Gravel",
     "p": 10,
     "al": [
      "gravel"
     ]
    },
    {
     "n": "Cobble",
     "p": 10,
     "al": [
      "cobble"
     ]
    },
    {
     "n": "Boulder",
     "p": 10,
     "al": [
      "boulder"
     ]
    },
    {
     "n": "Silt",
     "p": 15,
     "al": [
      "silt"
     ]
    },
    {
     "n": "Granule",
     "p": 25,
     "al": [
      "granule"
     ]
    },
    {
     "n": "Mud",
     "p": 10,
     "al": []
    },
    {
     "n": "Coarse sand",
     "p": 25,
     "al": []
    },
    {
     "n": "Medium sand",
     "p": 25,
     "al": []
    },
    {
     "n": "Fine sand",
     "p": 25,
     "al": []
    },
    {
     "n": "Very fine sand",
     "p": 35,
     "al": []
    },
    {
     "n": "Very coarse sand",
     "p": 35,
     "al": []
    },
    {
     "n": "Coarse silt",
     "p": 50,
     "al": []
    },
    {
     "n": "Medium silt",
     "p": 55,
     "al": []
    },
    {
     "n": "Fine silt",
     "p": 50,
     "al": []
    },
    {
     "n": "Very fine silt",
     "p": 60,
     "al": []
    },
    {
     "n": "Colloid",
     "p": 85,
     "al": []
    }
   ]
  },
  {
   "id": "p52",
   "q": "Name a geochronological dating method.",
   "themes": [
    "geochronology"
   ],
   "a": [
    {
     "n": "Uranium–lead dating",
     "p": 10,
     "al": [
      "uranium lead",
      "u pb",
      "uranium-lead",
      "u-pb"
     ]
    },
    {
     "n": "Radiocarbon dating",
     "p": 15,
     "al": [
      "carbon 14",
      "radiocarbon",
      "c14"
     ]
    },
    {
     "n": "Argon–argon dating",
     "p": 20,
     "al": [
      "argon argon",
      "ar ar",
      "40ar 39ar"
     ]
    },
    {
     "n": "Potassium–argon dating",
     "p": 25,
     "al": [
      "potassium argon",
      "k ar"
     ]
    },
    {
     "n": "Fission-track dating",
     "p": 30,
     "al": [
      "fission track",
      "fission-track"
     ]
    },
    {
     "n": "Luminescence dating",
     "p": 35,
     "al": [
      "luminescence",
      "optically stimulated luminescence",
      "osl"
     ]
    },
    {
     "n": "Rubidium–strontium dating",
     "p": 40,
     "al": [
      "rubidium strontium",
      "rb sr"
     ]
    },
    {
     "n": "Cosmogenic nuclide dating",
     "p": 45,
     "al": [
      "cosmogenic nuclide",
      "cosmogenic"
     ]
    },
    {
     "n": "Thermoluminescence dating",
     "p": 50,
     "al": [
      "thermoluminescence",
      "tl dating"
     ]
    },
    {
     "n": "Lutetium–hafnium dating",
     "p": 80,
     "al": [
      "lu hf",
      "lutetium hafnium"
     ]
    },
    {
     "n": "Dendrochronology",
     "p": 15,
     "al": [
      "tree rings",
      "tree ring dating"
     ]
    },
    {
     "n": "Uranium–thorium dating",
     "p": 30,
     "al": [
      "uranium thorium",
      "u th",
      "u-series",
      "uranium series"
     ]
    },
    {
     "n": "Varve counting",
     "p": 30,
     "al": [
      "varves",
      "varve chronology"
     ]
    },
    {
     "n": "Biostratigraphy",
     "p": 30,
     "al": [
      "fossils",
      "index fossils"
     ]
    },
    {
     "n": "Magnetostratigraphy",
     "p": 40,
     "al": [
      "palaeomagnetic dating",
      "paleomagnetic dating"
     ]
    },
    {
     "n": "Ice-core layer counting",
     "p": 45,
     "al": [
      "ice cores",
      "ice core"
     ]
    },
    {
     "n": "Tephrochronology",
     "p": 50,
     "al": []
    },
    {
     "n": "Lead–lead dating",
     "p": 50,
     "al": [
      "lead lead",
      "pb pb"
     ]
    },
    {
     "n": "Samarium–neodymium dating",
     "p": 50,
     "al": [
      "samarium neodymium",
      "sm nd"
     ]
    },
    {
     "n": "Chemostratigraphy",
     "p": 50,
     "al": [
      "strontium isotope stratigraphy"
     ]
    },
    {
     "n": "Amino acid racemisation",
     "p": 55,
     "al": [
      "amino acid racemization",
      "aar"
     ]
    },
    {
     "n": "(U-Th)/He dating",
     "p": 55,
     "al": [
      "u th he",
      "helium dating",
      "uranium helium"
     ]
    },
    {
     "n": "Lichenometry",
     "p": 60,
     "al": []
    },
    {
     "n": "Electron spin resonance",
     "p": 60,
     "al": [
      "esr"
     ]
    },
    {
     "n": "Rhenium–osmium dating",
     "p": 60,
     "al": [
      "rhenium osmium",
      "re os"
     ]
    },
    {
     "n": "Astrochronology",
     "p": 60,
     "al": [
      "cyclostratigraphy"
     ]
    },
    {
     "n": "Obsidian hydration",
     "p": 70,
     "al": []
    },
    {
     "n": "Archaeomagnetic dating",
     "p": 75,
     "al": [
      "archaeomagnetism"
     ]
    },
    {
     "n": "Iodine–xenon dating",
     "p": 90,
     "al": [
      "iodine xenon",
      "i xe"
     ]
    },
    {
     "n": "Potassium–calcium dating",
     "p": 90,
     "al": [
      "k ca"
     ]
    },
    {
     "n": "Lanthanum–barium dating",
     "p": 95,
     "al": [
      "la ba"
     ]
    }
   ]
  },
  {
   "id": "p53",
   "q": "Name a copper ore mineral.",
   "themes": [
    "economic"
   ],
   "a": [
    {
     "n": "Chalcopyrite",
     "p": 5,
     "al": [
      "chalcopyrite",
      "copper pyrites"
     ]
    },
    {
     "n": "Bornite",
     "p": 15,
     "al": [
      "bornite",
      "peacock ore"
     ]
    },
    {
     "n": "Malachite",
     "p": 15,
     "al": [
      "malachite"
     ]
    },
    {
     "n": "Chalcocite",
     "p": 20,
     "al": [
      "chalcocite"
     ]
    },
    {
     "n": "Azurite",
     "p": 30,
     "al": [
      "azurite"
     ]
    },
    {
     "n": "Tetrahedrite",
     "p": 40,
     "al": [
      "tetrahedrite",
      "fahlerz"
     ]
    },
    {
     "n": "Cuprite",
     "p": 45,
     "al": [
      "cuprite"
     ]
    },
    {
     "n": "Chrysocolla",
     "p": 60,
     "al": [
      "chrysocolla"
     ]
    },
    {
     "n": "Enargite",
     "p": 65,
     "al": [
      "enargite"
     ]
    },
    {
     "n": "Covellite",
     "p": 70,
     "al": [
      "covellite"
     ]
    },
    {
     "n": "Native copper",
     "p": 20,
     "al": [
      "copper"
     ]
    },
    {
     "n": "Cubanite",
     "p": 75,
     "al": []
    },
    {
     "n": "Digenite",
     "p": 75,
     "al": []
    },
    {
     "n": "Tennantite",
     "p": 75,
     "al": []
    },
    {
     "n": "Atacamite",
     "p": 75,
     "al": []
    },
    {
     "n": "Tenorite",
     "p": 75,
     "al": []
    },
    {
     "n": "Brochantite",
     "p": 80,
     "al": []
    },
    {
     "n": "Dioptase",
     "p": 80,
     "al": []
    },
    {
     "n": "Chalcanthite",
     "p": 80,
     "al": []
    },
    {
     "n": "Antlerite",
     "p": 85,
     "al": []
    },
    {
     "n": "Djurleite",
     "p": 95,
     "al": []
    }
   ]
  },
  {
   "id": "p54",
   "q": "Name a rock or mineral used as an aluminium ore.",
   "themes": [
    "economic"
   ],
   "a": [
    {
     "n": "Bauxite",
     "p": 5,
     "al": [
      "bauxite"
     ]
    },
    {
     "n": "Laterite",
     "p": 25,
     "al": [
      "laterite"
     ]
    },
    {
     "n": "Gibbsite",
     "p": 50,
     "al": [
      "gibbsite"
     ]
    },
    {
     "n": "Boehmite",
     "p": 70,
     "al": [
      "boehmite"
     ]
    },
    {
     "n": "Diaspore",
     "p": 75,
     "al": [
      "diaspore"
     ]
    },
    {
     "n": "Nepheline syenite",
     "p": 85,
     "al": [
      "nepheline syenite",
      "nepheline"
     ]
    },
    {
     "n": "Kaolinite",
     "p": 60,
     "al": [
      "kaolin"
     ]
    },
    {
     "n": "Alunite",
     "p": 85,
     "al": []
    },
    {
     "n": "Anorthosite",
     "p": 90,
     "al": []
    },
    {
     "n": "Dawsonite",
     "p": 90,
     "al": []
    }
   ]
  },
  {
   "id": "p55",
   "q": "Name a lithium-bearing mineral.",
   "themes": [
    "economic"
   ],
   "a": [
    {
     "n": "Spodumene",
     "p": 5,
     "al": [
      "spodumene"
     ]
    },
    {
     "n": "Lepidolite",
     "p": 15,
     "al": [
      "lepidolite"
     ]
    },
    {
     "n": "Petalite",
     "p": 35,
     "al": [
      "petalite"
     ]
    },
    {
     "n": "Amblygonite",
     "p": 60,
     "al": [
      "amblygonite"
     ]
    },
    {
     "n": "Zinnwaldite",
     "p": 75,
     "al": [
      "zinnwaldite"
     ]
    },
    {
     "n": "Hectorite",
     "p": 80,
     "al": [
      "hectorite"
     ]
    },
    {
     "n": "Jadarite",
     "p": 90,
     "al": [
      "jadarite"
     ]
    },
    {
     "n": "Elbaite",
     "p": 70,
     "al": [
      "lithium tourmaline"
     ]
    },
    {
     "n": "Triphylite",
     "p": 75,
     "al": []
    },
    {
     "n": "Eucryptite",
     "p": 80,
     "al": []
    },
    {
     "n": "Lithiophilite",
     "p": 85,
     "al": []
    },
    {
     "n": "Montebrasite",
     "p": 85,
     "al": []
    },
    {
     "n": "Polylithionite",
     "p": 85,
     "al": []
    },
    {
     "n": "Cookeite",
     "p": 90,
     "al": []
    },
    {
     "n": "Holmquistite",
     "p": 90,
     "al": []
    },
    {
     "n": "Bikitaite",
     "p": 95,
     "al": []
    }
   ]
  },
  {
   "id": "p56",
   "q": "Name a rare earth element.",
   "themes": [
    "economic",
    "geochemistry"
   ],
   "a": [
    {
     "n": "Neodymium",
     "p": 5,
     "al": [
      "neodymium",
      "nd"
     ]
    },
    {
     "n": "Cerium",
     "p": 10,
     "al": [
      "cerium",
      "ce"
     ]
    },
    {
     "n": "Lanthanum",
     "p": 10,
     "al": [
      "lanthanum",
      "la"
     ]
    },
    {
     "n": "Yttrium",
     "p": 25,
     "al": [
      "yttrium",
      "y"
     ]
    },
    {
     "n": "Europium",
     "p": 30,
     "al": [
      "europium",
      "eu"
     ]
    },
    {
     "n": "Dysprosium",
     "p": 35,
     "al": [
      "dysprosium",
      "dy"
     ]
    },
    {
     "n": "Terbium",
     "p": 40,
     "al": [
      "terbium",
      "tb"
     ]
    },
    {
     "n": "Gadolinium",
     "p": 50,
     "al": [
      "gadolinium",
      "gd"
     ]
    },
    {
     "n": "Scandium",
     "p": 60,
     "al": [
      "scandium",
      "sc"
     ]
    },
    {
     "n": "Holmium",
     "p": 75,
     "al": [
      "holmium",
      "ho"
     ]
    },
    {
     "n": "Samarium",
     "p": 30,
     "al": [
      "sm"
     ]
    },
    {
     "n": "Praseodymium",
     "p": 40,
     "al": [
      "pr"
     ]
    },
    {
     "n": "Erbium",
     "p": 50,
     "al": [
      "er"
     ]
    },
    {
     "n": "Ytterbium",
     "p": 55,
     "al": [
      "yb"
     ]
    },
    {
     "n": "Lutetium",
     "p": 60,
     "al": [
      "lu"
     ]
    },
    {
     "n": "Promethium",
     "p": 70,
     "al": [
      "pm"
     ]
    },
    {
     "n": "Thulium",
     "p": 80,
     "al": [
      "tm"
     ]
    }
   ]
  },
  {
   "id": "p57",
   "q": "Name a type of landslide or mass movement.",
   "themes": [
    "geohazards"
   ],
   "a": [
    {
     "n": "Rockfall",
     "p": 5,
     "al": [
      "rockfall",
      "rock fall"
     ]
    },
    {
     "n": "Debris flow",
     "p": 10,
     "al": [
      "debris flow"
     ]
    },
    {
     "n": "Rockslide",
     "p": 15,
     "al": [
      "rockslide",
      "rock slide"
     ]
    },
    {
     "n": "Mudflow",
     "p": 15,
     "al": [
      "mudflow",
      "mud flow"
     ]
    },
    {
     "n": "Lahar",
     "p": 25,
     "al": [
      "lahar"
     ]
    },
    {
     "n": "Slump",
     "p": 20,
     "al": [
      "slump",
      "rotational slide"
     ]
    },
    {
     "n": "Earthflow",
     "p": 35,
     "al": [
      "earthflow",
      "earth flow"
     ]
    },
    {
     "n": "Creep",
     "p": 40,
     "al": [
      "creep",
      "soil creep"
     ]
    },
    {
     "n": "Toppling",
     "p": 50,
     "al": [
      "toppling",
      "topple"
     ]
    },
    {
     "n": "Sturzstrom",
     "p": 85,
     "al": [
      "sturzstrom",
      "long runout landslide"
     ]
    },
    {
     "n": "Avalanche",
     "p": 15,
     "al": [
      "rock avalanche"
     ]
    },
    {
     "n": "Solifluction",
     "p": 30,
     "al": []
    },
    {
     "n": "Debris avalanche",
     "p": 40,
     "al": []
    },
    {
     "n": "Mudslide",
     "p": 40,
     "al": [
      "mud slide"
     ]
    },
    {
     "n": "Translational slide",
     "p": 45,
     "al": [
      "planar slide",
      "plane failure"
     ]
    },
    {
     "n": "Subsidence",
     "p": 45,
     "al": []
    },
    {
     "n": "Debris slide",
     "p": 50,
     "al": []
    },
    {
     "n": "Frost creep",
     "p": 55,
     "al": []
    },
    {
     "n": "Lateral spread",
     "p": 60,
     "al": []
    },
    {
     "n": "Block slide",
     "p": 60,
     "al": []
    },
    {
     "n": "Wedge failure",
     "p": 60,
     "al": []
    },
    {
     "n": "Quick clay slide",
     "p": 70,
     "al": [
      "quick clay"
     ]
    },
    {
     "n": "Flowslide",
     "p": 70,
     "al": [
      "flow slide"
     ]
    },
    {
     "n": "Gelifluction",
     "p": 70,
     "al": []
    },
    {
     "n": "Sackung",
     "p": 85,
     "al": [
      "dsgsd",
      "deep seated gravitational slope deformation"
     ]
    }
   ]
  },
  {
   "id": "p58",
   "q": "Name a volcanic eruption style.",
   "themes": [
    "volcano"
   ],
   "a": [
    {
     "n": "Strombolian",
     "p": 5,
     "al": [
      "strombolian"
     ]
    },
    {
     "n": "Hawaiian",
     "p": 5,
     "al": [
      "hawaiian"
     ]
    },
    {
     "n": "Plinian",
     "p": 10,
     "al": [
      "plinian"
     ]
    },
    {
     "n": "Vulcanian",
     "p": 15,
     "al": [
      "vulcanian"
     ]
    },
    {
     "n": "Peléan",
     "p": 25,
     "al": [
      "pelean",
      "peleean",
      "nuée ardente",
      "nuee ardente"
     ]
    },
    {
     "n": "Phreatic",
     "p": 35,
     "al": [
      "phreatic"
     ]
    },
    {
     "n": "Surtseyan",
     "p": 35,
     "al": [
      "surtseyan"
     ]
    },
    {
     "n": "Phreatomagmatic",
     "p": 40,
     "al": [
      "phreatomagmatic"
     ]
    },
    {
     "n": "Fissure eruption",
     "p": 50,
     "al": [
      "fissure",
      "icelandic",
      "effusive"
     ]
    },
    {
     "n": "Ultra-Plinian",
     "p": 80,
     "al": [
      "ultra plinian",
      "ultraplinian"
     ]
    },
    {
     "n": "Vesuvian",
     "p": 45,
     "al": []
    },
    {
     "n": "Sub-Plinian",
     "p": 50,
     "al": [
      "subplinian"
     ]
    },
    {
     "n": "Submarine",
     "p": 55,
     "al": []
    },
    {
     "n": "Subglacial",
     "p": 60,
     "al": []
    },
    {
     "n": "Limnic",
     "p": 75,
     "al": [
      "limnic eruption",
      "lake overturn"
     ]
    },
    {
     "n": "Phreatoplinian",
     "p": 85,
     "al": []
    }
   ]
  },
  {
   "id": "p59",
   "q": "Name a volcanic landform.",
   "themes": [
    "volcano"
   ],
   "a": [
    {
     "n": "Stratovolcano",
     "p": 5,
     "al": [
      "stratovolcano",
      "composite volcano"
     ]
    },
    {
     "n": "Shield volcano",
     "p": 5,
     "al": [
      "shield volcano",
      "shield"
     ]
    },
    {
     "n": "Caldera",
     "p": 5,
     "al": [
      "caldera"
     ]
    },
    {
     "n": "Cinder cone",
     "p": 10,
     "al": [
      "cinder cone",
      "scoria cone"
     ]
    },
    {
     "n": "Lava dome",
     "p": 15,
     "al": [
      "lava dome",
      "dome"
     ]
    },
    {
     "n": "Maar",
     "p": 25,
     "al": [
      "maar"
     ]
    },
    {
     "n": "Tuff ring",
     "p": 30,
     "al": [
      "tuff ring"
     ]
    },
    {
     "n": "Spatter cone",
     "p": 60,
     "al": [
      "spatter cone"
     ]
    },
    {
     "n": "Hornito",
     "p": 70,
     "al": [
      "hornito"
     ]
    },
    {
     "n": "Crater",
     "p": 10,
     "al": []
    },
    {
     "n": "Geyser",
     "p": 20,
     "al": []
    },
    {
     "n": "Lava tube",
     "p": 25,
     "al": []
    },
    {
     "n": "Lava field",
     "p": 25,
     "al": []
    },
    {
     "n": "Hot spring",
     "p": 25,
     "al": []
    },
    {
     "n": "Lava plateau",
     "p": 30,
     "al": [
      "flood basalt",
      "traps"
     ]
    },
    {
     "n": "Fissure",
     "p": 30,
     "al": [
      "fissure vent"
     ]
    },
    {
     "n": "Volcanic plug",
     "p": 30,
     "al": [
      "volcanic neck"
     ]
    },
    {
     "n": "Fumarole",
     "p": 30,
     "al": []
    },
    {
     "n": "Volcanic island",
     "p": 30,
     "al": []
    },
    {
     "n": "Supervolcano",
     "p": 30,
     "al": []
    },
    {
     "n": "Dyke",
     "p": 35,
     "al": [
      "dike"
     ]
    },
    {
     "n": "Seamount",
     "p": 35,
     "al": []
    },
    {
     "n": "Tuff cone",
     "p": 40,
     "al": []
    },
    {
     "n": "Sill",
     "p": 40,
     "al": []
    },
    {
     "n": "Lava lake",
     "p": 40,
     "al": []
    },
    {
     "n": "Batholith",
     "p": 45,
     "al": []
    },
    {
     "n": "Mud pot",
     "p": 45,
     "al": [
      "mudpot",
      "mud pool"
     ]
    },
    {
     "n": "Laccolith",
     "p": 50,
     "al": []
    },
    {
     "n": "Pit crater",
     "p": 60,
     "al": []
    },
    {
     "n": "Tuya",
     "p": 70,
     "al": [
      "table mountain"
     ]
    },
    {
     "n": "Diatreme",
     "p": 70,
     "al": []
    },
    {
     "n": "Somma volcano",
     "p": 70,
     "al": [
      "somma"
     ]
    },
    {
     "n": "Lava delta",
     "p": 70,
     "al": []
    },
    {
     "n": "Pseudocrater",
     "p": 75,
     "al": [
      "rootless cone"
     ]
    },
    {
     "n": "Tumulus",
     "p": 75,
     "al": []
    },
    {
     "n": "Lava levee",
     "p": 80,
     "al": []
    }
   ]
  },
  {
   "id": "p60",
   "q": "Name a feature of the ocean floor.",
   "themes": [
    "oceans"
   ],
   "a": [
    {
     "n": "Mid-ocean ridge",
     "p": 5,
     "al": [
      "mid ocean ridge",
      "midocean ridge",
      "ridge"
     ]
    },
    {
     "n": "Abyssal plain",
     "p": 5,
     "al": [
      "abyssal plain"
     ]
    },
    {
     "n": "Trench",
     "p": 10,
     "al": [
      "trench",
      "ocean trench",
      "oceanic trench"
     ]
    },
    {
     "n": "Seamount",
     "p": 10,
     "al": [
      "seamount",
      "seamounts"
     ]
    },
    {
     "n": "Abyssal hill",
     "p": 30,
     "al": [
      "abyssal hill",
      "abyssal hills"
     ]
    },
    {
     "n": "Fracture zone",
     "p": 35,
     "al": [
      "fracture zone"
     ]
    },
    {
     "n": "Hydrothermal vent",
     "p": 25,
     "al": [
      "hydrothermal vent",
      "black smoker"
     ]
    },
    {
     "n": "Guyot",
     "p": 40,
     "al": [
      "guyot",
      "tablemount"
     ]
    },
    {
     "n": "Rift valley",
     "p": 20,
     "al": [
      "rift valley",
      "axial rift valley"
     ]
    },
    {
     "n": "Continental shelf",
     "p": 5,
     "al": []
    },
    {
     "n": "Continental slope",
     "p": 10,
     "al": []
    },
    {
     "n": "Submarine canyon",
     "p": 20,
     "al": []
    },
    {
     "n": "Continental rise",
     "p": 25,
     "al": []
    },
    {
     "n": "Transform fault",
     "p": 30,
     "al": []
    },
    {
     "n": "Oceanic plateau",
     "p": 40,
     "al": []
    },
    {
     "n": "Deep-sea fan",
     "p": 40,
     "al": [
      "submarine fan",
      "abyssal fan"
     ]
    },
    {
     "n": "Bank",
     "p": 50,
     "al": []
    },
    {
     "n": "Trough",
     "p": 50,
     "al": []
    },
    {
     "n": "Escarpment",
     "p": 50,
     "al": []
    },
    {
     "n": "Back-arc basin",
     "p": 55,
     "al": [
      "back arc basin"
     ]
    },
    {
     "n": "Accretionary wedge",
     "p": 55,
     "al": [
      "accretionary prism"
     ]
    },
    {
     "n": "Mud volcano",
     "p": 60,
     "al": []
    },
    {
     "n": "Cold seep",
     "p": 60,
     "al": []
    },
    {
     "n": "Pockmark",
     "p": 65,
     "al": []
    },
    {
     "n": "Brine pool",
     "p": 70,
     "al": []
    },
    {
     "n": "Contourite drift",
     "p": 70,
     "al": []
    },
    {
     "n": "Knoll",
     "p": 75,
     "al": []
    },
    {
     "n": "Sediment wave",
     "p": 80,
     "al": []
    }
   ]
  },
  {
   "id": "p61",
   "q": "Name a crystal system.",
   "themes": [
    "crystallography"
   ],
   "a": [
    {
     "n": "Cubic",
     "p": 5,
     "al": [
      "cubic",
      "isometric"
     ]
    },
    {
     "n": "Hexagonal",
     "p": 10,
     "al": [
      "hexagonal"
     ]
    },
    {
     "n": "Orthorhombic",
     "p": 15,
     "al": [
      "orthorhombic"
     ]
    },
    {
     "n": "Monoclinic",
     "p": 15,
     "al": [
      "monoclinic"
     ]
    },
    {
     "n": "Tetragonal",
     "p": 25,
     "al": [
      "tetragonal"
     ]
    },
    {
     "n": "Trigonal",
     "p": 25,
     "al": [
      "trigonal",
      "rhombohedral"
     ]
    },
    {
     "n": "Triclinic",
     "p": 35,
     "al": [
      "triclinic"
     ]
    }
   ]
  },
  {
   "id": "p62",
   "q": "Name a mineral used in everyday products.",
   "themes": [
    "history",
    "tectonics"
   ],
   "a": [
    {
     "n": "Quartz",
     "p": 5,
     "al": []
    },
    {
     "n": "Halite",
     "p": 10,
     "al": [
      "rock salt"
     ]
    },
    {
     "n": "Gypsum",
     "p": 15,
     "al": []
    },
    {
     "n": "Talc",
     "p": 15,
     "al": []
    },
    {
     "n": "Graphite",
     "p": 20,
     "al": []
    },
    {
     "n": "Calcite",
     "p": 25,
     "al": []
    },
    {
     "n": "Kaolinite",
     "p": 35,
     "al": [
      "kaolin",
      "china clay"
     ]
    },
    {
     "n": "Fluorite",
     "p": 45,
     "al": [
      "fluorspar"
     ]
    },
    {
     "n": "Muscovite",
     "p": 50,
     "al": [
      "mica"
     ]
    },
    {
     "n": "Hematite",
     "p": 55,
     "al": [
      "haematite"
     ]
    },
    {
     "n": "Barite",
     "p": 60,
     "al": [
      "baryte"
     ]
    },
    {
     "n": "Chromite",
     "p": 70,
     "al": []
    },
    {
     "n": "Ilmenite",
     "p": 70,
     "al": []
    },
    {
     "n": "Borax",
     "p": 75,
     "al": []
    },
    {
     "n": "Sylvite",
     "p": 80,
     "al": [
      "potash"
     ]
    },
    {
     "n": "Cassiterite",
     "p": 80,
     "al": []
    },
    {
     "n": "Trona",
     "p": 85,
     "al": []
    },
    {
     "n": "Wollastonite",
     "p": 90,
     "al": []
    },
    {
     "n": "Diamond",
     "p": 20,
     "al": []
    },
    {
     "n": "Bauxite",
     "p": 25,
     "al": []
    },
    {
     "n": "Gold",
     "p": 30,
     "al": [
      "native gold"
     ]
    },
    {
     "n": "Corundum",
     "p": 35,
     "al": [
      "emery"
     ]
    },
    {
     "n": "Silver",
     "p": 35,
     "al": [
      "native silver"
     ]
    },
    {
     "n": "Feldspar",
     "p": 40,
     "al": [
      "orthoclase",
      "albite"
     ]
    },
    {
     "n": "Garnet",
     "p": 40,
     "al": []
    },
    {
     "n": "Chalcopyrite",
     "p": 40,
     "al": []
    },
    {
     "n": "Dolomite",
     "p": 40,
     "al": []
    },
    {
     "n": "Apatite",
     "p": 45,
     "al": []
    },
    {
     "n": "Sulfur",
     "p": 45,
     "al": [
      "sulphur",
      "native sulfur"
     ]
    },
    {
     "n": "Magnetite",
     "p": 50,
     "al": []
    },
    {
     "n": "Galena",
     "p": 55,
     "al": []
    },
    {
     "n": "Sphalerite",
     "p": 55,
     "al": []
    },
    {
     "n": "Montmorillonite",
     "p": 55,
     "al": [
      "bentonite",
      "smectite"
     ]
    },
    {
     "n": "Rutile",
     "p": 60,
     "al": []
    },
    {
     "n": "Spodumene",
     "p": 60,
     "al": []
    },
    {
     "n": "Zeolite",
     "p": 65,
     "al": []
    },
    {
     "n": "Vermiculite",
     "p": 65,
     "al": []
    },
    {
     "n": "Gibbsite",
     "p": 65,
     "al": []
    },
    {
     "n": "Zircon",
     "p": 65,
     "al": []
    },
    {
     "n": "Platinum",
     "p": 70,
     "al": []
    },
    {
     "n": "Columbite-tantalite",
     "p": 70,
     "al": [
      "coltan",
      "tantalite"
     ]
    },
    {
     "n": "Magnesite",
     "p": 70,
     "al": []
    },
    {
     "n": "Beryl",
     "p": 75,
     "al": []
    },
    {
     "n": "Wolframite",
     "p": 75,
     "al": []
    },
    {
     "n": "Molybdenite",
     "p": 75,
     "al": []
    },
    {
     "n": "Pentlandite",
     "p": 75,
     "al": []
    },
    {
     "n": "Scheelite",
     "p": 80,
     "al": []
    },
    {
     "n": "Monazite",
     "p": 80,
     "al": []
    },
    {
     "n": "Bastnäsite",
     "p": 80,
     "al": [
      "bastnasite"
     ]
    },
    {
     "n": "Uraninite",
     "p": 80,
     "al": []
    },
    {
     "n": "Celestine",
     "p": 85,
     "al": [
      "celestite"
     ]
    },
    {
     "n": "Cinnabar",
     "p": 85,
     "al": []
    },
    {
     "n": "Ulexite",
     "p": 85,
     "al": []
    },
    {
     "n": "Halloysite",
     "p": 85,
     "al": []
    },
    {
     "n": "Kernite",
     "p": 90,
     "al": []
    },
    {
     "n": "Colemanite",
     "p": 90,
     "al": []
    },
    {
     "n": "Sepiolite",
     "p": 90,
     "al": []
    },
    {
     "n": "Palygorskite",
     "p": 90,
     "al": [
      "attapulgite"
     ]
    }
   ]
  },
  {
   "id": "p63",
   "q": "Name a scientist linked to the theory of continental drift or plate tectonics.",
   "themes": [
    "history",
    "tectonics"
   ],
   "a": [
    {
     "n": "Alfred Wegener",
     "p": 5,
     "al": [
      "wegener",
      "alfred wegener"
     ]
    },
    {
     "n": "Harry Hess",
     "p": 25,
     "al": [
      "hess",
      "harry hess"
     ]
    },
    {
     "n": "J. Tuzo Wilson",
     "p": 20,
     "al": [
      "wilson",
      "tuzo wilson",
      "j tuzo wilson"
     ]
    },
    {
     "n": "Arthur Holmes",
     "p": 30,
     "al": [
      "holmes",
      "arthur holmes"
     ]
    },
    {
     "n": "Alexander du Toit",
     "p": 50,
     "al": [
      "du toit",
      "alexander du toit"
     ]
    },
    {
     "n": "Frank Bursley Taylor",
     "p": 60,
     "al": [
      "taylor",
      "frank bursley taylor"
     ]
    },
    {
     "n": "Fred Vine",
     "p": 40,
     "al": [
      "vine",
      "fred vine"
     ]
    },
    {
     "n": "Drummond Matthews",
     "p": 55,
     "al": [
      "matthews",
      "drummond matthews"
     ]
    },
    {
     "n": "Marie Tharp",
     "p": 15,
     "al": [
      "tharp"
     ]
    },
    {
     "n": "Bruce Heezen",
     "p": 30,
     "al": [
      "heezen"
     ]
    },
    {
     "n": "Robert Dietz",
     "p": 45,
     "al": [
      "dietz"
     ]
    },
    {
     "n": "Edward Bullard",
     "p": 50,
     "al": [
      "bullard",
      "teddy bullard"
     ]
    },
    {
     "n": "Maurice Ewing",
     "p": 50,
     "al": [
      "ewing"
     ]
    },
    {
     "n": "Abraham Ortelius",
     "p": 50,
     "al": [
      "ortelius"
     ]
    },
    {
     "n": "Hugo Benioff",
     "p": 50,
     "al": [
      "benioff"
     ]
    },
    {
     "n": "Dan McKenzie",
     "p": 50,
     "al": [
      "mckenzie"
     ]
    },
    {
     "n": "W. Jason Morgan",
     "p": 55,
     "al": [
      "jason morgan",
      "morgan"
     ]
    },
    {
     "n": "Xavier Le Pichon",
     "p": 60,
     "al": [
      "le pichon"
     ]
    },
    {
     "n": "Keith Runcorn",
     "p": 60,
     "al": [
      "runcorn"
     ]
    },
    {
     "n": "Lawrence Morley",
     "p": 70,
     "al": [
      "morley"
     ]
    },
    {
     "n": "Patrick Blackett",
     "p": 70,
     "al": [
      "blackett"
     ]
    },
    {
     "n": "Francis Bacon",
     "p": 75,
     "al": [
      "bacon"
     ]
    },
    {
     "n": "Émile Argand",
     "p": 75,
     "al": [
      "argand",
      "emile argand"
     ]
    },
    {
     "n": "Lynn Sykes",
     "p": 75,
     "al": [
      "sykes"
     ]
    },
    {
     "n": "Antonio Snider-Pellegrini",
     "p": 80,
     "al": [
      "snider pellegrini",
      "snider"
     ]
    },
    {
     "n": "Walter Pitman",
     "p": 80,
     "al": [
      "pitman"
     ]
    },
    {
     "n": "Jack Oliver",
     "p": 80,
     "al": [
      "oliver"
     ]
    },
    {
     "n": "Reginald Daly",
     "p": 85,
     "al": [
      "daly"
     ]
    },
    {
     "n": "Otto Ampferer",
     "p": 85,
     "al": [
      "ampferer"
     ]
    },
    {
     "n": "Roberto Mantovani",
     "p": 85,
     "al": [
      "mantovani"
     ]
    },
    {
     "n": "Kiyoo Wadati",
     "p": 85,
     "al": [
      "wadati"
     ]
    },
    {
     "n": "Bryan Isacks",
     "p": 85,
     "al": [
      "isacks"
     ]
    },
    {
     "n": "Howard Baker",
     "p": 90,
     "al": [
      "baker"
     ]
    }
   ]
  },
  {
   "id": "p64",
   "q": "Name one of the ten minerals on Mohs’ hardness scale.",
   "themes": [
    "history",
    "crystallography"
   ],
   "a": [
    {
     "n": "Diamond",
     "p": 5,
     "al": []
    },
    {
     "n": "Quartz",
     "p": 5,
     "al": []
    },
    {
     "n": "Talc",
     "p": 10,
     "al": []
    },
    {
     "n": "Calcite",
     "p": 15,
     "al": []
    },
    {
     "n": "Gypsum",
     "p": 20,
     "al": []
    },
    {
     "n": "Topaz",
     "p": 30,
     "al": []
    },
    {
     "n": "Corundum",
     "p": 40,
     "al": []
    },
    {
     "n": "Fluorite",
     "p": 45,
     "al": [
      "fluorspar"
     ]
    },
    {
     "n": "Apatite",
     "p": 55,
     "al": []
    },
    {
     "n": "Orthoclase",
     "p": 70,
     "al": [
      "orthoclase feldspar",
      "feldspar",
      "k-feldspar"
     ]
    }
   ]
  },
  {
   "id": "p65",
   "q": "Name a scientist who helped establish the ice ages.",
   "themes": [
    "glacial",
    "history"
   ],
   "a": [
    {
     "n": "Louis Agassiz",
     "p": 5,
     "al": [
      "agassiz",
      "louis agassiz",
      "jean louis agassiz"
     ]
    },
    {
     "n": "Ignaz Venetz",
     "p": 40,
     "al": [
      "venetz",
      "ignaz venetz"
     ]
    },
    {
     "n": "Jean de Charpentier",
     "p": 45,
     "al": [
      "charpentier",
      "jean de charpentier"
     ]
    },
    {
     "n": "James Croll",
     "p": 55,
     "al": [
      "croll",
      "james croll"
     ]
    },
    {
     "n": "Ernst Bernhardi",
     "p": 75,
     "al": [
      "bernhardi",
      "ernst bernhardi"
     ]
    },
    {
     "n": "Albrecht Penck",
     "p": 50,
     "al": [
      "penck"
     ]
    },
    {
     "n": "Nicholas Shackleton",
     "p": 45,
     "al": [
      "shackleton"
     ]
    },
    {
     "n": "Wallace Broecker",
     "p": 50,
     "al": [
      "broecker"
     ]
    },
    {
     "n": "William Buckland",
     "p": 55,
     "al": [
      "buckland"
     ]
    },
    {
     "n": "Cesare Emiliani",
     "p": 55,
     "al": [
      "emiliani"
     ]
    },
    {
     "n": "Willi Dansgaard",
     "p": 60,
     "al": [
      "dansgaard"
     ]
    },
    {
     "n": "John Imbrie",
     "p": 60,
     "al": [
      "imbrie"
     ]
    },
    {
     "n": "Karl Schimper",
     "p": 70,
     "al": [
      "schimper"
     ]
    },
    {
     "n": "James Geikie",
     "p": 70,
     "al": [
      "geikie"
     ]
    },
    {
     "n": "Eduard Brückner",
     "p": 70,
     "al": [
      "bruckner",
      "brückner"
     ]
    },
    {
     "n": "James Hays",
     "p": 70,
     "al": [
      "hays"
     ]
    },
    {
     "n": "Jens Esmark",
     "p": 75,
     "al": [
      "esmark"
     ]
    },
    {
     "n": "Hans Oeschger",
     "p": 75,
     "al": [
      "oeschger"
     ]
    },
    {
     "n": "Gerard De Geer",
     "p": 75,
     "al": [
      "de geer"
     ]
    },
    {
     "n": "Joseph Adhémar",
     "p": 75,
     "al": [
      "adhemar"
     ]
    },
    {
     "n": "Edward Hitchcock",
     "p": 85,
     "al": [
      "hitchcock"
     ]
    },
    {
     "n": "Johann Wolfgang von Goethe",
     "p": 90,
     "al": [
      "goethe"
     ]
    },
    {
     "n": "Milutin Milankovitch",
     "p": 15,
     "al": [
      "milankovitch",
      "milankovic",
      "milutin milankovic"
     ]
    }
   ]
  }
 ],
 "maps": [
  {
   "id": "m01",
   "map": "europe",
   "q": "Drop a pin on Mount Vesuvius.",
   "ll": [
    40.82,
    14.43
   ],
   "name": "Mount Vesuvius, Italy",
   "themes": [
    "volcano"
   ]
  },
  {
   "id": "m02",
   "map": "europe",
   "q": "Drop a pin on Mount Etna.",
   "ll": [
    37.75,
    15.0
   ],
   "name": "Mount Etna, Sicily",
   "themes": [
    "volcano"
   ]
  },
  {
   "id": "m03",
   "map": "europe",
   "q": "Drop a pin on Santorini, the drowned caldera of Thera.",
   "ll": [
    36.4,
    25.4
   ],
   "name": "Santorini, Greece",
   "themes": [
    "volcano"
   ]
  },
  {
   "id": "m04",
   "map": "europe",
   "q": "Drop a pin on the Puy de Dôme, a dormant volcano in the Massif Central.",
   "ll": [
    45.77,
    2.96
   ],
   "name": "Puy de Dôme, France",
   "themes": [
    "volcano"
   ]
  },
  {
   "id": "m05",
   "map": "europe",
   "q": "Drop a pin on Siccar Point, where James Hutton saw an unconformity.",
   "ll": [
    55.96,
    -2.27
   ],
   "name": "Siccar Point, Scotland",
   "themes": [
    "outcrop",
    "uk",
    "history"
   ]
  },
  {
   "id": "m06",
   "map": "europe",
   "q": "Drop a pin on the Giant’s Causeway of basalt columns.",
   "ll": [
    55.24,
    -6.51
   ],
   "name": "Giant’s Causeway, Northern Ireland",
   "themes": [
    "outcrop",
    "uk"
   ]
  },
  {
   "id": "m07",
   "map": "europe",
   "q": "Drop a pin on the Messel Pit, an Eocene fossil lake.",
   "ll": [
    49.87,
    8.77
   ],
   "name": "Messel Pit, Germany",
   "themes": [
    "fossils"
   ]
  },
  {
   "id": "m08",
   "map": "europe",
   "q": "Drop a pin on Solnhofen, home of the famous Jurassic limestone plates.",
   "ll": [
    48.88,
    10.99
   ],
   "name": "Solnhofen, Germany",
   "themes": [
    "fossils"
   ]
  },
  {
   "id": "m09",
   "map": "europe",
   "q": "Drop a pin on the Jura Mountains, the type locality of the Jurassic.",
   "ll": [
    46.8,
    6.4
   ],
   "name": "Jura Mountains, Switzerland and France",
   "themes": [
    "typeloc",
    "periods"
   ]
  },
  {
   "id": "m10",
   "map": "europe",
   "q": "Drop a pin on Devon, the type locality of the Devonian.",
   "ll": [
    50.52,
    -3.9
   ],
   "name": "Devon, England",
   "themes": [
    "typeloc",
    "periods"
   ]
  },
  {
   "id": "m11",
   "map": "europe",
   "q": "Drop a pin on Bala, in the Ordovician type area of North Wales.",
   "ll": [
    52.91,
    -3.6
   ],
   "name": "Bala, Wales",
   "themes": [
    "typeloc",
    "periods"
   ]
  },
  {
   "id": "m12",
   "map": "world",
   "q": "Drop a pin on the Burgess Shale in the Canadian Rockies.",
   "ll": [
    51.41,
    -116.44
   ],
   "name": "Burgess Shale, British Columbia",
   "themes": [
    "fossils",
    "view:-170;-50;5;75"
   ]
  },
  {
   "id": "m13",
   "map": "world",
   "q": "Drop a pin on Mount St Helens, which erupted in 1980.",
   "ll": [
    46.2,
    -122.18
   ],
   "name": "Mount St Helens, Washington",
   "themes": [
    "volcano",
    "view:-170;-50;5;75"
   ]
  },
  {
   "id": "m14",
   "map": "americas",
   "q": "Drop a pin on Popocatépetl, near Mexico City.",
   "ll": [
    19.02,
    -98.62
   ],
   "name": "Popocatépetl, Mexico",
   "themes": [
    "volcano"
   ]
  },
  {
   "id": "m15",
   "map": "americas",
   "q": "Drop a pin on the Chicxulub crater, the end-Cretaceous impact site.",
   "ll": [
    21.4,
    -89.52
   ],
   "name": "Chicxulub crater, Mexico",
   "themes": [
    "impact"
   ]
  },
  {
   "id": "m16",
   "map": "world",
   "q": "Drop a pin on Mount Fuji.",
   "ll": [
    35.36,
    138.73
   ],
   "name": "Mount Fuji, Japan",
   "themes": [
    "volcano",
    "view:60;180;-15;62"
   ]
  },
  {
   "id": "m17",
   "map": "world",
   "q": "Drop a pin on Krakatoa.",
   "ll": [
    -6.1,
    105.42
   ],
   "name": "Krakatoa, Indonesia",
   "themes": [
    "volcano",
    "view:60;180;-15;62"
   ]
  },
  {
   "id": "m18",
   "map": "world",
   "q": "Drop a pin on Tambora, whose 1815 eruption cooled the world.",
   "ll": [
    -8.25,
    117.99
   ],
   "name": "Tambora, Indonesia",
   "themes": [
    "volcano",
    "view:60;180;-15;62"
   ]
  },
  {
   "id": "m19",
   "map": "world",
   "q": "Drop a pin on Mount Pinatubo.",
   "ll": [
    15.13,
    120.35
   ],
   "name": "Mount Pinatubo, Philippines",
   "themes": [
    "volcano",
    "view:60;180;-15;62"
   ]
  },
  {
   "id": "m20",
   "map": "world",
   "q": "Pin a country with a volcano that erupted in the last 100 years.",
   "countries": {
    "Indonesia": 5,
    "Japan": 10,
    "Italy": 10,
    "Philippines": 15,
    "United States": 15,
    "Mexico": 20,
    "Iceland": 35,
    "Chile": 35,
    "Colombia": 55,
    "Ecuador": 40,
    "Guatemala": 45,
    "New Zealand": 40,
    "Papua New Guinea": 60,
    "Ethiopia": 85
   },
   "themes": [
    "volcano"
   ]
  },
  {
   "id": "m21",
   "map": "world",
   "q": "Pin a country with a famous outcrop of Ediacaran or Cambrian fossils.",
   "countries": {
    "Canada": 5,
    "Australia": 15,
    "China": 35,
    "Russia": 40,
    "Namibia": 60,
    "England": 75,
    "Wales": 80
   },
   "themes": [
    "fossils"
   ]
  },
  {
   "id": "m22",
   "map": "europe",
   "q": "Drop a pin on the Matterhorn, a classic glacial horn.",
   "ll": [
    45.976,
    7.658
   ],
   "name": "Matterhorn, Switzerland and Italy",
   "themes": [
    "glacial"
   ],
   "countries": null
  },
  {
   "id": "m23",
   "map": "europe",
   "q": "Drop a pin on the Ries crater in Bavaria, a 14.8-million-year-old impact.",
   "ll": [
    48.88,
    10.57
   ],
   "name": "Ries crater, Germany",
   "themes": [
    "impact"
   ],
   "countries": null
  },
  {
   "id": "m24",
   "map": "americas",
   "q": "Drop a pin on Mont Pelée, whose 1902 eruption destroyed Saint-Pierre.",
   "ll": [
    14.81,
    -61.16
   ],
   "name": "Mont Pelée, Martinique",
   "themes": [
    "volcano"
   ],
   "countries": null
  },
  {
   "id": "m25",
   "map": "world",
   "q": "Drop a pin on the Sudbury Basin, a huge impact structure in Ontario.",
   "ll": [
    46.6,
    -81.2
   ],
   "name": "Sudbury Basin, Ontario",
   "themes": [
    "impact",
    "view:-170;-50;5;75"
   ],
   "countries": null
  },
  {
   "id": "m26",
   "map": "world",
   "q": "Drop a pin on the Yellowstone caldera.",
   "ll": [
    44.43,
    -110.67
   ],
   "name": "Yellowstone, Wyoming",
   "themes": [
    "volcano",
    "view:-170;-50;5;75"
   ],
   "countries": null
  },
  {
   "id": "m27",
   "map": "world",
   "q": "Drop a pin on Kīlauea, one of the most active volcanoes on Earth.",
   "ll": [
    19.42,
    -155.29
   ],
   "name": "Kīlauea, Hawaiʻi",
   "themes": [
    "volcano"
   ],
   "countries": null
  },
  {
   "id": "m29",
   "map": "world",
   "q": "Drop a pin on Lake Baikal, the deepest lake, in a continental rift.",
   "ll": [
    53.5,
    108.0
   ],
   "name": "Lake Baikal, Siberia",
   "themes": [
    "structure",
    "view:60;180;-15;62"
   ],
   "countries": null
  },
  {
   "id": "m30",
   "map": "world",
   "q": "Drop a pin on the Vredefort impact structure in South Africa.",
   "ll": [
    -27.0,
    27.5
   ],
   "name": "Vredefort Dome, South Africa",
   "themes": [
    "impact",
    "view:-25;60;-38;38"
   ],
   "countries": null
  },
  {
   "id": "m31",
   "map": "world",
   "q": "Drop a pin on Kilimanjaro, Africa’s highest volcano.",
   "ll": [
    -3.07,
    37.35
   ],
   "name": "Kilimanjaro, Tanzania",
   "themes": [
    "volcano",
    "view:-25;60;-38;38"
   ],
   "countries": null
  },
  {
   "id": "m32",
   "map": "world",
   "q": "Pin a country with a major Zechstein salt basin, a Permian evaporite.",
   "ll": null,
   "name": null,
   "themes": [
    "sedimentology",
    "economic"
   ],
   "countries": {
    "Germany": 5,
    "Poland": 10,
    "Netherlands": 25,
    "Denmark": 55,
    "England": 40
   }
  },
  {
   "id": "m33",
   "map": "world",
   "q": "Pin a country with a major lithium brine resource in the Andes or its salt flats.",
   "ll": null,
   "name": null,
   "themes": [
    "economic"
   ],
   "countries": {
    "Chile": 5,
    "Argentina": 10,
    "Bolivia": 25,
    "China": 45,
    "United States": 60
   }
  }
 ],
 "riders": [
  {
   "id": "r01",
   "name": "Mary Anning",
   "al": [
    "anning",
    "mary anning"
   ],
   "clues": [
    "Her finds helped establish that extinction was real.",
    "Sold fossils to tourists to support her family.",
    "Found a huge ichthyosaur skeleton on the Dorset coast in 1811.",
    "Born in Lyme Regis in 1799.",
    "Lyme Regis is on the Jurassic Coast, where she searched the cliffs."
   ]
  },
  {
   "id": "r02",
   "name": "William Smith",
   "al": [
    "smith",
    "william smith",
    "strata smith"
   ],
   "clues": [
    "Born in Oxfordshire in 1769.",
    "Worked as a canal surveyor, cutting through rock layers.",
    "Realised rock layers could be identified by their fossils.",
    "Published a geological map of England and Wales in 1815.",
    "Nicknamed Strata Smith."
   ]
  },
  {
   "id": "r03",
   "name": "James Hutton",
   "al": [
    "hutton",
    "james hutton"
   ],
   "clues": [
    "Trained as a doctor before turning to farming and chemistry.",
    "Born in Edinburgh in 1726.",
    "His 1788 paper Theory of the Earth argued for deep time.",
    "His unconformity at Siccar Point is a famous example.",
    "Often called the Father of Modern Geology."
   ]
  },
  {
   "id": "r04",
   "name": "Alfred Wegener",
   "al": [
    "wegener",
    "alfred wegener"
   ],
   "clues": [
    "Trained in astronomy and meteorology in Berlin.",
    "Died on an expedition across the Greenland ice sheet in 1930.",
    "Wrote The Origin of Continents and Oceans in 1915.",
    "Proposed in 1912 that the continents had once been joined.",
    "His idea of continental drift was rejected for decades."
   ]
  },
  {
   "id": "r05",
   "name": "Inge Lehmann",
   "al": [
    "lehmann",
    "inge lehmann"
   ],
   "clues": [
    "Lived to be over a hundred.",
    "Her 1936 paper overturned an old model of Earth’s core.",
    "Danish seismologist, born in Copenhagen in 1888.",
    "Her name is on a boundary inside the Earth.",
    "Worked out from seismic waves that Earth has a solid inner core."
   ]
  },
  {
   "id": "r06",
   "name": "Marie Tharp",
   "al": [
    "tharp",
    "marie tharp"
   ],
   "clues": [
    "Born in Michigan in 1920.",
    "Her work helped support plate tectonics.",
    "Mapped the ocean floor using soundings collected at sea.",
    "Her 1950s maps showed a rift valley running down the Atlantic.",
    "Worked with Bruce Heezen at Columbia University."
   ]
  },
  {
   "id": "r07",
   "name": "Nicolas Steno",
   "al": [
    "steno",
    "nicolas steno",
    "niels stensen"
   ],
   "clues": [
    "Beatified by the Catholic Church in 1988.",
    "Later became a bishop.",
    "Born in Copenhagen in 1638.",
    "Studied shark teeth, which he called tongue stones.",
    "Formulated the laws of superposition and original horizontality."
   ]
  },
  {
   "id": "r08",
   "name": "Charles Lyell",
   "al": [
    "lyell",
    "charles lyell"
   ],
   "clues": [
    "Born in Angus, Scotland, in 1797.",
    "Trained as a lawyer before turning to geology.",
    "Coined the terms Eocene, Miocene and Pliocene.",
    "Hugely influenced Charles Darwin.",
    "His Principles of Geology argued for slow, gradual change."
   ]
  },
  {
   "id": "r09",
   "name": "Diamond",
   "al": [
    "diamond",
    "the diamond"
   ],
   "clues": [
    "Forms roughly 150 km or more below the surface.",
    "Carried up to the surface by kimberlite eruptions.",
    "Its name comes from the Greek for unconquerable.",
    "Scores 10 on Mohs’ scale.",
    "Made of pure carbon."
   ]
  },
  {
   "id": "r10",
   "name": "Obsidian",
   "al": [
    "obsidian",
    "volcanic glass"
   ],
   "clues": [
    "Found in volcanic regions around the world.",
    "Forms when lava cools so fast that crystals cannot grow.",
    "Sharp flakes of it were used as blades by early toolmakers.",
    "Usually black and glassy.",
    "Is natural volcanic glass."
   ]
  },
  {
   "id": "r11",
   "name": "Gypsum",
   "al": [
    "gypsum"
   ],
   "clues": [
    "Forms when shallow seas evaporate.",
    "Can be scratched with a fingernail.",
    "Its clear variety is called selenite.",
    "Heated, it becomes plaster of Paris.",
    "Scores 2 on Mohs’ scale."
   ]
  },
  {
   "id": "r12",
   "name": "Halite",
   "al": [
    "halite",
    "rock salt"
   ],
   "clues": [
    "Thick beds formed in the Mediterranean during the Messinian salinity crisis.",
    "Dissolves easily in water.",
    "Its crystals are cubes.",
    "Tastes salty.",
    "Is the mineral behind table salt."
   ]
  },
  {
   "id": "r13",
   "name": "Clair Patterson",
   "al": [
    "patterson",
    "clair patterson",
    "claire patterson"
   ],
   "clues": [
    "Born in Mitchellville, Iowa, in 1922.",
    "Set up a sterile, clean laboratory at Caltech in 1952 to beat lead contamination.",
    "Showed that most lead in the environment came from human activity.",
    "Campaigned against leaded petrol.",
    "Used lead isotopes from the Canyon Diablo meteorite to date the Earth."
   ]
  },
  {
   "id": "r14",
   "name": "Florence Bascom",
   "al": [
    "bascom",
    "florence bascom"
   ],
   "clues": [
    "Was the second woman in the United States to earn a PhD in geology.",
    "Was the first woman hired by the US Geological Survey, in 1896.",
    "Was the first woman to earn a PhD from Johns Hopkins, in 1893.",
    "Taught at Bryn Mawr College, where she founded the geology department.",
    "Was the daughter of a University of Wisconsin professor."
   ]
  },
  {
   "id": "r15",
   "name": "Harry Hess",
   "al": [
    "hess",
    "harry hess"
   ],
   "clues": [
    "Was born in 1906.",
    "Worked as a geologist at Princeton University.",
    "Used echo sounders on US Navy ships during the Second World War.",
    "Published his seafloor-spreading idea in 1962.",
    "Proposed that new ocean floor forms at mid-ocean ridges and spreads sideways."
   ]
  },
  {
   "id": "r16",
   "name": "J. Tuzo Wilson",
   "al": [
    "wilson",
    "tuzo wilson",
    "j tuzo wilson"
   ],
   "clues": [
    "Was born in Ottawa in 1908.",
    "Was Canadian and directed the Ontario Science Centre.",
    "Helped establish the plate tectonics framework in the 1960s.",
    "In 1963 proposed hotspots to explain chains such as the Hawaiian islands.",
    "Described the Wilson cycle, in which oceans open and later close."
   ]
  },
  {
   "id": "r17",
   "name": "Eduard Suess",
   "al": [
    "suess",
    "eduard suess",
    "edward suess"
   ],
   "clues": [
    "Was born in London in 1831 to Austrian parents.",
    "Was a member of the Austrian parliament.",
    "Named the ancient Tethys Ocean.",
    "Named the supercontinent Gondwana in 1885.",
    "Wrote the multi-volume Das Antlitz der Erde, The Face of the Earth."
   ]
  },
  {
   "id": "r18",
   "name": "Gideon Mantell",
   "al": [
    "mantell",
    "gideon mantell"
   ],
   "clues": [
    "Was born in Lewes in 1790.",
    "Was a surgeon in the town of Lewes.",
    "Wrote about fossil reptiles and the geology of the Weald.",
    "Found fossil teeth in a Sussex quarry in 1822 that led to Iguanodon.",
    "Named Iguanodon in 1825."
   ]
  },
  {
   "id": "r19",
   "name": "Arthur Holmes",
   "al": [
    "holmes",
    "arthur holmes"
   ],
   "clues": [
    "Was an English geologist.",
    "Was born in Gateshead in 1890.",
    "Wrote the influential Principles of Physical Geology, in 1944.",
    "Argued that convection in the mantle could drive continental drift.",
    "Used radioactive decay to estimate the age of the Earth."
   ]
  },
  {
   "id": "r20",
   "name": "Hugh Miller",
   "al": [
    "miller",
    "hugh miller"
   ],
   "clues": [
    "Was born in Cromarty in 1802.",
    "Later edited the Edinburgh newspaper The Witness.",
    "Studied fossil fishes from the Scottish Highlands.",
    "Worked as a stonemason before becoming a geologist.",
    "Wrote The Old Red Sandstone, published in 1841."
   ]
  },
  {
   "id": "r21",
   "name": "Quartz",
   "al": [
    "quartz",
    "rock crystal"
   ],
   "clues": [
    "Has polymorphs such as coesite and stishovite formed under extreme pressure.",
    "Is the second most abundant mineral in Earth’s continental crust.",
    "Smoky, rose and amethyst are all colour varieties.",
    "Scores 7 on Mohs’ scale.",
    "Forms the sand grains of most beaches."
   ]
  },
  {
   "id": "r22",
   "name": "Feldspar",
   "al": [
    "feldspar",
    "feldspars"
   ],
   "clues": [
    "Breaks along two cleavages that meet at about 90 degrees.",
    "Makes up roughly half of Earth’s continental crust.",
    "Weathers to clay, such as kaolinite.",
    "Plagioclase is its sodium-calcium series.",
    "Orthoclase is its potassium member."
   ]
  },
  {
   "id": "r23",
   "name": "Pyrite",
   "al": [
    "pyrite",
    "fools gold",
    "fool’s gold"
   ],
   "clues": [
    "Scores 6 to 6.5 on Mohs’ scale.",
    "Oxidises to release sulfuric acid, causing acid mine drainage.",
    "Its name comes from the Greek word for fire, because it can spark when struck.",
    "Its formula is FeS2.",
    "Forms cubic crystals with a brassy yellow lustre."
   ]
  },
  {
   "id": "r24",
   "name": "Kimberlite",
   "al": [
    "kimberlite"
   ],
   "clues": [
    "Contains olivine and other mantle-derived minerals.",
    "Is a rare, deep-sourced igneous rock that erupts explosively.",
    "Forms pipe-shaped volcanic chimneys that can be mined.",
    "Carries diamonds from the mantle up to the surface.",
    "Is named after Kimberley in South Africa."
   ]
  },
  {
   "id": "r25",
   "name": "Olivine",
   "al": [
    "olivine",
    "peridot"
   ],
   "clues": [
    "Makes up most of the upper mantle.",
    "Its magnesium-rich end member is forsterite.",
    "Its iron-rich end member is fayalite.",
    "Its gem variety is peridot.",
    "Is named after its olive-green colour."
   ]
  },
  {
   "id": "r26",
   "name": "Galena",
   "al": [
    "galena"
   ],
   "clues": [
    "Forms with sphalerite in many lead-zinc deposits.",
    "Scores about 2.5 on Mohs’ scale.",
    "Has perfect cubic cleavage.",
    "Often contains silver, making it an important silver ore.",
    "Is the main ore of lead."
   ]
  }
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
