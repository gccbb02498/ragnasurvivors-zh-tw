// 主程式：由 ragna-survivors-zh-tw.user.js 每次開遊戲時抓取執行，改這個檔就是熱更
// 原理：在遊戲載入任何模組前插入 import map，把原本的 i18n 模組導向改過的版本
// 需要：竄改猴設定的 Content Script API 選「UserScripts API Dynamic」並儲存
(() => {
  // ===== 翻譯設定 =====

  // 字典：LemonPP-tr/ragnasurvivors-zh-tw 的 dict.json（英文原文 → 中文）
  // 每次都抓最新版，只當資料讀取
  const DICT_URL = 'https://raw.githubusercontent.com/LemonPP-tr/ragnasurvivors-zh-tw/main/dict.json';
  // 新格式（依官方分類）。有這個檔就覆蓋在上面那份之上，沒有就略過
  const DICT_V2_URL = DICT_URL.replace('dict.json', 'dict.v2.json');

  // 想改掉字典裡的翻譯時填這裡，會蓋過字典
  const KEYS = { // en-*.js 的 key → 中文
    'login.f.pwPh': '8 個字元以上',
  };
  const UI = { // 葡萄牙文原文 → 中文
    // 官方的短句型「Selar {0}」會搶先比中整句，補一條更長的讓它贏
    'Selar põe {0} de Tributo no fruto: ele volta travado em todo Ritual seu por {1}, até você levar.':
      '封存會把 {0} 貢品放進果實：它會在你每次儀式中以鎖定狀態回來，需付 {1}，直到你拿走它。',
  };
  const MOBS = {}; // 怪物 id → 中文（字典沒收的填這裡，id 見 mobs-untranslated.json）

  // ===== 預先內嵌的遊戲資料（取自 chars-*.js，遊戲改版後要重新產生） =====
  const MOB_NAMES = {"poring":"Poring","lunatic":"Lunatic","fabre":"Fabre","pupa":"Pupa","drops":"Drops","chonchon":"Chonchon","poporing":"Poporing","eclipse_mini":"Eclipse","toad_mini":"Toad","dragon_fly_mini":"Dragon Fly","vocal_mini":"Vocal","mastering_mvp":"Mastering","thief_bug_egg":"Thief Bug Egg","thief_bug":"Thief Bug","tarou":"Tarou","farmiliar":"Familiar","plankton":"Plankton","thief_bug_":"Thief Bug Female","spore":"Spore","thief_bug___mini":"Thief Bug Male","cramp_mini":"Cramp","drainliar_mini":"Drainliar","ghostring_mini":"Ghostring","golden_bug_mvp":"Golden Thief Bug","wilow":"Willow","rocker":"Rocker","smokie":"Smokie","hornet":"Hornet","poison_spore":"Poison Spore","vagabond_wolf_mini":"Vagabond Wolf","greatest_general_mini":"Greatest General","bigfoot_mini":"Bigfoot","angeling_mini":"Angeling","eddga_mvp":"Eddga","zombie":"Zombie","skeleton":"Skeleton","archer_skeleton":"Archer Skeleton","soldier_skeleton":"Soldier Skeleton","sohee":"Sohee","munak_mini":"Munak","horong_mini":"Horong","nine_tail_mini":"Nine Tail","moonlight_mvp":"Moonlight Flower","kukre":"Kukre","hydra":"Hydra","marina":"Marina","vadon":"Vadon","cornutus":"Cornutus","marse":"Marse","obeaune_mini":"Obeaune","marc_mini":"Marc","sword_fish_mini":"Swordfish","deviace_mini":"Deviace","drake_mvp":"Drake","worm_tail":"Wormtail","snake":"Boa","wolf":"Wolf","deviling_mini":"Deviling","angeling_mvp":"Angeling","creamy":"Creamy","mandragora":"Mandragora","yoyo":"Yoyo","choco":"Choco","mastering_mini":"Mastering","eggyra":"Eggyra","elder_wilow":"Elder Willow","horn":"Horn","bigfoot":"Bigfoot","dokebi_mini":"Dokebi","dragon_tail_mini":"Dragon Tail","orc_baby":"Orc Baby","ork_warrior":"Orc Warrior","orc_lady":"Orc Lady","goblin_1":"Goblin","kobold_1":"Kobold","orc_archer":"Orc Archer","high_orc":"High Orc","rotar_zairo_mini":"Rotar Zairo","goblin_leader_mini":"Goblin Leader","kobold_leader_mini":"Kobold Leader","orc_lord_mvp":"Orc Lord","orc_zombie":"Orc Zombie","drainliar":"Drainliar","orc_skeleton":"Orc Skeleton","zenorc":"Zenorc","high_orc_mini":"High Orc","orc_lord_mini":"Orc Lord","ork_hero_mvp":"Orc Hero","munak":"Munak","whisper_":"Whisper","bon_gun":"Bongun","whisper_boss_mini":"Giant Whisper","skeleton_general_mini":"Skeleton General","cat_o_nine_tail_mini":"Cat o' Nine Tails","sword_fish":"Swordfish","phen":"Phen","marc":"Marc","obeaune":"Obeaune","strouf":"Strouf","merman":"Merman","kapha_mini":"Kapha","merman_mini":"Merman","alligator":"Alligator","pest":"Pest","galapago":"Galapago","fur_seal":"Seal","see_otter":"Sea Otter","mobster":"Mobster","anolian":"Anolian","mutant_dragon_mini":"Mutant Dragonoid","medusa_mini":"Medusa","stalactic_golem_mini":"Stalactic Golem","anolian_mini":"Anolian","matyr":"Matyr","marduk":"Marduk","requiem":"Requiem","side_winder":"Side Winder","minorous":"Minorous","mimic":"Mimic","pasana":"Pasana","isis_mini":"Isis","ancient_mummy_mini":"Ancient Mummy","anubis_mini":"Anubis","pharaoh_mvp":"Pharaoh","carat":"Carat","raydric_archer":"Raydric Archer","raydric":"Raydric","dark_frame":"Dark Frame","rideword":"Rideword","wander_man":"Wanderer","khalitzburg":"Khalitzburg","tirfing_mini":"Ogretooth","mysteltainn_mini":"Mysteltainn","knight_of_abyss_mini":"Abysmal Knight","bloody_knight_mini":"Bloody Knight","dark_lord_mvp":"Dark Lord","lude":"Lude","quve":"Quve","hylozoist":"Heirozoist","disguise":"Disguise","gibbet":"Gibbet","dullahan":"Dullahan","bloody_murderer":"Bloody Murderer","executioner_mini":"Executioner","loli_ruri_mini":"Loli Ruri","dark_priest_mini":"Dark Priest","lord_of_death_mvp":"Lord of the Dead","novus":"Novus","novus_":"Novus","ancient_mimic":"Ancient Mimic","ferus_":"Ferus","ferus":"Ferus","acidus_":"Acidus","acidus":"Acidus","ferus_mini":"Ferus","acidus_mini":"Acidus","hydro_mini":"Hydrolancer","detale_mvp":"Detardeurus","venatu_1":"Venatu","venatu_4":"Venatu","venatu_3":"Venatu","venatu_2":"Venatu","dimik_1":"Dimik","dimik_3":"Dimik","archdam":"Archdam","apocalips_mini":"Apocalypse","dimik_4_mini":"Dimik","dimik_2_mini":"Dimik","apocalips_h_mvp":"Vesper","frus":"Frus","skogul":"Skogul","skeggiold_mini":"Skeggiold","skeggiold__mini":"Skeggiold","g_randgris_mini":"Valkyrie","randgris_mvp":"Valkyrie Randgris","gryphon_mini":"Gryphon","owl_baron_mini":"Owl Baron","dark_illusion_mini":"Dark Illusion","garm_mini":"Hatii","baphomet_mvp":"Baphomet","deathword":"Death Word","solace":"Lady Solace","retribution":"Baroness of Retribution","shelter":"Mistress of Shelter","observation":"Dame of Sentinel","magmaring":"Magmaring","knocker":"Knocker","kaho":"Kaho","imp":"Fire Imp","lava_golem":"Lava Golem","kasa":"Kasa","salamander":"Salamander","byorgue_mini":"Byorgue","lava_golem_mini":"Lava Golem","kasa_mini":"Kasa","salamander_mini":"Salamander","ifrit_mvp":"Ifrit","morroc_mvp":"Satan Morroc","beelzebub_mvp":"Beelzebub","nh_ygnizem":"Templária Corrompida","nh_whikebain":"Arruaceira Corrompida","nh_armaia":"Alquimista Corrompida","nh_erend":"Monge Corrompido","nh_kavac":"Bardo Corrompido","nh_rawrel":"Sábio Corrompido","nh_bone_ferus":"Ferus de Ossos","nh_bone_acidus":"Acidus de Ossos","nh_raiz_nucleo":"Raiz do Núcleo","nh_seyren":"Seyren Corrompido","nh_eremes":"Eremes Corrompido","nh_harword":"Howard Corrompido","nh_magaleta":"Margaretha Corrompida","nh_shecil":"Cecil Corrompida","nh_katrinn":"Kathryne Corrompida","nh_p_amdarais":"Fantasma de Amdarais","nh_b_ygnizem":"Egnigem Cenia, a Primeira Cobaia","nh_amdarais":"Amdarais, o Cavaleiro Caído","nh_muspellskoll":"Muspellskoll, o Cão do Ninho","nh_c_amdarais":"Espectro de Amdarais","nh_h_seyren":"Lorde Seyren Corrompido","nh_h_eremes":"Algoz Eremes Corrompido","nh_h_harword":"Mestre-Ferreiro Howard Corrompido","nh_h_magaleta":"Sumo Sacerdotisa Margaretha Corrompida","nh_h_shecil":"Atiradora Cecil Corrompida","nh_h_katrinn":"Arquimaga Kathryne Corrompida","nh_bone_detale_mvp":"Detardeurus Esquelético","nh_osso":"Núcleo Pulsante","nh_draco":"Draco","nh_ovo_draco":"Ovo de Draco","nh_ovo":"Ovo de Dragão","nh_ferus_p":"Ferus Púrpura","nh_acidus_b":"Acidus Negro","nh_acidus_s":"Acidus Prateado","nh_hydro":"Hydrolancer, o Guardião da Ninhada","guide_of_dead_mvp":"Guide of the Dead","bm_magmaring":"Magmaring","bm_imp":"Imp","bm_kaho":"Kaho","bm_blazer":"Blazer","bm_explosion":"Explosion","bm_heater":"Heater","bm_lava_golem":"Lava Golem","bm_salamander":"Salamander","bm_kasa":"Kasa","bm_siroma":"Siroma","bm_snowier":"Snowier","bm_freezer":"Freezer","bm_gazeti":"Gazeti","bm_aqua_elemental":"Aqua Elemental","bm_ice_titan":"Ice Titan","bm_harpy":"Harpy","bm_wind_ghost":"Wind Ghost","bm_dragon_tail":"Dragon Tail","bm_roween":"Roween","bm_gargoyle":"Gargoyle","bm_joker":"Joker","bm_sandman":"Sandman","bm_hode":"Hode","bm_obsidian":"Obsidian","bm_pitman":"Pitman","bm_knocker":"Knocker","bm_ferus":"Ferus","bm_ordre":"Ordre","bm_licheni":"Licheni","bm_dio_anemos":"Dio Anemos","bm_faymont":"Faymont","bm_fenrir":"Fenrir","stormy_knight_mvp":"Stormy Knight","thanatos_mvp":"Memory of Thanatos","gloomundernight_mvp":"Gloom Under Night","ktullanux_mvp":"Ktullanux","kiel_mvp":"Kiel D-01","fallingbishop_mvp":"Fallen Bishop Hibram","tao_gunka_mvp":"Tao Gunka","lady_tanee_mvp":"Lady Tanee","steel_chonchon":"Steel Chonchon","scorpion":"Scorpion","hode":"Hode","magnolia":"Magnolia","frilldora":"Frilldora","hode_mini":"Hode","frilldora_mini":"Frilldora","scorpion_mini":"Scorpion","phreeoni_mvp":"Phreeoni","morocc_1":"Incarnation of Morocc","morocc_2":"Incarnation of Morocc","morocc_3":"Incarnation of Morocc","morocc_4":"Incarnation of Morocc","morocc_1_mini":"Incarnation of Morocc","morocc_2_mini":"Incarnation of Morocc","morocc_3_mini":"Incarnation of Morocc","morocc_4_mini":"Incarnation of Morocc","morroc_ferido_mvp":"Wounded Morocc","shecil":"Cecil Damon","harword":"Howard Alt-Eisen","eremes":"Eremes Guile","magaleta":"Margaretha Sorin","seyren":"Seyren Windsor","katrinn":"Kathryne Keyron","seyren_mini":"Seyren Windsor","eremes_mini":"Eremes Guile","magaleta_mini":"Margaretha Sorin","katrinn_mini":"Kathryne Keyron","lk_seyren_mvp":"Lord Knight Seyren","ac_eremes_mvp":"Assassin Cross Eremes","ws_howard_mvp":"Whitesmith Howard","hp_margaretha_mvp":"High Priest Margaretha","sn_cecil_mvp":"Sniper Cecil","hw_kathryne_mvp":"High Wizard Kathryne","stapo":"Stapo","roween":"Roween","wild_rose":"Wild Rose","galion":"Galion","roween_mini":"Roween","wild_rose_mini":"Wild Rose","galion_mini":"Galion","atroce_mvp":"Atroce"}; // id → 名字
  const CHAR_TEXTS = ["+1 nota a cada Luz Divina.","+1 salto.","+2 saltos.","+25% Tribute on everything","+3 saltos.","A Fenrir deixou a capa.","A cape the Fenrir leaves to whoever wins the Battle of Magic. The arena's spells still run through its lining. Damage +5%, Max HP +5%, Flee +10, MDEF +6 and -10% damage from boss skills. Adventure Backpack: +1 slot in every run and a 25% chance, each run, to open 1 more (+2 in total). Unique: only 1 per account. Bound: cannot be traded. Dropped by the Fenrir in the Battle of Magic (2% to 5%, by rank) and guaranteed on the 30th run.","Abracadabra","Adrenalina Pura","Afanar","Agilidade","Ajuste","Algoz","Alma","Alquimista","Amistr","Amplificar Poder","Ampulheta Veloz","Anel","Anel Dourado","Angel","Angeling Minimi","Angelus","Anjo atento","Apoio","Arcanjo","Arcano","Arcebispo","Arch Bishop","Arena of Magic Cape","Arma","Armadilha Claymore","Armadilha Congelante","Armadilha Explosiva","Armadilha Imobilizadora","Armadura","Armadura pesada","Armas","Arqueiro","Arquimago","Arremessa 2 machados.","Arremessar Esfera","Arremessar Fuuma","Arremessar Kunai","Arremessar Moeda","Arremessar Moedas","Arremessar Pedra","Arremessar Shuriken","Arremesso Brutal","Arruaceiro","Asas Ensanguentadas","Asas Malignas Voadoras","Asas Radiantes","Assassin Cross","Assobio","Ataque Duplo","Ataque Espalhado","Ataque Espiritual","Ataque Surpresa","Ataque Total","Ataque: 180","Ataque: 200","Ataque: 240","Ataque: 395","Ataque: Arco","Aumentar Agilidade","Aura","Aura 99 Rosa","Aura Esverdeada","Aura Invernal","Aura Venenosa","Azul","Baixo","Bandana Curativa","Bardo","Betaring","Bigorna Trovejante","Bis","Bochechas Coradas","Boina Alada Branca","Boina Alada Dourada","Boina Alada Dourada Brilhante","Boina Selvagem Branca","Bombinha","Book","Bow","Brasa Viva","Brisa Suave","Brute","Bruxo","Buraco Negro","Cabeleira Anos 70","Cachecol Celestial","Caixa B · Visual Celestial","Caixa Beta Tester","Caixa C · Visual Sombrio","Caixa Cracknarok","Caixa D · Visual Noturno","Caixa E · Asas Celestiais","Caixa F · Asas Encantadas","Caixa Twitch","Cambalhota","Caminho Elemental","Capa","Carmesim","Cartola Adocicada","Cartola Fantasma","Cartorta","Cavaleiro","Champion","Chefe Supremo","Chicotada","Chifres Majestosos Malignos","Chifres Vilanescos","Chocadeira","Chute Descendente","Chute Tornado","Chute Voador","Cigana","Close 5 Rifts on West maps","Close a Rift on a Map 6 or higher","Close another on a Map 11 or higher","Close the Rifts of the West the right way and I will teach you to profit from them.","Clown","Cometa Flamejante","Companheiro","Comum","Contagion rises 25% slower","Contra-Ataque","Contra-Veneno","Copa Larga","Copista","Coral","Corpo Fechado","Corrente","Corrida","Corrupted Map","Corrupted monsters have a 2% chance to drop a Surtr's Ember","Corruption","Corruption Point","Corruption Points","Corte Nebuloso","Costas","Creator","Crescendo","Criador","Cristal Glacial","Cruz Divina","Cruz Sagrada","Cura Natural","Curar","Currency","Dagger","Dark","Deep Roots","Defeat the Ritual MVP on a Map 6 or higher","Demihuman","Demon","Desarmar","Descanso","Desconto","Desordeiro","Desperado","Despojar","Destreza","Disparo","Disparo Perfurante","Doge Fofinho","Double Fruit","Dourada","Dragon","Earth","Eco","Eco fantasma","Efeito: Aura Carmesim","Efeito: Aura Dourada","Efeito: Borboletas","Efeito: Soninho","Elo Sombrio","Elunium","Elunium Enriquecido","Emveretarcon","Encantar Arma","Encanto","Enter","Envenenar","Envenenar Arma","Erguer Esqueletos","Erudito","Escape","Esconderijo","Escudo","Escudo Bumerangue","Escudo Refletor","Escudo sagrado","Esfinge","Espadachim","Esquivo","Etc","Expandido","Expulsar Mortos-Vivos","Expurgo","Extra Pact","Faixa preta","Falcoeiro","Falta zeny","Faltam materiais","Fantasma","Fantasmas Sussurrantes","Febre Domada","Fechar outra num Mapa 11 ou mais","Feiticeiro","Fenda Primordial","Ferreiro","Filir","Finish a Rift with Contagion at 80 or more","Fire","Fish","Flecha Medular","Fogo","Fogo Grego","Forja","Formless","Fracon","Fruto Duplo","Full Orchard","Furtividade","Furtivo","Galho Generoso","Gather 1,500 Tribute in a single Ritual","Gatling","Gato Ragdoll","Gatuno","General Esqueleto","Generous Branch","Geneticist","Ghost","Golem","Golpe Fantasma","Golpe Final","Golpe Fulminante","Grafite","Grande Cruz","Grenade","Grifo","Guillotine Cross","Gypsy","Heart of the Rift","Help the Tree grow inside the Atlas and it will bear more fruit in every Ritual of the South.","High Priest","High Wizard","Hode Desert","Holy","Hungry Chest","Huuma","Imagem Espelhada","Impacto Explosivo","Impacto Oculto","Impositio Manus","Insect","Instrumento","Invocar Esfera Espiritual","Julgamento Divino","Juperos Ruins","Juros","Justiceiro","Kamaitachi","Katar","Kihop","Knuckle","Kyrie Eleison","Laboratory 3","Laranja","Large","Lex Aeterna","Lif","Ligeiro","Lighthalzen Field","Living Ember","Livro Encantado Azul","Livro Encantado Vermelho","Lord Knight","Lord of Vermilion","Lorde","Luz Divina","Mace","Machado Profano","Magia ampliada","Magia proibida","Magnificat","Magnus Exorcismus","Mago","Mais dano corpo a corpo.","Malandragem","Mammonita","Mapa Comum","Mapa Raro","Marca Sombria","Materiais","Mechanic","Meditatio","Medium","Meio","Menestrel","Mente arcana","Mercador","Mesh","Mesh: drawMode argument has been removed, use geometry.topology instead","Mestre","Mestre-Ferreiro","Minas Terrestres","Minstrel","Module","Moeda Cantante","Moedas","Monge","Montaria Peco Peco","Morroc Crater","Morroc Incarnations","Morto-vivo","Musa","Musical","Mysteltainn Flutuante","Necromante","Negra","Neutral","Neutro","Nevasca","Ninja","Ninjutsu","Ninjutsu dominado","Nota marcada","Nova Congelante","Nove-Caudas Branca","Ocultista","Odalisca","Olho frio","Olhos Furiosos","Olhos Macabros","Olhos dourados piscando.","Onda","Open a Corrupted Chest during the Outbreak (Contagion 100)","Orc","Oridecon","Oridecon Enriquecido","Ossos Explosivos","Outra classe","Ovo Pintado","Pacto Extra","Paladin","Paladino","Palco","Panda Companheiro","Passo Fantasma","Passo Sombrio","Passo leve","Passos leves","Pedra desconhecida","Pedras","Pedras nos Mapas","Pele Grossa","Pele grossa","Pele temperada","Pequeno Pinguim","Perfurar","Pesquisa Elemental","Piada Gelada","Piscadela","Pistoleiro","Plant","Poeira","Poison","Pomar Cheio","Poring Dourado","Poring Natalino Brilhante","Posturas","Preservar","Primeiros Socorros","Primordial Rift","Professor","Provocar","Pupilas Azuis Piscantes","Pupilas Douradas","Rachel Fields","Ragna Points","Raio Sombrio","Rajada Congelante","Ranger","Rapto","Raro","Rastreador","Rastreamento","Rastro Sagrado","Rei Minimi","Relic","Renegado","Reroll Token","Resistente","Revolver","Ricochete","Rifle","Rift Prophet","Ritmo Selvagem","Rodopio","Rolagem","Rosa","Royal Guard","Runa Ricocheteante","Rune Knight","Sabedoria","Sacerdote","Sagrado","Salto Encantador","Salto Taekwon","Salto e Rajada","Seal an item in the fruit shop and finish paying for it","Sentinela","Shadow Chaser","Shotgun","Shura","Sister Tree","Small","Sniper","Socos","Sombra","Sorcerer","Sorte","Staff","Stalker","Suffragium","Sumo Sacerdote","Super Aprendiz","Superar Limites","Superfaturar","Sura","Swift Hourglass","Taekwon","Tamed Fever","Tanque corpo a corpo. Golpe Fulminante, Impacto Explosivo, Provocar e Vigor.","Tapa-Olho Floreado","Teleguiada","Teleporte Glacial","Terra","The Heart of the Rift: the node next to the Sanctuary, on a Map 13 or higher","The Lucky Orc's betting token, with little golden horns. At a Fortune Chest, spins the Wheel of Fortune again and swaps the prize you have not taken yet. Very rare. Trades only at the Exchange.","The Mother Root Ritual: the node next to the Sanctuary, on a Map 13 or higher","The Nest's Corruption found its way into the memories. It does not ask permission: it collects.","The Voice of the Rift","The sap of the Crimson Tree runs through these memories, traveler. I feel it in every scroll you burn in the Crystal.","Thick Skin","Tiara Estelar","Tipo: Arco","Tipo: Cajado","Tipo: Katar","Tiro Perfurante","Tocaia","Todo espadachim aprende primeiro a segurar a espada. Eu ensino primeiro a fazer a espada cantar.","Topo","Toque Sombrio","Treinamento Ninja","Troca","Trovador","Tudo","Undead","VIP 1 dia","VIP 15 dias","VIP 30 dias","Vampiro","Vanilmirth","Vendaval","Veneno","Vento","Vigor","Visor Futurista","Visual 3ª Classe","Visual Trans","Vitalidade","Voz forte","Warlock","Water","Whip","Whitesmith","Wide Canopy","Win 5 Rituals on South maps","Win a Ritual on a Map 11 or higher","Wind","WorkerGlobalScope","WorkerManager has been reset before completion"];

  // 寫在主程式裡、帶英文名的活動道具
  const EVENT_NAMES = ["Album Raffle","Antonio","Arena of Magic Cape","Beelzebub's Broken Crown","Big Luck Raffle","Blessing Raffle","Cartographer's Stele","Chalice of the Lord of Flies","Christmas Cookie","Christmas Gift","Christmas Goblin","Christmas Jakk","Christmas Lunatic","Christmas Orc","Christmas Stocking","Crimson Soul Lantern","Crimson Tree Seed","Crimson Whirl Scythes","Enriched Raffle","Eternal Memory Ring","Eternity Fragment","Gift Stealing Raccoon","Guide of the Dead's Mask","Hideout Raffle","Hode Desert","Horde Stele","Hourglass Raffle","Ifrit's Eternal Ember","Juperos Ruins","King's Stele","Laboratory 3","Lighthalzen Field","Memory Candle","Morroc Crater","Morroc Incarnations","Morroc's Black Sand","Rachel Fields","Rare {a} and {b} Stele","Reroll Token","Rift Stele","Rosary of Souls","Shard of Morroc's Heart","Sleipnir, Odin's Steed","Socks Stealing Raccoon","Strong Stone Raffle","Swift Hourglass","Token Raffle","Tower Key","Tower Raffle","Treasure Stele","Tree Stele"];

  // 掉落通知括號裡的稀有度，用前三個字母對（Raro／Rara 同一個）
  const RARITY = { Com: '普通', Rar: '稀有', Épi: '史詩', Len: '傳說' };

  // ===== 套用翻譯 =====

  // 葡文直翻中文語意容易走樣，只接受「遊戲官方英文 → 中文」；看起來是葡文的字串略過
  const isPortuguese = (text) => /[ãõçáéíóúâêôàÃÕÇÁÉÍÓÚÂÊÔÀ]|(^|\s)(de|do|da|dos|das|em|no|na|com|sem|para|por|um|uma|que|os|as|ao|você|seu|sua)(\s|$)|(ado|ada|ido|ida)s?\b.*\bCorrompid|Corrompid/i.test(text);

  localStorage.setItem('ragna-survivors:lang', 'en');

  // 佔位符和 HTML 標籤要跟原文完全相同才採用，避免版面壞掉或被塞入多餘標籤
  const marks = (text) => (text.match(/\{\w*\}|<[^>]*>?/g) ?? []).sort().join();

  let dict = {};
  const zh = (text) => {
    const out = Object.hasOwn(dict, text) ? dict[text] : null;
    return typeof out === 'string' && marks(out) === marks(text) ? out : text;
  };
  const walk = (node) => {
    if (!node || typeof node !== 'object') return;
    for (const [key, value] of Object.entries(node)) {
      if (typeof value === 'string') node[key] = zh(value);
      else walk(value);
    }
  };

  // 先抓最新版；抓不到才用上次存下來的。missing：檔案不存在時回傳的內容
  let loadedDict = null;
  let loadedDictV2 = null;
  const download = async (url, missing) => {
    const cache = await caches.open('zh-dict').catch(() => null);
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
      if (res.status === 404 && missing !== undefined) {
        await cache?.delete(url).catch(() => {});
        return missing;
      }
      if (!res.ok) throw new Error(`字典下載失敗 ${res.status}`);
      await cache?.put(url, res.clone()).catch(() => {});
      return res.text();
    } catch (e) {
      const old = await cache?.match(url);
      if (old) {
        console.warn('[zh] 改用上次下載的字典', e);
        return old.text();
      }
      if (missing !== undefined) return missing;
      throw e;
    }
  };

  // 新格式 { _format: 2, 分類…: { key: { en 或 name, zh } } } → 原文 → 中文
  const flatten = (json) => {
    const own = {};
    const visit = (node, key) => {
      if (!node || typeof node !== 'object') return;
      if (typeof node.zh === 'string') {
        const source = node.en ?? node.name ?? key;
        if (node.zh && !Object.hasOwn(own, source)) own[source] = node.zh;
        return;
      }
      for (const [k, v] of Object.entries(node)) visit(v, k);
    };
    for (const [k, v] of Object.entries(json)) if (!k.startsWith('_')) visit(v, k);
    return own;
  };

  let hardcoded = []; // 新格式裡寫死在程式中的原文
  const loadDict = async () => {
    const [oldText, newText] = await Promise.all([
      download(DICT_URL).catch((e) => e),
      download(DICT_V2_URL, ''),
    ]);
    loadedDictV2 = newText;
    let base = {};
    if (typeof oldText === 'string') {
      loadedDict = oldText;
      const json = JSON.parse(oldText);
      base = json._format === 2 ? flatten(json) : json;
    } else if (!newText) throw oldText;
    if (!newText) return base;
    try {
      const json = JSON.parse(newText);
      if (json._format !== 2) throw new Error('缺少 "_format": 2');
      hardcoded = Object.keys(json.hardcoded ?? {});
      return { ...base, ...flatten(json) };
    } catch (e) {
      console.warn('[zh] dict.v2.json 格式錯誤，只用舊字典', e);
      return base;
    }
  };

  let itemNames = [];
  const ready = Promise.all([
    loadDict().then(
      (data) => { dict = data; },
      (e) => console.warn('[zh] 字典載入失敗，維持英文', e),
    ),
    // 道具英文名：通知裡會把它塞進中文句子
    fetch('/i18n/en/items.json', { signal: AbortSignal.timeout(15000) }).then((r) => r.json()).then(
      (json) => { itemNames = Object.values(json).map((item) => item.n).filter(Boolean); },
      (e) => console.warn('[zh] 道具名清單載入失敗', e),
    ),
  ]);

  const mobZh = new Map(); // 英文怪物名 → 中文
  let mobPattern = null;
  const buildMobPattern = () => {
    for (const [id, name] of Object.entries(MOB_NAMES)) {
      const out = MOBS[id] ?? zh(name);
      if (!isPortuguese(name) && /[\u4e00-\u9fff]/.test(out)) mobZh.set(name, out);
    }
    for (const name of [...itemNames, ...EVENT_NAMES]) {
      const out = zh(name);
      if (/[\u4e00-\u9fff]/.test(out) && !mobZh.has(name)) mobZh.set(name, out);
    }
    // 長名字排前面，避免「Thief Bug」蓋掉「Thief Bug Egg」
    const names = [...mobZh.keys()].sort((a, b) => b.length - a.length)
      .map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    // 前後緊鄰其他英文單字時不換，避免只翻到名字的一半
    if (names.length) mobPattern = new RegExp(`(?<!(?<![0-9]\\s?)[A-Za-z]['-]?\\s?)(?:${names.join('|')})(?!['-]?\\s?[A-Za-z])`, 'g');
  };

  // 給改過的 i18n 模組呼叫
  window.__zh = {
    ready,
    // 介面 key、職業技能、介面字串
    apply(en, data, ui) {
      buildMobPattern();
      for (const mod of [en, data, ui]) walk(mod?.default);
      if (ui) {
        // 怪物、道具、活動道具名放進官方對照表，佔位符代入時官方就會查到
        for (const [name, out] of mobZh) {
          if (!Object.hasOwn(ui.default, name)) ui.default[name] = out;
        }
      }
      if (en) Object.assign(en.default, KEYS);
      if (ui) {
        // 只加到翻譯表（顯示時替換），不改遊戲資料本身
        for (const text of CHAR_TEXTS) {
          if (Object.hasOwn(ui.default, text) || isPortuguese(text)) continue;
          const out = zh(text);
          if (/[\u4e00-\u9fff]/.test(out)) ui.default[text] = out;
        }
        for (const [id, name] of Object.entries(MOB_NAMES)) {
          // 官方有英文的名字上面已經處理過
          const out = MOBS[id] ?? (Object.hasOwn(ui.default, name) || isPortuguese(name) ? name : zh(name));
          if (/[\u4e00-\u9fff]/.test(out)) ui.default[name] = out;
        }
        // 米米字典裡葡文直接對中文的整句。官方有英文的句子上面已處理，這裡不覆蓋
        // 只收有空格的句子，避免單一單字撞到玩家名
        for (const text of Object.keys(dict)) {
          if (!text.includes(' ') || Object.hasOwn(ui.default, text)) continue;
          if (/[\u4e00-\u9fff]/.test(text) || !isPortuguese(text)) continue;
          const out = zh(text);
          if (/[\u4e00-\u9fff]/.test(out)) ui.default[text] = out;
        }
        for (const text of hardcoded) {
          const out = zh(text);
          if (out !== text && !Object.hasOwn(ui.default, text)) ui.default[text] = out;
        }
        Object.assign(ui.default, UI);
      }
    },
    // 中文句子裡夾著沒翻的怪物名或道具名（例如「對 Poring 傷害」），逐一換掉
    mobsInside(text) {
      if (!mobPattern || !/[\u4e00-\u9fff]/.test(text)) return null;
      const out = text.replace(mobPattern, (name) => mobZh.get(name))
        .replace(/\((Comum|Rar[oa]|Épic[oa]|Lendári[oa])\)/g, (all, word) => `(${RARITY[word.slice(0, 3)]})`);
      return out === text ? null : out;
    },
    // 「2x 道具名」這種拼出來的字，拆開查道具名
    counted(text) {
      if (!/^\d+\s?[x×]\s/.test(text)) return null;
      const out = text.split(/(\s*[,、]\s*)/).map((part) => {
        const hit = /^(\d+\s?[x×]\s)?(.+)$/.exec(part);
        return hit ? (hit[1] ?? '') + zh(hit[2]) : part;
      }).join('');
      return out === text ? null : out;
    },
    // 道具名稱與說明
    async items(json) {
      await ready;
      walk(json);
      return json;
    },
  };

  // ===== 更新提醒 =====

  const RUNTIME_URL = 'https://raw.githubusercontent.com/gccbb02498/ragnasurvivors-zh-tw/main/runtime.js';
  const CHECK_EVERY = 10 * 60 * 1000;
  const loadedRuntime = localStorage.getItem('zh-runtime'); // 載入器剛執行的內容
  const latest = async (url) => {
    // no-cache：向伺服器確認有沒有變，沒變就沿用瀏覽器快取
    const res = await fetch(url, { cache: 'no-cache', signal: AbortSignal.timeout(20000) });
    if (!res.ok) throw new Error(`${url} ${res.status}`);
    return res.text();
  };
  const gameEntry = (html) => html.match(/\/assets\/index-[\w-]+\.js/)?.[0];
  let loadedGame = null;

  const notify = (what) => {
    if (document.getElementById('zh-update') || !document.body) return;
    const box = document.createElement('div');
    box.id = 'zh-update';
    box.setAttribute('data-notr', '');
    box.style.cssText = 'position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:2147483647;display:flex;gap:10px;align-items:center;padding:10px 14px;background:#2b2140;color:#fff;border:1px solid #b79ced;border-radius:10px;font:14px sans-serif;white-space:nowrap';
    const label = document.createElement('span');
    label.textContent = `${what}有更新`;
    const reload = document.createElement('button');
    reload.textContent = '重新載入';
    reload.onclick = () => location.reload();
    const later = document.createElement('button');
    later.textContent = '稍後';
    later.onclick = () => box.remove();
    for (const b of [reload, later]) b.style.cssText = 'padding:4px 10px;border:0;border-radius:6px;cursor:pointer';
    box.append(label, reload, later);
    document.body.appendChild(box);
  };

  let checkedAt = Date.now();
  const checkUpdate = async () => {
    checkedAt = Date.now();
    const changed = [];
    const check = async (label, url, read, before) => {
      try {
        if (before && read(await latest(url)) !== before) changed.push(label);
      } catch (e) { /* 這次查不到就下次再查 */ }
    };
    await Promise.all([
      check('翻譯', DICT_URL, (t) => t, loadedDict),
      // 原本沒有這個檔時記成 'none'，之後出現也會提醒
      check('翻譯', DICT_V2_URL, (t) => t, loadedDictV2 === '' ? 'none' : loadedDictV2),
      check('中文化腳本', RUNTIME_URL, (t) => t, loadedRuntime),
      check('遊戲', '/', gameEntry, loadedGame),
    ]);
    if (changed.length) notify([...new Set(changed)].join('、'));
  };
  // 記下開遊戲當下的版本
  latest('/').then((html) => { loadedGame = gameEntry(html); }).catch(() => {});
  setInterval(checkUpdate, CHECK_EVERY);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && Date.now() - checkedAt > CHECK_EVERY) checkUpdate();
  });
  window.__zh.checkUpdate = checkUpdate;

  const fail = (reason) => {
    window.__i18nHook = reason;
    console.warn('[zh] 攔截失敗，遊戲維持原版：', reason);
  };

  const read = (url) => {
    const xhr = new XMLHttpRequest();
    xhr.open('GET', url, false); // 必須同步，晚一步遊戲就載入原版了
    xhr.send();
    if (xhr.status !== 200) throw new Error(`${url} ${xhr.status}`);
    return xhr.responseText;
  };

  const patch = (source, find, replace) => {
    if (!source.includes(find)) throw new Error(`找不到要改的位置: ${find}`);
    return source.replace(find, replace);
  };

  try {
    // 從首頁找目前的檔名，雜湊變了也能用
    const path = read('/').match(/\/assets\/i18n-[\w-]+\.js/)[0];
    let code = read(path);
    code = code.replaceAll('"./', `"${location.origin}/assets/`);
    // 翻譯檔載入完、遊戲套用之前，先換成中文
    code = patch(code, 'ce[u]?.().catch(()=>{})]);', 'ce[u]?.().catch(()=>{}),window.__zh.ready]);window.__zh.apply(e,t,o);');
    // 通知裡的「數量 + 道具名」
    code = patch(code, 'function p(e){if(!v||!e||!P.test(e))return e;', 'function p(e){if(!v||!e||!P.test(e))return e;const zq=window.__zh.counted(e);if(zq!==null)return zq;const zo=zp(e);return window.__zh.mobsInside(zo)??zo}function zp(e){if(!v||!e||!P.test(e))return e;');
    // 道具檔抓回來之後換成中文
    code = patch(code, '.then(e=>e.ok?e.json():null)', '.then(e=>e.ok?e.json():null).then(j=>window.__zh.items(j))');

    const map = document.createElement('script');
    map.type = 'importmap';
    map.textContent = JSON.stringify({
      imports: { [location.origin + path]: URL.createObjectURL(new Blob([code], { type: 'text/javascript' })) },
    });
    const insert = () => {
      // 遊戲主程式已經在頁面上，代表注入太晚，import map 不會生效
      if (document.querySelector('script[type=module][src]')) return fail('注入太晚');
      (document.head || document.documentElement).appendChild(map);
      window.__i18nHook = 'ok';

    // Double XP 時段：遊戲給的是巴西利亞時間（UTC−3），改成這台電腦的時區
    const localTimes = () => {
      const now = new Date();
      const shift = 180 - now.getTimezoneOffset(); // 當地比巴西利亞快幾分鐘
      if (!shift) return;
      const two = (n) => String(n).padStart(2, '0');
      const move = (h, m) => {
        const t = (((+h * 60 + +(m || 0) + shift) % 1440) + 1440) % 1440;
        return [two(Math.floor(t / 60)), two(t % 60)];
      };
      const utc = -now.getTimezoneOffset() / 60;
      const zone = `當地時間（UTC${utc < 0 ? '−' : '+'}${Math.abs(utc)}）`;
      const convert = () => {
        // 視窗裡的 01:00–03:00
        for (const el of document.querySelectorAll('.dxp-wins span:not([data-zh-tz])')) {
          el.setAttribute('data-zh-tz', '');
          el.textContent = el.textContent.replace(/(\d\d):(\d\d)/g, (_, h, m) => move(h, m).join(':'));
        }
        // 左側徽章的 01h-03h
        for (const el of document.querySelectorAll('#dxp-badge i:not([data-zh-tz])')) {
          if (!/\d\dh/.test(el.textContent)) continue;
          el.setAttribute('data-zh-tz', '');
          el.textContent = el.textContent.replace(/(\d\d)h(\d\d)?/g, (_, h, m) => {
            const [hh, mm] = move(h, m);
            return hh + 'h' + (mm === '00' ? '' : mm);
          });
        }
        // 說明文字的時區
        const note = document.querySelector('.dxp-card .dxp-muted');
        if (!note) return;
        for (const node of note.childNodes) {
          if (node.nodeType === 3 && /巴西利亞時間/.test(node.data)) {
            node.data = node.data.replace(/巴西利亞時間(\s*[（(]UTC[^）)]*[）)])?/, zone);
          }
        }
      };
      new MutationObserver(convert).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
    };
    if (document.documentElement) localTimes();
    else document.addEventListener('DOMContentLoaded', localTimes);

    // 右上角浮水印：半透明、不擋點擊
    const watermark = () => {
      const mark = document.createElement('div');
      mark.id = 'zh-watermark';
      mark.setAttribute('data-notr', '');
      mark.textContent = '繁中化：米米字典';
      mark.style.cssText = 'position:fixed;top:4px;right:6px;z-index:2147483646;pointer-events:none;user-select:none;opacity:.55;color:#fff;font:11px sans-serif;text-shadow:0 0 3px #000';
      document.body.appendChild(mark);
    };
    if (document.body) watermark();
    else document.addEventListener('DOMContentLoaded', watermark);
    };
    if (document.documentElement) insert();
    else {
      // 連 <html> 都還沒建立時，等它一出現就插入
      new MutationObserver((_, o) => {
        if (!document.documentElement) return;
        o.disconnect();
        insert();
      }).observe(document, { childList: true });
    }
  } catch (e) {
    fail(e.message);
  }
})();
