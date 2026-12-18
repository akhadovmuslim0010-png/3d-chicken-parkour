import { LanguageCode, LevelData } from '../types';

export interface LocalizedLevelInfo {
  name: string;
  description?: string;
}

// Complete 61 Levels localized names across languages
export const LEVEL_NAMES: Record<string, Partial<Record<LanguageCode, LocalizedLevelInfo>>> = {
  'level-1': {
    en: { name: 'Farmyard Meadow', description: 'Wooden crates, hay bales, and initial jumping practice.' },
    tr: { name: 'Çiftlik Çayırı', description: 'Ahşap kasalar, saman balyaları ve temel zıplama antrenmanı.' },
    ru: { name: 'Фермерский луг', description: 'Деревянные ящики, стога сена и базовые тренировки прыжков.' },
    de: { name: 'Bauernhof-Wiese', description: 'Holzkisten, Heuballen und Sprungtraining.' },
    fr: { name: 'Prairie de la Ferme', description: 'Caisses en bois, bottes de foin et entraînement au saut.' },
    es: { name: 'Prado de la Granja', description: 'Cajas de madera, fardos de heno y práctica de saltos.' },
  },
  'level-2': {
    en: { name: 'Sky Towers & Windmills', description: 'Rotating hazards, flying stones, and mid-air gliding parkour.' },
    tr: { name: 'Gökyüzü Kuleleri ve Değirmenler', description: 'Dönen engeller, uçan kayalar ve havada süzülme parkuru.' },
    ru: { name: 'Небесные башни и ветряки', description: 'Вращающиеся препятствия, парящие камни и планирование в воздухе.' },
    de: { name: 'Himmelstürme & Windmühlen', description: 'Rotierende Hindernisse, schwebende Felsen und Gleitflüge.' },
    fr: { name: 'Tours Célestes & Moulins', description: 'Obstacles rotatifs, pierres flottantes et vol plané.' },
    es: { name: 'Torres del Cielo y Molinos', description: 'Obstáculos giratorios, rocas flotantes y planeo aéreo.' },
  },
  'level-3': {
    en: { name: 'Volcano Rush & Fire Caverns', description: 'Fiery obstacles, exploding stones, and precise wing flapping.' },
    tr: { name: 'Lav Kanyonu & Ateş Mağaraları', description: 'Ateşli engeller, uçan lav kayaları ve hassas kanat kontrolü.' },
    ru: { name: 'Лавовый каньон и огненные пещеры', description: 'Огненные препятствия, падающие скалы и контроль взмахов.' },
    de: { name: 'Vulkan-Schlucht & Feuerhöhlen', description: 'Feurige Hindernisse, bröckelnde Felsen und Flügelschläge.' },
    fr: { name: 'Canyon Volcanique & Grottes de Feu', description: 'Obstacles ardents, roches brisées et vol précis.' },
    es: { name: 'Cañón de Lava y Cavernas de Fuego', description: 'Obstáculos llameantes, rocas colapsables y aleteos precisos.' },
  },
  'level-4': {
    en: { name: 'Crystal Glacier & Ice Peaks', description: 'Slippery ice platforms, vertical elevators, and freezing drafts.' },
    tr: { name: 'Buzul Kuleleri & Donmuş Zirveler', description: 'Kaygan buz kayaları, dikey buz asansörleri ve dondurucu kanyon.' },
    ru: { name: 'Ледяные башни и морозные вершины', description: 'Скользкий лед, вертикальные лифты и снежные каньоны.' },
    de: { name: 'Eisgletscher & Frostgipfel', description: 'Rutschige Eisflächen, vertikale Lifte und Frostklüfte.' },
    fr: { name: 'Glacier Cristallin & Pics de Glace', description: 'Plateformes de glace glissantes et ascenseurs polaires.' },
    es: { name: 'Glaciar de Cristal y Picos Helados', description: 'Superficies resbaladizas de hielo y ascensores verticales.' },
  },
  'level-5': {
    en: { name: 'Ancient Desert Pyramid', description: 'Quicksand pits, tumbling sandstone monoliths, and ancient relics.' },
    tr: { name: 'Antik Çöl Tapınağı & Piramitler', description: 'Batan kumlar, dev kumtaşı blokları ve gizemli kalıntılar.' },
    ru: { name: 'Древняя пустынная пирамида', description: 'Зыбучие пески, каменные монолиты и древние реликвии.' },
    de: { name: 'Alte Wüstenpyramide', description: 'Treibsand, Sandstein-Monolithen und antike Relikte.' },
    fr: { name: 'Pyramide du Désert Antique', description: 'Sables mouvants, monolithes de grès et reliques.' },
    es: { name: 'Antigua Pirámide del Desierto', description: 'Arenas movedizas, monolitos de piedra y reliquias antiguas.' },
  },
  'level-6': {
    en: { name: 'Neon Cyber Rooftops', description: 'Laser barriers, holographic pads, and high-tech skyscrapers.' },
    tr: { name: 'Siber Şehir Çatıları & Neon Megapol', description: 'Lazer bariyerleri, holografik rampalar ve fütüristik gökdelenler.' },
    ru: { name: 'Неоновые крыши кибергорода', description: 'Лазерные барьеры, голограммы и небоскребы будущего.' },
    de: { name: 'Neon-Cyber-Dächer', description: 'Laserschranken, holografische Pads und Wolkenkratzer.' },
    fr: { name: 'Toits Cyber Néon', description: 'Barrières laser, plateformes holographiques et gratte-ciels.' },
    es: { name: 'Azoteas Cíber Neón', description: 'Barreras láser, plataformas holográficas y rascacielos.' },
  },
  'level-7': {
    en: { name: 'Crystal Cavern & Echo Chambers', description: 'Glow crystals, bounce pads, and luminous underground chasms.' },
    tr: { name: 'Kristal Mağara & Yankı Odaları', description: 'Parlayan kristaller, zıplama taşları ve ışıltılı kanyonlar.' },
    ru: { name: 'Хрустальная пещера и эхо-залы', description: 'Светящиеся кристаллы, батуты и сияющие подземные бездны.' },
    de: { name: 'Kristallhöhle & Echokammern', description: 'Leuchtende Kristalle, Sprungpolster und unterirdische Klüfte.' },
    fr: { name: 'Grotte de Cristal & Chambres d\'Écho', description: 'Cristaux lumineux, tremplins et gouffres étincelants.' },
    es: { name: 'Caverna de Cristal y Cámaras de Eco', description: 'Cristales brillantes, plataformas de rebote y abismos luminosos.' },
  },
  'level-8': {
    en: { name: 'Cosmic Station & Zero-G Beam', description: 'Anti-gravity lifts, asteroid fields, and orbital jump pads.' },
    tr: { name: 'Uzay İstasyonu & Yerçekimsiz Işın', description: 'Yerçekimsiz asansörler, asteroid alanları ve yörünge rampaları.' },
    ru: { name: 'Космическая станция и луч невесомости', description: 'Антигравитационные лифты, пояс астероидов и орбитальные прыжки.' },
    de: { name: 'Weltraumstation & Schwerelos-Strahl', description: 'Antigravitations-Aufzüge, Asteroidenfelder und Orbit-Pads.' },
    fr: { name: 'Station Spatiale & Rayon Zéro-G', description: 'Ascenseurs anti-gravité, champs d\'astéroïdes et orbites.' },
    es: { name: 'Estación Cósmica y Rayo Gravedad Cero', description: 'Ascensores antigravedad, campos de asteroides y saltos orbitales.' },
  },
  'level-9': {
    en: { name: 'Mystic Ruins & Sacred Switches', description: 'Ancient pressure switches, collapsing bridges, and secret temples.' },
    tr: { name: 'Mistik Harabeler & Kutsal Anahtarlar', description: 'Basınç anahtarları, çöken antik köprüler ve gizemli tapınak.' },
    ru: { name: 'Мистические руины и тайные рычаги', description: 'Нажимные плиты, рушащиеся мосты и тайные святилища.' },
    de: { name: 'Mystische Ruinen & Heilige Schalter', description: 'Druckschalter, einstürzende Brücken und geheime Tempel.' },
    fr: { name: 'Ruines Mystiques & Interrupteurs Sacrés', description: 'Plaques de pression, ponts écroulés et temples secrets.' },
    es: { name: 'Ruinas Místicas e Interruptores Sagrados', description: 'Placas de presión, puentes colapsables y templos ocultos.' },
  },
  'level-10': {
    en: { name: 'Magma Foundry & Rapid Hazards', description: 'Blazing crucibles, spinning hazard blades, and extreme thermal parkour.' },
    tr: { name: 'Magma Dökümhanesi & Hızlı Tuzaklar', description: 'Kaynar lav kazanları, dönen bıçaklar ve ekstrem ısı parkuru.' },
    ru: { name: 'Магматический завод и смертельные ловушки', description: 'Раскаленные котлы, вращающиеся лезвия и экстремальный паркур.' },
    de: { name: 'Magma-Gießerei & Schnelle Gefahren', description: 'Kochende Schmelztiegel, rotierende Klingen und Hitze-Parkour.' },
    fr: { name: 'Fonderie de Magma & Pièges Rapides', description: 'Creusets ardents, lames tournantes et parkour extrême.' },
    es: { name: 'Fundición de Magma y Peligros Rápidos', description: 'Calderas ardientes, cuchillas giratorias y parkour térmico.' },
  },
  'level-11': {
    en: { name: 'Clockwork Chrono Fortress', description: 'Rotating gears, pendulum traps, and precision time jumps.' },
    tr: { name: 'Saat Mekanizması & Zaman Kalesi', description: 'Dönen dişliler, sarkaç tuzakları ve zamanlama atlayışları.' },
    ru: { name: 'Часовой механизм и хроно-крепость', description: 'Вращающиеся шестеренки, маятники и точные прыжки.' },
    de: { name: 'Uhrwerk-Chrono-Festung', description: 'Zahnräder, Pendelfallen und Präzisionssprünge.' },
    fr: { name: 'Forteresse Chrono d\'Horlogerie', description: 'Engrenages, pendules et sauts millimétrés.' },
    es: { name: 'Fortaleza Crono de Relojería', description: 'Engranajes giratorios, péndulos y saltos de precisión.' },
  },
  'level-12': {
    en: { name: 'Galactic Overlord Sanctuary', description: 'Master gauntlet with hyper-speed lasers and collapsing cosmic tiles.' },
    tr: { name: 'Galaktik Hükümdar Tapınağı - Usta Final', description: 'Lazerler, çöken kozmik karolar ve usta parkur sınavı.' },
    ru: { name: 'Святилище Галактического Владыки', description: 'Финальное мастер-испытание с лазерами и разрушающимися блоками.' },
    de: { name: 'Heiligtum des Galaktischen Herrschers', description: 'Meisterprüfung mit Lasern und zerfallenden Blöcken.' },
    fr: { name: 'Sanctuaire du Seigneur Galactique', description: 'Épreuve ultime avec lasers et plateformes instables.' },
    es: { name: 'Santuario del Señor Galáctico', description: 'Prueba suprema con láseres y bloques desintegrables.' },
  },
  'level-13': {
    en: { name: 'Quantum Matrix & Chrono Traps', description: 'Flickering platforms and speed pads.' },
    tr: { name: 'Kuantum Matrisi & Zaman Tuzakları', description: 'Yanıp sönen platformlar ve hız rampaları.' },
    ru: { name: 'Квантовая матрица и хроно-ловушки', description: 'Мерцающие платформы и скоростные ускорители.' },
    de: { name: 'Quantenmatrix & Chrono-Fallen', description: 'Flackernde Plattformen und Speed-Pads.' },
    fr: { name: 'Matrice Quantique & Pièges Chrono', description: 'Plateformes clignotantes et accélérateurs.' },
    es: { name: 'Matriz Cuántica y Trampas Crono', description: 'Plataformas intermitentes y aceleradores.' },
  },
  'level-14': {
    en: { name: 'Solar Flare Forge & Thermal Winds', description: 'Plasma eruptions and updraft glide zones.' },
    tr: { name: 'Güneş Patlaması Ocağı & Plazma Rüzgarları', description: 'Plazma patlamaları ve termal süzülme hava akımları.' },
    ru: { name: 'Кузница солнечных вспышек и плазма', description: 'Выбросы плазмы и термальные воздушные потоки.' },
    de: { name: 'Sonneneruptiv-Schmiede & Thermalwinde', description: 'Plasmaeruptionen und Aufwinde.' },
    fr: { name: 'Forge Solaire & Vents Thermiques', description: 'Éruptions de plasma et courants thermiques.' },
    es: { name: 'Fragua de Fulgor Solar y Vientos Térmicos', description: 'Erupciones de plasma y corrientes térmicas.' },
  },
  'level-15': {
    en: { name: 'Toxic Bio-Jungle & Magnetic Rails', description: 'Poisonous bogs and high-speed rails.' },
    tr: { name: 'Zehirli Biyo-Orman & Manyetik Raylar', description: 'Zehirli bataklıklar ve yüksek hızlı raylar.' },
    ru: { name: 'Токсичные био-джунгли и магнитные рельсы', description: 'Ядовитые болота и магнитные рельсы.' },
    de: { name: 'Toxische Bio-Dschungel & Magnetschienen', description: 'Giftige Sümpfe und Hochgeschwindigkeitsschienen.' },
    fr: { name: 'Jungle Toxique & Rails Magnétiques', description: 'Marais toxiques et rails à haute vitesse.' },
    es: { name: 'Jungla Tóxica y Rieles Magnéticos', description: 'Pantanos tóxicos y rieles de alta velocidad.' },
  },
  'level-16': {
    en: { name: 'Hyperdimensional Tesseract Labyrinth', description: '4D space maze and portal warping.' },
    tr: { name: 'Hiperboyutlu Tesseract Labirenti', description: '4 boyutlu mekan labirenti ve portal geçişleri.' },
    ru: { name: 'Гиперпространственный тессеракт-лабиринт', description: 'Лабиринт четырех измерений и порталы.' },
    de: { name: 'Hyperdimensionales Tesserakt-Labyrinth', description: '4D-Raumirrgarten und Portal-Sprünge.' },
    fr: { name: 'Labyrinthe Tesseract Hyperdimensionnel', description: 'Labyrinthe 4D et distorsions dimensionnelles.' },
    es: { name: 'Laberinto Hiperdimensional Teseracto', description: 'Laberinto 4D y saltos de portal.' },
  },
  'level-17': {
    en: { name: 'Storm Citadel & Thunder Peak', description: 'Thunderbolts, storm clouds, and dizzying heights.' },
    tr: { name: 'Fırtına Kalesi & Yıldırım Zirvesi', description: 'Şimşekler, fırtına bulutları ve baş döndürücü yükseklikler.' },
    ru: { name: 'Цитадель бури и грозовой пик', description: 'Молнии, штормовые облака и головокружительная высота.' },
    de: { name: 'Sturmzitadelle & Donnergipfel', description: 'Blitze, Gewitterwolken und schwindelerregende Höhen.' },
    fr: { name: 'Citadelle de la Tempête & Pic de Tonnerre', description: 'Éclairs, nuages d\'orage et hauteurs vertigineuses.' },
    es: { name: 'Ciudadela de la Tormenta y Pico del Trueno', description: 'Relámpagos, nubes de tormenta y alturas vertiginosas.' },
  },
  'level-18': {
    en: { name: 'Celestial Apex - Godlike Odyssey', description: 'The absolute grand pantheon of gods parkour.' },
    tr: { name: 'Göksel Zirve - Tanrısal Parkur', description: 'Tanrılar panteonu ve mutlak kozmik macera.' },
    ru: { name: 'Небесный апогей - Путь богов', description: 'Великий пантеон богов и абсолютный космический вызов.' },
    de: { name: 'Himmlischer Zenit - Götter-Odyssee', description: 'Das große Pantheon und die ultimative Prüfung.' },
    fr: { name: 'Apogée Céleste - Odyssée Divine', description: 'Le panthéon suprême et le défi cosmique ultime.' },
    es: { name: 'Ápice Celestial - Odisea Divina', description: 'El panteón supremo y el desafío cósmico definitivo.' },
  },
  'level-19': {
    en: { name: 'Cyber Matrix & Quantum Grid' },
    tr: { name: 'Siber Matris & Kuantum Izgara' },
    ru: { name: 'Кибер-матрица и квантовая сетка' },
    de: { name: 'Cyber-Matrix & Quantengitter' },
    fr: { name: 'Matrice Cyber & Grille Quantique' },
    es: { name: 'Matriz Cíber y Red Cuántica' },
  },
  'level-20': {
    en: { name: 'Abyssal Void & Low-Gravity Leap' },
    tr: { name: 'Derin Uçurum & Ay Çekimi' },
    ru: { name: 'Бездна пустоты и лунная гравитация' },
    de: { name: 'Abgrund der Leere & Niedrige Schwerkraft' },
    fr: { name: 'Vide Abyssal & Faible Gravité' },
    es: { name: 'Vacío Abisal y Salto de Baja Gravedad' },
  },
  'level-21': {
    en: { name: 'Volcanic Inferno & Magma Rollers' },
    tr: { name: 'Volkan Cehennemi & Magma Silindirleri' },
    ru: { name: 'Вулканический инферно и магматические катки' },
    de: { name: 'Vulkanisches Inferno & Magmawalzen' },
    fr: { name: 'Enfer Volcanique & Rouleaux de Magma' },
    es: { name: 'Infierno Volcánico y Rodillos de Magma' },
  },
  'level-22': {
    en: { name: 'Crystal Prism & Multi-Gate Spectrum' },
    tr: { name: 'Kristal Prizma & Spektrum Kapıları' },
    ru: { name: 'Хрустальная призма и спектральные врата' },
    de: { name: 'Kristallprisma & Mehrfachtore' },
    fr: { name: 'Prisme de Cristal & Portes Spectrales' },
    es: { name: 'Prisma de Cristal y Espectro Multipuerta' },
  },
  'level-23': {
    en: { name: 'Steampunk Sky Dreadnought & Gear Wheels' },
    tr: { name: 'Steampunk Gökyüzü Zırhlısı & Çarklar' },
    ru: { name: 'Стимпанк дредноут и зубчатые шестерни' },
    de: { name: 'Steampunk-Luftschiff & Zahnräder' },
    fr: { name: 'Cuirassé Céleste Steampunk & Engrenages' },
    es: { name: 'Acorazado Steampunk y Engranajes' },
  },
  'level-24': {
    en: { name: 'Plasma Core Reactor & Shockwave Fields' },
    tr: { name: 'Plazma Çekirdek Reaktörü & Şok Dalgaları' },
    ru: { name: 'Плазменный реактор и ударные волны' },
    de: { name: 'Plasmareaktor & Schockwellen' },
    fr: { name: 'Réacteur Plasma & Ondes de Choc' },
    es: { name: 'Reactor de Plasma y Ondas de Choque' },
  },
  'level-25': {
    en: { name: 'Nebula Drift & Astro Cannon Rings' },
    tr: { name: 'Nebula Sürüklenmesi & Yıldız Topu Halkaları' },
    ru: { name: 'Дрейф туманности и пушечные кольца' },
    de: { name: 'Nebel-Drift & Astro-Kanonenringe' },
    fr: { name: 'Dérive de Nébuleuse & Anneaux de Canon' },
    es: { name: 'Deriva Nebular y Anillos de Cañón Astro' },
  },
  'level-26': {
    en: { name: 'Frostbite Glacier & Super-Ice Slipways' },
    tr: { name: 'Donmuş Buzul & Süper Kaygan Buz' },
    ru: { name: 'Ледник обморожения и ледяные спуски' },
    de: { name: 'Frostbeulen-Gletscher & Super-Eisrutschen' },
    fr: { name: 'Glacier de Gelure & Toboggans de Glace' },
    es: { name: 'Glaciar Congelado y Pistas de Hielo' },
  },
  'level-27': {
    en: { name: 'Gravity Inversion Lab & Mirror Corridors' },
    tr: { name: 'Ters Yerçekimi Laboratuvarı & Aynalar' },
    ru: { name: 'Лаборатория инверсии гравитации' },
    de: { name: 'Gravitationsinversions-Labor & Spiegel' },
    fr: { name: 'Labo d\'Inversion de Gravité & Miroirs' },
    es: { name: 'Laboratorio de Inversión Gravitacional' },
  },
  'level-28': {
    en: { name: 'Chronos Cathedral & Time Paradox' },
    tr: { name: 'Zaman Katedrali & Zaman Paradoksu' },
    ru: { name: 'Собор Хроноса и парадокс времени' },
    de: { name: 'Chronos-Kathedrale & Zeitparadoxon' },
    fr: { name: 'Cathédrale de Chronos & Paradoxe Temporel' },
    es: { name: 'Catedral de Cronos y Paradoja Temporal' },
  },
  'level-29': {
    en: { name: 'Omega Fortress Citadel & Siege Cannons' },
    tr: { name: 'Omega Savunma Kalesi & Plazma Topları' },
    ru: { name: 'Цитадель Омега и осадные орудия' },
    de: { name: 'Omega-Festung & Belagerungskanonen' },
    fr: { name: 'Citadelle Forteresse Oméga & Canons' },
    es: { name: 'Ciudadela Fortaleza Omega y Cañones' },
  },
  'level-30': {
    en: { name: 'Multiverse Apex - The Eternal Chicken Legend' },
    tr: { name: 'Çoklu Evren Zirvesi - Ebedi Tavuk Efsanesi' },
    ru: { name: 'Вершина мультивселенной - Легенда' },
    de: { name: 'Multiversum-Zenit - Ewige Hühnerlegende' },
    fr: { name: 'Sommet du Multivers - Légende Éternelle' },
    es: { name: 'Cúspide del Multiverso - Leyenda Eterna' },
  },
  'level-31': {
    en: { name: 'Aurora Sanctuary' },
    tr: { name: 'Kutup Işıkları Tapınağı' },
    ru: { name: 'Святилище северного сияния' },
    de: { name: 'Aurora-Heiligtum' },
    fr: { name: 'Sanctuaire d\'Aurore' },
    es: { name: 'Santuario de la Aurora' },
  },
  'level-32': {
    en: { name: 'Cyberpunk Skyline' },
    tr: { name: 'Cyberpunk Gökdelenler' },
    ru: { name: 'Киберпанк-небоскребы' },
    de: { name: 'Cyberpunk-Skyline' },
    fr: { name: 'Horizon Cyberpunk' },
    es: { name: 'Horizonte Cyberpunk' },
  },
  'level-33': {
    en: { name: 'Ancient Atlantis Realm' },
    tr: { name: 'Antik Atlantis Diyarı' },
    ru: { name: 'Древнее царство Атлантиды' },
    de: { name: 'Uraltes Atlantis-Reich' },
    fr: { name: 'Royaume Ancien de l\'Atlantide' },
    es: { name: 'Reino de la Antigua Atlántida' },
  },
  'level-34': {
    en: { name: 'Solar Eclipse Citadel' },
    tr: { name: 'Güneş Tutulması Kalesi' },
    ru: { name: 'Цитадель солнечного затмения' },
    de: { name: 'Sonnenfinsternis-Zitadelle' },
    fr: { name: 'Citadelle de l\'Éclipse Solaire' },
    es: { name: 'Ciudadela del Eclipse Solar' },
  },
  'level-35': {
    en: { name: 'Emerald Dragon Lair' },
    tr: { name: 'Zümrüt Ejderha İni' },
    ru: { name: 'Логово изумрудного дракона' },
    de: { name: 'Smaragddrachen-Höhle' },
    fr: { name: 'Repaire du Dragon d\'Émeraude' },
    es: { name: 'Guarida del Dragón Esmeralda' },
  },
  'level-36': {
    en: { name: 'Steampunk Aero-Harbor' },
    tr: { name: 'Steampunk Hava Limanı' },
    ru: { name: 'Стимпанк аэропорт' },
    de: { name: 'Steampunk-Lufthafen' },
    fr: { name: 'Port Aérien Steampunk' },
    es: { name: 'Puerto Aéreo Steampunk' },
  },
  'level-37': {
    en: { name: 'Event Horizon Void' },
    tr: { name: 'Kara Delik Olay Ufku' },
    ru: { name: 'Горизонт событий черной дыры' },
    de: { name: 'Ereignishorizont-Leere' },
    fr: { name: 'Vide de l\'Horizon des Événements' },
    es: { name: 'Vacío del Horizonte de Sucesos' },
  },
  'level-38': {
    en: { name: 'Valhalla Sky Palace' },
    tr: { name: 'Valhalla Tanrılar Sarayı' },
    ru: { name: 'Небесный дворец Вальхаллы' },
    de: { name: 'Valhalla-Himmelspalast' },
    fr: { name: 'Palais Céleste du Valhalla' },
    es: { name: 'Palacio Celestial del Valhalla' },
  },
  'level-39': {
    en: { name: 'Quantum Singularity Core' },
    tr: { name: 'Kuantum Tekillik Çekirdeği' },
    ru: { name: 'Ядро квантовой сингулярности' },
    de: { name: 'Quantensingularitäts-Kern' },
    fr: { name: 'Cœur de Singularité Quantique' },
    es: { name: 'Núcleo de Singularidad Cuántica' },
  },
  'level-40': {
    en: { name: 'Infinite Cosmic Genesis' },
    tr: { name: 'Sonsuz Kozmik Yaratılış (Büyük Final)' },
    ru: { name: 'Бесконечный космический генезис' },
    de: { name: 'Unendliche kosmische Genesis' },
    fr: { name: 'Genèse Cosmique Infinie' },
    es: { name: 'Génesis Cósmica Infinita' },
  },
  'level-41': {
    en: { name: 'Thunderstorm Bastion' },
    tr: { name: 'Gök Gürültüsü Tabyası' },
    ru: { name: 'Бастион грозовых бурь' },
    de: { name: 'Gewitter-Bastion' },
    fr: { name: 'Bastion des Orages' },
    es: { name: 'Bastión de la Tormenta' },
  },
  'level-42': {
    en: { name: 'Crystal Caverns' },
    tr: { name: 'Işıltılı Kristal Mağaraları' },
    ru: { name: 'Сияющие хрустальные пещеры' },
    de: { name: 'Kristallkavernen' },
    fr: { name: 'Cavernes de Cristal' },
    es: { name: 'Cavernas de Cristal' },
  },
  'level-43': {
    en: { name: 'Magma Volcano Core' },
    tr: { name: 'Kaynar Magma Çekirdeği' },
    ru: { name: 'Ядро магматического вулкана' },
    de: { name: 'Magma-Vulkankern' },
    fr: { name: 'Cœur du Volcan de Magma' },
    es: { name: 'Núcleo del Volcán de Magma' },
  },
  'level-44': {
    en: { name: 'Neon Cyber Grid' },
    tr: { name: 'Neon Siber Izgara' },
    ru: { name: 'Неоновая кибер-сетка' },
    de: { name: 'Neon-Cybergitter' },
    fr: { name: 'Grille Cyber Néon' },
    es: { name: 'Red Cíber Neón' },
  },
  'level-45': {
    en: { name: 'Time Warp Nexus' },
    tr: { name: 'Zaman Bükülmesi Merkezi' },
    ru: { name: 'Узел искривления времени' },
    de: { name: 'Zeitsprung-Knotenpunkt' },
    fr: { name: 'Nexus Temporel' },
    es: { name: 'Nexo de Deformación Temporal' },
  },
  'level-46': {
    en: { name: 'Phantom Nebula' },
    tr: { name: 'Hayalet Nebula' },
    ru: { name: 'Призрачная туманность' },
    de: { name: 'Phantom-Nebel' },
    fr: { name: 'Nébuleuse Fantôme' },
    es: { name: 'Nebulosa Fantasma' },
  },
  'level-47': {
    en: { name: 'Titan Sky Citadel' },
    tr: { name: 'Titanlar Gökyüzü Kalesi' },
    ru: { name: 'Небесная цитадель титанов' },
    de: { name: 'Titanen-Himmelszitadelle' },
    fr: { name: 'Citadelle Céleste des Titans' },
    es: { name: 'Ciudadela Celestial de Titanes' },
  },
  'level-48': {
    en: { name: 'Deep Sea Abyss' },
    tr: { name: 'Derin Deniz Çukuru' },
    ru: { name: 'Глубоководная бездна' },
    de: { name: 'Tiefsee-Abgrund' },
    fr: { name: 'Abysse Sous-Marin' },
    es: { name: 'Abismo Marino Profundo' },
  },
  'level-49': {
    en: 'Inferno Supernova' as any,
    tr: { name: 'Süpernova Cehennemi' },
    ru: { name: 'Инферно суперновы' },
    de: { name: 'Inferno-Supernova' },
    fr: { name: 'Supernova Infernale' },
    es: { name: 'Supernova Infernal' },
  },
  'level-50': {
    en: { name: 'Celestial Sanctuary 50th Jubilee' },
    tr: { name: 'Göksel Melekler Tapınağı (50. Zirve)' },
    ru: { name: 'Небесное святилище (50-й уровень)' },
    de: { name: 'Himmlisches Heiligtum (50. Jubiläum)' },
    fr: { name: 'Sanctuaire Céleste (50e Jubilé)' },
    es: { name: 'Santuario Celestial (50º Jubileo)' },
  },
  'level-51': {
    en: { name: 'Hyperion Plasma Reactor' },
    tr: { name: 'Hiperiyon Plazma Reaktörü' },
    ru: { name: 'Плазменный реактор Гиперион' },
    de: { name: 'Hyperion-Plasmareaktor' },
    fr: { name: 'Réacteur Plasma Hypérion' },
    es: { name: 'Reactor de Plasma Hiperión' },
  },
  'level-52': {
    en: { name: 'Shadow Realm Void' },
    tr: { name: 'Gölgeler Alemi' },
    ru: { name: 'Пустота царства теней' },
    de: { name: 'Schattenreich-Leere' },
    fr: { name: 'Vide du Royaume des Ombres' },
    es: { name: 'Vacío del Reino de las Sombras' },
  },
  'level-53': {
    en: { name: 'Solar Flare Crown' },
    tr: { name: 'Güneş Tacı Alevi' },
    ru: { name: 'Корона солнечных вспышек' },
    de: { name: 'Sonneneruptions-Krone' },
    fr: { name: 'Couronne d\'Éruptions Solaires' },
    es: { name: 'Corona de Fulgor Solar' },
  },
  'level-54': {
    en: { name: 'Vortex Wormhole' },
    tr: { name: 'Girdap Solucan Deliği' },
    ru: { name: 'Вихревая червоточина' },
    de: { name: 'Vortex-Wurmloch' },
    fr: { name: 'Trou de Ver Vortex' },
    es: { name: 'Agujero de Gusano Vórtice' },
  },
  'level-55': {
    en: { name: 'Glitch Cyber World' },
    tr: { name: 'Dijital Glitch Dünyası' },
    ru: { name: 'Цифровой глитч-мир' },
    de: { name: 'Glitch-Cyberwelt' },
    fr: { name: 'Monde Cyber Glitch' },
    es: { name: 'Mundo Cíber Glitch' },
  },
  'level-56': {
    en: { name: 'Dragon Heart Forge' },
    tr: { name: 'Ejderha Kalbi Demirhanesi' },
    ru: { name: 'Кузница сердца дракона' },
    de: { name: 'Drachenherz-Schmiede' },
    fr: { name: 'Forge du Cœur de Dragon' },
    es: { name: 'Fragua del Corazón del Dragón' },
  },
  'level-57': {
    en: { name: 'Divine Olympus Summit' },
    tr: { name: 'İlahi Olimpos Zirvesi' },
    ru: { name: 'Божественная вершина Олимпа' },
    de: { name: 'Göttlicher Olymp-Gipfel' },
    fr: { name: 'Sommet Divin de l\'Olympe' },
    es: { name: 'Cima Divina del Olimpo' },
  },
  'level-58': {
    en: { name: 'Dark Matter Domain' },
    tr: { name: 'Karanlık Madde Alanı' },
    ru: { name: 'Владения темной материи' },
    de: { name: 'Dunkle-Materie-Domäne' },
    fr: { name: 'Domaine de la Matière Noire' },
    es: { name: 'Dominio de Materia Oscura' },
  },
  'level-59': {
    en: { name: 'Multiverse Overlord Fortress' },
    tr: { name: 'Çoklu Evren Hükümdarı Kalesi' },
    ru: { name: 'Крепость владыки мультивселенной' },
    de: { name: 'Multiversum-Oberherrscher-Festung' },
    fr: { name: 'Forteresse du Seigneur du Multivers' },
    es: { name: 'Fortaleza del Soberano del Multiverso' },
  },
  'level-60': {
    en: { name: 'Omega Eternity Pinnacle' },
    tr: { name: 'Omega Sonsuzluk Doruğu' },
    ru: { name: 'Вершина вечности Омега' },
    de: { name: 'Omega-Ewigkeitsspitze' },
    fr: { name: 'Pinacle de l\'Éternité Oméga' },
    es: { name: 'Pináculo de la Eternidad Omega' },
  },
  'level-61': {
    en: { name: 'Ultimate God Emperor (Supreme Finale)' },
    tr: { name: 'Mutlak Evren Tanrısı (Yüce Final)' },
    ru: { name: 'Абсолютный Бог-Император (Великий Финал)' },
    de: { name: 'Ultimativer Gott-Kaiser (Höchstes Finale)' },
    fr: { name: 'Empereur Dieu Ultime (Finale Suprême)' },
    es: { name: 'Dios Emperador Definitivo (Gran Final)' },
  },
};

// Translate Difficulty badges
export const DIFFICULTY_TRANSLATIONS: Record<string, Partial<Record<LanguageCode, string>>> = {
  'Asan': {
    en: 'Easy', tr: 'Kolay', ru: 'Легкий', de: 'Einfach', fr: 'Facile', es: 'Fácil', it: 'Facile',
    pt: 'Fácil', nl: 'Makkelijk', pl: 'Łatwy', uk: 'Легкий', sv: 'Lätt', ar: 'سهل', fa: 'آسان',
    zh: '简单', ja: 'かんたん', ko: '쉬움', hi: 'आसान', id: 'Mudah', ka: 'მარტივი',
  },
  'Orta': {
    en: 'Medium', tr: 'Orta', ru: 'Средний', de: 'Mittel', fr: 'Moyen', es: 'Medio', it: 'Medio',
    pt: 'Médio', nl: 'Gemiddeld', pl: 'Średni', uk: 'Середній', sv: 'Medel', ar: 'متوسط', fa: 'متوسط',
    zh: '中等', ja: 'ふつう', ko: '보통', hi: 'मध्यम', id: 'Sedang', ka: 'საშუალო',
  },
  'Çətin': {
    en: 'Hard', tr: 'Zor', ru: 'Сложный', de: 'Schwer', fr: 'Difficile', es: 'Difícil', it: 'Difficile',
    pt: 'Difícil', nl: 'Moeilijk', pl: 'Trudny', uk: 'Важкий', sv: 'Svår', ar: 'صعب', fa: 'سخت',
    zh: '困难', ja: 'むずかしい', ko: '어려움', hi: 'कठिन', id: 'Sulit', ka: 'რთული',
  },
  'Ekstremal': {
    en: 'Extreme', tr: 'Ekstrem', ru: 'Экстремальный', de: 'Extrem', fr: 'Extrême', es: 'Extremo', it: 'Estremo',
    pt: 'Extremo', nl: 'Extreem', pl: 'Ekstremalny', uk: 'Екстремальний', sv: 'Extrem', ar: 'شديد', fa: 'شدید',
    zh: '极限', ja: 'ゲキむず', ko: '극한', hi: 'अत्यंत कठिन', id: 'Ekstrem', ka: 'ექსტრემალური',
  },
  'Usta': {
    en: 'Master', tr: 'Usta', ru: 'Мастер', de: 'Meister', fr: 'Maître', es: 'Maestro', it: 'Maestro',
    pt: 'Mestre', nl: 'Meester', pl: 'Mistrz', uk: 'Майстер', sv: 'Mästare', ar: 'خبير', fa: 'استاد',
    zh: '大师', ja: 'マスター', ko: '마스터', hi: 'उस्ताद', id: 'Master', ka: 'ოსტატი',
  },
  'Sonsuz': {
    en: 'Endless', tr: 'Sonsuz', ru: 'Бесконечный', de: 'Endlos', fr: 'Infini', es: 'Infinito', it: 'Infinito',
    pt: 'Infinito', nl: 'Eindeloos', pl: 'Nieskończony', uk: 'Нескінченний', sv: 'Oändlig', ar: 'لا نهائي', fa: 'بی‌پایان',
    zh: '无尽', ja: 'エンドレス', ko: '무한', hi: 'अनंत', id: 'Tanpa Akhir', ka: 'უსასრულო',
  },
};

/**
 * Returns the localized name of a level according to selected language
 */
export function getLevelName(level: LevelData, language: string = 'en'): string {
  if (!level) return '';
  const langKey = (language || 'en') as LanguageCode;

  // 1. Check custom override table
  const custom = LEVEL_NAMES[level.id]?.[langKey];
  if (custom?.name) {
    return custom.name;
  }

  // 2. If Turkish or native Azerbaijani request
  if (langKey === 'tr') {
    if (custom?.name) return custom.name;
    const cleanAz = (level.nameAz || level.name).replace(/^\d+\.\s*/, '');
    return cleanAz;
  }

  if (langKey === 'en') {
    return level.name || level.nameAz;
  }

  // 3. Fallback to English name if available, otherwise nameAz
  return level.name || level.nameAz;
}

/**
 * Returns the localized description of a level
 */
export function getLevelDescription(level: LevelData, language: string = 'en'): string {
  if (!level) return '';
  const langKey = (language || 'en') as LanguageCode;
  const custom = LEVEL_NAMES[level.id]?.[langKey];
  if (custom?.description) {
    return custom.description;
  }
  return level.description || '';
}

/**
 * Returns the localized difficulty badge text
 */
export function getLevelDifficulty(difficulty: string, language: string = 'en'): string {
  const langKey = (language || 'en') as LanguageCode;
  return DIFFICULTY_TRANSLATIONS[difficulty]?.[langKey] || difficulty;
}
