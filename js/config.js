const DEV_MODE = false; // a tool that i used to get x,y coords for icons on maps.

const ZONE_POINTS = {
    'HQ':                   40000,
    'SupplyDepot':          30000,
    'Trenches1':            10000,
    'Trenches2':            10000,
    'Trenches3':            10000,
    'Armoury':              16000,
    'ComsStation':          16000,
    'Bunker1':              16000,
    'Bunker2':              16000,
    'MedicaeStation1':      16000,
    'MedicaeStation2':      16000,
    'ArtilleryPosition1':   16000,
    'ArtilleryPosition2':   16000,
    'AntiAirBattery':       16000,
    'AntiAirBattery1':      16000,
    'AntiAirBattery2':      16000,
    'WarpRift':             16000,
    'LandingPad':           16000,
    'LandingPad1':          16000,
    'LandingPad2':          16000,
    'Garrison1':            16000,
    'Garrison2':            16000,
};

// matching the Tacticus Tracker icons.
const BUFF_ICONS = {
    'EnvDefenderHealthBuff2':   '🏥',
    'EnvDefenderHealthBuff1':   '🏥',
    'EnvValkyrieStrike':        '🪽',
    'EnvArmourSupplies':        '🛡️',
    'EnvArtillerySupport':      '🔥',
    'EnvFlakFire':              '🎯',
    'EnvFortified':             '🏰',
    'EnvThinVeil':              '☀️',
    'EnvGarrison':              '🪖',
    'EnvAngelsOfDeath':         '👼',
};

const ZONE_BUFFS = {
    'MedicaeStation1':      'EnvDefenderHealthBuff2',
    'MedicaeStation2':      'EnvDefenderHealthBuff2',
    'ComsStation':          'EnvValkyrieStrike',
    'Armoury':              'EnvArmourSupplies',
    'ArtilleryPosition1':   'EnvArtillerySupport',
    'ArtilleryPosition2':   'EnvArtillerySupport',
    'AntiAirBattery1':      'EnvFlakFire',
    'AntiAirBattery2':      'EnvFlakFire',
    'Bunker1':              'EnvFortified',
    'Bunker2':              'EnvFortified',
    'WarpRift':             'EnvThinVeil',
    'LandingPad':           'EnvAngelsOfDeath',
    'Garrison1':            'EnvGarrison',
    'Garrison2':            'EnvGarrison',
};

const BUFF_RANGE = {
    'EnvDefenderHealthBuff2':   'Global',
    'EnvDefenderHealthBuff1':   'Global',
    'EnvValkyrieStrike':        'Global',
    'EnvThinVeil':              'Global',
    'EnvArmourSupplies':        'Regional',
    'EnvArtillerySupport':      'Regional',
    'EnvFlakFire':              'Regional',
    'EnvGarrison':              'Regional',
    'EnvAngelsOfDeath':         'Regional',
    'EnvFortified':             'Local'
};

const UNIQUE_TILES = [...new Set(Object.values(ZONE_POINTS))].sort((a, b) => a - b);

const MAX_PLAYER_SCORE = 1601;

const INITIAL_TOKENS = 10;

const GW_DURATION_HOURS = 35.5;

const FACTION_PREFIXES = {
    'ultra' : 'Ultramarines',
    'death' : 'Death Guard',
    'black' : 'Black Legion',
    'world' : 'World Eaters',
    'custo' : 'Adeptus Custodes',
    'necro' : 'Necrons',
    'space' : 'Space Wolves',
    'orks'  : 'Orks',
    'eldar' : 'Aeldari',
    'tau'   : "T'au Empire",
    'thous' : 'Thousand Sons',
    'genes' : 'Genestealer Cults',
    'tyran' : 'Tyranids',
    'astra' : 'Astra Militarum',
    'admec' : 'Adeptus Mechanicus',
    'emper' : "Emperor's Children",
    'templ' : 'Black Templars',
    'adept' : 'Adepta Sororitas',
    'blood' : 'Blood Angels',
    'darka' : 'Dark Angels',
    'votan' : 'League of Votann',
    'astar' : 'Adeptus Astartes',
    'losta' : 'The Lost and the Damned'
};

const CHARACTER_PROGRESSION = {
    // 0 means the unit hasn't been unlocked.
    1:  {'rarity': 'common',    'star': {'color': 'yellow', 'number': 1}},
    2:  {'rarity': 'common',    'star': {'color': 'yellow', 'number': 2}},
    3:  {'rarity': 'uncommon',  'star': {'color': 'yellow', 'number': 2}},
    4:  {'rarity': 'uncommon',  'star': {'color': 'yellow', 'number': 3}},
    5:  {'rarity': 'uncommon',  'star': {'color': 'yellow', 'number': 4}},
    6:  {'rarity': 'rare',      'star': {'color': 'yellow', 'number': 4}},
    7:  {'rarity': 'rare',      'star': {'color': 'yellow', 'number': 5}},
    8:  {'rarity': 'rare',      'star': {'color': 'red',    'number': 1}},
    9:  {'rarity': 'epic',      'star': {'color': 'red',    'number': 1}},
    10: {'rarity': 'epic',      'star': {'color': 'red',    'number': 2}},
    11: {'rarity': 'epic',      'star': {'color': 'red',    'number': 3}},
    12: {'rarity': 'legendary', 'star': {'color': 'red',    'number': 3}},
    13: {'rarity': 'legendary', 'star': {'color': 'red',    'number': 4}},
    14: {'rarity': 'legendary', 'star': {'color': 'red',    'number': 5}},
    15: {'rarity': 'legendary', 'star': {'color': 'blue',   'number': 1}},
    16: {'rarity': 'mythic',    'star': {'color': 'blue',   'number': 1}},
    17: {'rarity': 'mythic',    'star': {'color': 'blue',   'number': 2}},
    18: {'rarity': 'mythic',    'star': {'color': 'blue',   'number': 3}},
    19: {'rarity': 'mythic',    'star': {'color': 'mythic', 'number': 1}}
};

const CHARACTER_RANK = { 
    0:  'Stone 1',
    1:  'Stone 2',
    2:  'Stone 3',
    3:  'Iron 1',
    4:  'Iron 2',
    5:  'Iron 3',
    6:  'Bronze 1',
    7:  'Bronze 2',
    8:  'Bronze 3',
    9:  'Silver 1',
    10: 'Silver 2',
    11: 'Silver 3',
    12: 'Gold 1',
    13: 'Gold 2',
    14: 'Gold 3',
    15: 'Diamond 1',
    16: 'Diamond 2',
    17: 'Diamond 3',
    18: 'Adamantine 1',
    19: 'Adamantine 2',
    20: 'Adamantine 3'
};

// it's the same as character progression but who knows in the future.
const MACHINE_OF_WAR_PROGRESSION = {
    // 0 means the mow hasn't been unlocked
    1:  {'rarity': 'common',    'star': {'color': 'yellow', 'number': 1}},
    2:  {'rarity': 'common',    'star': {'color': 'yellow', 'number': 2}},
    3:  {'rarity': 'uncommon',  'star': {'color': 'yellow', 'number': 2}},
    4:  {'rarity': 'uncommon',  'star': {'color': 'yellow', 'number': 3}},
    5:  {'rarity': 'uncommon',  'star': {'color': 'yellow', 'number': 4}},
    6:  {'rarity': 'rare',      'star': {'color': 'yellow', 'number': 4}},
    7:  {'rarity': 'rare',      'star': {'color': 'yellow', 'number': 5}},
    8:  {'rarity': 'rare',      'star': {'color': 'red',    'number': 1}},
    9:  {'rarity': 'epic',      'star': {'color': 'red',    'number': 1}},
    10: {'rarity': 'epic',      'star': {'color': 'red',    'number': 2}},
    11: {'rarity': 'epic',      'star': {'color': 'red',    'number': 3}},
    12: {'rarity': 'legendary', 'star': {'color': 'red',    'number': 3}},
    13: {'rarity': 'legendary', 'star': {'color': 'red',    'number': 4}},
    14: {'rarity': 'legendary', 'star': {'color': 'red',    'number': 5}},
    15: {'rarity': 'legendary', 'star': {'color': 'blue',   'number': 1}},
    16: {'rarity': 'mythic',    'star': {'color': 'blue',   'number': 1}},
    17: {'rarity': 'mythic',    'star': {'color': 'blue',   'number': 2}},
    18: {'rarity': 'mythic',    'star': {'color': 'blue',   'number': 3}},
    19: {'rarity': 'mythic',    'star': {'color': 'mythic', 'number': 1}}
};

const GUILDWAR_RARITY_CAPS = {
    'common':       {'max_character_progression': 1,    'max_character_rank': 1},
    'uncommon':     {'max_character_progression': 5,    'max_character_rank': 6},
    'rare':         {'max_character_progression': 8,    'max_character_rank': 9},
    'epic':         {'max_character_progression': 11,   'max_character_rank': 12},
    'legendary':    {'max_character_progression': 15,   'max_character_rank': 17},
    'mythic':       {'max_character_progression': 19,   'max_character_rank': 20}
};

const RARITY_ORDER = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic'];

const RARITY_COLORS = {
    'common':    '#a1a1a1',
    'uncommon':  '#8f6930',
    'rare':      '#ffffff',
    'epic':      '#fffd6e',
    'legendary': '#3be8ff',
    'mythic':    '#ff4800',
};

// used for the battle detail card.
const RARITY_THEMES = {
    common: {
        bg:          'color-mix(in srgb, #a1a1a1 70%, #1a1a1a)',
        border:      '#a1a1a1',
        text:        '#a1a1a1',
        textMuted:   '#d4d4d4',
        win:         '#7bffac',
        loss:        '#e45858',
        cleanup:     '#fbbf24',
        dead:        '#fd7474',
        didNotFight: '#dddddd',
        token:       '#f7e013',
        hpHigh:      '#4cec86',
        hpMid:       '#fbbf24',
        hpLow:       '#e45858',
        vs:          '#d4d4d4',
    },
    uncommon: {
        bg:          'color-mix(in srgb, #8f6930 70%, #1a1a1a)',
        border:      '#8f6930',
        text:        '#ac8346',
        textMuted:   '#caa163',
        win:         '#7bffac',
        loss:        '#ce4343',
        cleanup:     '#fbbf24',
        dead:        '#fd7474',
        didNotFight: '#dddddd',
        token:       '#f7e013',
        hpHigh:      '#4cec86',
        hpMid:       '#fbbf24',
        hpLow:       '#e45858',
        vs:          '#caa163',
    },
    rare: {
        bg:          'color-mix(in srgb, #ffffff 70%, #1a1a1a)',
        border:      '#ffffff',
        text:        '#ffffff',
        textMuted:   '#eeeeee',
        win:         '#7bffac',
        loss:        '#ce4343',
        cleanup:     '#fbbf24',
        dead:        '#fd7474',
        didNotFight: '#dddddd',
        token:       '#f7e013',
        hpHigh:      '#4cec86',
        hpMid:       '#fbbf24',
        hpLow:       '#e45858',
        vs:          '#eeeeee',
    },
    epic: {
        bg:          'color-mix(in srgb, #fffd6e 60%, #1a1a1a)',
        border:      '#fffd6e',
        text:        '#efff63',
        textMuted:   '#f6ffa9',
        win:         '#7bffac',
        loss:        '#ce4343',
        cleanup:     '#fbbf24',
        dead:        '#fd7474',
        didNotFight: '#dddddd',
        token:       '#f7e013',
        hpHigh:      '#4cec86',
        hpMid:       '#fbbf24',
        hpLow:       '#e45858',
        vs:          '#f6ffa9',
    },
    legendary: {
        bg:          'color-mix(in srgb, #3be8ff 60%, #1a1a1a)',
        border:      '#3be8ff',
        text:        '#b6f6ff',
        textMuted:   '#85efff',
        win:         '#7bffac',
        loss:        '#ce4343',
        cleanup:     '#fbbf24',
        dead:        '#fd7474',
        didNotFight: '#dddddd',
        token:       '#f7e013',
        hpHigh:      '#4cec86',
        hpMid:       '#fbbf24',
        hpLow:       '#e45858',
        vs:          '#85efff',
    },
    mythic: {
        bg:          'color-mix(in srgb, #ff4800 60%, #1a1a1a)',
        border:      '#ff4800',
        text:        '#ffe3d8',
        textMuted:   '#ffc0ad',
        win:         '#7bffac',
        loss:        '#ce4343',
        cleanup:     '#fbbf24',
        dead:        '#fd7474',
        didNotFight: '#dddddd',
        token:       '#f7e013',
        hpHigh:      '#4cec86',
        hpMid:       '#fbbf24',
        hpLow:       '#e45858',
        vs:          '#ffc0ad',
    },
};

const BASE_HP = {
    'adeptCanoness':        85,
    'adeptCelestine':       60,
    'adeptHospitaller':     85,
    'adeptMorvenn':         95,
    'adeptRetributor':      70,
    'admecDestroyer':       95,
    'admecDominus':         90,
    'admecManipulus':       95,
    'admecMarshall':        85,
    'admecRuststalker':     80,
    'astarCyrus':           80,
    'astarEradicator':      90,
    'astarLibrarian':       80,
    'astarLysander':        110,
    'astarTerminator':      105,
    'astraBullgryn':        95,
    'astraCreed':           90,
    'astraDreir':           100,
    'astraOrdnance':        65,
    'astraPrimarisPsy':     55,
    'astraYarrick':         75,
    'blackAbaddon':         100,
    'blackHaarken':         95,
    'blackObliterator':     125,
    'blackPossession':      80,
    'blackTerminator':      110,
    'bloodDante':           90,
    'bloodDeathCompany':    90,
    'bloodIntercessor':     90,
    'bloodMephiston':       95,
    'bloodSanguinary':      90,
    'bloodTerminator':      105,
    'custoAtlacoya':        80,
    'custoBladeChampion':   95,
    'custoKyrus':           95,
    'custoTrajann':         100,
    'custoVexilusPraetor':  110,
    'darkaAsmodai':         90,
    'darkaAzrael':          95,
    'darkaCompanion':       90,
    'darkaHellblaster':     70,
    'darkaSternguard':      85,
    'darkaTerminator':      110,
    'deathBlightbringer':   125,
    'deathBlightlord':      120,
    'deathPutrifier':       120,
    'deathRotbone':         120,
    'deathTyphus':          120,
    'eldarAutarch':         80,
    'eldarFarseer':         75,
    'eldarJainZar':         75,
    'eldarLhykhis':         75,
    'eldarMauganRa':        70,
    'eldarRanger':          70,
    'emperExultant':        90,
    'emperFlawlessBlade':   95,
    'emperKakophonist':     100,
    'emperLucius':          90,
    'emperNoiseMarine':     85,
    'genesBiophagus':       55,
    'genesKelermorph':      60,
    'genesMagus':           55,
    'genesPatriarch':       100,
    'genesPrimus':          70,
    'lostaBile':            90,
    'lostaFearmonger':      90,
    'necroChronomancer':    75,
    'necroDestroyer':       72,
    'necroOverlord':        85,
    'necroPlasmancer':      75,
    'necroSpyder':          75,
    'necroWarden':          85,
    'orksBigMek':           75,
    'orksKillaKan':         90,
    'orksNob':              100,
    'orksRuntherd':         120,
    'orksWarboss':          100,
    'orksWeirdboy':         100,
    'spaceBlackmane':       100,
    'spaceHound':           85,
    'spaceRockfist':        110,
    'spaceStormcaller':     80,
    'spaceWolfPriest':      90,
    'spaceWulfen':          90,
    'tauAunShi':            85,
    'tauCrisis':            105,
    'tauDarkstrider':       75,
    'tauFarsight':          100,
    'tauMarksman':          65,
    'tauShadowsun':         80,
    'templAggressor':       120,
    'templAncient':         100,
    'templChampion':        110,
    'templGrimaldus':       100,
    'templHelbrecht':       95,
    'templSwordBrother':    95,
    'thousAhriman':         80,
    'thousInfernalMaster':  70,
    'thousSekhetar':        95,
    'thousSorcerer':        75,
    'thousTerminator':      90,
    'thousTzaangor':        65,
    'tyranDeathleaper':     80,
    'tyranNeurothrope':     85,
    'tyranParasite':        90,
    'tyranTyrantGuard':     125,
    'tyranWingedPrime':     100,
    'ultraApothecary':      100,
    'ultraCalgar':          95,
    'ultraEliminatorSgt':   60,
    'ultraInceptorSgt':     85,
    'ultraTigurius':        65,
    'ultraTitus':           95,
    'votanBeserk':          90,
    'votanChampion':        100,
    'votanIronmaster':      80,
    'votanMemnyr':          90,
    'votanUthar':           90,
    'worldEightbound':      100,
    'worldExecutions':      95,
    'worldJakhal':          90,
    'worldKharn':           90,
    'worldTerminator':      95
};

const PERFORMANCE_METRIC = {
    'battleLost':   1.00,
    'npc5Win':      1.25,
    'npc4Win':      1.25,
    'npc3Win':      1.25,
    'npc2Win':      1.25,
    'npc1Win':      1.25,
    'npcLoss':      0.50,
    '2medWin5':     3.00,
    '2medWin4':     2.95,
    '2medWin3':     2.90,
    '2medWin2':     2.85,
    '2medWin1':     2.80,
    '2medWin0':     2.78,
    '2medCleanup':  2.00,
    '2medLoss':     1.00,
    '1medWin5':     2.75,
    '1medWin4':     2.70,
    '1medWin3':     2.65,
    '1medWin2':     2.60,
    '1medWin1':     2.55,
    '1medWin0':     2.53,
    '1medCleanup':  1.75,
    '1medLoss':     1.00,
    '0medWin5':     2.50,
    '0medWin4':     2.45,
    '0medWin3':     2.40,
    '0medWin2':     2.35,
    '0medWin1':     2.30,
    '0medWin0':     2.28,
    '0medCleanup':  1.50,
    '0medLoss':     1.00
};

const PERFORMANCE_ADDONS = {
    '2medToughMap':         0.15,
    '1medToughMap':         0.10,
    '0medToughMap':         0.05,
    '2medToughTeam':        0.15,
    '1medToughTeam':        0.10,
    '0medToughTeam':        0.05
};

const PERFORMANCE_BUFF_SCALING = [
    0.00, 0.01, 0.02, 0.03, 0.04, 0.06 , 0.08, 0.10
];

const PERFORMANCE_WEIGHTS = {
    'weightsPerformance':   0.67,
    'weightsScore':         0.33
};

// tough maps and how tough each one is.  the value is a multiplier applied to
//   the '<n>medToughMap' addon in PERFORMANCE_ADDONS.
//   1.0 = the base addon, 1.5 = 50% more, 0.5 = half, etc.
//   a map that isn't listed here gets no bonus.
const PERFORMANCE_TOUGH_MAPS = {
    'C1_37':            1.5,    // Three Bridges
    'MC1_11':           1.5,    // Split
    'MC1_31':           1.2,    // Bridge
    'C1_18':            1.2,    // Red Ruins
    'LHE_Desert_02':    1.0,    // Gulch
};

const PERFORMANCE_TOUGH_LINES = {
    'GSC_01':   ['genesPrimus',     'genesKelermorph'],
    'DG_01':    ['deathRotbone',    'deathBlightlord'],
    'DG_02':    ['deathRotbone',    'deathTyphus']
};

const MAP_ALTNAMES = {
    'C1_15':            'Grasslands',
    'C1_18':            'Red Ruins',
    'C1_23':            'Sniper\'s Nest',
    'C1_37':            'Three Bridges',
    'C1_70':            'Five Pillars',
    'CE2_06':           'Deathleaper\'s Cove',
    'EC1_09':           'Right Ridge',
    'EMC1_06':          'Left Ridge',
    'LE1_15':           'Da Pit',
    'LE1_21':           'Krumpyard',
    'LHE_Desert_02':    'Gulch',
    'LHE_Desert_03':    'Oasis',
    'LHE_Desert_04':    'Canyon',
    'LHE_Desert_05':    'Peak',
    'LHE_Desert_06':    'RV Point',
    'MC1_11':           'Split',
    'MC1_31':           'Bridge',
    'PVP_desert_10':    'AFUITM',
};

const TILE_INGAME_NAMES = {
    'HQ':                   'Headquarters',
    'Bunker1':              'Fortified Position 1',
    'Bunker2':              'Fortified Position 2',
    'AntiAirBattery':       'Anti-Air Battery',
    'AntiAirBattery1':      'Anti-Air Battery 1',
    'AntiAirBattery2':      'Anti-Air Battery 2',
    'Armoury':              'Armoury',
    'Garrison1':            'Troop Garrison 1',
    'Garrison2':            'Troop Garrison 2',
    'LandingPad':           'Landing Pad',
    'LandingPad1':          'Landing Pad 1',
    'LandingPad2':          'Landing Pad 2',
    'WarpRift':             'Warp Rift',
    'SupplyDepot':          'Supply Depot',
    'MedicaeStation1':      'Medicae Station 1',
    'MedicaeStation2':      'Medicae Station 2',
    'ComsStation':          'Vox-Station',
    'ArtilleryPosition1':   'Artillery Position 1',
    'ArtilleryPosition2':   'Artillery Position 2',
    'Trenches1':            'Frontline 1',
    'Trenches2':            'Frontline 2',
    'Trenches3':            'Frontline 3',
}

// where to place the unit icons, as percentages of the map image.
const MAP_SPAWN_POINTS = {
    'C1_15': { // grasslands, done.
        def: [  { x: 25.1, y: 20.8 }, // unit 01
                { x: 38.6, y: 25.4 }, // unit 02
                { x: 49.8, y: 20.8 }, // unit 03
                { x: 62.0, y: 25.4 }, // unit 04
                { x: 75.0, y: 20.8 }  // unit 05
        ],
        att: [  { x: 50.0, y: 92.0 },
                { x: 62.0, y: 87.6 },
                { x: 75.0, y: 92.0 },
                { x: 87.2, y: 87.6 },
                { x: 87.4, y: 78.5 }
        ]
    },
    'C1_18': { // red ruins, done.
        def: [  { x: 50.0, y: 19.9 },
                { x: 50.0, y: 29.1 },
                { x: 62.0, y: 24.6 },
                { x: 74.8, y: 19.9 },
                { x: 74.8, y: 29.1 } 
        ],
        att: [  { x: 13.1, y: 88.3 },
                { x: 25.3, y: 92.2 },
                { x: 50.2, y: 83.2 },
                { x: 62.4, y: 79.6 },
                { x: 87.1, y: 79.3 }
        ]
    },
    'C1_23': { // sniper's nest, done.
        def: [  { x: 62.7, y: 16.7 },
                { x: 62.7, y: 24.5 },
                { x: 74.7, y: 21.5 },
                { x: 87.4, y: 25.8 },
                { x: 87.4, y: 16.7 },
        ],
        att: [  { x: 25.2, y: 84.4 },
                { x: 25.2, y: 93.4 },
                { x: 37.8, y: 88.8 },
                { x: 50.2, y: 84.4 },
                { x: 50.2, y: 93.4 }
        ]
    },
    'C1_37': { // 3 bridges, done.
        def: [  { x: 12.7, y: 32.2 },
                { x: 25.1, y: 27.6 },
                { x: 50.0, y: 27.9 },
                { x: 62.5, y: 32.4 },
                { x: 75.0, y: 27.7 }
        ],
        att: [  { x: 12.7, y: 87.4 },
                { x: 25.1, y: 91.8 },
                { x: 37.8, y: 87.2 },
                { x: 74.7, y: 91.8 },
                { x: 87.2, y: 87.4 }
        ]
    },
    'C1_70': { // 5 pillars, done.
        def: [  { x: 12.9, y: 22.8 },
                { x: 25.1, y: 17.9 },
                { x: 50.0, y: 26.1 },
                { x: 74.7, y: 19.0 },
                { x: 87.4, y: 13.5 }
        ],
        att: [  { x: 12.9, y: 77.4 },
                { x: 25.4, y: 81.9 },
                { x: 50.0, y: 91.0 },
                { x: 75.0, y: 84.0 },
                { x: 87.2, y: 88.6 }
        ]
    },
    'CE2_06': { // deathleaper's cove, done.
        def: [  { x: 16.9, y: 17.1 },
                { x: 28.4, y: 13.0 },
                { x: 50.5, y: 13.1 },
                { x: 72.5, y: 13.0 },
                { x: 83.7, y: 17.4 }
        ],
        att: [  { x: 16.9, y: 78.0 },
                { x: 27.9, y: 82.2 },
                { x: 39.1, y: 86.3 },
                { x: 61.3, y: 86.5 },
                { x: 72.7, y: 82.2 }
        ]
    },
    'EC1_09': { // right ridge, done.
        def: [  { x: 25.4, y: 21.7 },
                { x: 37.8, y: 25.4 },
                { x: 50.0, y: 20.6 },
                { x: 62.5, y: 24.7 },
                { x: 75.0, y: 29.0 }
        ],
        att: [  { x: 24.9, y: 92.9 },
                { x: 37.6, y: 88.5 },
                { x: 50.0, y: 92.9 },
                { x: 62.3, y: 88.3 },
                { x: 74.7, y: 83.1 }
        ]
    },
    'EMC1_06': { // left ridge, done.
        def: [  { x: 25.9, y: 17.6 },
                { x: 38.1, y: 13.1 },
                { x: 62.8, y: 13.7 },
                { x: 74.5, y: 18.5 },
                { x: 50.3, y: 18.3 }
        ],
        att: [  { x: 12.9, y: 77.1 },
                { x: 25.4, y: 72.4 },
                { x: 50.0, y: 81.7 },
                { x: 62.5, y: 86.1 },
                { x: 87.2, y: 86.1 }
        ]
    },
    'LE1_15': { // da pit, TODO
        def: [  { x: 25.9, y: 17.6 },
                { x: 38.1, y: 13.1 },
                { x: 62.8, y: 13.7 },
                { x: 74.5, y: 18.5 },
                { x: 50.3, y: 18.3 }
        ],
        att: [  { x: 12.9, y: 77.1 },
                { x: 25.4, y: 72.4 },
                { x: 50.0, y: 81.7 },
                { x: 62.5, y: 86.1 },
                { x: 87.2, y: 86.1 }
        ]
    },
    'LE1_21': { // krumpyard, done
        def: [  { x: 86.8, y: 22.5 },
                { x: 62.2, y: 13.4 },
                { x: 74.6, y: 17.9 },
                { x: 62.2, y: 22.5 },
                { x: 74.6, y: 27.1 }
        ],
        att: [  { x: 13.3, y: 81.1 },
                { x: 25.5, y: 76.4 },
                { x: 25.5, y: 85.7 },
                { x: 37.9, y: 81.1 },
                { x: 37.9, y: 90.1 }
        ]
    },
    'LHE_Desert_02': { // gulch, done.
        def: [  { x: 25.5, y: 19.0 },
                { x: 37.5, y: 14.5 },
                { x: 50.0, y: 19.0 }, 
                { x: 62.7, y: 14.5 },
                { x: 74.7, y: 19.0 }
        ],
        att: [  { x: 25.5, y: 81.9 },
                { x: 37.5, y: 77.4 },
                { x: 50.0, y: 81.9 },
                { x: 62.7, y: 77.4 },
                { x: 74.7, y: 81.9 }
        ]
    },
    'LHE_Desert_03': { // oasis, done.
        def: [  { x: 74.7, y: 18.7 },
                { x: 87.4, y: 21.7 },
                { x: 74.7, y: 27.7 },
                { x: 25.0, y: 30.8 },
                { x: 12.7, y: 35.2 }
        ],
        att: [  { x: 25.0, y: 83.3 },
                { x: 25.0, y: 92.2 },
                { x: 37.6, y: 87.9 },
                { x: 61.8, y: 90.8 },
                { x: 74.7, y: 95.4 }
        ]
    },
    'LHE_Desert_04': { // canyon, done.
        def: [  { x: 62.5, y: 22.8 },
                { x: 49.9, y: 28.6 },
                { x: 49.9, y: 19.4 },
                { x: 37.6, y: 24.4 },
                { x: 74.7, y: 37.5 }
        ],
        att: [  { x: 24.9, y: 94.3 },
                { x: 37.8, y: 89.9 },
                { x: 49.8, y: 85.3 },
                { x: 62.5, y: 89.9 },
                { x: 74.2, y: 94.3 }
        ]
    },
    'LHE_Desert_05': { // peak, done.
        def: [  { x: 87.4, y: 34.2 },
                { x: 50.5, y: 19.7 },
                { x: 75.0, y: 21.7 },
                { x: 62.8, y: 25.2 },
                { x: 87.4, y: 24.2 }
        ],
        att: [  { x: 12.9, y: 78.3 },
                { x: 25.4, y: 84.0 },
                { x: 37.8, y: 79.4 },
                { x: 37.8, y: 88.5 },
                { x: 75.0, y: 83.8 }
        ]
    },
    'LHE_Desert_06': { // rv point, done.
        def: [  { x: 87.6, y: 22.6 },
                { x: 75.2, y: 19.4 },
                { x: 62.5, y: 23.8 },
                { x: 37.9, y: 22.8 },
                { x: 50.2, y: 17.9 }
        ],
        att: [  { x: 37.9, y: 87.2 },
                { x: 50.2, y: 83.8 },
                { x: 62.5, y: 88.5 },
                { x: 75.2, y: 83.8 },
                { x: 87.6, y: 88.5 }
        ]
    },
    'MC1_11': { // split, done.
        def: [  { x: 87.4, y: 15.5 },
                { x: 87.4, y: 23.8 },
                { x: 87.4, y: 87.6 },
                { x: 87.4, y: 77.1 },
                { x: 87.4, y: 42.0 }
        ],
        att: [  { x: 12.9, y: 14.6 },
                { x: 12.9, y: 23.8 },
                { x: 12.9, y: 40.7 },
                { x: 12.9, y: 78.5 },
                { x: 12.9, y: 88.6 }
        ]
    },
    'MC1_31': { // bridge, done.
        def: [  { x: 37.8, y: 22.9 },
                { x: 50.3, y: 18.1 },
                { x: 75.0, y: 26.7 },
                { x: 74.7, y: 18.7 },
                { x: 62.5, y: 13.7 }
        ],
        att: [  { x: 25.6, y: 73.5 },
                { x: 37.8, y: 78.0 },
                { x: 49.8, y: 82.6 },
                { x: 62.5, y: 77.6 },
                { x: 74.7, y: 82.1 }
        ]
    },
    'PVP_desert_10': { // clown face, done.
        def: [  { x: 16.9, y: 13.0 },
                { x: 39.1, y: 13.0 },
                { x: 49.8, y: 16.9 },
                { x: 72.0, y: 17.1 },
                { x: 83.2, y: 12.8 }
        ],
        att: [  { x: 16.9, y: 68.9 },
                { x: 27.6, y: 65.0 },
                { x: 50.0, y: 81.2 },
                { x: 72.0, y: 89.2 },
                { x: 82.9, y: 85.1 }
        ]
    },
};

// guild war seasons by time range. allows automatic tile to map detection.
// get from https://lpzie2.github.io/tacticus-gw-tile-mapping/
const WAR_SCHEDULE = [
    { startDate: 1741167000000, fightStart: 1741426200000, endDate: 1741554000000, season: 11, battle: 1 },
    { startDate: 1741555800000, fightStart: 1741642200000, endDate: 1741770000000, season: 11, battle: 2 },
    { startDate: 1741771800000, fightStart: 1741858200000, endDate: 1741986000000, season: 11, battle: 3 },
    { startDate: 1741987800000, fightStart: 1742074200000, endDate: 1742202000000, season: 11, battle: 4 },
    { startDate: 1742203800000, fightStart: 1742290200000, endDate: 1742418000000, season: 11, battle: 5 },
    { startDate: 1742419800000, fightStart: 1742506200000, endDate: 1742634000000, season: 11, battle: 6 },
    { startDate: 1744191000000, fightStart: 1744450200000, endDate: 1744578000000, season: 12, battle: 1 },
    { startDate: 1744579800000, fightStart: 1744666200000, endDate: 1744794000000, season: 12, battle: 2 },
    { startDate: 1744795800000, fightStart: 1744882200000, endDate: 1745010000000, season: 12, battle: 3 },
    { startDate: 1745011800000, fightStart: 1745098200000, endDate: 1745226000000, season: 12, battle: 4 },
    { startDate: 1745227800000, fightStart: 1745314200000, endDate: 1745442000000, season: 12, battle: 5 },
    { startDate: 1745443800000, fightStart: 1745530200000, endDate: 1745658000000, season: 12, battle: 6 },
    { startDate: 1747215000000, fightStart: 1747474200000, endDate: 1747602000000, season: 13, battle: 1 },
    { startDate: 1747603800000, fightStart: 1747690200000, endDate: 1747818000000, season: 13, battle: 2 },
    { startDate: 1747819800000, fightStart: 1747906200000, endDate: 1748034000000, season: 13, battle: 3 },
    { startDate: 1748035800000, fightStart: 1748122200000, endDate: 1748250000000, season: 13, battle: 4 },
    { startDate: 1748251800000, fightStart: 1748338200000, endDate: 1748466000000, season: 13, battle: 5 },
    { startDate: 1748467800000, fightStart: 1748554200000, endDate: 1748682000000, season: 13, battle: 6 },
    { startDate: 1750239000000, fightStart: 1750498200000, endDate: 1750626000000, season: 14, battle: 1 },
    { startDate: 1750627800000, fightStart: 1750714200000, endDate: 1750842000000, season: 14, battle: 2 },
    { startDate: 1750843800000, fightStart: 1750930200000, endDate: 1751058000000, season: 14, battle: 3 },
    { startDate: 1751059800000, fightStart: 1751146200000, endDate: 1751274000000, season: 14, battle: 4 },
    { startDate: 1751275800000, fightStart: 1751362200000, endDate: 1751490000000, season: 14, battle: 5 },
    { startDate: 1751491800000, fightStart: 1751578200000, endDate: 1751706000000, season: 14, battle: 6 },
    { startDate: 1753263000000, fightStart: 1753522200000, endDate: 1753650000000, season: 15, battle: 1 },
    { startDate: 1753651800000, fightStart: 1753738200000, endDate: 1753866000000, season: 15, battle: 2 },
    { startDate: 1753867800000, fightStart: 1753954200000, endDate: 1754082000000, season: 15, battle: 3 },
    { startDate: 1754083800000, fightStart: 1754170200000, endDate: 1754298000000, season: 15, battle: 4 },
    { startDate: 1754299800000, fightStart: 1754386200000, endDate: 1754514000000, season: 15, battle: 5 },
    { startDate: 1754515800000, fightStart: 1754602200000, endDate: 1754730000000, season: 15, battle: 6 },
    { startDate: 1756287000000, fightStart: 1756546200000, endDate: 1756674000000, season: 16, battle: 1 },
    { startDate: 1756675800000, fightStart: 1756762200000, endDate: 1756890000000, season: 16, battle: 2 },
    { startDate: 1756891800000, fightStart: 1756978200000, endDate: 1757106000000, season: 16, battle: 3 },
    { startDate: 1757107800000, fightStart: 1757194200000, endDate: 1757322000000, season: 16, battle: 4 },
    { startDate: 1757323800000, fightStart: 1757410200000, endDate: 1757538000000, season: 16, battle: 5 },
    { startDate: 1757539800000, fightStart: 1757626200000, endDate: 1757754000000, season: 16, battle: 6 },
    { startDate: 1759311000000, fightStart: 1759570200000, endDate: 1759698000000, season: 17, battle: 1 },
    { startDate: 1759699800000, fightStart: 1759786200000, endDate: 1759914000000, season: 17, battle: 2 },
    { startDate: 1759915800000, fightStart: 1760002200000, endDate: 1760130000000, season: 17, battle: 3 },
    { startDate: 1760131800000, fightStart: 1760218200000, endDate: 1760346000000, season: 17, battle: 4 },
    { startDate: 1760347800000, fightStart: 1760434200000, endDate: 1760562000000, season: 17, battle: 5 },
    { startDate: 1760563800000, fightStart: 1760650200000, endDate: 1760778000000, season: 17, battle: 6 },
    { startDate: 1762335000000, fightStart: 1762594200000, endDate: 1762722000000, season: 18, battle: 1 },
    { startDate: 1762723800000, fightStart: 1762810200000, endDate: 1762938000000, season: 18, battle: 2 },
    { startDate: 1762939800000, fightStart: 1763026200000, endDate: 1763154000000, season: 18, battle: 3 },
    { startDate: 1763155800000, fightStart: 1763242200000, endDate: 1763370000000, season: 18, battle: 4 },
    { startDate: 1763371800000, fightStart: 1763458200000, endDate: 1763586000000, season: 18, battle: 5 },
    { startDate: 1763587800000, fightStart: 1763674200000, endDate: 1763802000000, season: 18, battle: 6 },
    { startDate: 1765359000000, fightStart: 1765618200000, endDate: 1765746000000, season: 19, battle: 1 },
    { startDate: 1765747800000, fightStart: 1765834200000, endDate: 1765962000000, season: 19, battle: 2 },
    { startDate: 1765963800000, fightStart: 1766050200000, endDate: 1766178000000, season: 19, battle: 3 },
    { startDate: 1766179800000, fightStart: 1766266200000, endDate: 1766394000000, season: 19, battle: 4 },
    { startDate: 1766395800000, fightStart: 1766482200000, endDate: 1766610000000, season: 19, battle: 5 },
    { startDate: 1766611800000, fightStart: 1766698200000, endDate: 1766826000000, season: 19, battle: 6 },
    { startDate: 1768383000000, fightStart: 1768642200000, endDate: 1768770000000, season: 20, battle: 1 },
    { startDate: 1768771800000, fightStart: 1768858200000, endDate: 1768986000000, season: 20, battle: 2 },
    { startDate: 1768987800000, fightStart: 1769074200000, endDate: 1769202000000, season: 20, battle: 3 },
    { startDate: 1769203800000, fightStart: 1769290200000, endDate: 1769418000000, season: 20, battle: 4 },
    { startDate: 1769419800000, fightStart: 1769506200000, endDate: 1769634000000, season: 20, battle: 5 },
    { startDate: 1769635800000, fightStart: 1769722200000, endDate: 1769850000000, season: 20, battle: 6 },
    { startDate: 1771407000000, fightStart: 1771666200000, endDate: 1771794000000, season: 21, battle: 1 },
    { startDate: 1771795800000, fightStart: 1771882200000, endDate: 1772010000000, season: 21, battle: 2 },
    { startDate: 1772011800000, fightStart: 1772098200000, endDate: 1772226000000, season: 21, battle: 3 },
    { startDate: 1772227800000, fightStart: 1772314200000, endDate: 1772442000000, season: 21, battle: 4 },
    { startDate: 1772443800000, fightStart: 1772530200000, endDate: 1772658000000, season: 21, battle: 5 },
    { startDate: 1772659800000, fightStart: 1772746200000, endDate: 1772874000000, season: 21, battle: 6 },
    // used ai to back propagate the below values to get the above vals. assumes the pattern hasn't changed.
    // might not even be right.  tested it with some war data back to season 19 and it worked. still, if
    // anyone knows where the real start times for the previous seasons are posted, let me know. 
    //   - lpzie, 26sept24
    { startDate: 1774431000000, fightStart: 1774690200000, endDate: 1774818000000, season: 22, battle: 1 },
    { startDate: 1774819800000, fightStart: 1774906200000, endDate: 1775034000000, season: 22, battle: 2 },
    { startDate: 1775035800000, fightStart: 1775122200000, endDate: 1775250000000, season: 22, battle: 3 },
    { startDate: 1775251800000, fightStart: 1775338200000, endDate: 1775466000000, season: 22, battle: 4 },
    { startDate: 1775467800000, fightStart: 1775554200000, endDate: 1775682000000, season: 22, battle: 5 },
    { startDate: 1775683800000, fightStart: 1775770200000, endDate: 1775898000000, season: 22, battle: 6 },
    { startDate: 1777455000000, fightStart: 1777714200000, endDate: 1777842000000, season: 23, battle: 1 },
    { startDate: 1777843800000, fightStart: 1777930200000, endDate: 1778058000000, season: 23, battle: 2 },
    { startDate: 1778059800000, fightStart: 1778146200000, endDate: 1778274000000, season: 23, battle: 3 },
    { startDate: 1778275800000, fightStart: 1778362200000, endDate: 1778490000000, season: 23, battle: 4 },
    { startDate: 1778491800000, fightStart: 1778578200000, endDate: 1778706000000, season: 23, battle: 5 },
    { startDate: 1778707800000, fightStart: 1778794200000, endDate: 1778922000000, season: 23, battle: 6 },
    { startDate: 1780479000000, fightStart: 1780738200000, endDate: 1780866000000, season: 24, battle: 1 },
    { startDate: 1780867800000, fightStart: 1780954200000, endDate: 1781082000000, season: 24, battle: 2 },
    { startDate: 1781083800000, fightStart: 1781170200000, endDate: 1781298000000, season: 24, battle: 3 },
    { startDate: 1781299800000, fightStart: 1781386200000, endDate: 1781514000000, season: 24, battle: 4 },
    { startDate: 1781515800000, fightStart: 1781602200000, endDate: 1781730000000, season: 24, battle: 5 },
    { startDate: 1781731800000, fightStart: 1781818200000, endDate: 1781946000000, season: 24, battle: 6 },
    { startDate: 1783503000000, fightStart: 1783762200000, endDate: 1783890000000, season: 25, battle: 1 },
    { startDate: 1783891800000, fightStart: 1783978200000, endDate: 1784106000000, season: 25, battle: 2 },
    { startDate: 1784107800000, fightStart: 1784194200000, endDate: 1784322000000, season: 25, battle: 3 },
    { startDate: 1784323800000, fightStart: 1784410200000, endDate: 1784538000000, season: 25, battle: 4 },
    { startDate: 1784539800000, fightStart: 1784626200000, endDate: 1784754000000, season: 25, battle: 5 },
    { startDate: 1784755800000, fightStart: 1784842200000, endDate: 1784970000000, season: 25, battle: 6 },
    { startDate: 1786527000000, fightStart: 1786786200000, endDate: 1786914000000, season: 26, battle: 1 },
    { startDate: 1786915800000, fightStart: 1787002200000, endDate: 1787130000000, season: 26, battle: 2 },
    { startDate: 1787131800000, fightStart: 1787218200000, endDate: 1787346000000, season: 26, battle: 3 },
    { startDate: 1787347800000, fightStart: 1787434200000, endDate: 1787562000000, season: 26, battle: 4 },
    { startDate: 1787563800000, fightStart: 1787650200000, endDate: 1787778000000, season: 26, battle: 5 },
    { startDate: 1787779800000, fightStart: 1787866200000, endDate: 1787994000000, season: 26, battle: 6 },
    { startDate: 1789551000000, fightStart: 1789810200000, endDate: 1789938000000, season: 27, battle: 1 },
    { startDate: 1789939800000, fightStart: 1790026200000, endDate: 1790154000000, season: 27, battle: 2 },
    { startDate: 1790155800000, fightStart: 1790242200000, endDate: 1790370000000, season: 27, battle: 3 },
    { startDate: 1790371800000, fightStart: 1790458200000, endDate: 1790586000000, season: 27, battle: 4 },
    { startDate: 1790587800000, fightStart: 1790674200000, endDate: 1790802000000, season: 27, battle: 5 },
    { startDate: 1790803800000, fightStart: 1790890200000, endDate: 1791018000000, season: 27, battle: 6 },
    { startDate: 1792575000000, fightStart: 1792834200000, endDate: 1792962000000, season: 28, battle: 1 },
    { startDate: 1792963800000, fightStart: 1793050200000, endDate: 1793178000000, season: 28, battle: 2 },
    { startDate: 1793179800000, fightStart: 1793266200000, endDate: 1793394000000, season: 28, battle: 3 },
    { startDate: 1793395800000, fightStart: 1793482200000, endDate: 1793610000000, season: 28, battle: 4 },
    { startDate: 1793611800000, fightStart: 1793698200000, endDate: 1793826000000, season: 28, battle: 5 },
    { startDate: 1793827800000, fightStart: 1793914200000, endDate: 1794042000000, season: 28, battle: 6 },
    { startDate: 1795599000000, fightStart: 1795858200000, endDate: 1795986000000, season: 29, battle: 1 },
    { startDate: 1795987800000, fightStart: 1796074200000, endDate: 1796202000000, season: 29, battle: 2 },
    { startDate: 1796203800000, fightStart: 1796290200000, endDate: 1796418000000, season: 29, battle: 3 },
    { startDate: 1796419800000, fightStart: 1796506200000, endDate: 1796634000000, season: 29, battle: 4 },
    { startDate: 1796635800000, fightStart: 1796722200000, endDate: 1796850000000, season: 29, battle: 5 },
    { startDate: 1796851800000, fightStart: 1796938200000, endDate: 1797066000000, season: 29, battle: 6 },
    { startDate: 1798623000000, fightStart: 1798882200000, endDate: 1799010000000, season: 30, battle: 1 },
    { startDate: 1799011800000, fightStart: 1799098200000, endDate: 1799226000000, season: 30, battle: 2 },
    { startDate: 1799227800000, fightStart: 1799314200000, endDate: 1799442000000, season: 30, battle: 3 },
    { startDate: 1799443800000, fightStart: 1799530200000, endDate: 1799658000000, season: 30, battle: 4 },
    { startDate: 1799659800000, fightStart: 1799746200000, endDate: 1799874000000, season: 30, battle: 5 },
    { startDate: 1799875800000, fightStart: 1799962200000, endDate: 1800090000000, season: 30, battle: 6 },
    { startDate: 1801647000000, fightStart: 1801906200000, endDate: 1802034000000, season: 31, battle: 1 },
    { startDate: 1802035800000, fightStart: 1802122200000, endDate: 1802250000000, season: 31, battle: 2 },
    { startDate: 1802251800000, fightStart: 1802338200000, endDate: 1802466000000, season: 31, battle: 3 },
    { startDate: 1802467800000, fightStart: 1802554200000, endDate: 1802682000000, season: 31, battle: 4 },
    { startDate: 1802683800000, fightStart: 1802770200000, endDate: 1802898000000, season: 31, battle: 5 },
    { startDate: 1802899800000, fightStart: 1802986200000, endDate: 1803114000000, season: 31, battle: 6 },
];