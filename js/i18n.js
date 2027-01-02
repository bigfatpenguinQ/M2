/* ============================================================================
   Dota 2 Midway of Madness — Complete 5-Language i18n Engine (v351)
   Languages: zh (简体中文), en (English), ru (Русский), es (Español), th (ไทย)
   Combines:
   1. Official Valve Dota 2 VPK localization packs (heroes, items, relics, abilities)
   2. Complete 3,000+ UI phrase packs (data/i18n_{lang}.json -> pack.ui)
   3. Fast delimiter-aware + compiled RegExp + numeric pattern engine
   ============================================================================ */
(function () {
  'use strict';

  const SUPPORTED = ['zh', 'en', 'ru', 'es', 'th'];
  const PACK_VER = '417';
  const LANG_META = {
    zh: { code: 'zh', htmlLang: 'zh-CN', short: '中文', label: '🇨🇳 简体中文' },
    en: { code: 'en', htmlLang: 'en', short: 'EN', label: '🇬🇧 English' },
    ru: { code: 'ru', htmlLang: 'ru', short: 'RU', label: '🇷🇺 Русский' },
    es: { code: 'es', htmlLang: 'es', short: 'ES', label: '🇪🇸 Español' },
    th: { code: 'th', htmlLang: 'th', short: 'ไทย', label: '🇹🇭 ไทย' },
  };

  const PAGE_TITLES = {
    zh: 'dota2midway · Dota 2 迷乱奇境 / Midway of Madness 数据站 — 难109+排行榜、10大计算器与31英雄攻略',
    en: 'dota2midway · Dota 2 Midway of Madness Diff 109+ Ranks, 10 Calculators & 31 Hero Guides',
    ru: 'dota2midway · Dota 2 Ярмарка безумия (Midway of Madness) — Топ Сложн. 109+, 10 калькуляторов и 31 гайд',
    es: 'dota2midway · Dota 2 Midway of Madness — Ranking Dif. 109+, 10 Calculadoras y 31 Guías de Héroes',
    th: 'dota2midway · Dota 2 Midway of Madness — อันดับระดับ 109+, 10 เครื่องมือคำนวณ และไกด์ครบ 31 ฮีโร่',
  };

  // Core always-loaded exact UI chrome dictionary (ALWAYS overrides pack.ui so nav stays concise & accurate)
  const CORE_DICT = {
    '首页': { en: 'Home', ru: 'Главная', es: 'Inicio', th: 'หน้าแรก' },
    '大数据': { en: 'Meta', ru: 'Мета', es: 'Meta', th: 'เมต้า' },
    '英雄': { en: 'Heroes', ru: 'Герои', es: 'Héroes', th: 'ฮีโร่' },
    '构筑': { en: 'Build', ru: 'Билды', es: 'Builds', th: 'บิลด์' },
    '榜单': { en: 'Ranks', ru: 'Топ', es: 'Top', th: 'อันดับ' },
    '职业榜': { en: 'Pros', ru: 'Про', es: 'Pros', th: 'โปร' },
    '查战绩': { en: 'Player', ru: 'Игрок', es: 'Jugador', th: 'ผู้เล่น' },
    '配阵': { en: 'Comp', ru: 'Драфт', es: 'Equipo', th: 'จัดทีม' },
    '开黑': { en: 'LFG', ru: 'Пати', es: 'LFG', th: 'หาตี้' },
    'Boss': { en: 'Boss', ru: 'Боссы', es: 'Jefes', th: 'บอส' },
    '齿轮树': { en: 'Gears', ru: 'Древо', es: 'Engranajes', th: 'เกียร์' },
    '图鉴': { en: 'Wiki', ru: 'Вики', es: 'Wiki', th: 'วิกิ' },
    '百科': { en: 'Wiki', ru: 'Вики', es: 'Wiki', th: 'วิกิ' },
    '更新': { en: 'Updates', ru: 'Патчи', es: 'Parches', th: 'อัปเดต' },
    '🔮 阿哈利姆隐藏关榜': { en: '🔮 Secret Boss Aghanim', ru: '🔮 Секретный босс Aghanim', es: '🔮 Jefe Secreto Aghanim', th: '🔮 บอสลับ Aghanim' },
    '隐藏终局': { en: 'Secret Stage', ru: 'Секрет. этап', es: 'Fase Secreta', th: 'ด่านลับ' },
    '近战格挡计算器': { en: 'Melee Block Calc', ru: 'Блок ближнего боя', es: 'Calc. Bloqueo Melé', th: 'คำนวณบล็อกระยะประชิด' },
    '难1–999 零伤阈值 · 邪异/Boss': { en: 'Diff 1–999 Zero-DMG · Elites & Bosses', ru: 'Сложн. 1–999 (0 урона) · Элита/Боссы', es: 'Dif 1–999 0-Daño · Élites y Jefes', th: 'ความยาก 1–999 กันดาเมจ 0 · บอส/อีลิท' },
    '商店刷新模拟器': { en: 'Shop Reroll Simulator', ru: 'Симулятор лавки', es: 'Simulador de Tienda', th: 'จำลองรีโรลร้านค้า' },
    '幕数上限 · 12×权重 · 实时概率': { en: 'Stage Caps · 12× Weight · Exact Odds', ru: 'Лимиты этапов · Вес 12× · Шансы', es: 'Topes · Peso 12× · Probabilidades', th: 'ลิมิตราคา · น้ำหนัก 12× · โอกาสจริง' },
    '拉比克兑换计算器': { en: 'Rubick Exchange Odds', ru: 'Обмен у Rubick', es: 'Intercambio de Rubick', th: 'คำนวณแลกของ Rubick' },
    '全31英雄 · 古董与神圣宝石概率': { en: '31 Heroes · Antiques & T6 Divine Odds', ru: '31 герой · Антиквариат и T6 примочки', es: '31 Héroes · Antiques y T6 Divinas', th: '31 ฮีโร่ · โอกาสแอนทีคและเจม T6' },
    '减甲 / CDR / EHP / 斩杀': { en: 'Armor / CDR / EHP / Kill Calc', ru: 'Броня / КД / EHP / Ваншот', es: 'Armadura / CDR / EHP / Kill', th: 'ลดเกราะ / CDR / EHP / คิล' },
    '公式曲线 · 攻速阈值 · 秒杀线': { en: 'Curves · BAT Caps · 1-Shot Thresholds', ru: 'Графики · Пороги BAT · Ваншоты', es: 'Curvas · BAT · Umbrales 1-Hit', th: 'กราฟ · ขีดจำกัด BAT · วันช็อต' },
    '第10关开箱追踪器': { en: 'Stage 10 Box Auto-Tracker', ru: 'Трекер 24 сундуков (Эт. 10)', es: 'Rastreador 24 Cofres (F10)', th: 'ตัวติดตามกล่อง 24 ใบ (ด่าน 10)' },
    '4×6 24箱 0.2秒自动解算': { en: '4×6 Grid · 0.2s Local Auto-Solve', ru: 'Сетка 4×6 · Расчёт за 0.2с', es: 'Cuadrícula 4×6 · 0.2s Local', th: 'ตาราง 4×6 · คำนวณอัตโนมัติ 0.2 วิ' },
    '3合1 成就截图扫描': { en: '3-in-1 Achievement Scanner', ru: 'Сканер 3 достижений', es: 'Escáner 3-en-1 de Logros', th: 'สแกนภาพความสำเร็จ 3-in-1' },
    '纪念品184 · 古董22 · 全英雄31': { en: '184 Souvenirs · 22 Antiques · 31 Heroes', ru: '184 сувенира · 22 антика · 31 герой', es: '184 Souvenirs · 22 Antiques · 31 Héroes', th: '184 ของที่ระลึก · 22 แอนทีค · 31 ฮีโร่' },
    '31 英雄命运转盘': { en: '31-Hero Roulette Wheel', ru: 'Рулетка 31 героя', es: 'Ruleta de 31 Héroes', th: 'วงล้อสุ่ม 31 ฮีโร่' },
    '随机4人车队 · 阵容体检': { en: '4-Player Squad Roll & Synergy Check', ru: 'Случайная пати 4P и синергия', es: 'Equipo 4P Aleatorio y Sinergia', th: 'สุ่มทีม 4 คนและเช็กซินเนอร์จี' },
    '🧱 近战格挡 & 战斗计算器': { en: '🧱 Melee Block & Combat Calculators', ru: '🧱 Блок ближнего боя и расчёты', es: '🧱 Bloqueo Melé y Combate', th: '🧱 คำนวณบล็อกและการต่อสู้' },
    '格挡/减甲/斩杀': { en: 'Block/Armor/Kill', ru: 'Блок/Броня/Урон', es: 'Bloqueo/Kill', th: 'บล็อก/เกราะ/คิล' },
    '🛒 商店刷新 & 拉比克兑换': { en: '🛒 Shop Reroll & Rubick Exchange', ru: '🛒 Симулятор лавки и Rubick', es: '🛒 Tienda y Rubick', th: '🛒 รีโรลร้านค้าและ Rubick' },
    '精确概率': { en: 'Exact Odds', ru: 'Точные %', es: 'Prob. Exactas', th: 'โอกาสจริง' },
    '🧮 核心计算器 & 模拟器直达': { en: '🧮 Direct Calculators & Simulators', ru: '🧮 Быстрый доступ к калькуляторам', es: '🧮 Acceso Directo a Calculadoras', th: '🧮 ทางลัดเครื่องคำนวณและจำลอง' },
    '🧱 近战格挡计算器 →': { en: '🧱 Melee Block Calc →', ru: '🧱 Блок ближнего боя →', es: '🧱 Calc. Bloqueo Melé →', th: '🧱 คำนวณบล็อกระยะประชิด →' },
    '🛒 商店刷新模拟器 →': { en: '🛒 Shop Reroll Sim →', ru: '🛒 Симулятор лавки →', es: '🛒 Simulador de Tienda →', th: '🛒 จำลองรีโรลร้านค้า →' },
    '🎭 拉比克兑换概率 →': { en: '🎭 Rubick Exchange Odds →', ru: '🎭 Обмен у Rubick →', es: '🎭 Intercambio Rubick →', th: '🎭 คำนวณแลก Rubick →' },
    '🛡️ 减甲 / CDR / 斩杀 →': { en: '🛡️ Armor / CDR / Kill Calc →', ru: '🛡️ Броня / КД / Ваншот →', es: '🛡️ Armadura / CDR / Kill →', th: '🛡️ ลดเกราะ / CDR / คิล →' },
    '小工具': { en: 'Tools', ru: 'Утилиты', es: 'Herramientas', th: 'เครื่องมือ' },
    'CARNIVAL TOOLBOX · IN-GAME UTILITIES': { en: 'CARNIVAL TOOLBOX · IN-GAME UTILITIES', ru: 'ИНСТРУМЕНТЫ ЯРМАРКИ · ИГРОВЫЕ УТИЛИТЫ', es: 'HERRAMIENTAS DEL CARNAVAL · UTILIDADES', th: 'เครื่องมือคาร์นิวัล · ตัวช่วยในเกม' },
    'HERO ROSTER · 31 PLAYABLE CHAMPIONS': { en: 'HERO ROSTER · 31 PLAYABLE CHAMPIONS', ru: 'СПИСОК ГЕРОЕВ · 31 ИГРАБЕЛЬНЫЙ ГЕРОЙ', es: 'PLANTEL DE HÉROES · 31 JUGABLES', th: 'รายชื่อฮีโร่ · 31 ฮีโร่ที่เล่นได้' },
    'REPLAY-VERIFIED HIGH-DIFFICULTY META · LIVE TELEMETRY': { en: 'REPLAY-VERIFIED HIGH-DIFFICULTY META · LIVE TELEMETRY', ru: 'МЕТА ВЫСОКИХ СЛОЖНОСТЕЙ ПО РЕПЛЕЯМ .DEM', es: 'META DE ALTA DIFICULTAD · REPLAYS .DEM', th: 'เมต้าระดับสูงยืนยันจากรีเพลย์ .DEM' },
    'DIFFICULTY-CLASSIFIED META ENGINE · REPLAY-VERIFIED & GLOBAL TELEMETRY': { en: 'DIFFICULTY-CLASSIFIED META ENGINE · REPLAY-VERIFIED & GLOBAL TELEMETRY', ru: 'МЕТА ПО УРОВНЯМ СЛОЖНОСТИ · РЕПЛЕИ .DEM', es: 'MOTOR DE META POR DIFICULTAD · .DEM', th: 'เมต้าแยกตามระดับความยาก · รีเพลย์ .DEM' },
    'DIFFICULTY-SPECIFIC ITEM META · TOP 16': { en: 'DIFFICULTY-SPECIFIC ITEM META · TOP 16', ru: 'ТОП-16 ПРЕДМЕТОВ ПО СЛОЖНОСТИ', es: 'TOP 16 OBJETOS POR DIFICULTAD', th: '16 อันดับไอเทมยอดนิยมตามระดับความยาก' },
    'MIDWAY OF MADNESS ENCYCLOPEDIA HUB': { en: 'MIDWAY OF MADNESS ENCYCLOPEDIA HUB', ru: 'ЭНЦИКЛОПЕДИЯ MIDWAY OF MADNESS', es: 'ENCICLOPEDIA MIDWAY OF MADNESS', th: 'สารานุกรม MIDWAY OF MADNESS' },
    'DARK CARNIVAL BESTIARY, CREEPS & STAGE MECHANICS': { en: 'DARK CARNIVAL BESTIARY, CREEPS & STAGE MECHANICS', ru: 'БЕСТИАРИЙ, КРИПЫ И МЕХАНИКИ ЭТАПОВ', es: 'BESTIARIO, CREEPS Y MECÁNICAS', th: 'สารานุกรมบอส มอนสเตอร์ และกลไกด่าน' },
    'BOSS ABILITIES': { en: 'BOSS ABILITIES', ru: 'СПОСОБНОСТИ БОССОВ', es: 'HABILIDADES DE JEFES', th: 'สกิลของบอส' },
    'C++ ENGINE AI ROTATION & CAST TRIGGERS': { en: 'C++ ENGINE AI ROTATION & CAST TRIGGERS', ru: 'РОТАЦИЯ ИИ И ТРИГГЕРЫ КАСТА (C++)', es: 'ROTACIÓN DE IA Y TRIGGERS (C++)', th: 'ลำดับ AI และเงื่อนไขการร่าย (C++)' },
    'ARENA MINIMAP': { en: 'ARENA MINIMAP', ru: 'МИНИ-КАРТА АРЕНЫ', es: 'MINIMAPA DE ARENA', th: 'แผนที่ย่ออารีน่า' },
    'LIVE GAME HOTFIXES & SITE CHANGELOG': { en: 'LIVE GAME HOTFIXES & SITE CHANGELOG', ru: 'ХОТФИКСЫ ИГРЫ И ОБНОВЛЕНИЯ САЙТА', es: 'HOTFIXES EN VIVO Y CAMBIOS', th: 'อัปเดตแพตช์เกมและบันทึกการเปลี่ยนแปลง' },
    'LIVE VALVE HOTFIX TIMELINE': { en: 'LIVE VALVE HOTFIX TIMELINE', ru: 'ЛЕНТА ХОТФИКСОВ VALVE', es: 'CRONOLOGÍA DE HOTFIXES DE VALVE', th: 'ไทม์ไลน์แพตช์ฮอตฟิกซ์จาก VALVE' },
    '单英雄构筑台': { en: 'Hero Builder', ru: 'Билдер героя', es: 'Builder de Héroe', th: 'จัดบิลด์ฮีโร่' },
    '6格装备 · 宝石孔位实算': { en: '6-Slot Gear · Gem Math', ru: '6 слотов · Самоцветы', es: '6 Slots · Gemas', th: '6 ช่องไอเทม · อัญมณี' },
    '4人阵容配阵器': { en: '4-Hero Squad Comp', ru: 'Драфт 4 героев', es: 'Comp 4 Héroes', th: 'จัดทีม 4 ฮีโร่' },
    '商店池联动 · 协同分析': { en: 'Shop Pool · Synergy', ru: 'Пул магазина · Синергия', es: 'Tienda · Sinergia', th: 'พูลร้านค้า · ซินเนอร์จี' },
    '全图鉴百科': { en: 'Full Encyclopedia', ru: 'Энциклопедия', es: 'Enciclopedia', th: 'สารานุกรม' },
    '古董 · 纪念品 · 宝石 · 成就': { en: 'Antiques · Souvenirs · Gems', ru: 'Антиквариат · Сувениры', es: 'Reliquias · Souvenirs', th: 'ของเก่า · ของที่ระลึก' },
    'Boss 与小怪机制': { en: 'Boss & Creep Mechanics', ru: 'Боссы и мобы', es: 'Jefes y Creeps', th: 'กลไกบอสและมอนสเตอร์' },
    '阶段技能 · 难度倍率缩放': { en: 'Phases · Insanity Scaling', ru: 'Фазы · Скейл сложности', es: 'Fases · Escalado', th: 'เฟส · สเกลความยาก' },
    '64 节点齿轮树': { en: '64-Node Gear Tree', ru: 'Древо 64 шестерён', es: 'Árbol de 64 Engranajes', th: 'ผังเกียร์ 64 โหนด' },
    '永久星盘加点模拟器': { en: 'Permanent Upgrade Planner', ru: 'Калькулятор талантов', es: 'Planificador Permanente', th: 'จำลองอัปเกรดถาวร' },
    'Dota 2 机制百科': { en: 'Dota 2 Mechanics Codex', ru: 'Механики Dota 2 (Wiki)', es: 'Wiki Mecánicas Dota 2', th: 'สารานุกรมกลไก Dota 2' },
    '全128英雄 · 745技能交互实验室': { en: '128 Heroes · 745 Spells Lab', ru: '128 героев · 745 способн.', es: '128 Héroes · 745 Hechizos', th: '128 ฮีโร่ · 745 สกิล' },
    '⚔️ Dota 2 机制百科 · 128英雄交互': { en: '⚔️ Dota 2 Mechanics Codex · 128 Heroes', ru: '⚔️ Механики Dota 2 · 128 героев', es: '⚔️ Wiki Mecánicas Dota 2 · 128 Héroes', th: '⚔️ สารานุกรมกลไก Dota 2 · 128 ฮีโร่' },
    '全英雄库': { en: '128 Heroes', ru: 'Все герои', es: '128 Héroes', th: '128 ฮีโร่' },
    '全球榜': { en: 'Ranks', ru: 'Топ', es: 'Top', th: 'อันดับ' },
    '英雄攻略': { en: 'Guides', ru: 'Гайды', es: 'Guías', th: 'ไกด์ฮีโร่' },
    '4×6箱子': { en: '4×6 Box', ru: '4×6 Ящики', es: 'Cajas 4×6', th: 'กล่อง 4×6' },
    '选人转盘': { en: 'Wheel', ru: 'Рулетка', es: 'Ruleta', th: 'วงล้อ' },
    '0.2秒自动追踪 · 稳拿500金': { en: '0.2s Auto-Track · Lock 500g', ru: '0.2с авто-трекер · 500з', es: 'Auto-Track 0.2s · 500g', th: 'ติดตามอัตโนมัติ 0.2วิ · 500g' },
    '31英雄转盘 · 4人一键摇车': { en: '31-Hero Wheel · 4P Squad Roll', ru: 'Рулетка 31 героя · Отряд 4P', es: 'Ruleta 31 Héroes · Squad 4P', th: 'วงล้อ 31 ฮีโร่ · สุ่มทีม 4 คน' },
    '全收集打卡 · 本局3槽心愿单': { en: 'Collection Tracker · 3-Slot Wish', ru: 'Коллекция · Вишлист 3 слота', es: 'Colección · Lista 3 Slots', th: 'เช็กลิสต์ของที่ระลึก · 3 ช่อง' },
    '6格装备 · 宝石孔位实算': { en: '6-Slot Gear · Gem Math', ru: '6 слотов · Самоцветы', es: '6 Slots · Gemas', th: '6 ช่องไอเทม · อัญมณี' },
    '星座星盘永久加点模拟': { en: 'Permanent Gear Tree Planner', ru: 'Калькулятор шестерён', es: 'Planificador de Engranajes', th: 'จำลองผังเกียร์ถาวร' },
    '16关金币/经验全拆解': { en: '16-Stage Gold & XP Simulator', ru: 'Симулятор золота/опыта 16 волн', es: 'Simulador Oro/XP 16 Fases', th: 'จำลองทอง/XP 16 ด่าน' },
    '🏆 录像 .dem 解析完成！如果这个免费自动上榜工具帮到了你，欢迎请站长喝杯奶茶支持服务器与解析器持续运行': {
      en: '🏆 Official .dem parsed! If this free auto-ranking tool helped you, consider buying the dev a coffee to keep the parser running',
      ru: '🏆 Реплей .dem разобран! Если инструмент помог — поддержите сервер чашкой кофе',
      es: '🏆 ¡Replay .dem verificado! Si esta herramienta gratuita te ayudó, invita un café para mantener el servidor',
      th: '🏆 ถอดรหัส .dem สำเร็จ! หากเครื่องมือนี้ช่วยคุณได้ ร่วมสนับสนุนค่าเซิร์ฟเวอร์ได้เลย',
    },
    '☕ 支持共建 · 解锁暗金框': { en: '☕ Support · Gold Frame', ru: '☕ Поддержать', es: '☕ Apoyar · Marco Oro', th: '☕ สนับสนุน · กรอบทอง' },
    '✨ 喜欢你的个人战绩主页与 1200×630 高清名片？请站长喝杯奶茶，永久点亮「暗金流光名片框 + 专属赞助徽章」': {
      en: '✨ Love your player stats & 1200×630 share card? Buy the dev a coffee to permanently unlock the Gold Card Frame & Supporter Badge',
      ru: '✨ Нравится карточка 1200×630? Поддержите проект и откройте золотую рамку навсегда',
      es: '✨ ¿Te gusta tu tarjeta 1200×630? Invita un café para desbloquear el Marco Dorado permanente',
      th: '✨ ชอบหน้าสถิติและการ์ด 1200×630 ไหม? สนับสนุนผู้พัฒนาเพื่อปลดล็อกกรอบทองถาวร',
    },
    '☕ 解锁暗金名片框': { en: '☕ Unlock Gold Frame', ru: '☕ Золотая рамка', es: '☕ Marco Dorado', th: '☕ ปลดล็อกกรอบทอง' },
    '迷乱奇境 · 暗黑狂欢数据殿堂': { en: 'Midway of Madness · Dark Carnival Hub', ru: 'Midway of Madness · Центр данных', es: 'Midway of Madness · Centro de Datos', th: 'Midway of Madness · ศูนย์ข้อมูล' },
    '官方 .dem 底层解包': { en: 'Official .dem Parsing', ru: 'Разбор .dem реплеев', es: 'Análisis .dem Oficial', th: 'ถอดรหัส .dem ทางการ' },
    '0.2秒洗牌开箱神器': { en: '0.2s Box Auto-Tracker', ru: 'Авто-трекер ящиков 0.2с', es: 'Auto-Tracker Cajas 0.2s', th: 'ติดตามกล่อง 0.2 วิ' },
    '全 31 英雄构筑攻略': { en: 'All 31 Hero Guides', ru: 'Гайды на 31 героя', es: 'Guías de 31 Héroes', th: 'ไกด์ครบ 31 ฮีโร่' },
    '🎁 0.2秒洗牌开箱神器 →': { en: '🎁 0.2s Box Auto-Tracker →', ru: '🎁 Авто-трекер ящиков →', es: '🎁 Auto-Tracker Cajas →', th: '🎁 ติดตามกล่อง 0.2 วิ →' },
    '📸 3合1成就截图查（纪念品/古董/全英雄） →': { en: '📸 3-in-1 Achievement Scanner →', ru: '📸 Сканер 3 достижений →', es: '📸 Escáner 3 en 1 de Logros →', th: '📸 สแกน 3 ความสำเร็จ →' },
    '📸 3合1 截图识别': { en: '📸 3-in-1 CV Scan', ru: '📸 Сканер 3-в-1', es: '📸 Escáner 3 en 1', th: '📸 สแกน 3-in-1' },
    '全成就截图一键查': { en: '3-in-1 Achievement Scanner', ru: 'Сканер 3 достижений', es: 'Escáner de Logros 3 en 1', th: 'สแกนความสำเร็จ 3-in-1' },
    '纪念品184 · 古董22 · 全英雄难5，粘贴即查缺漏': { en: '184 Souvenirs · 22 Antiques · 31 Heroes — paste to scan', ru: '184 сувенира · 22 антика · 31 герой — вставьте скрин', es: '184 recuerdos · 22 reliquias · 31 héroes — pega captura', th: '184 ของที่ระลึก · 22 ของเก่า · 31 ฮีโร่ — วางภาพสแกน' },
    '洗牌开箱助手': { en: 'Box Auto-Tracker', ru: 'Трекер ящиков', es: 'Tracker de Cajas', th: 'ตัวช่วยเปิดกล่อง' },
    '3合1成就截图查': { en: '3-in-1 Scanner', ru: 'Сканер 3-в-1', es: 'Escáner 3 en 1', th: 'สแกน 3-in-1' },
    '纪念品 · 古董 · 全英雄难5': { en: 'Souvenirs · Antiques · 31 Heroes', ru: 'Сувениры · Антик · 31 герой', es: 'Recuerdos · Reliquias · 31 Héroes', th: 'ของที่ระลึก · ของเก่า · 31 ฮีโร่' },
    '64节点齿轮树': { en: '64-Node Gear Tree', ru: 'Древо 64 шестерён', es: 'Árbol 64 Engranajes', th: 'ผังเกียร์ 64 โหนด' },
    '经济星级模拟器': { en: 'Gold & XP Simulator', ru: 'Симулятор золота/XP', es: 'Simulador Oro/XP', th: 'จำลองทองและ XP' },
    '正在同步实时实证统计…': { en: 'Syncing live .dem verified stats…', ru: 'Синхронизация статистики .dem…', es: 'Sincronizando estadísticas .dem en vivo…', th: 'กำลังซิงก์สถิติ .dem เรียลไทม์…' },
    '⚠️ 纪念品选率/胜率数据加载超时（可能是网络波动），点击右侧按钮重新拉取：': { en: '⚠️ Souvenir pick/win rate timed out (network hiccup) — click to retry:', ru: '⚠️ Таймаут загрузки статистики сувениров — нажмите для повтора:', es: '⚠️ Tiempo agotado al cargar estadísticas de recuerdos — haz clic para reintentar:', th: '⚠️ โหลดอัตราชนะของที่ระลึกหมดเวลา — กดปุ่มเพื่อลองใหม่:' },
    '🔄 重新加载纪念品胜率': { en: '🔄 Retry Souvenir Stats', ru: '🔄 Повторить загрузку', es: '🔄 Reintentar Carga', th: '🔄 โหลดสถิติอีกครั้ง' },
    '全难度混合（难1–难50+ 含胜负）出装': { en: 'All-Difficulty Mixed (Diff 1–50+ W/L) Builds', ru: 'Все сложности (Сложн. 1–50+)', es: 'Todas las Dificultades (Dif. 1–50+)', th: 'รวมทุกระดับ (ระดับ 1–50+)' },
    '口径：全难度混合（难1–难50+ 含胜负）出装': { en: 'Scope: All-Difficulty Mixed (Diff 1–50+ W/L) Builds', ru: 'Выборка: Все сложности (Сложн. 1–50+)', es: 'Alcance: Todas las Dificultades (Dif. 1–50+)', th: 'ขอบเขต: รวมทุกระดับ (ระดับ 1–50+)' },
    '范围：全难度混合（难1–难50+ 含胜负）出装': { en: 'Scope: All-Difficulty Mixed (Diff 1–50+ W/L) Builds', ru: 'Выборка: Все сложности (Сложн. 1–50+)', es: 'Alcance: Todas las Dificultades (Dif. 1–50+)', th: 'ขอบเขต: รวมทุกระดับ (ระดับ 1–50+)' },
    '📸 生成战绩海报图': { en: '📸 Generate Report Card PNG', ru: '📸 Создать постер PNG', es: '📸 Generar Póster PNG', th: '📸 สร้างโปสเตอร์สถิติ PNG' },
    '👑 实时 .dem 实证巅峰': { en: '👑 Live .dem Peak Record', ru: '👑 Рекорд .dem', es: '👑 Récord .dem en Vivo', th: '👑 สถิติสูงสุด .dem' },
    '全球最高已定级通关': { en: 'Highest Verified Clear', ru: 'Макс. пройденная сложность', es: 'Máx. Dificultad Superada', th: 'ความยากสูงสุดที่ผ่าน' },
    '全服最快速通': { en: 'Fastest Clear', ru: 'Рекорд скорости', es: 'Récord de Velocidad', th: 'เคลียร์เร็วที่สุด' },
    '查看完整榜单 →': { en: 'View Full Ranks →', ru: 'Все рейтинги →', es: 'Ver Ranking →', th: 'ดูอันดับทั้งหมด →' },
    '7日全服': { en: '7d Matches', ru: 'Матчи 7д', es: 'Partidas 7d', th: 'แมตช์ 7 วัน' },
    '实证定级': { en: '.dem Verified', ru: 'Проверено .dem', es: 'Verificado .dem', th: 'ยืนยัน .dem' },
    '出装样本': { en: 'Item Builds', ru: 'Сборки', es: 'Builds', th: 'ตัวอย่างไอเทม' },
    '底层图鉴': { en: 'Wiki Assets', ru: 'База вики', es: 'Enciclopedia', th: 'ฐานข้อมูลวิกิ' },
    '🎯 9/9 实测 100% · 0.2秒解算': { en: '🎯 9/9 Verified 100% · 0.2s Solve', ru: '🎯 9/9 — 100% · 0.2с', es: '🎯 9/9 Verificado 100% · 0.2s', th: '🎯 แม่นยำ 100% · 0.2 วิ' },
    '🎁 洗牌开箱神器 · 自动追踪 24 箱': { en: '🎁 Stage 10 Box Auto-Tracker (All 24 Boxes)', ru: '🎁 Авто-трекер 24 ящиков (Этап 10)', es: '🎁 Auto-Tracker de 24 Cajas (Fase 10)', th: '🎁 ติดตาม 24 กล่องอัตโนมัติ (ด่าน 10)' },
    '零安装浏览器本地捕获 Dota 2 窗口，0.2 秒自动锁定 7 轮洗牌终点并生成 4 人 500 金报点': {
      en: 'Zero-install local browser window capture — locks all 7 shuffle waves in 0.2s & generates a 4-player 500g callout',
      ru: 'Захват окна в браузере без установки: фиксирует 7 волн за 0.2с и даёт разметку 500з на 4 игроков',
      es: 'Captura local sin instalar: resuelve las 7 rondas en 0.2s y genera reparto de 500g para 4 jugadores',
      th: 'จับภาพหน้าต่างบนเบราว์เซอร์โดยไม่ต้องลงโปรแกรม ล็อก 7 รอบใน 0.2 วิ พร้อมแบ่งกล่อง 500g 4 คน',
    },
    '🏆 全球难度榜 & 职业选手榜': { en: '🏆 Global Difficulty Ranks & Pro Tracker', ru: '🏆 Мировой топ и Про-игроки', es: '🏆 Ranking Global y Pros', th: '🏆 อันดับโลก & โปรเพลเยอร์' },
    '粘贴 10 位录像编号 20 秒解包 4 人全伤害与宝石构筑，支持全球冲层榜与 580+ 职业主播同台追踪': {
      en: 'Paste any 10-digit Match ID for 20s .dem parsing of 4-player DPS & gems, plus global ranks & 580+ tracked pros',
      ru: 'Вставьте ID матча — за 20с разберём урон и самоцветы всех 4 игроков, мировой топ и 580+ про',
      es: 'Pega cualquier Match ID para analizar DPS y gemas en 20s, ranking global y 580+ pros',
      th: 'วาง Match ID เพื่อถอดรหัส .dem ใน 20 วิ ดูดาเมจ อัญมณี และอันดับโปรกว่า 580 คน',
    },
    '🎡 31 英雄': { en: '🎡 31 Heroes', ru: '🎡 31 герой', es: '🎡 31 Héroes', th: '🎡 31 ฮีโร่' },
    '一键随机摇 4 人车队 + 阵容体检': { en: '1-click 4-player squad roll & synergy check', ru: 'Случайный отряд 4P + проверка синергии', es: 'Equipo aleatorio 4P + sinergia', th: 'สุ่มทีม 4 คนพร้อมเช็กซินเนอร์จี' },
    '⚔️ 高难实证': { en: '⚔️ High-Diff Meta', ru: '⚔️ Высокая мета', es: '⚔️ Meta Alto', th: '⚔️ เมต้าระดับสูง' },
    '31 英雄抄作业': { en: '31 Hero Build Guides', ru: 'Гайды 31 героя', es: 'Guías 31 Héroes', th: 'ไกด์ 31 ฮีโร่' },
    '必拿纪念品 · 宝石强化 · 毕业出装': { en: 'Core souvenirs · Gems · Endgame builds', ru: 'Сувениры · Самоцветы · Сборки', es: 'Souvenirs · Gemas · Builds', th: 'ของที่ระลึก · อัญมณี · ไอเทม' },
    '🛠️ 实时演算': { en: '🛠️ Live Math', ru: '🛠️ Расчёт', es: '🛠️ Cálculo', th: '🛠️ คำนวณสด' },
    '装备宝石构筑台': { en: 'Gear & Gem Builder', ru: 'Билдер и самоцветы', es: 'Builder de Equipo', th: 'จัดไอเทมและอัญมณี' },
    '6 格孔位联动 + 4 人商店池配阵': { en: '6-slot gem sockets & 4-hero shop pool', ru: '6 слотов и пул магазина 4 героев', es: '6 slots y pool de tienda 4P', th: '6 ช่องอัญมณีและพูลร้าน 4 คน' },
    '🏺 收藏打卡': { en: '🏺 Collection', ru: '🏺 Коллекция', es: '🏺 Colección', th: '🏺 สะสม' },
    '全收集进度 · 本局 3 槽心愿单': { en: 'Full checklist & 3-slot run wishlist', ru: 'Чеклист коллекции и 3 слота', es: 'Progreso total y lista de 3 slots', th: 'เช็กลิสต์ครบชุดและ 3 ช่องหลัก' },
    '🔄 刷新排名': { en: '🔄 Refresh', ru: '🔄 Обновить', es: '🔄 Actualizar', th: '🔄 รีเฟรช' },
    '🏆 全球总榜': { en: '🏆 Global Ranks', ru: '🏆 Мировой топ', es: '🏆 Ranking Global', th: '🏆 อันดับโลก' },
    '今天玩谁转盘': { en: 'Hero Roulette Wheel', ru: 'Рулетка героев', es: 'Ruleta de Héroes', th: 'วงล้อสุ่มฮีโร่' },
    '纪念品记录器': { en: 'Souvenir Tracker', ru: 'Трекер сувениров', es: 'Rastreador de Souvenirs', th: 'บันทึกของที่ระลึก' },
    'LIQUIPEDIA PROS & STREAMERS · 职业选手 + 斗鱼 / 虎牙 / Twitch 实证榜': {
      en: 'LIQUIPEDIA PROS & STREAMERS · PROS + DOUYU / HUYA / TWITCH VERIFIED',
      ru: 'LIQUIPEDIA PROS & STREAMERS · ПРО + DOUYU / HUYA / TWITCH',
      es: 'LIQUIPEDIA PROS & STREAMERS · PROS + DOUYU / HUYA / TWITCH',
      th: 'LIQUIPEDIA PROS & STREAMERS · โปร + DOUYU / HUYA / TWITCH',
    },
    '职业选手 & 主播排行榜': { en: 'Pro Players & Streamers', ru: 'Про и стримеры', es: 'Pros y Streamers', th: 'โปรและสตรีมเมอร์' },
    '±较均值': { en: '± vs avg', ru: '± к сред.', es: '± vs prom.', th: '± เทียบเฉลี่ย' },
    '采样基准': { en: 'sample baseline', ru: 'база выборки', es: 'base de muestra', th: 'ฐานตัวอย่าง' },
    '= 相对该英雄均值的真实胜率增益（悬停看原始胜率）': {
      en: '= true win-rate lift vs hero tier baseline (hover for raw WR)',
      ru: '= прирост винрейта к среднему по герою (наведите для базового WR)',
      es: '= mejora real de WR frente al promedio del héroe (hover para WR bruto)',
      th: '= ส่วนต่างอัตราชนะเทียบค่าเฉลี่ยฮีโร่ (ชี้เพื่อดู WR ดิบ)',
    },
    '进群': { en: 'Chat', ru: 'Чат', es: 'Chat', th: 'กลุ่ม' },
    '支持': { en: 'Support', ru: 'Поддержка', es: 'Apoyar', th: 'สนับสนุน' },
    '搜索': { en: 'Search', ru: 'Поиск', es: 'Buscar', th: 'ค้นหา' },
    '力': { en: 'STR', ru: 'СИЛ', es: 'FUE', th: 'STR' },
    '敏': { en: 'AGI', ru: 'ЛОВ', es: 'AGI', th: 'AGI' },
    '智': { en: 'INT', ru: 'ИНТ', es: 'INT', th: 'INT' },
    '全': { en: 'UNI', ru: 'УНИ', es: 'UNI', th: 'UNI' },
    '力量': { en: 'Strength', ru: 'Сила', es: 'Fuerza', th: 'Strength' },
    '敏捷': { en: 'Agility', ru: 'Ловкость', es: 'Agilidad', th: 'Agility' },
    '智力': { en: 'Intelligence', ru: 'Интеллект', es: 'Inteligencia', th: 'Intelligence' },
    '全才': { en: 'Universal', ru: 'Универсальный', es: 'Universal', th: 'Universal' },
    '到': { en: 'to', ru: 'до', es: 'a', th: 'ถึง' },
    '是': { en: 'Yes', ru: 'Да', es: 'Sí', th: 'ใช่' },
    '否': { en: 'No', ru: 'Нет', es: 'No', th: 'ไม่' },
    '无': { en: 'None', ru: 'Нет', es: 'Ninguno', th: 'ไม่มี' },
    '全空': { en: 'Empty All', ru: 'Сброс', es: 'Vacío', th: 'ว่างทั้งหมด' },
    '全绿': { en: 'All Common', ru: 'Все обычн.', es: 'Todo Común', th: 'เขียวทั้งหมด' },
    '全蓝': { en: 'All Uncommon', ru: 'Все необычн.', es: 'Todo Poco Común', th: 'ฟ้าทั้งหมด' },
    '全紫': { en: 'All Rare', ru: 'Все редк.', es: 'Todo Raro', th: 'ม่วงทั้งหมด' },
    '全金': { en: 'All Legend', ru: 'Все легенд.', es: 'Todo Legend.', th: 'ทองทั้งหมด' },
    '全红': { en: 'All Eldritch', ru: 'Все жуткие', es: 'Todo Eldritch', th: 'แดงทั้งหมด' },
    '相关资源': { en: 'Resources', ru: 'Ресурсы', es: 'Recursos', th: 'ทรัพยากร' },
    '折扣': { en: 'Discounts', ru: 'Скидки', es: 'Descuentos', th: 'ส่วนลด' },
    '运气': { en: 'Luck', ru: 'Удача', es: 'Suerte', th: 'โชค' },
    '生存': { en: 'Survival', ru: 'Выживание', es: 'Supervivencia', th: 'เอาตัวรอด' },
    '进攻': { en: 'Offense', ru: 'Атака', es: 'Ataque', th: 'โจมตี' },
    '通用': { en: 'Utility', ru: 'Утилити', es: 'Utilidad', th: 'อรรถประโยชน์' },
    '经济': { en: 'Economy', ru: 'Экономика', es: 'Economía', th: 'เศรษฐกิจ' },
    '辅助': { en: 'Support', ru: 'Саппорт', es: 'Soporte', th: 'ซัพพอร์ต' },
    '全部': { en: 'All', ru: 'Все', es: 'Todo', th: 'ทั้งหมด' },
    '本': { en: '×', ru: ' шт.', es: '×', th: ' เล่ม' },
    '次': { en: '×', ru: ' раз', es: '×', th: ' ครั้ง' },
  };

  // High-priority multi-character inline phrases (always applied before regexes)
  const INLINE_PHRASES = [
    ['⚡ 分档速通挑战榜：', '⚡ Tier Speedruns:', '⚡ Спидраны по сложностям:', '⚡ Speedruns por nivel:', '⚡ แข่งสปีดรันตามระดับ:'],
    ['⚡ 难5速通', '⚡ Diff 5 Speed', '⚡ Сл.5 Спидран', '⚡ Dif.5 Rápido', '⚡ สปีด 5'],
    ['⚡ 难10速通', '⚡ Diff 10 Speed', '⚡ Сл.10 Спидран', '⚡ Dif.10 Rápido', '⚡ สปีด 10'],
    ['⚡ 难20速通', '⚡ Diff 20 Speed', '⚡ Сл.20 Спидран', '⚡ Dif.20 Rápido', '⚡ สปีด 20'],
    ['⚡ 难50速通', '⚡ Diff 50 Speed', '⚡ Сл.50 Спидран', '⚡ Dif.50 Rápido', '⚡ สปีด 50'],
    ['👑 难100速通', '👑 Diff 100 Speed', '👑 Сл.100 Спидран', '👑 Dif.100 Rápido', '👑 สปีด 100'],
    ['🔮 阿哈利姆速通', '🔮 Aghanim Speed', '🔮 Аганим Спидран', '🔮 Aghanim Rápido', '🔮 สปีดอากานิม'],
    ['📸 4人通关海报', '📸 Squad Clear Card', '📸 Постер прохождения', '📸 Tarjeta de Victoria', '📸 การ์ดชัยชนะทีม'],
    ['📸 导出 80 点海报', '📸 Export 80-Pt Card', '📸 Карточка 80 шестерён', '📸 Exportar Tarjeta 80 pts', '📸 สร้างการ์ด 80 แต้ม'],
    ['🔗 复制加点链接', '🔗 Copy Build Link', '🔗 Ссылка на билд', '🔗 Copiar enlace', '🔗 คัดลอกลิงก์บิลด์'],
    ['进构筑台 →', 'Open Builder →', 'В конструктор →', 'Abrir Builder →', 'เปิดบิลเดอร์ →'],
    ['单刷 SOLO', 'SOLO CLEAR', 'СОЛО ПРОХОЖДЕНИЕ', 'SOLO', 'โซโล่'],
    ['双人 DUO', 'DUO CLEAR', 'ДУО ПРОХОЖДЕНИЕ', 'DUO', 'ดูโอ้'],
    ['三人 TRIO', 'TRIO CLEAR', 'ТРИО ПРОХОЖДЕНИЕ', 'TRIO', 'ทริโอ้'],
    ['Bug 反馈 · 数据纠错 · 功能建议 · 商务合作 / 广告投放（中/EN/RU 均直达站长）', 'Bug reports · Data fixes · Feature ideas · Sponsorships & Ads (EN/RU/CN welcome)', 'Баги · Исправления · Идеи · Реклама и сотрудничество (RU/EN/CN)', 'Reportes de bugs · Correcciones · Sugerencias · Publicidad y patrocinios', 'แจ้งบั๊ก · แก้ไขข้อมูล · เสนอฟีเจอร์ · ติดต่อโฆษณาและสปอนเซอร์'],
    ['官方联系邮箱（Bug 截图 / 商务合作 / 广告投放）', 'Official Contact Email (Bug screenshots / Sponsorships / Ads)', 'Официальная почта (Скриншоты багов / Реклама / Партнёрство)', 'Correo oficial (Capturas de bugs / Patrocinios / Publicidad)', 'อีเมลติดต่อทางการ (ส่งภาพบั๊ก / โฆษณา / สปอนเซอร์)'],
    ['详细内容（可附对局 ID、工具名或具体复现步骤）', 'Details (include Match ID, tool name, or repro steps if applicable)', 'Подробности (укажите ID матча, инструмент или шаги воспроизведения)', 'Detalles (incluye ID de partida, herramienta o pasos)', 'รายละเอียด (แนบ Match ID ชื่อเครื่องมือ หรือวิธีทำให้เกิดซ้ำได้)'],
    ['请描述你遇到的问题、数据纠错、想要的新功能，或合作意向…', 'Describe a bug, data fix, feature idea, or business inquiry…', 'Опишите баг, ошибку в данных, идею новой функции или предложение о сотрудничестве…', 'Describe un bug, corrección de datos, sugerencia o consulta comercial…', 'อธิบายปัญหา ข้อมูลที่ผิด ฟีเจอร์ที่อยากได้ หรือข้อเสนอความร่วมมือ…'],
    ['你的联系方式（选填，方便站长回复）', 'Your Contact (optional, so we can reply)', 'Ваши контакты (необязательно, для ответа)', 'Tu contacto (opcional, para responderte)', 'ช่องทางติดต่อกลับ (ไม่บังคับ)'],
    ['邮箱 / Discord / 微信 / Steam 好友码（选填）', 'Email / Discord / Steam Friend ID (optional)', 'Email / Discord / Steam ID (необязательно)', 'Email / Discord / Steam ID (opcional)', 'อีเมล / Discord / Steam Friend ID (ไม่บังคับ)'],
    ['✉️ 意见反馈 / 商务合作：contact@dota2midway.site', '✉️ Feedback & Business: contact@dota2midway.site', '✉️ Обратная связь и реклама: contact@dota2midway.site', '✉️ Comentarios y negocios: contact@dota2midway.site', '✉️ ข้อเสนอแนะและติดต่องาน: contact@dota2midway.site'],
    ['✉️ 商务合作 / 广告投放：', '✉️ Business / Sponsorships: ', '✉️ Реклама и партнёрство: ', '✉️ Negocios / Patrocinios: ', '✉️ ติดต่อโฆษณา / สปอนเซอร์: '],
    ['直达站长后台 · 无需登录', 'Sent straight to the maintainer · No login required', 'Напрямую автору сайта · без входа', 'Directo al creador · Sin registro', 'ส่งตรงถึงผู้ดูแลเว็บ · ไม่ต้องล็อกอิน'],
    ['✉️ 意见反馈与商务联系', '✉️ Feedback & Contact', '✉️ Обратная связь и контакты', '✉️ Comentarios y Contacto', '✉️ แจ้งปัญหาและติดต่อเรา'],
    ['意见反馈与商务联系', 'Feedback & Contact', 'Обратная связь и контакты', 'Comentarios y Contacto', 'แจ้งปัญหาและติดต่อเรา'],
    ['✉️ 反馈与联系', '✉️ Feedback / Contact', '✉️ Связь / Отзыв', '✉️ Contacto', '✉️ ติดต่อ / แจ้งปัญหา'],
    ['📝 在线反馈', '📝 Send Feedback', '📝 Написать отзыв', '📝 Enviar comentario', '📝 ส่งข้อความ'],
    ['📋 复制邮箱', '📋 Copy Email', '📋 Копировать', '📋 Copiar email', '📋 คัดลอกอีเมล'],
    ['✉️ 发邮件', '✉️ Email Us', '✉️ Написать', '✉️ Enviar correo', '✉️ ส่งอีเมล'],
    ['📝 联系站长', '📝 Contact', '📝 Связаться', '📝 Contactar', '📝 ติดต่อแอดมิน'],
    ['🐛 Bug 反馈', '🐛 Bug Report', '🐛 Баг', '🐛 Error / Bug', '🐛 แจ้งบั๊ก'],
    ['💡 功能建议', '💡 Feature Idea', '💡 Идея', '💡 Sugerencia', '💡 เสนอฟีเจอร์'],
    ['🤝 商务合作', '🤝 Business / Ads', '🤝 Реклама', '🤝 Negocios', '🤝 โฆษณา / งาน'],
    ['💬 其他', '💬 Other', '💬 Другое', '💬 Otro', '💬 อื่นๆ'],
    ['反馈类型', 'Category', 'Категория', 'Categoría', 'หมวดหมู่'],
    ['🚀 提交反馈', '🚀 Send Feedback', '🚀 Отправить', '🚀 Enviar', '🚀 ส่งข้อความ'],
    ['🏆 排行榜 · 全球榜 / 职业榜', '🏆 Ranks · Global / Pro Players', '🏆 Топ · Мировой / Про-игроки', '🏆 Ranking · Global / Jugadores Pro', '🏆 อันดับ · โลก / โปรเพลเยอร์'],
    ['录像实证数据库 · 24h 自动扩库进度条', 'Replay-Verified Database · 24h Auto-Expansion Progress', 'База реплеев · 24ч авто-пополнение', 'Base de Replays Verificados · Progreso 24h', 'ฐานข้อมูลรีเพลย์ · แถบอัปเดตอัตโนมัติ 24 ชม.'],
    ['目前微信综合群与高难冲层群均已满 200 人，无法直接扫码入群，只能由好友邀请进群！请', 'Both General & High-Diff WeChat groups reached the 200-member cap (invite-only). Please ', 'Оба WeChat-чата достигли лимита 200 чел. (только по инвайту). Пожалуйста, ', 'Ambos grupos de WeChat llegaron al límite de 200 (solo invitación). Por favor, ', 'กลุ่ม WeChat ทั้งสองเต็ม 200 คนแล้ว (ต้องเชิญเข้าเท่านั้น) กรุณา '],
    ['扫码加站长个人微信好友', 'scan to add the Host on WeChat', 'добавьте админа в WeChat по QR', 'escanea para agregar al admin en WeChat', 'สแกนแอด WeChat แอดมิน'],
    ['（备注进综合群或高难群），由站长拉你入群；也可去开黑大厅挂名片，搭配 KOOK 25 个 4 人语音房秒组稳车。', ' (note General or High-Diff) for a group invite — or post a card in the LFG Hall & use our 25× 4-player KOOK voice rooms.', ' (укажите чат), чтобы получить инвайт — или зайдите в LFG-лобби и 25 голосовых комнат KOOK.', ' (indica General o Dif. Alta) para la invitación — o publica tu tarjeta en la Sala LFG y usa las 25 salas KOOK.', ' (ระบุกลุ่มที่ต้องการ) เพื่อดึงเข้ากลุ่ม หรือโพสต์หาตี้ที่ล็อบบี้ LFG + ห้องเสียง KOOK 25 ห้อง'],
    ['目前微信综合群与高难冲层群均已满 200 人，无法直接扫码入群，只能由好友邀请进群。', 'Both General & High-Diff WeChat groups reached the 200-member cap (invite-only).', 'Оба WeChat-чата полны (200 чел., вход только по инвайту).', 'Ambos grupos de WeChat llegaron a 200 miembros (solo invitación).', 'กลุ่ม WeChat เต็ม 200 คนแล้ว ต้องเชิญเข้ากลุ่มเท่านั้น'],
    ['请扫码添加', 'Scan to add ', 'Сканируйте, чтобы добавить ', 'Escanea para agregar a ', 'สแกนเพื่อเพิ่ม '],
    ['站长个人微信好友', 'the Host on WeChat', 'админа в WeChat', 'al admin en WeChat', 'เพื่อน WeChat แอดมิน'],
    ['，备注「迷乱进群 / 高难群」即可拉你入群！', ' and note "Midway / High-Diff" for an invite!', ' и укажите «Midway» для инвайта!', ' y escribe «Midway» para recibir invitación!', ' และระบุ "Midway" เพื่อรับคำเชิญเข้ากลุ่ม!'],
    ['支持全 31 英雄逐孔宝石品质调节、邪异诅咒 +50% 词缀倍率、齿轮树联动、Boss 难 1–难 100 实战 TTK 木桩与 1200×630 高清分享卡导出。', 'Full 31-hero per-socket Gem quality tuning, Eldritch Curse +50% multiplier, Gear Tree sync, Boss Diff 1–100 live TTK dummy & 1200×630 HD share card export.', 'Настройка самоцветов для всех 31 героя, +50% жутких аффиксов, дерево шестерён, TTK-манекен Boss Сложн. 1–100 и экспорт карточек 1200×630.', 'Ajuste de gemas para los 31 héroes, multiplicador +50% Eldritch, árbol de engranajes, muñeco TTK de Jefe Dif. 1–100 y tarjeta HD 1200×630.', 'ปรับจูนอัญมณีครบ 31 ฮีโร่ ตัวคูณคำสาป +50% เชื่อมต้นไม้เฟือง จำลอง TTK บอสระดับ 1–100 และส่งออกการ์ด HD 1200×630'],
    ['点击槽位挑选「', 'Click a slot to pick "', 'Нажмите на слот, чтобы выбрать «', 'Haz clic en una ranura para elegir "', 'คลิกช่องเพื่อเลือก "'],
    ['」专属或通用纪念品', '" Exclusive or General Souvenirs', '» — эксклюзивные или общие сувениры', '" (Souvenirs exclusivos o generales)', '" ของที่ระลึกเฉพาะตัวหรือทั่วไป'],
    ['Boss 缩放生命值', 'Boss Scaled HP', 'Масштаб. HP босса', 'HP escalado del Jefe', 'HP บอสตามระดับ'],
    [' (已封顶)', ' (Capped)', ' (Макс.)', ' (Tope)', ' (ตันแล้ว)'],
    ['（已封顶）', ' (Capped)', ' (Макс.)', ' (Tope)', ' (ตันแล้ว)'],
    ['单局 hero_healing', 'Max Single-Match Healing', 'Макс. лечение за матч', 'Curación máx. en partida', 'ฮีลสูงสุดต่อเกม'],
    ['💡 当前为自定义 4 人组合（未落入全服热度前 20 固定阵容）。', '💡 Custom 4-player comp (outside the top 20 global meta stacks).', '💡 Пользовательский состав из 4 героев (вне топ-20 меты).', '💡 Composición personalizada de 4 héroes (fuera del top 20 global).', '💡 ทีมกำหนดเอง 4 ฮีโร่ (อยู่นอก Top 20 เมต้ายอดนิยม)'],
    ['实时扫描 4 人商店直出、合成散件带出与打折升级池 · 点击装备可查合成树与宝石规则', 'Live scan of 4-player shop direct buys, component pickups & discounted upgrades · Click any item for Recipe Tree & Gem rules', 'Анализ прямых покупок, сборки и скидок для 4 игроков · Нажмите на предмет для дерева рецептов', 'Escaneo en vivo de compras directas, componentes y mejoras con descuento · Haz clic para ver receta y gemas', 'สแกนร้านค้า 4 คนแบบสด ทั้งซื้อตรง ชิ้นส่วนผสม และส่วนลดอัปเกรด · คลิกไอเทมเพื่อดูสูตรผสม'],
    ['金色：打折升级', 'Gold: Discounted Upgrade', 'Золотой: апгрейд со скидкой', 'Dorado: mejora con descuento', 'สีทอง: อัปเกรดลดราคา'],
    ['伤害触发阈值（%最大血量）', 'DMG Trigger Threshold (% Max HP)', 'Порог урона (% макс. HP)', 'Umbral de daño (% HP máx.)', 'เกณฑ์ดาเมจกระตุ้น (% HP สูงสุด)'],
    ['📐 录像实测官方公式（已用难 5 / 19 / 41 / 44 / 50 官方 .dem 校验 ±2 血精度）：Boss 随难度自动升级，', '📐 Replay-Verified Formula (validated to ±2 HP against official Diff 5 / 19 / 41 / 44 / 50 .dem files): Bosses scale automatically with Difficulty; ', '📐 Формула из реплеев (точность ±2 HP по .dem Сложн. 5/19/41/44/50): боссы растут со сложностью; ', '📐 Fórmula verificada en replays (±2 HP en .dem Dif. 5/19/41/44/50): los jefes escalan con la dificultad; ', '📐 สูตรยืนยันจากรีเพลย์จริง (แม่นยำ ±2 HP จาก .dem ระดับ 5/19/41/44/50): บอสเติบโตตามความยาก; '],
    ['魔抗上限 90%', 'Magic Resist Cap 90%', 'Лимит маг. сопротивления 90%', 'Tope de Res. Mágica 90%', 'ต้านเวทสูงสุด 90%'],
    ['（木偶王难 11 封顶、幕间 Boss 难 20–21 封顶）、', ' (Cogliacci caps at Diff 11, Mini-Bosses at Diff 20–21), ', ' (Кольяччи на Сложн. 11, мини-боссы на 20–21), ', ' (Cogliacci llega al tope en Dif. 11, mini-jefes en 20–21), ', ' (Cogliacci ตันที่ระดับ 11, มินิบอสที่ 20–21), '],
    ['护甲上限 150', 'Armor Cap 150', 'Лимит брони 150', 'Tope de Armadura 150', 'เกราะสูงสุด 150'],
    ['（木偶王难 44 封顶，90.0% 物理减伤）；难 6 起每级额外叠加 +3% 血量倍率。', ' (Cogliacci caps at Diff 44 for 90.0% physical mitigation); from Diff 6+, each level adds +3% HP scaling.', ' (Кольяччи на Сложн. 44 — 90.0% физ. снижения); со Сложн. 6+ каждый уровень даёт +3% к HP.', ' (Cogliacci en Dif. 44 para 90.0% mitigación física); desde Dif. 6+, cada nivel suma +3% HP.', ' (Cogliacci ตันที่ระดับ 44 ลดดาเมจกายภาพ 90.0%); ตั้งแต่ระดับ 6+ บวก HP +3% ต่อระดับ'],
    ['最高冲层 难', 'Highest Push Diff ', 'Макс. штурм Сложн. ', 'Máx. intento Dif. ', 'ระดับดันสูงสุด '],
    ['高难冲层 80点', 'High-Diff Push (80 pts)', 'Штурм выс. сложн. (80)', 'Alta Dif. (80 pts)', 'ดันระดับสูง (80 แต้ม)'],
    ['法核满配 80点', 'Magic Core Full (80 pts)', 'Маг-кор макс. (80)', 'Núcleo Mágico (80 pts)', 'สายเวทเต็ม (80 แต้ม)'],
    ['⚠️ 超出游戏内 80 点上限！', '⚠️ Exceeds 80-pt in-game cap!', '⚠️ Превышен лимит 80 очков!', '⚠️ ¡Supera el límite de 80 pts!', '⚠️ เกินขีดจำกัด 80 แต้มในเกม!'],
    ['/ 80 上限', '/ 80 cap', '/ 80 лимит', '/ 80 máx.', '/ 80 สูงสุด'],
    ['新胜局云端解析中', 'new win(s) analyzing in cloud', 'нов. побед(ы) в анализе', 'nueva(s) victoria(s) en análisis', 'ชัยชนะใหม่กำลังวิเคราะห์บนคลาวด์'],
    [' 车队（国服）', ' Squad (CN)', ' Сквад (CN)', ' Escuadrón (CN)', ' ทีม (CN)'],
    [' 车队', ' Squad', ' Сквад', ' Escuadrón', ' ทีม'],
    ['·凯', '·Kez', '·Kez', '·Kez', '·Kez'],
    ['风行·', 'Windranger·', 'Windranger·', 'Windranger·', 'Windranger·'],
    ['小工具', 'Tools', 'Утилиты', 'Herramientas', 'เครื่องมือ'],
    ['🎪 小工具 · 开箱慢放/转盘/纪念品打卡', '🎪 Tools · Chest Tracker / Wheel / Souvenirs', '🎪 Утилиты · Сундуки / Колесо / Сувениры', '🎪 Herramientas · Cofres / Ruleta / Souvenirs', '🎪 เครื่องมือ · กล่อง / วงล้อ / ของที่ระลึก'],
    ['实用神器', 'Utilities', 'Утилиты', 'Útiles', 'ตัวช่วย'],
    ['🎪 游乐场实用小工具', '🎪 Carnival Toolbox', '🎪 Инструменты Карнавала', '🎪 Herramientas del Carnaval', '🎪 กล่องเครื่องมือคาร์นิวัล'],
    ['🎁 洗牌开箱助手', '🎁 Mystery Shuffle Helper', '🎁 Помощник сундуков', '🎁 Asistente de Cofres', '🎁 ตัวช่วยสลับกล่อง'],
    ['0.25×本地慢放·插旗找500金', '0.25x Local Slow-Mo · Pin 500g', '0.25× замедление · пины 500g', 'Cámara lenta 0.25× · Pin 500g', 'สโลว์ 0.25× · ปักหมุด 500g'],
    ['🎡 今天玩谁转盘', '🎡 Who to Play? Wheel', '🎡 Колесо героев', '🎡 Ruleta de Héroes', '🎡 วงล้อสุ่มฮีโร่'],
    ['31英雄转盘·4人一键摇阵容', '31-Hero Wheel · 4P Squad Roll', 'Колесо 31 героя · Сквад 4 чел.', 'Ruleta 31 héroes · Equipo 4P', 'วงล้อ 31 ฮีโร่ · สุ่มตี้ 4 คน'],
    ['🏺 纪念品记录器', '🏺 Souvenir Checklist', '🏺 Трекер сувениров', '🏺 Lista de Souvenirs', '🏺 เช็กลิสต์ของที่ระลึก'],
    ['全收集打卡·本局3槽心愿单', 'Collection Tracker · 3-Slot Run List', 'Коллекция · 3 слота на забег', 'Colección · 3 objetivos por partida', 'สะสมครบ · ปักหมุด 3 ชิ้นในเกม'],
    ['0.25×慢放', '0.25x Slow-Mo', '0.25× замедл.', '0.25× lento', 'สโลว์ 0.25×'],
    ['4人摇阵容', '4P Roll', '4P сквад', 'Equipo 4P', 'สุ่มตี้ 4 คน'],
    ['🎁 神秘盲盒派对 · 洗牌开箱助手', '🎁 Mystery Shuffle · Chest Slow-Mo & Pin Tracker', '🎁 Таинственная перетасовка · Трекер сундуков', '🎁 Mystery Shuffle · Rastreador de Cofres', '🎁 Mystery Shuffle · ตัวช่วยตามกล่อง'],
    ['🎥 录屏慢放标点', '🎥 Screen-Capture Slow-Mo', '🎥 Запись и замедление', '🎥 Captura cámara lenta', '🎥 อัดจอสโลว์โมชัน'],
    ['🧩 12 格交互追踪板', '🧩 12-Chest Interactive Board', '🧩 Доска 12 сундуков', '🧩 Tablero de 12 Cofres', '🧩 กระดาน 12 กล่อง'],
    ['🔴 捕获 Dota 2 窗口开始录制', '🔴 Capture Dota 2 Window & Record', '🔴 Захват окна Dota 2 и запись', '🔴 Capturar ventana de Dota 2', '🔴 จับภาพหน้าต่าง Dota 2'],
    ['📂 导入本地录屏视频', '📂 Load Local Video File', '📂 Загрузить локальное видео', '📂 Cargar video local', '📂 เปิดไฟล์วิดีโอในเครื่อง'],
    ['🎡 今天玩谁？奇境命运大转盘', '🎡 Who to Play? Dark Carnival Hero Roulette', '🎡 Кем сыграть? Колесо героев Midway', '🎡 ¿A quién jugar? Ruleta de Héroes', '🎡 เล่นตัวอะไรดี? วงล้อสุ่มฮีโร่'],
    ['🎡 转动命运转盘', '🎡 Spin the Wheel', '🎡 Крутить колесо', '🎡 Girar la ruleta', '🎡 หมุนวงล้อ'],
    ['🤝 4 人整队一键摇阵容', '🤝 Roll 4-Player Squad', '🤝 Случайный сквад (4 чел.)', '🤝 Sortear equipo de 4', '🤝 สุ่มทีม 4 คน'],
    ['🏺 纪念品全收集打卡 & 本局 3 槽追踪器', '🏺 Souvenir Collection & 3-Slot Run Tracker', '🏺 Коллекция сувениров и 3 слота на забег', '🏺 Colección de Souvenirs y Objetivos (3 ranuras)', '🏺 เช็กลิสต์ของที่ระลึก & เป้าหมาย 3 ช่อง'],
    ['👑 迷乱之王殿堂 · 全球前三车队（一键直查）', '👑 The Midway Kings · Global Top 3 Squads (1-Click Lookup)', '👑 Короли Midway · Топ-3 мировых сквада (в 1 клик)', '👑 Los Reyes de Midway · Top 3 Global (1 clic)', '👑 ราชาแห่ง Midway · 3 ทีมอันดับต้นของโลก (คลิกเดียว)'],
    ['实时同步天梯前三', 'Live Top-3 Ladder', 'Топ-3 в реальном времени', 'Top 3 en vivo', 'อัปเดตสด Top 3'],
    ['迷乱之王', 'The Midway Kings', 'Короли Midway', 'Los Reyes de Midway', 'ราชาแห่ง Midway'],
    ['迷乱领主', 'Midway Lord', 'Лорд Midway', 'Señor Midway', 'จ้าว Midway'],
    ['迷乱先锋', 'Midway Elite', 'Элита Midway', 'Élite Midway', 'ยอดฝีมือ Midway'],
    ['👾 小怪图鉴与机制', '👾 Creeps & Elites Wiki', '👾 Вики мобов и элиты', '👾 Wiki de Enemigos', '👾 วิกิมอนสเตอร์และลูกน้อง'],
    ['Boss 与小怪图鉴、16关经济与隐藏阿哈利姆', 'Boss & Creep Wiki, 16-Stage Economy & Secret Aghanim', 'Вики боссов и мобов, экономика 16 стадий и Аганим', 'Wiki de Jefes y Enemigos, Economía y Aghanim', 'วิกิบอสและลูกน้อง เศรษฐกิจ 16 ด่าน และ Aghanim'],
    ['👹 Boss 与小怪 · 机制图鉴', '👹 Bosses & Creeps · Mechanics Wiki', '👹 Боссы и мобы · Вики механик', '👹 Jefes y Enemigos · Wiki', '👹 บอสและมอนสเตอร์ · วิกิกลไก'],
    ['按获得顺序 · ', 'In Pick Order · ', 'По порядку получения · ', 'Por orden de obtención · ', 'เรียงตามลำดับที่ได้ · '],
    ['1-5 奖励', '1-5 Bonus', '1-5 Бонус', '1-5 Bonus', '1-5 โบนัส'],
    ['2-5 奖励', '2-5 Bonus', '2-5 Бонус', '2-5 Bonus', '2-5 โบนัส'],
    ['开局 · ', 'Start · ', 'Старт · ', 'Inicio · ', 'เริ่มเกม · '],
    ['终局 · ', 'Final · ', 'Финал · ', 'Final · ', 'บอสใหญ่ · '],
    ['群已满200人·仅支持加站长邀请进群', 'Groups Full (200) · Add Host for Invite Only', 'Чаты полны (200) · только инвайт админа', 'Grupos llenos (200) · Solo por invitación', 'กลุ่มเต็ม 200 · แอดแอดมินเพื่อดึงเข้ากลุ่มเท่านั้น'],
    ['💬 群已满 200 人 · 仅支持加站长好友邀请进群', '💬 Groups Full (200) · Add Host to Join', '💬 Чаты полны (200) · добавьте админа', '💬 Grupos llenos (200) · Agrega al admin', '💬 กลุ่มเต็ม 200 · แอดแอดมินเพื่อดึงเข้ากลุ่ม'],
    ['💬 加站长好友 · 邀请进大肥鹅Q 迷乱开黑群', '💬 Add Host on WeChat for Group Invite', '💬 Добавить админа WeChat для инвайта', '💬 Agregar al admin en WeChat para entrar', '💬 แอด WeChat แอดมินเพื่อดึงเข้ากลุ่ม'],
    ['💬 加站长微信进开黑群', '💬 Add Host for WeChat Group', '💬 WeChat админа (инвайт в чат)', '💬 WeChat del admin (invitación)', '💬 แอด WeChat แอดมินเข้ากลุ่ม'],
    ['各群已满 200 人 · 只能邀请进群，扫码加好友拉群', 'All groups reached 200 — invite only, add host to join', 'Чаты достигли 200 чел. — вход только по инвайту админа', 'Grupos llenos (200) — solo invitación, agrega al admin', 'กลุ่มเต็ม 200 คนแล้ว ต้องเชิญเข้ากลุ่ม แอดแอดมินได้เลย'],
    ['各群已满 200 人只能邀请进群 · 扫码加站长好友拉群', 'Groups full (200, invite only) · Scan to add host', 'Чаты полны (200, инвайт) · сканируйте QR админа', 'Grupos llenos (200, invitación) · Escanea al admin', 'กลุ่มเต็ม 200 ต้องเชิญเข้ากลุ่ม · สแกนแอดแอดมิน'],
    ['💬 放大站长好友二维码', '💬 Enlarge Host WeChat QR', '💬 Увеличить QR админа', '💬 Ampliar QR del admin', '💬 ขยาย QR แอดมิน'],
    ['💬 加站长拉群', '💬 Add Host', '💬 Админ', '💬 Admin', '💬 แอดแอดมิน'],
    ['💬 加站长进群', '💬 Add Host', '💬 Инвайт в чат', '💬 Entrar al grupo', '💬 แอดเข้ากลุ่ม'],
    ['大肥鹅Q 迷乱微信开黑群 & 开黑大厅', 'bigfatpenguinQ WeChat Groups & LFG Hall', 'WeChat-чаты bigfatpenguinQ и Лобби LFG', 'Grupos WeChat bigfatpenguinQ y Sala LFG', 'กลุ่ม WeChat bigfatpenguinQ และล็อบบี้หาตี้'],
    ['微信扫一扫 · 手机可长按识别上方站长个人二维码添加好友', 'Scan with WeChat (or long-press on mobile) to add host as friend', 'Сканируйте в WeChat (или зажмите на телефоне), чтобы добавить админа', 'Escanea con WeChat (o mantén pulsado en móvil) para agregar al admin', 'สแกนด้วย WeChat (หรือกดค้างบนมือถือ) เพื่อเพิ่มเพื่อนแอดมิน'],
    ['微信群已满 200 人 · 扫码加站长好友邀请进群 · KOOK 43627612', 'WeChat Groups Full (200) · Add Host for Invite · KOOK 43627612', 'Чаты WeChat полны (200) · инвайт через админа · KOOK 43627612', 'Grupos WeChat llenos (200) · Invitación del admin · KOOK 43627612', 'กลุ่ม WeChat เต็ม 200 · แอดแอดมินเข้ากลุ่ม · KOOK 43627612'],
    ['2群满200人·加站长拉群', 'Group 2 Full (200) · Add Host to Join', 'Чат 2 (200+) · добавьте админа', 'Grupo 2 lleno (200) · Agrega al admin', 'กลุ่ม 2 เต็ม 200 · แอดแอดมินเข้ากลุ่ม'],
    ['💬 综合 2 群（已满200人·加站长拉群）', '💬 General 2 (200 Full · Add Host)', '💬 Общий 2 (200+ · через админа)', '💬 General 2 (Lleno · Agregar admin)', '💬 กลุ่ม 2 เต็ม 200 (แอดแอดมินดึงเข้า)'],
    ['综合 2 群已满 200 人，扫码加站长好友邀请进 2 群', 'Group 2 reached 200 members — scan to add host for invite', 'В чате 2 уже 200 человек — добавьте админа для инвайта', 'El Grupo 2 llegó a 200 — escanea para agregar al admin', 'กลุ่ม 2 ครบ 200 คนแล้ว สแกนแอดแอดมินเพื่อดึงเข้ากลุ่ม'],
    ['💬 加站长进2群', '💬 Add Host (G2)', '💬 Админ (Чат 2)', '💬 Admin (G2)', '💬 แอดมิน (G2)'],
    ['2 群已满 200 人 · 扫码加站长好友拉进 2 群 / 直扫高难群', 'Group 2 Full (200) · Add Host for Invite / High-Diff Direct', 'Чат 2 полон (200) · инвайт через админа / Высокая сложн.', 'Grupo 2 lleno · Pide invitación al admin / Grupo Dif. Alta', 'กลุ่ม 2 เต็ม 200 · แอดแอดมินเข้ากลุ่ม / กลุ่มระดับสูง'],
    ['无近7天录像', 'No 7d Replay', 'Нет реплея 7д', 'Sin replay (7d)', 'ไม่มีรีเพลย์ 7 วัน'],
    ['旧录像已过期 / 隐私（开新局自动追踪）', 'Old replay expired / private (auto-tracks new runs)', 'Старый реплей истёк / скрыт (авто-трек новых игр)', 'Replay expirado / privado (rastrea nuevas partidas)', 'รีเพลย์เก่าหมดอายุ / ส่วนตัว (ติดตามเกมใหม่อัตโนมัติ)'],
    ['已有实证败局 · 待首胜', 'Verified loss · awaiting clear', 'Есть поражение · ждёт победы', 'Derrota verif. · sin victoria', 'มีเกมแพ้ยืนยัน · รอชนะครั้งแรก'],
    ['✨ 官方英雄技能、奇境魔改与 4 档强化数值', '✨ Hero Abilities, Midway Overrides & 4-Tier Augments', '✨ Способности, правки и 4 тира усилений', '✨ Habilidades, Cambios Midway y Mejoras de 4 Niveles', '✨ สกิลฮีโร่ การปรับแต่ง และอัปเกรด 4 ระดับ'],
    ['青色高亮为「迷乱奇境魔改」，每个技能下方直接内联该技能可能刷出的全部强化词缀、4 档数值与 .dem 实证选率/胜率', 'Cyan highlights Midway changes; each ability lists all its 4-tier augments with live .dem pick & win rates inline.', 'Голубым выделены правки режима; под каждой способностью указаны все усиления (4 тира) и статистика из реплеев.', 'En cian los cambios de Midway; cada habilidad muestra sus mejoras de 4 niveles y tasas reales de replays .dem.', 'สีฟ้าคือค่าที่ปรับในโหมดนี้ ใต้แต่ละสกิลแสดงอัปเกรดครบ 4 ระดับพร้อมอัตราเลือก/ชนะจริง'],
    ['🏺 全量纪念品选率/胜率 & 4 档专属强化词缀', '🏺 All Souvenirs Pick/Win Rates & Inline 4-Tier Augments', '🏺 Все сувениры: пикрейт, винрейт и 4 тира усилений', '🏺 Todos los Souvenirs: Uso, Victoria y Mejoras de 4 Niveles', '🏺 ของที่ระลึกทั้งหมด: อัตราเลือก/ชนะ และอัปเกรด 4 ระดับ'],
    ['每件纪念品卡片直接内联其专属 4 档强化数值与 .dem 实证选率/胜率，无需翻找对照（随上方难度档位联动）', 'Every souvenir card shows its own 4-tier augment values & live .dem pick/win rates inline (synced with tier tabs above).', 'На каждой карточке сувенира сразу показаны его 4 тира усилений и статистика из реплеев (синхронизировано с тирами выше).', 'Cada tarjeta muestra sus mejoras de 4 niveles y tasas reales de .dem directamente (sincronizado arriba).', 'ทุกการ์ดของที่ระลึกแสดงค่าอัปเกรด 4 ระดับและอัตราเลือก/ชนะจริงทันที'],
    ['本技能强化词缀 · 4 档数值', 'Ability Augments · 4 Tiers', 'Усиления навыка · 4 тира', 'Mejoras de habilidad · 4 niveles', 'อัปเกรดสกิลนี้ · 4 ระดับ'],
    ['该纪念品强化词缀 · 4 档数值', 'Souvenir Augments · 4 Tiers', 'Усиления сувенира · 4 тира', 'Mejoras del souvenir · 4 niveles', 'อัปเกรดของที่ระลึกนี้ · 4 ระดับ'],
    ['相关技能强化词缀 · 4 档数值', 'Related Augments · 4 Tiers', 'Связанные усиления · 4 тира', 'Mejoras relacionadas · 4 niveles', 'อัปเกรดที่เกี่ยวข้อง · 4 ระดับ'],
    ['🌟 先天 / 副姿态专属强化词缀', '🌟 Innate / Secondary Stance Augments', '🌟 Усиления врождённых / доп. навыков', '🌟 Mejoras Innatas / Postura Secundaria', '🌟 อัปเกรดสกิลติดตัว / สลับท่า'],
    ['该英雄先天技能或切换姿态技能对应的强化词缀与 4 档数值', '4-tier augments for this hero’s innate or alternate-stance abilities', 'Усиления 4 тиров для врождённых или доп. способностей героя', 'Mejoras de 4 niveles para habilidades innatas o de postura', 'อัปเกรด 4 ระดับสำหรับสกิลติดตัวหรือสกิลสลับท่า'],
    ['全部选率/胜率 ↓', 'All Pick/Win ↓', 'Все пик/вин ↓', 'Ver todos ↓', 'ดูทั้งหมด ↓'],
    ['按选取率↓', 'Sort: Pick %↓', 'По пикрейту↓', 'Por uso↓', 'เรียงตามเลือก↓'],
    ['按胜率↓', 'Sort: Win %↓', 'По винрейту↓', 'Por victoria↓', 'เรียงตามชนะ↓'],
    ['默认排序', 'Default', 'По умолчанию', 'Por defecto', 'ค่าเริ่มต้น'],
    ['全部技能强化', 'All Skill Augments', 'Все усил. навыков', 'Todas mejoras hab.', 'อัปเกรดสกิลทั้งหมด'],
    ['全部纪念品强化', 'All Souvenir Augments', 'Все усил. сувениров', 'Todas mejoras souv.', 'อัปเกรดของที่ระลึกทั้งหมด'],
    ['🎯 一键抄作业 · 推荐纪念品 / 天赋强化 / 毕业出装', '🎯 Build Cheat Sheet · Top Souvenirs, Augments & Items', '🎯 Готовый билд · Сувениры, таланты-усиления и предметы', '🎯 Guía Rápida · Souvenirs, Talentos/Mejoras e Ítems', '🎯 บิลด์แนะนำสำเร็จรูป · ของที่ระลึก อัปเกรดสกิล และไอเทม'],
    ['🌱 新手 / 进阶一键抄作业 · 选英雄直看推荐构筑', '🌱 Beginner & Push Build Guides · Pick a Hero for Top Builds', '🌱 Гайды и билды для новичков · Выберите героя', '🌱 Guías Rápidas · Elige un Héroe para Ver su Mejor Build', '🌱 ไกด์บิลด์มือใหม่ & ไต่ระดับ · เลือกฮีโร่เพื่อดูบิลด์แนะนำ'],
    ['点击下方任意英雄，直达「必拿纪念品 + 天赋技能强化 + 毕业出装 + 难50高难实证范例」，新手稳过与冲层一键切换。', 'Click any hero below for data-driven Top Souvenirs, Skill Augments, Endgame Items & Diff 50 verified examples.', 'Нажмите на любого героя: лучшие сувениры, усиления навыков, предметы и примеры побед до 50 сложн.', 'Elige cualquier héroe para ver los mejores souvenirs, mejoras de habilidad, ítems y partidas hasta Dif. 50.', 'คลิกฮีโร่ด้านล่างเพื่อดูของที่ระลึก อัปเกรดสกิล ไอเทมท้ายเกม และตัวอย่างผ่านด่านถึงระดับ 50'],
    ['查看全 31 位英雄抄作业指南 →', 'All 31 Hero Build Guides →', 'Все 31 гайд по героям →', 'Ver los 31 Héroes →', 'ดูไกด์ครบ 31 ฮีโร่ →'],
    ['官方 .dem 实证', '.dem Verified', 'Реплеи .dem', 'Verif. .dem', 'ยืนยัน .dem'],
    ['正在同步全服官方 .dem 录像实证推荐构筑…', 'Syncing verified .dem build recommendations…', 'Загрузка рекомендаций из реплеев .dem…', 'Cargando builds verificadas de replays .dem…', 'กำลังโหลดบิลด์แนะนำจากรีเพลย์ .dem…'],
    ['场录像实证（当前档位', ' verified replays (tier:', ' проверенных реплеев (тир:', ' replays verificados (nivel:', ' รีเพลย์ที่ยืนยัน (ระดับ'],
    ['· 悬停图标看数值', '· Hover icons for details', '· Наведите на иконку для деталей', '· Pasa el ratón para ver detalles', '· ชี้ไอคอนเพื่อดูรายละเอียด'],
    ['当前档位', 'this tier:', 'тир:', 'nivel:', 'ระดับนี้'],
    [' 自动统计', ' auto-synced', ' авто-сбор', ' auto-est.', ' อัปเดตอัตโนมัติ'],
    ['自动统计', 'auto-synced', 'авто-сбор', 'auto-est.', 'อัปเดตอัตโนมัติ'],
    ['万 伤害', '0k DMG', '0к ур.', '0k daño', '0k DMG'],
    ['伤害', 'DMG', 'урон', 'daño', 'ดาเมจ'],
    ['% 选', '% Pick', '% пик', '% uso', '% เลือก'],
    ['% 胜', '% Win', '% поб.', '% vic.', '% ชนะ'],
    ['万伤', '0k DMG', '0k ур.', '0k daño', '0k DMG'],
    ['官方 .dem ', 'verified .dem ', 'офиц. .dem ', 'oficial .dem ', 'ทางการ .dem '],
    ['自动统计（本档位', 'auto-stats (tier:', 'автостат. (тир:', 'auto-est. (nivel:', 'สถิติอัตโนมัติ (ระดับ'],
    ['本档位', 'this tier:', 'в этом тире:', 'este nivel:', 'ระดับนี้'],
    ['🌱 新手稳过推荐', '🌱 Beginner / All', '🌱 Новичкам / Все', '🌱 Principiante / Todo', '🌱 มือใหม่ / ทุกระดับ'],
    ['🔥 难10+ 高难推荐', '🔥 Diff 10+ High', '🔥 Сложн. 10+', '🔥 Dif. 10+ Alta', '🔥 ระดับ 10+ ยาก'],
    ['👑 难20+ 冲层推荐', '👑 Diff 20+ Push', '👑 Сложн. 20+ Топ', '👑 Dif. 20+ Élite', '👑 ระดับ 20+ ไต่แรงค์'],
    ['该英雄在当前高难档位样本较少（', 'Limited samples for this hero in this tier (', 'Мало игр для этого героя на данной сложности (', 'Pocas muestras para este héroe en este nivel (', 'ยังมีข้อมูลน้อยสำหรับฮีโร่นี้ในระดับนี้ ('],
    ['局），建议先切换「新手稳过推荐」或「难10+ 高难推荐」抄作业。', ' games). Switch to Beginner/All or Diff 10+ above.', ' игр). Переключитесь на «Новичкам» или «10+».', ' partidas). Cambia a Principiante o Dif. 10+.', ' เกม) แนะนำสลับดูโหมดมือใหม่หรือระดับ 10+'],
    ['🏺 必拿纪念品推荐', '🏺 Top Souvenirs', '🏺 Лучшие сувениры', '🏺 Mejores Souvenirs', '🏺 ของที่ระลึกแนะนำ'],
    ['✨ 天赋 / 技能强化推荐', '✨ Top Skill Augments', '✨ Лучшие усиления', '✨ Mejores Talentos/Gemas', '✨ อัปเกรดสกิลแนะนำ'],
    ['⚔️ 毕业出装推荐', '⚔️ Core Endgame Items', '⚔️ Итоговые предметы', '⚔️ Ítems Finales', '⚔️ ไอเทมท้ายเกมแนะนำ'],
    ['🔮 推荐邪异 / 通用宝石', '🔮 Top Eldritch & Utility Gems', '🔮 Жуткие и общие камни', '🔮 Gemas Eldritch y Utilidad', '🔮 อัญมณี Eldritch / ทั่วไป'],
    ['优先刷词缀', 'Priority Augments', 'Приоритет', 'Prioridad', 'ควรหาเป็นหลัก'],
    ['点击看合成树', 'Click for Recipe', 'Клик — рецепт', 'Clic ver receta', 'คลิกดูสูตรผสม'],
    ['🎬 最新高难实证范例（点击直接看整局出装、宝石与录像号）', '🎬 High-Difficulty Verified Clears (Click for Full Build & Replay ID)', '🎬 Примеры побед на высокой сложности (нажмите для полного билда)', '🎬 Victorias Verificadas de Alta Dificultad (clic para ver build completa)', '🎬 ตัวอย่างผ่านด่านระดับสูง (คลิกเพื่อดูบิลด์เต็มและเลขรีเพลย์)'],
    ['更多高难战报 →', 'More Runs →', 'Больше матчей →', 'Más partidas →', 'ดูอันดับเพิ่มเติม →'],
    ['🔬 抄这套完整构筑 →', '🔬 Inspect Full Build →', '🔬 Открыть полный билд →', '🔬 Ver Build Completa →', '🔬 ดูบิลด์เต็มแมตช์นี้ →'],
    ['暂无足够样本', 'Not enough samples yet', 'Недостаточно данных', 'Sin muestras suficientes', 'ข้อมูลยังไม่เพียงพอ'],
    ['均带 ', 'avg ', 'ср. ', 'prom. ', 'เฉลี่ย '],
    [' 颗', ' gems', ' шт.', ' gemas', ' เม็ด'],
    ['万伤', '0k DMG', '0к ур.', '0k daño', '0k DMG'],
    ['专属', 'Excl.', 'Экс.', 'Excl.', 'เฉพาะ'],
    ['古董', 'Antique', 'Антик.', 'Antig.', 'โบราณ'],
    ['物品基础属性强化', 'Item Stat Bonus', 'Бонус статов предмета', 'Bono de stats del ítem', 'เสริมค่าสถานะไอเทม'],
    ['物品全属性强化', 'Item All Stats', 'Все атрибуты предмета', 'Todos los stats del ítem', 'เสริมทุกสเตตัสไอเทม'],
    ['物品主动强化', 'Item Active Bonus', 'Усиление активки', 'Bono activo ítem', 'เสริมสกิลกดใช้ไอเทม'],
    ['物品额外充能 (+1)', 'Item Extra Charge (+1)', 'Доп. заряд предмета (+1)', 'Carga extra ítem (+1)', 'เพิ่มชาร์จไอเทม (+1)'],
    ['物品冷却缩减', 'Item Cooldown Reduction', 'Снижение КД предмета', 'Reducción CD ítem', 'ลดคูลดาวน์ไอเทม'],
    ['全体队友辅助增幅', 'Support All Allies', 'Бафф всей команде', 'Apoyo a todos', 'เสริมพลังทั้งทีม'],
    ['相邻格子辅助增幅', 'Support Adjacent Slot', 'Бафф соседнему слоту', 'Apoyo adyacente', 'เสริมช่องข้างเคียง'],
    ['奇遇·小小长大', 'Event: Tiny Grow', 'Событие: Рост Тини', 'Evento: Tiny Grow', 'อีเวนต์: Tiny Grow'],
    ['💰 录像局均经济节奏：', '💰 Replay Avg Economy:', '💰 Ср. экономика по реплеям:', '💰 Economía Promedio:', '💰 เศรษฐกิจเฉลี่ยจากรีเพลย์:'],
    ['❤️ 买活 ', '❤️ Lives ', '❤️ Жизни ', '❤️ Vidas ', '❤️ ซื้อชีวิต '],
    ['🎲 商店刷新 ', '🎲 Rerolls ', '🎲 Рероллы ', '🎲 Rerolls ', '🎲 รีร้านค้า '],
    ['📖 经验书 ', '📖 Tomes ', '📖 Томы ', '📖 Tomos ', '📖 สมุด EXP '],
    ['· 每个毕业装备下方「💎」为该装备最常镶嵌宝石', '· "💎" under each item = top socketed gems in that item', '· «💎» под предметом = лучшие камни в слотах', '· "💎" bajo cada ítem = mejores gemas engarzadas', '· "💎" ใต้ไอเทม = อัญมณีที่นิยมใส่ในชิ้นนั้น'],
    ['📘 推荐前 10 级加点顺序 ', '📘 Top Lv 1–10 Skill Order ', '📘 Порядок прокачки (ур. 1–10) ', '📘 Orden de Habilidades (Nv 1–10) ', '📘 ลำดับอัปสกิล Lv 1–10 '],
    ['🛤️ 分阶段过渡出装路线 ', '🛤️ Act-by-Act Item Progression ', '🛤️ Сборка по актам ', '🛤️ Progresión de Ítems por Acto ', '🛤️ ลำดับออกไอเทมตามช่วงเกม '],
    ['第一幕 · 第 1–5 关起步', 'Act 1 · Rounds 1–5 Early', 'Акт 1 · Раунды 1–5', 'Acto 1 · Rondas 1–5', 'Act 1 · รอบ 1–5 ช่วงต้น'],
    ['第二幕 · 第 6–10 关发力', 'Act 2 · Rounds 6–10 Mid', 'Акт 2 · Раунды 6–10', 'Acto 2 · Rondas 6–10', 'Act 2 · รอบ 6–10 ช่วงกลาง'],
    ['第三幕 · 第 11–15 关成型', 'Act 3 · Rounds 11–15 Late', 'Акт 3 · Раунды 11–15', 'Acto 3 · Rondas 11–15', 'Act 3 · รอบ 11–15 ช่วงท้าย'],
    ['Act 1 · 第 1–5 关起步', 'Act 1 · Rounds 1–5 Early', 'Акт 1 · Раунды 1–5', 'Acto 1 · Rondas 1–5', 'Act 1 · รอบ 1–5 ช่วงต้น'],
    ['Act 2 · 第 6–10 关发力', 'Act 2 · Rounds 6–10 Mid', 'Акт 2 · Раунды 6–10', 'Acto 2 · Rondas 6–10', 'Act 2 · รอบ 6–10 ช่วงกลาง'],
    ['Act 3 · 第 11–15 关成型', 'Act 3 · Rounds 11–15 Late', 'Акт 3 · Раунды 11–15', 'Acto 3 · Rondas 11–15', 'Act 3 · รอบ 11–15 ช่วงท้าย'],
    ['🔬 深度录像情报 · 翻车鬼门关 & 随机事件 NPC 胜率榜', '🔬 Deep Replay Insights · Deadliest Wipe Rooms & Event NPC Win Rates', '🔬 Глубокая аналитика реплеев · Самые опасные комнаты и NPC-события', '🔬 Análisis Profundo de Replays · Salas Letales y Eventos NPC', '🔬 เจาะลึกรีเพลย์ · ด่านที่ตายบ่อยสุด & อัตราชนะ NPC อีเวนต์'],
    ['💀 高难翻车鬼门关排行', '💀 Deadliest Wipe Rooms', '💀 Самые смертельные комнаты', '💀 Salas con Más Derrotas', '💀 ด่านที่ทีมแตกบ่อยที่สุด'],
    ['非终极 Boss 最致命关卡（按团灭次数）', 'Deadliest Non-Final-Boss Rooms (by Wipes)', 'Самые опасные обычные/мини-босс комнаты', 'Salas Más Letales (Sin Jefe Final)', 'ด่านที่ตายบ่อยสุด (ไม่รวมบอสใหญ่)'],
    ['🎪 随机事件 NPC 奇遇奖励胜率榜', '🎪 Event NPC Reward Win Rates', '🎪 Винрейт наград NPC-событий', '🎪 Tasa de Victoria de Eventos NPC', '🎪 อัตราชนะรางวัลจาก NPC อีเวนต์'],
    ['按真实通关胜率排序', 'Sorted by True Clear Rate', 'По реальному винрейту', 'Ordenado por tasa de victoria', 'เรียงตามอัตราผ่านด่านจริง'],
    ['场团灭', 'wipes', 'вайпов', 'derrotas', 'ครั้งที่แพ้'],
    ['占路上翻车 ', 'of room wipes: ', 'от комнат: ', 'de salas: ', 'ของด่านทั่วไป '],
    ['人次选用', 'picks', 'выборов', 'selecciones', 'ครั้งที่เลือก'],
    ['终极Boss翻车 ', 'Final Boss wipes: ', 'Вайпы на боссе: ', 'Jefe final: ', 'แพ้บอสใหญ่ '],
    ['路上翻车 ', 'Room wipes: ', 'В комнатах: ', 'En salas: ', 'แพ้ระหว่างทาง '],
    ['全部实证 (', 'All Verified (', 'Все реплеи (', 'Todas (', 'ทั้งหมด ('],
    ['🔥 难10+ 高难 (', '🔥 Diff 10+ (', '🔥 Сл. 10+ (', '🔥 Dif. 10+ (', '🔥 ระดับ 10+ ('],
    ['👑 难20+ 冲层 (', '👑 Diff 20+ (', '👑 Сл. 20+ (', '👑 Dif. 20+ (', '👑 ระดับ 20+ ('],
    ['木偶王竞技场', 'Puppet King Arena', 'Арена Короля Кукол', 'Arena del Rey Marioneta', 'สนาม Puppet King'],
    ['阿哈利姆密室', 'Aghanim Arena', 'Арена Аганима', 'Arena de Aghanim', 'สนาม Aghanim'],
    ['守桥阵地', 'Holdout Bridges', 'Оборона мостов', 'Puentes de Resistencia', 'สะพานต้านทัพ'],
    ['睡莲池', 'Lilypads', 'Кувшинки', 'Nenúfares', 'บึงใบบัว'],
    ['蜘蛛河', 'Spider River', 'Паучья река', 'Río Araña', 'แม่น้ำแมงมุม'],
    ['狂欢球场', 'Ball Park', 'Карнавальный стадион', 'Estadio', 'สนามบอลคาร์นิวัล'],
    ['泥沼湿地', 'The Mire', 'Топь', 'Ciénaga', 'หนองโคลน'],
    ['古井驿站', 'Well Station', 'Станция у колодца', 'Estación del Pozo', 'สถานีบ่อน้ำ'],
    ['海豹河道', 'Seal River', 'Тюленья река', 'Río de Focas', 'แม่น้ำแมวน้ำ'],
    ['毒雾沼泽', 'The Swamp', 'Болото', 'Pantano', 'บึงพิษ'],
    ['深陷泥潭', 'The Bog', 'Трясина', 'Lodazal', 'หล่มโคลน'],
    ['触手峡谷', 'Tentacle Valley', 'Долина щупалец', 'Valle de Tentáculos', 'หุบเขาหนวด'],
    ['幽暗空谷', 'The Hollow', 'Мрачная лощина', 'La Hondonada', 'หุบเหวมืด'],
    ['爱之隧道', 'Tunnel of Love', 'Тоннель любви', 'Túnel del Amor', 'อุโมงค์แห่งรัก'],
    ['星界竞技场', 'Cosmic Arena', 'Космическая арена', 'Arena Cósmica', 'สนามอวกาศ'],
    ['荒芜恶土', 'Badlands', 'Пустоши', 'Tierras Baldías', 'ดินแดนรกร้าง'],
    ['沙漠绿洲', 'Desert Oasis', 'Оазис', 'Oasis del Desierto', 'โอเอซิส'],
    ['长廊战道', 'Long Corridor', 'Длинный коридор', 'Corredor Largo', 'ทางเดินยาว'],
    ['滚球奇境', 'Rolling Globe Arena', 'Арена шаров', 'Arena de Globos', 'สนามลูกบอลกลิ้ง'],
    ['内战竞技场', 'Brawl Arena', 'Арена потасовки', 'Arena de Combate', 'สนามประลอง'],
    ['巫妖机甲 · 小Boss', 'Lich Automaton (Mini-Boss)', 'Меха-Лич (мини-босс)', 'Lich Autómata (Mini-Jefe)', 'Lich Automaton (มินิบอส)'],
    ['斯温机甲 · 小Boss', 'Sven Automaton (Mini-Boss)', 'Меха-Свен (мини-босс)', 'Sven Autómata (Mini-Jefe)', 'Sven Automaton (มินิบอส)'],
    ['潮汐机甲 · 小Boss', 'Tidehunter Automaton (Mini-Boss)', 'Меха-Тайд (мини-босс)', 'Tidehunter Autómata', 'Tide Automaton (มินิบอส)'],
    ['水人机甲 · 小Boss', 'Morphling Automaton (Mini-Boss)', 'Меха-Морф (мини-босс)', 'Morphling Autómata', 'Morph Automaton (มินิบอส)'],
    ['帕格纳机甲 · 小Boss', 'Pugna Automaton (Mini-Boss)', 'Меха-Пугна (мини-босс)', 'Pugna Autómata (Mini-Jefe)', 'Pugna Automaton (มินิบอส)'],
    ['斧王机甲 · 小Boss', 'Axe Automaton (Mini-Boss)', 'Меха-Акс (мини-босс)', 'Axe Autómata (Mini-Jefe)', 'Axe Automaton (มินิบอส)'],
    ['噬魂鬼机甲 · 小Boss', 'Lifestealer Automaton (Mini-Boss)', 'Меха-Найкс (мини-босс)', 'Lifestealer Autómata (Mini-Jefe)', 'Lifestealer Automaton (มินิบอส)'],
    ['异界丛林', 'Outworld Grove', 'Роща Внешнего мира', 'Bosque Exterior', 'ป่าต่างมิติ'],
    ['闪闪 · 魔法抗性', 'Zappy · Magic Resistance', 'Zappy · Сопр. магии', 'Zappy · Resist. Mágica', 'Zappy · ต้านเวท'],
    ['闪闪 · 技能增强', 'Zappy · Spell Amp', 'Zappy · Усиление закл.', 'Zappy · Amplif. Hechizos', 'Zappy · แรงเวท'],
    ['斯小拉 · 深潜 (大额属性互换)', 'Splashy Plunge (Big Stat Swap)', 'Splashy Plunge (круп. обмен статов)', 'Splashy Plunge (gran cambio stats)', 'Splashy Plunge (สลับสเตตัสใหญ่)'],
    ['斯小拉 · 浅溅 (轻度属性互换)', 'Splashy Splash (Small Stat Swap)', 'Splashy Splash (мал. обмен статов)', 'Splashy Splash (cambio menor stats)', 'Splashy Splash (สลับสเตตัสเล็ก)'],
    ['深潜 (大额属性互换)', 'Splashy Plunge (Big Stat Swap)', 'Splashy Plunge (круп. обмен статов)', 'Splashy Plunge (gran cambio stats)', 'Splashy Plunge (สลับสเตตัสใหญ่)'],
    ['浅溅 (轻度属性互换)', 'Splashy Splash (Small Stat Swap)', 'Splashy Splash (мал. обмен статов)', 'Splashy Splash (cambio menor stats)', 'Splashy Splash (สลับสเตตัสเล็ก)'],
    ['斯小达 · 玻璃大炮', 'Bashy · Glass Cannon', 'Bashy · Стеклянная пушка', 'Bashy · Cañón de Cristal', 'Bashy · Glass Cannon'],
    ['巴希 · 玻璃大炮', 'Bashy · Glass Cannon', 'Bashy · Стеклянная пушка', 'Bashy · Cañón de Cristal', 'Bashy · Glass Cannon'],
    ['玻璃大炮', 'Glass Cannon', 'Стеклянная пушка', 'Cañón de Cristal', 'Glass Cannon'],
    ['肥仔 · 缩小强化', 'Tubby · Shrink', 'Tubby · Уменьшение', 'Tubby · Encoger', 'Tubby · หดตัว'],
    ['肥仔 · 长大强化', 'Tubby · Grow', 'Tubby · Рост', 'Tubby · Crecer', 'Tubby · ขยายร่าง'],
    ['小小 · 缩小', 'Tubby · Shrink', 'Tubby · Уменьшение', 'Tubby · Encoger', 'Tubby · หดตัว'],
    ['小小 · 长大', 'Tubby · Grow', 'Tubby · Рост', 'Tubby · Crecer', 'Tubby · ขยายร่าง'],
    ['憨包 · 冷却缩减', 'Keeno · Cooldown Reduction', 'Keeno · Снижение КД', 'Keeno · Reducción CD', 'Keeno · ลดคูลดาวน์'],
    ['憨包 · 作用范围', 'Keeno · AoE Bonus', 'Keeno · Радиус', 'Keeno · Bono de Área', 'Keeno · เพิ่มระยะสกิล'],
    ['阿斯摩蒂尔 · 诅咒特价', 'Asmodeal · Cursed Discount', 'Asmodeal · Проклятая скидка', 'Asmodeal · Descuento Maldito', 'Asmodeal · ส่วนลดต้องสาป'],
    ['卖命商 · 诅咒特价', 'Asmodeal · Cursed Discount', 'Asmodeal · Проклятая скидка', 'Asmodeal · Descuento Maldito', 'Asmodeal · ส่วนลดต้องสาป'],
    ['+移动速度 / -最大生命值', '+Move Speed / -Max HP', '+Скорость / -Макс. HP', '+Vel. mov. / -HP máx.', '+ความเร็ว / -HP สูงสุด'],
    ['+最大生命值 / -移动速度', '+Max HP / -Move Speed', '+Макс. HP / -Скорость', '+HP máx. / -Vel. mov.', '+HP สูงสุด / -ความเร็ว'],
    ['+冷却时间减少 / -作用范围', '+Cooldown Reduction / -AoE', '+Снижение КД / -Радиус', '+Reducción CD / -Área', '+ลดคูลดาวน์ / -ระยะสกิล'],
    ['+作用范围 / -冷却缩减', '+AoE Radius / -Cooldown Reduction', '+Радиус / -Снижение КД', '+Área / -Reducción CD', '+ระยะสกิล / -ลดคูลดาวน์'],
    ['+伤害输出 / +承受伤害', '+Damage Dealt / +Damage Taken', '+Урон / +Получаемый урон', '+Daño infligido / +Daño recibido', '+ดาเมจที่ทำ / +ดาเมจที่รับ'],
    ['-商店花费 / -最大魔法值', '-Shop Cost / -Max Mana', '-Цены магазина / -Макс. мана', '-Costo tienda / -Maná máx.', '-ราคาร้านค้า / -มานาสูงสุด'],
    ['+主属性 / -副属性', '+Primary Attr / -Secondary Attr', '+Осн. атрибут / -Втор. атрибут', '+Atrib. principal / -Secundario', '+สเตตัสหลัก / -สเตตัสรอง'],
    ['+技能增强', '+Spell Amp', '+Усиление закл.', '+Amplif. hechizos', '+ความแรงเวท'],
    ['+魔法抗性', '+Magic Resistance', '+Сопр. магии', '+Resist. mágica', '+ต้านทานเวท'],
    ['迷乱奇境魔改：移除同类叠加冷却限制（多件/多人可叠加生效！）', 'Midway Tweak: Removed stacking cooldown restriction (multiple copies/allies stack!)', 'Правка Midway: снято ограничение на стак КД (стакается от нескольких копий/союзников!)', 'Ajuste Midway: sin límite de enfriamiento acumulable (¡se acumula entre aliados!)', 'ปรับแต่ง Midway: ยกเลิกคูลดาวน์ซ้ำซ้อน (ซ้อนทับได้หลายชิ้น/หลายคน!)'],
    ['迷乱奇境魔改：阿哈利姆魔晶无购买冷却/库存限制（限购 1）', "Midway Tweak: Aghanim's Shard has no buy cooldown or stock limit (max 1)", "Правка Midway: Aghanim's Shard без КД и лимита запаса (макс. 1)", "Ajuste Midway: Fragmento de Aghanim sin enfriamiento ni stock (máx. 1)", "ปรับแต่ง Midway: Aghanim's Shard ไม่มีคูลดาวน์หรือจำกัดสต็อก (ซื้อได้ 1)"],
    ['多件光环可叠加: 无 → 1', 'Multiple Auras Stack: None → 1', 'Стакаются ауры: Нет → 1', 'Auras acumulables: No → 1', 'ออร่าซ้อนทับได้: ไม่มี → 1'],
    ['队长/精英计入叠层: 无 → 1', 'Captains/Elites Count for Stacks: None → 1', 'Капитаны/элита дают стаки: Нет → 1', 'Capitanes/élites cuentan stacks: No → 1', 'กัปตัน/อีลิทนับสแต็ก: ไม่มี → 1'],
    ['队长/精英计入叠层', 'Captains/Elites Count for Stacks', 'Капитаны/элита дают стаки', 'Capitanes/élites cuentan stacks', 'กัปตัน/อีลิทนับสแต็ก'],
    ['路径持续时间', 'Path Duration', 'Длительность пути', 'Duración de ruta', 'ระยะเวลาเส้นทาง'],
    ['爆栗距离', 'Acorn Range', 'Дальность жёлудя', 'Alcance de bellota', 'ระยะลูกโอ๊ก'],
    ['小兵吸血生效:', 'Lifesteal From Creeps:', 'Вампиризм от крипов:', 'Robo de vida en creeps:', 'ดูดเลือดจากครีป:'],
    ['穿透普通单位:', 'Pierce Units:', 'Пробивание юнитов:', 'Perfora unidades:', 'ทะลุยูนิต:'],
    ['最小施法距离:', 'Min Range:', 'Мин. дальность:', 'Alcance mín.:', 'ระยะขั้นต่ำ:'],
    ['施法距离:', 'Cast Range:', 'Дальность применения:', 'Alcance de lanzamiento:', 'ระยะร่าย:'],
    ['达到最大伤害时长:', 'Max Damage Time:', 'Время макс. урона:', 'Tiempo daño máx.:', 'เวลาดาเมจสูงสุด:'],
    ['最大传染目标数:', 'Max Spread Targets:', 'Макс. целей распростр.:', 'Máx. objetivos propag.:', 'เป้าหมายแพร่กระจายสูงสุด:'],
    ['穿透英雄伤害衰减%:', 'Pierce Hero DMG Reduction %:', 'Снижение урона по героям %:', 'Reducción daño héroes %:', 'ลดดาเมจทะลุฮีโร่ %:'],
    ['无控制减免%:', 'No-CC Effect %:', 'Эффект без контроля %:', 'Efecto sin control %:', 'ผลไร้สถานะ %:'],
    ['神杖光环持续时长:', 'Scepter Aura Duration:', 'Длительность ауры Аганима:', 'Duración aura Cetro:', 'ระยะเวลาออร่าคทา:'],
    ['仅限玩家或肉山伤害: 1 → 0', 'Player/Roshan-Only Damage: 1 → 0', 'Только урон от игроков/Рошана: 1 → 0', 'Solo daño de jugador/Roshan: 1 → 0', 'เฉพาะดาเมจผู้เล่น/Roshan: 1 → 0'],
    ['撞击生命比例伤害%:', 'Impact % HP Damage:', 'Урон от % HP при ударе:', 'Daño % HP de impacto:', 'ดาเมจ % HP กระแทก:'],
    ['毒素基础伤害:', 'Poison Base Damage:', 'Базовый урон яда:', 'Daño base veneno:', 'ดาเมจพิษพื้นฐาน:'],
    ['毒素每秒伤害:', 'Poison Damage/sec:', 'Урон яда/сек:', 'Daño veneno/seg:', 'ดาเมจพิษต่อวิ:'],
    ['途径伤害范围:', 'Travel Damage Radius:', 'Радиус урона в пути:', 'Radio de daño en ruta:', 'รัศมีดาเมจระหว่างทาง:'],
    ['最大持续时长:', 'Max Duration:', 'Макс. длительность:', 'Duración máx.:', 'ระยะเวลาสูงสุด:'],
    ['持续施法:', 'Channel Time:', 'Кастование:', 'Canalización:', 'ร่ายต่อเนื่อง:'],
    ['撞击伤害:', 'Impact Damage:', 'Урон от удара:', 'Daño de impacto:', 'ดาเมจกระแทก:'],
    ['主动伤害:', 'Active Damage:', 'Активный урон:', 'Daño activo:', 'ดาเมจกดใช้:'],
    ['冷却时间:', 'Cooldown:', 'Перезарядка:', 'Enfriamiento:', 'คูลดาวน์:'],
    ['魔法消耗:', 'Mana Cost:', 'Расход маны:', 'Costo de maná:', 'ใช้มานา:'],
    ['伤害触发阈值 (%最大生命)', 'Damage Trigger Threshold (% Max HP)', 'Порог урона (% макс. HP)', 'Umbral de daño (% HP máx.)', 'เกณฑ์ดาเมจทำงาน (% HP สูงสุด)'],
    ['每关技强上限%', 'Spell Amp Cap % / Round', 'Лимит усил. закл. % / раунд', 'Límite amplif. % / ronda', 'เพดานแรงเวท % ต่อด่าน'],
    ['最大僚机上限', 'Max Sidegunners', 'Макс. турелей', 'Máx. artilleros', 'ปืนข้างสูงสุด'],
    ['单帧特效上限', 'Max Particle Cap', 'Лимит эффектов', 'Límite partículas', 'เพดานเอฟเฟกต์'],
    ['召唤数量', 'Summon Count', 'Кол-во призывов', 'Cant. invocaciones', 'จำนวนซัมมอน'],
    ['血祭延迟', 'Blood Rite Delay', 'Задержка ритуала', 'Retraso rito', 'ดีเลย์พิธีเลือด'],
    ['血祭范围', 'Blood Rite Radius', 'Радиус ритуала', 'Radio rito', 'รัศมีพิธีเลือด'],
    ['路径时长', 'Path Duration', 'Длительность пути', 'Duración ruta', 'ระยะเวลาเส้นทาง'],
    ['爆栗范围', 'Acorn Bounce Radius', 'Радиус отскока', 'Radio rebote', 'รัศมีลูกโอ๊ก'],
    ['纪念品词缀', 'Souvenir Affixes', 'Аффиксы сувениров', 'Afijos de Souvenir', 'ออปชันของที่ระลึก'],
    ['微信综合群 / 高难冲层群 · KOOK 43627612 · 站长好友码', 'WeChat Groups · KOOK 43627612 · Host Friend ID', 'Чаты WeChat · KOOK 43627612 · Steam ID админа', 'Grupos WeChat · KOOK 43627612 · ID del Admin', 'กลุ่ม WeChat · KOOK 43627612 · ID แอดมิน'],
    ['请站长喝杯奶茶 · 解锁官网徽章 & 暗金名片框', 'Support the Hub · Unlock Profile Badge & Gold Frame', 'Поддержать проект · Значок и золотая рамка', 'Apoya la web · Desbloquea insignia y marco dorado', 'สนับสนุนเว็บ · ปลดล็อกเหรียญตราและกรอบทอง'],
    ['全局搜索 (快捷键 /)', 'Global Search (Press /)', 'Глобальный поиск (/)', 'Búsqueda global (/)', 'ค้นหาทั้งหมด (กด /)'],
    ['按全库 ', 'Live stats across ', 'Статистика по ', 'Estadísticas de ', 'สถิติจากผู้เล่น '],
    [' 位独立 Steam 玩家「个人最高录像实证通关难度」实时统计（点击任意段位直接筛榜）', ' unique verified Steam players by personal best cleared difficulty (click any tier to filter)', ' уникальным игрокам Steam (по макс. пройденной сложн.; клик — фильтр)', ' jugadores únicos de Steam por dificultad máxima (clic para filtrar)', ' คน (ตามระดับสูงสุดที่ผ่าน · คลิกเพื่อกรอง)'],
    ['直接从 ', 'Extracted from ', 'Извлечено из ', 'Extraído de ', 'ดึงตรงจาก '],
    [' 场官方 .dem 完整录像提取（含 ', ' official .dem replays (incl. ', ' офиц. реплеев .dem (вкл. ', ' replays oficiales .dem (incl. ', ' รีเพลย์ .dem ทางการ (รวม '],
    [' 场真实团灭局）· 官方中文词条 1:1 校验', ' real wipes) · 1:1 VPK verified', ' поражений) · 1:1 по VPK', ' derrotas reales) · 1:1 verificado', ' เกมแพ้จริง) · ตรวจ 1:1 จาก VPK'],
    ['近 7 日全服大盘 · 开放难6+ 全难度混合', '7-Day Global Pool · All Difficulties (Diff 6+ Era)', 'Глобальный пул (7 дн.) · Все сложности', 'Pool Global (7 días) · Todas las Dificultades', 'รวมทั่วโลก 7 วัน · ทุกระดับความยาก'],
    ['每日持续追踪 OpenDota 全服公开对局量与全难度混合通关率变化（含胜负双方，每小时自动刷新）', 'Tracking daily OpenDota global match volume & blended clear rate across all difficulties (auto-refreshed hourly)', 'Ежедневный объём матчей OpenDota и общий винрейт по всем сложностям (обновляется каждый час)', 'Seguimiento diario de partidas globales en OpenDota y tasa de victoria (actualizado cada hora)', 'ติดตามจำนวนเกมทั่วโลกและอัตราผ่านด่านรวมทุกระดับจาก OpenDota (อัปเดตทุกชั่วโมง)'],
    ['单日通关 ', 'Daily Clears: ', 'Побед за день: ', 'Victorias del día: ', 'ชนะรายวัน: '],
    ['最近完整日（', 'Latest Full Day (', 'Последний полный день (', 'Último día completo (', 'วันเต็มล่าสุด ('],
    ['今日实时 ', 'Today live: ', 'Сегодня: ', 'Hoy en vivo: ', 'วันนี้เรียลไทม์: '],
    ['🏅 迷乱奇境全服高手线 · 实时段位门槛', '🏅 Global Skill Cutoffs · Live Difficulty Percentiles', '🏅 Пороги мастерства · Перцентили сложности', '🏅 Cortes Globales de Nivel · Percentiles en Vivo', '🏅 เกณฑ์ระดับฝีมือทั่วโลก · เปอร์เซ็นไทล์ความยาก'],
    ['每小时自动刷新', 'Auto-refreshed hourly', 'Обновляется каждый час', 'Actualizado cada hora', 'อัปเดตทุกชั่วโมง'],
    ['🥉 前 25%', '🥉 Top 25%', '🥉 Топ 25%', '🥉 Top 25%', '🥉 Top 25%'],
    ['🥈 前 10%', '🥈 Top 10%', '🥈 Топ 10%', '🥈 Top 10%', '🥈 Top 10%'],
    ['🥇 前 5%', '🥇 Top 5%', '🥇 Топ 5%', '🥇 Top 5%', '🥇 Top 5%'],
    ['💎 前 1%', '💎 Top 1%', '💎 Топ 1%', '💎 Top 1%', '💎 Top 1%'],
    ['🔥 前 0.5%', '🔥 Top 0.5%', '🔥 Топ 0.5%', '🔥 Top 0.5%', '🔥 Top 0.5%'],
    ['👑 前 0.1%', '👑 Top 0.1%', '👑 Топ 0.1%', '👑 Top 0.1%', '👑 Top 0.1%'],
    ['疯魔入门', 'Insanity Entry', 'Вход в Безумие', 'Inicio Locura', 'เริ่มระดับคลั่ง'],
    ['高手线', 'Skilled Cutoff', 'Опытный', 'Hábil', 'ระดับเก่ง'],
    ['精英线', 'Elite Cutoff', 'Элита', 'Élite', 'ระดับหัวกะทิ'],
    ['大师线', 'Master Cutoff', 'Мастер', 'Maestro', 'ระดับมาสเตอร์'],
    ['宗师线', 'Grandmaster', 'Грандмастер', 'Gran Maestro', 'ระดับแกรนด์มาสเตอร์'],
    ['神话线', 'Mythic Cutoff', 'Мифический', 'Mítico', 'ระดับตำนาน'],
    ['🎯 测测我的段位：', '🎯 Check Your Percentile:', '🎯 Проверь свой ранг:', '🎯 Calcula tu Percentil:', '🎯 เช็กอันดับของคุณ:'],
    ['输入你的最高通关难度（如 20）', 'Enter max cleared Diff (e.g. 20)', 'Макс. сложность (напр. 20)', 'Tu dif. máxima (ej. 20)', 'ใส่ระดับสูงสุดที่ผ่าน (เช่น 20)'],
    ['👑 神话冠绝 · 前 0.1%', '👑 Mythic · Top 0.1%', '👑 Мифик · Топ 0.1%', '👑 Mítico · Top 0.1%', '👑 ตำนาน · Top 0.1%'],
    ['🔥 宗师冲层 · 前 0.5%', '🔥 Grandmaster · Top 0.5%', '🔥 Грандмастер · Топ 0.5%', '🔥 Gran Maestro · Top 0.5%', '🔥 แกรนด์มาสเตอร์ · Top 0.5%'],
    ['💎 大师顶尖 · 前 1%', '💎 Master · Top 1%', '💎 Мастер · Топ 1%', '💎 Maestro · Top 1%', '💎 มาสเตอร์ · Top 1%'],
    ['🥇 精英高手 · 前 5%', '🥇 Elite · Top 5%', '🥇 Элита · Топ 5%', '🥇 Élite · Top 5%', '🥇 หัวกะทิ · Top 5%'],
    ['🥈 进阶高手 · 前 10%', '🥈 Skilled · Top 10%', '🥈 Опытный · Топ 10%', '🥈 Hábil · Top 10%', '🥈 ระดับเก่ง · Top 10%'],
    ['🥉 疯魔入门 · 前 25%', '🥉 Insanity · Top 25%', '🥉 Безумие · Топ 25%', '🥉 Locura · Top 25%', '🥉 ระดับคลั่ง · Top 25%'],
    ['👑 神话冠绝 · Top 0.1%', '👑 Mythic · Top 0.1%', '👑 Мифик · Топ 0.1%', '👑 Mítico · Top 0.1%', '👑 ตำนาน · Top 0.1%'],
    ['🔥 宗师冲层 · Top 0.5%', '🔥 Grandmaster · Top 0.5%', '🔥 Грандмастер · Топ 0.5%', '🔥 Gran Maestro · Top 0.5%', '🔥 แกรนด์มาสเตอร์ · Top 0.5%'],
    ['💎 大师顶尖 · Top 1%', '💎 Master · Top 1%', '💎 Мастер · Топ 1%', '💎 Maestro · Top 1%', '💎 มาสเตอร์ · Top 1%'],
    ['🥇 精英高手 · Top 5%', '🥇 Elite · Top 5%', '🥇 Элита · Топ 5%', '🥇 Élite · Top 5%', '🥇 หัวกะทิ · Top 5%'],
    ['🥈 进阶高手 · Top 10%', '🥈 Skilled · Top 10%', '🥈 Опытный · Топ 10%', '🥈 Hábil · Top 10%', '🥈 ระดับเก่ง · Top 10%'],
    ['🥉 疯魔入门 · Top 25%', '🥉 Insanity · Top 25%', '🥉 Безумие · Топ 25%', '🥉 Locura · Top 25%', '🥉 ระดับคลั่ง · Top 25%'],
    ['🌱 迷乱冒险家', '🌱 Midway Explorer', '🌱 Искатель', '🌱 Explorador', '🌱 นักผจญภัย'],
    ['注：高难全量追踪、低难抽样，含未入库休闲玩家的真实含金量更高', 'Note: High diffs tracked exhaustively, low diffs sampled — true global rarity is even higher', 'Прим.: высокие сложн. собраны полностью, низкие — выборкой; реальная редкость выше', 'Nota: dificultades altas completas y bajas muestreadas; la rareza real es aún mayor', 'หมายเหตุ: ระดับสูงเก็บครบ ระดับต่ำสุ่มตัวอย่าง ความหายากจริงสูงกว่านี้อีก'],
    ['100K局录像实证数据库 · 24h 自动扩库进度条', '100K Replay-Verified Database · 24h Auto-Sync Progress', 'База на 100K реплеев · 24ч авто-сбор', 'Base de 100K Replays Verificados · Progreso 24h', 'ฐานข้อมูลรีเพลย์ 100K เกม · แถบความคืบหน้า 24 ชม.'],
    ['每 30 分钟雷达 + 每小时扩库', '30m Radar + Hourly Sync', 'Радар 30м + сбор каждый час', 'Radar 30m + Sync cada hora', 'เรดาร์ทุก 30 นาที + เก็บข้อมูลทุกชั่วโมง'],
    ['录像实证定级（含胜负）', 'Replay-Verified (W & L)', 'Проверено по реплеям (П/Пор)', 'Verificadas por Replay (V/D)', 'ยืนยันจากรีเพลย์ (ชนะ/แพ้)'],
    ['全难度无上限混合 · 通关率', 'All Difficulties Mixed · Clear Rate', 'Все сложности · Процент побед', 'Todas las Dificultades · Tasa Victoria', 'รวมทุกระดับ · อัตราผ่านด่าน'],
    ['已实证定级', 'Verified', 'Проверено', 'Verificadas', 'ยืนยันแล้ว'],
    ['录像实证胜局', 'Verified Wins', 'Подтв. победы', 'Victorias verif.', 'เกมชนะที่ยืนยัน'],
    ['败局计入胜率', 'losses in win rate', 'поражений в стате', 'derrotas en tasa', 'เกมแพ้รวมในอัตราชนะ'],
    ['最近入库', 'Last synced', 'Обновлено', 'Últ. ingreso', 'อัปเดตล่าสุด'],
    ['真实胜率', 'True Win Rate', 'Реал. винрейт', 'Victoria real', 'อัตราชนะจริง'],
    ['核对中…', 'Checking…', 'Проверка…', 'Verificando…', 'กำลังตรวจสอบ…'],
    ['仅含胜局', 'Wins Only', 'Только победы', 'Solo victorias', 'เฉพาะเกมชนะ'],
    ['正在核对完整胜负…', 'fetching full W/L…', 'загрузка побед и поражений…', 'cargando V/D completos…', 'กำลังดึงสถิติแพ้/ชนะทั้งหมด…'],
    ['（未含败局）', ' (losses excluded)', ' (без поражений)', ' (sin derrotas)', ' (ไม่รวมเกมแพ้)'],
    ['D1 仅收录', 'D1 wins only:', 'В D1 только победы:', 'Solo victorias D1:', 'D1 มีเฉพาะชนะ'],
    ['已加载', 'Loaded', 'Загружено', 'Cargado', 'โหลดแล้ว'],
    ['总胜率', 'Win Rate', 'Общ. винрейт', 'Victoria total', 'อัตราชนะรวม'],
    ['通关率', 'Clear Rate', 'Винрейт', 'Tasa de éxito', 'อัตราผ่านด่าน'],
    ['均时', 'Avg', 'Ср. время', 'Prom.', 'เฉลี่ย'],
    ['7日全服对局', '7-Day Global Matches', 'Матчей за 7 дней', 'Partidas (7 días)', 'แมตช์ทั่วโลก 7 วัน'],
    ['7日全服', '7-Day Global', 'За 7 дней', 'Global 7d', 'ทั่วโลก 7 วัน'],
    ['录像实证', 'Replay-Verified', 'Реплеи', 'Verificadas', 'ยืนยันรีเพลย์'],
    ['英雄出装样本', 'Hero Build Samples', 'Примеры сборок', 'Muestras de Builds', 'ตัวอย่างไอเทมฮีโร่'],
    ['底层图鉴同步', 'VPK Wiki Sync', 'Синхр. VPK-вики', 'Wiki VPK Sincr.', 'ซิงค์วิกิ VPK'],
    ['全覆盖', 'Full Coverage', 'Полное покрытие', 'Cobertura total', 'ครอบคลุมครบ'],
    ['零缺图', '0 missing icons', 'все иконки', 'sin faltantes', 'ไอคอนครบ'],
    ['免费开源无广 · 中英双语图鉴', 'Free & Ad-Free · 5-Language Wiki', 'Бесплатно · Вики на 5 языках', 'Gratis sin anuncios · Wiki 5 idiomas', 'ฟรีไม่มีโฆษณา · วิกิ 5 ภาษา'],
    ['中英双语图鉴', '5-Language Wiki', 'Вики на 5 языках', 'Wiki 5 idiomas', 'วิกิ 5 ภาษา'],
    ['科里奥克奇（木偶王）', 'Cogliacci (Puppet King)', 'Кольяччи (Король кукол)', 'Cogliacci (Rey Marioneta)', 'Cogliacci (ราชาหุ่นเชิด)'],
    ['木偶王科里奥克奇', 'Cogliacci, The Puppet King', 'Кольяччи, Король кукол', 'Cogliacci, el Rey Marioneta', 'Cogliacci, The Puppet King'],
    ['机械弥赛亚', 'Mechanical Messiah', 'Механический мессия', 'Mesías Mecánico', 'Mechanical Messiah'],
    ['麦尔朗恩的造物', "Maelrawn's Fabrication", 'Творение Маэлрона', 'Fabricación de Maelrawn', "Maelrawn's Fabrication"],
    ['尖牙怪Mk2', 'Toothy Toothums Mk2', 'Зубастик Mk2', 'Dientitos Mk2', 'Toothy Toothums Mk2'],
    ['艾斯瑞安构造体', 'Construct of Ethreain', 'Конструкт Этрейна', 'Constructo de Ethreain', 'Construct of Ethreain'],
    ['流浪复制品', 'Rogue Replica', 'Бродячая копия', 'Réplica Rebelde', 'Rogue Replica'],
    ['元素模仿机', 'Elemental Mimictron', 'Элементальный мимикрон', 'Mimictrón Elemental', 'Elemental Mimictron'],
    ['永恒之神肉·山', "R'shan the Eternal", "Р'шан Вечный", "R'shan el Eterno", "R'shan the Eternal"],
    ['强化净化工具', 'Augment Cleanser', 'Очиститель усилений', 'Purificador de Mejoras', 'ตัวล้างคำสาปอัปเกรด'],
    ['邪异净化工具', 'Augment Cleanser', 'Очиститель усилений', 'Purificador de Mejoras', 'ตัวล้างคำสาปอัปเกรด'],
    ['破碎神杖', 'Shattered Scepter', 'Разбитый скипетр', 'Cetro Destrozado', 'Shattered Scepter'],
    ['通用精英词缀', 'Common Elite Affix', 'Общий элитный аффикс', 'Afijo de Élite Común', 'แอฟฟิกซ์อีลีททั่วไป'],
    ['邪异词缀 · 腐朽', 'Eldritch Affix · Decaying', 'Жуткий аффикс · Гниение', 'Afijo Eldritch · Descomponedor', 'แอฟฟิกซ์ Eldritch · เสื่อมสลาย'],
    ['邪异词缀 · 笨手笨脚', 'Eldritch Affix · Clumsy', 'Жуткий аффикс · Неуклюжесть', 'Afijo Eldritch · Torpe', 'แอฟฟิกซ์ Eldritch · งุ่มง่าม'],
    ['邪异词缀', 'Eldritch Affix', 'Жуткий аффикс', 'Afijo Eldritch', 'แอฟฟิกซ์ Eldritch'],
    ['20 ELITE MODIFIERS · 官方汉化名', '20 ELITE MODIFIERS · OFFICIAL VALVE NAMES', '20 ЭЛИТНЫХ АФФИКСОВ · ОФИЦ. НАЗВАНИЯ', '20 MODIFICADORES ÉLITE · NOMBRES OFICIALES', '20 แอฟฟิกซ์อีลีท · ชื่อทางการ Valve'],
    ['官方汉化名', 'Official Valve Names', 'Офиц. названия Valve', 'Nombres oficiales Valve', 'ชื่อทางการ Valve'],
    ['全 20 种邪异敌人词缀图鉴（原精英词缀）', 'All 20 Eldritch Enemy Modifiers (formerly Elite Affixes)', 'Все 20 жутких аффиксов врагов (элитные аффиксы)', 'Los 20 Modificadores de Enemigos Eldritch (antes Élite)', 'แอฟฟิกซ์ศัตรู Eldritch ครบ 20 ชนิด (เดิม: อีลีท)'],
    ['剧毒瘟疫守卫大加强 · 蓝胖幸运胫骨削弱 · 邪异词缀「腐朽」大削', "Venomancer Plague Ward Buff · Ogre Tibia Nerf · Eldritch Affix 'Decaying' Nerfed", 'Бафф Plague Ward Веномансера · Нерф Ogre Tibia · Нерф аффикса «Гниение»', "Mejora a Plague Ward de Venomancer · Nerf a Tibia de Ogre · Nerf al afijo 'Descomponedor'", "บัฟ Plague Ward ของ Venomancer · เนิร์ฟ Ogre Tibia · เนิร์ฟแอฟฟิกซ์ 'เสื่อมสลาย'"],
    ['【邪异词缀 · 腐朽（大幅削弱）】每秒力量吸取 10.0 → 3.0，最低保留力量由 40% 提升至 60%，大幅降低高层暴毙风险', '[Eldritch Affix · Decaying (Major Nerf)] Strength drain/sec 10.0 → 3.0; min retained Strength raised 40% → 60%, greatly reducing high-diff one-shots', '[Жуткий аффикс · Гниение (сильный нерф)] Кража силы/с 10.0 → 3.0; мин. остаток силы 40% → 60%, меньше ваншотов на высоких сложностях', '[Afijo Eldritch · Descomponedor (gran nerf)] Drenaje de Fuerza/s 10.0 → 3.0; Fuerza mínima retenida 40% → 60%, reduciendo muertes súbitas', '[แอฟฟิกซ์ Eldritch · เสื่อมสลาย (เนิร์ฟหนัก)] ดูด Strength/วิ 10.0 → 3.0 คงเหลือขั้นต่ำเพิ่มจาก 40% → 60% ลดโอกาสตายฉับพลัน'],
    ['魔晶强化池', 'Shard Augment Pool', 'Пул усилений Осколка', 'Pool de Mejoras de Fragmento', 'พูลอัปเกรด Shard'],
    ['神杖强化池', 'Scepter Augment Pool', 'Пул усилений Скипетра', 'Pool de Mejoras de Cetro', 'พูลอัปเกรด Scepter'],
    ['肥仔 · 体型改造', 'Tubby · Size Mod', 'Tubby · Изменение размера', 'Tubby · Cambio de tamaño', 'Tubby · ปรับขนาดตัว'],
    ['憨包 · 冷却与范围', 'Keeno · CDR & AoE', 'Keeno · КД и радиус', 'Keeno · Enfriamiento y Área', 'Keeno · ลดคูลดาวน์และระยะ'],
    ['斯小拉 · 属性转换', 'Splashy · Attribute Swap', 'Splashy · Обмен атрибутов', 'Splashy · Cambio de atributos', 'Splashy · สลับสเตตัส'],
    ['波戈 · 卷轴商人', 'Pogo · Scroll Dealer', 'Pogo · Торговец свитками', 'Pogo · Vendedor de pergaminos', 'Pogo · พ่อค้าม้วนคาถา'],
    ['老滑头 · 强化铁匠', 'Shifty · Augment Smith', 'Shifty · Кузнец усилений', 'Shifty · Herrero de mejoras', 'Shifty · ช่างตีอัปเกรด'],
    ['闪闪 · 法强与魔抗', 'Zappy · Spell Amp & MR', 'Zappy · Урон закл. и маг. резист', 'Zappy · Amplif. y Resist. mágica', 'Zappy · แรงเวทและกันเวท'],
    ['阿斯摩蒂尔 · 生命经纪人', 'Asmodeal · Life Broker', 'Asmodeal · Брокер жизней', 'Asmodeal · Corredor de vidas', 'Asmodeal · นายหน้าขายชีวิต'],
    ['拉比克 · 难 6+ 隐藏', 'Rubick · Diff 6+ Secret', 'Rubick · Секрет Сложн. 6+', 'Rubick · Secreto Dif. 6+', 'Rubick · ด่านลับ ระดับ 6+'],
    ['🌟 职业榜 · Liquipedia 职业排名', '🌟 Pros · Liquipedia Pro Rankings', '🌟 Про · Рейтинг Liquipedia', '🌟 Pros · Ranking Liquipedia', '🌟 โปร · อันดับโปร Liquipedia'],
    ['Liquipedia 职业排名', 'Liquipedia Pro Rankings', 'Рейтинг Liquipedia', 'Ranking Liquipedia', 'อันดับโปร Liquipedia'],
    ['职业选手', 'Pro Players', 'Про-игроки', 'Jugadores Pro', 'โปรเพลเยอร์'],
    ['关键大点', 'Keystone', 'Ключевой узел', 'Nodo clave', 'โหนดหลัก'],
    ['致命', 'Deadly', 'Сверхсила', 'Mortífero', 'มรณะ'],
    ['迅捷', 'Quick', 'Скорость', 'Rápido', 'ลมกรด'],
    ['电击', 'Shock', 'Заряд', 'Eléctrico', 'อัสนี'],
    ['燃烧的', 'Burning', 'Пожар', 'Ardiente', 'อัคคี'],
    ['冻人', 'Freezing', 'Мороз', 'Congelante', 'เหมันต์'],
    ['大步流星', 'Meteoric', 'Метеориты', 'Meteórico', 'อุกกาบาต'],
    ['闪亮', 'Flickering', 'Прыжки', 'Parpadeante', 'วูบวาบ'],
    ['护身甲盾', 'Bulwark', 'Оплот', 'Baluarte', 'ปราการ'],
    ['外壳', 'Shell', 'Панцири', 'Escudo', 'เกราะสะท้อน'],
    ['虫群', 'Swarm', 'Стая', 'Enjambre', 'เจ้าฝูง'],
    ['控制拉满', 'Disabling', 'Контроль', 'Incapacitador', 'ผนึกพลัง'],
    ['丧心病狂', 'Frenzied', 'Бешенство', 'Frenético', 'บ้าระห่ำ'],
    ['生命力顽强', 'Reviving', 'Воскрешение', 'Revividor', 'คืนชีพ'],
    ['腐朽', 'Decaying', 'Гниение', 'Descomponedor', 'เสื่อมสลาย'],
    ['一丝微光', 'Glimmering', 'Мерцание', 'Destellante', 'พร่างพราย'],
    ['笨手笨脚', 'Clumsy', 'Неуклюжесть', 'Torpe', 'งุ่มง่าม'],
    ['爆炸性', 'Explosive', 'Взрывы', 'Explosivo', 'ตู้มต้าม'],
    ['醉酒', 'Drunk', 'Опьянение', 'Borracho', 'มึนเมา'],
    ['石化', 'Petrifying', 'Окаменение', 'Petrificante', 'สาปศิลา'],
    ['不稳定', 'Unstable', 'Хаотичность', 'Inestable', 'สติแปรปรวน'],
    ['阿哈利姆（隐藏关）', 'Aghanim (Secret Boss)', 'Аганим (Секретный)', 'Aghanim (Jefe Secreto)', 'Aghanim (บอสลับ)'],
    ['官方 .dem 实况解包', 'Official .dem Replay', 'Офиц. реплей .dem', 'Replay oficial .dem', 'รีเพลย์ทางการ .dem'],
    ['官方 .dem 实证', 'Official .dem Verified', 'Проверено .dem', 'Verificado .dem', 'ยืนยันจาก .dem'],
    ['纯Boss伤', 'Boss Dmg', 'Урон боссу', 'Daño Boss', 'ดาเมจบอส'],
    ['纯 Boss 伤', 'Boss Dmg', 'Урон боссу', 'Daño Boss', 'ดาเมจบอส'],
    ['真Boss伤', 'Boss Dmg', 'Урон боссу', 'Daño Boss', 'ดาเมจบอส'],
    ['真 Boss 伤', 'Boss Dmg', 'Урон боссу', 'Daño Boss', 'ดาเมจบอส'],
    ['阿哈利姆神杖效果', "Aghanim's Scepter", 'Эффект Аганима', 'Cetro de Aghanim', "Aghanim's Scepter"],
    ['阿哈利姆神杖', "Aghanim's Scepter", 'Aghanim’s Scepter', 'Cetro de Aghanim', "Aghanim's Scepter"],
    ['阿哈利姆魔晶', "Aghanim's Shard", 'Aghanim’s Shard', 'Fragmento de Aghanim', "Aghanim's Shard"],
    ['起步衰减速度', 'Decay Start Rate', 'Начальная скорость спада', 'Vel. inicio decaimiento', 'อัตราลดเริ่มต้น'],
    ['世界纪录基准', 'World Record Benchmark', 'Эталон рекорда', 'Referencia Récord', 'สถิติโลกอ้างอิง'],
    ['D1 实证 #1', 'D1 Verified #1', 'D1 Топ #1', 'D1 Verif. #1', 'D1 อันดับ #1'],
    ['极速竞速', 'Speedrun', 'Спидран', 'Speedrun', 'สปีดรัน'],
    ['隐藏终局', 'Secret Finale', 'Секрет. финал', 'Final Secreto', 'ด่านลับสุดท้าย'],
    ['隐藏关', 'Secret Stage', 'Секрет. этап', 'Fase Secreta', 'ด่านลับ'],
    ['深度解析', 'Parsed', 'С разбором', 'Analizado', 'แกะข้อมูลแล้ว'],
    ['迷乱奇境', 'Midway of Madness', 'Midway of Madness', 'Midway of Madness', 'Midway of Madness'],
    ['木偶王', 'Cogliacci', 'Кольяччи', 'Cogliacci', 'Cogliacci'],
    ['阿哈利姆', 'Aghanim', 'Аганим', 'Aghanim', 'Aghanim'],
    ['帕格纳', 'Pugna', 'Pugna', 'Pugna', 'Pugna'],
    ['潮汐猎人', 'Tidehunter', 'Tidehunter', 'Tidehunter', 'Tidehunter'],
    ['噬魂鬼', 'Lifestealer', 'Lifestealer', 'Lifestealer', 'Lifestealer'],
    ['巫妖', 'Lich', 'Lich', 'Lich', 'Lich'],
    ['变体精灵', 'Morphling', 'Morphling', 'Morphling', 'Morphling'],
    ['发条技师', 'Clockwerk', 'Clockwerk', 'Clockwerk', 'Clockwerk'],
    ['斯拉克', 'Slark', 'Slark', 'Slark', 'Slark'],
    ['小小', 'Tiny', 'Tiny', 'Tiny', 'Tiny'],
    ['帕吉', 'Pudge', 'Pudge', 'Pudge', 'Pudge'],
    ['屠夫', 'Pudge', 'Pudge', 'Pudge', 'Pudge'],
    ['一阶段', 'Phase 1', 'Фаза 1', 'Fase 1', 'เฟส 1'],
    ['二阶段', 'Phase 2', 'Фаза 2', 'Fase 2', 'เฟส 2'],
    ['真身', 'True Form', 'Истинная форма', 'Forma Real', 'ร่างจริง'],
    ['终极Boss', 'Final Boss', 'Финальный босс', 'Jefe Final', 'บอสใหญ่'],
    ['隐藏Boss', 'Secret Boss', 'Секретный босс', 'Jefe Secreto', 'บอสลับ'],
    ['中Boss', 'Mid-Boss', 'Мини-босс', 'Subjefe', 'มินิบอส'],
    ['综合 2 群', 'WeChat General 2', 'WeChat Общий 2', 'WeChat General 2', 'WeChat กลุ่มทั่วไป 2'],
    ['高难冲层群', 'High-Diff Group', 'Чат выс. сложн.', 'Grupo Alta Dif.', 'กลุ่มไต่ระดับสูง'],
    ['高难群', 'High-Diff Group', 'Чат выс. сложн.', 'Grupo Alta Dif.', 'กลุ่มระดับสูง'],
    ['1 群已满', 'Group 1 Full', 'Чат 1 полон', 'Grupo 1 lleno', 'กลุ่ม 1 เต็ม'],
    ['1群已满', 'Group 1 Full', 'Чат 1 полон', 'Grupo 1 lleno', 'กลุ่ม 1 เต็ม'],
    ['点击扫码进 2 群', 'Scan QR for Group 2', 'QR для чата 2', 'Escanear QR Grupo 2', 'สแกน QR เข้ากลุ่ม 2'],
    ['站长 Steam 好友码', 'Admin Steam Friend ID', 'Steam ID админа', 'Steam ID del Admin', 'Steam ID แอดมิน'],
    ['一键复制', 'Copy', 'Копировать', 'Copiar', 'คัดลอก'],
    ['查战绩', 'Player', 'Игрок', 'Jugador', 'ดูสถิติ'],
    ['大肥鹅Q 全球 Discord 服务器', 'bigfatpenguinQ Global Discord Server', 'Глобальный Discord bigfatpenguinQ', 'Servidor Discord bigfatpenguinQ', 'เซิร์ฟเวอร์ Discord bigfatpenguinQ'],
    ['大肥鹅Q KOOK 语音', 'bigfatpenguinQ KOOK Voice', 'Голос KOOK bigfatpenguinQ', 'Voz KOOK bigfatpenguinQ', 'เสียง KOOK bigfatpenguinQ'],
    ['大肥鹅Q 迷乱双微信群（综合 2 群 + 高难冲层群）& 开黑大厅', 'bigfatpenguinQ WeChat Groups & LFG Hall', 'WeChat-чаты bigfatpenguinQ и Лобби LFG', 'Grupos WeChat bigfatpenguinQ y Sala LFG', 'กลุ่ม WeChat bigfatpenguinQ และล็อบบี้หาตี้'],
    ['💬 加入大肥鹅Q 迷乱奇境双微信开黑群', '💬 Join bigfatpenguinQ WeChat Groups', '💬 Чаты WeChat bigfatpenguinQ', '💬 Grupos WeChat bigfatpenguinQ', '💬 เข้ากลุ่ม WeChat bigfatpenguinQ'],
    ['🌐 加入大肥鹅Q 全球 Discord 社区（10 个开黑语音房 · 永久有效）', '🌐 Join bigfatpenguinQ Global Discord (10 Voice Rooms · Permanent)', '🌐 Discord bigfatpenguinQ (10 голосовых комнат)', '🌐 Discord Global bigfatpenguinQ (10 salas de voz)', '🌐 เข้า Discord bigfatpenguinQ (10 ห้องเสียงถาวร)'],
    ['🎧 直达大肥鹅Q KOOK 语音 (ID: 43627612 · 25个开黑房)', '🎧 bigfatpenguinQ KOOK Voice (ID: 43627612 · 25 Rooms)', '🎧 KOOK bigfatpenguinQ (ID: 43627612 · 25 комнат)', '🎧 KOOK bigfatpenguinQ (ID: 43627612 · 25 salas)', '🎧 KOOK bigfatpenguinQ (ID: 43627612 · 25 ห้อง)'],
    ['大肥鹅Q', 'bigfatpenguinQ', 'bigfatpenguinQ', 'bigfatpenguinQ', 'bigfatpenguinQ'],
    ['另有', 'plus', 'и ещё', 'más', 'และอีก'],
    ['更新：', 'Updated: ', 'Обновлено: ', 'Actualizado: ', 'อัปเดต: '],
    ['最近巡检：', 'Last check: ', 'Проверка: ', 'Últ. revisión: ', 'ตรวจล่าสุด: '],
    ['最近游戏热修：', 'Latest game hotfix: ', 'Последний хотфикс: ', 'Último hotfix: ', 'ฮอตฟิกซ์ล่าสุด: '],
    ['当前最高通关：', 'Current max clear: ', 'Макс. сложность: ', 'Máx. superada: ', 'ระดับสูงสุดที่ผ่าน: '],
    ['冠绝一世', 'Immortal', 'Титан', 'Inmortal', 'Immortal'],
    ['超凡入圣', 'Divine', 'Божество', 'Divino', 'Divine'],
    ['万古流芳', 'Ancient', 'Властелин', 'Ancestral', 'Ancient'],
    ['传奇', 'Legend', 'Легенда', 'Leyenda', 'Legend'],
    ['统帅', 'Archon', 'Герой', 'Arconte', 'Archon'],
    ['中军', 'Crusader', 'Рыцарь', 'Cruzado', 'Crusader'],
    ['卫士', 'Guardian', 'Страж', 'Guardián', 'Guardian'],
    ['先锋', 'Herald', 'Рекрут', 'Heraldo', 'Herald'],
    ['出场 ', 'Pick ', 'Пик ', 'Sel. ', 'เลือก '],
    ['死 ', 'Deaths ', 'См. ', 'Muertes ', 'ตาย '],
    ['高难攻坚队', 'High-Diff Push Squad', 'Пати для пуша', 'Equipo Alta Dif.', 'ทีมไต่ระดับสูง'],
    ['斧王', 'Axe', 'Axe', 'Axe', 'Axe'],
    ['玛西', 'Marci', 'Marci', 'Marci', 'Marci'],
    ['伐木机', 'Timbersaw', 'Timbersaw', 'Timbersaw', 'Timbersaw'],
    ['底层解包', 'VPK Unpacked', 'Из VPK', 'Extraído VPK', 'แกะไฟล์ VPK'],
    ['精确分层', 'Exact Tiers', 'Точные сложн.', 'Por Dificultad', 'แยกระดับแม่นยำ'],
    ['真胜率统计', 'True Win Rates', 'Реальный винрейт', 'Victoria Real', 'สถิติอัตราชนะจริง'],
  ].sort((a, b) => b[0].length - a[0].length);

  const LANG_IDX = { en: 1, ru: 2, es: 3, th: 4 };
  const packCache = {};
  const compiledUiCache = {};
  const strResultCache = {}; // lang -> Map(zh -> translated)
  const origTextMap = new WeakMap(); // TextNode -> original Chinese string
  let zhSnapshot = null;
  let staticTextSnapshots = null;
  let observer = null;
  let pendingRaf = 0;

  function escapeRe(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function detectInitialLang() {
    try {
      const m = window.location.hash.match(/[?&]lang=([a-z]{2})/i) || window.location.search.match(/[?&]lang=([a-z]{2})/i);
      if (m && SUPPORTED.includes(m[1].toLowerCase())) return m[1].toLowerCase();
      const pm = String(window.location.pathname || '').match(/^\/(en|ru|es|th)(?:\/|$)/i);
      if (pm && SUPPORTED.includes(pm[1].toLowerCase())) return pm[1].toLowerCase();
    } catch {}
    try {
      const saved = localStorage.getItem('dc_lang');
      if (saved && SUPPORTED.includes(saved)) return saved;
    } catch {}
    try {
      const nav = (navigator.language || '').toLowerCase();
      if (nav.startsWith('zh')) return 'zh';
      if (nav.startsWith('ru') || nav.startsWith('uk') || nav.startsWith('be')) return 'ru';
      if (nav.startsWith('es')) return 'es';
      if (nav.startsWith('th')) return 'th';
      if (nav.startsWith('en')) return 'en';
      return nav ? 'en' : 'zh';
    } catch {}
    return 'en';
  }

  function getCompiledPack(lang) {
    if (compiledUiCache[lang]) return compiledUiCache[lang];
    const pack = packCache[lang];
    const uiMap = Object.create(null);
    // 1. Load full translated pack.ui (3,400+ strings) first
    if (pack && pack.ui) {
      Object.keys(pack.ui).forEach((k) => {
        if (pack.ui[k]) uiMap[k] = pack.ui[k];
      });
    }
    // 2. Overlay INLINE_PHRASES
    const li = LANG_IDX[lang];
    INLINE_PHRASES.forEach((row) => {
      if (!uiMap[row[0]]) uiMap[row[0]] = row[li];
    });
    // 3. Overlay CORE_DICT LAST so concise top-nav chrome labels ALWAYS win (prevents navbar overflow!)
    Object.keys(CORE_DICT).forEach((k) => {
      if (CORE_DICT[k][lang]) uiMap[k] = CORE_DICT[k][lang];
    });

    // Build fast compiled regex from multi-char Chinese UI keys (longest-first, no 3200 cap)
    const subKeys = Object.keys(uiMap)
      .filter((k) => k.length >= 2 && k.length <= 160 && /[\u4e00-\u9fff]/.test(k))
      .sort((a, b) => b.length - a.length);
    const subRe = subKeys.length ? new RegExp(subKeys.map(escapeRe).join('|'), 'g') : null;

    const entry = { uiMap, subRe };
    if (pack) compiledUiCache[lang] = entry;
    return entry;
  }

  function applyRegexPatterns(s, lang) {
    const diffWord = { en: 'Diff ', ru: 'Сложн. ', es: 'Dif. ', th: 'ระดับ ' }[lang];
    const stageWord = { en: 'Stage $1', ru: 'Этап $1', es: 'Fase $1', th: 'ด่าน $1' }[lang];
    const runWord = { en: '$1 runs', ru: '$1 игр', es: '$1 partidas', th: '$1 เกม' }[lang];
    const matchWord = { en: '$1 matches', ru: '$1 матчей', es: '$1 partidas', th: '$1 เกม' }[lang];
    const rowWord = { en: '$1 entries', ru: '$1 записей', es: '$1 registros', th: '$1 รายการ' }[lang];
    const playerWord = { en: '$1 players', ru: '$1 игр.', es: '$1 jug.', th: '$1 คน' }[lang];
    const ptWord = { en: '$1 pts', ru: '$1 очк.', es: '$1 pts', th: '$1 แต้ม' }[lang];
    const minAgo = { en: '$1m ago', ru: '$1 мин назад', es: 'hace $1 min', th: '$1 นาทีที่แล้ว' }[lang];
    const hrAgo = { en: '$1h ago', ru: '$1 ч назад', es: 'hace $1 h', th: '$1 ชม.ที่แล้ว' }[lang];
    const dayAgo = { en: '$1d ago', ru: '$1 дн назад', es: 'hace $1 d', th: '$1 วันที่แล้ว' }[lang];
    const minWord = { en: '$1 min', ru: '$1 мин', es: '$1 min', th: '$1 นาที' }[lang];
    const secWord = { en: '$1s', ru: '$1с', es: '$1s', th: '$1 วิ' }[lang];
    const clientWord = { en: 'Client $1', ru: 'Клиент $1', es: 'Cliente $1', th: 'ไคลเอนต์ $1' }[lang];
    const buildWord = { en: 'Build $1', ru: 'Билд $1', es: 'Build $1', th: 'บิลด์ $1' }[lang];
    const coverDiffs = { en: '$1 difficulties', ru: '$1 сложностей', es: '$1 dificultades', th: '$1 ระดับ' }[lang];
    const maxDiffLbl = { en: 'Max Diff $1', ru: 'Макс. Сложн. $1', es: 'Máx. Dif. $1', th: 'สูงสุด ระดับ $1' }[lang];
    const winLossWord = { en: '$1W / $2L', ru: '$1П / $2Пор', es: '$1V / $2D', th: '$1 ชนะ / $2 แพ้' }[lang];
    const killDeathWord = { en: '$1 K / $2 D', ru: '$1 Уб / $2 См', es: '$1 B / $2 M', th: '$1 ฆ่า / $2 ตาย' }[lang];
    const lhDeathWord = { en: '$1 LH / $2 D', ru: '$1 Кр / $2 См', es: '$1 G / $2 M', th: '$1 ครีป / $2 ตาย' }[lang];
    const deathsWord = { en: '$1 deaths', ru: '$1 см.', es: '$1 muertes', th: 'ตาย $1' }[lang];
    const hitWord = { en: 'Found $1 runs', ru: 'Найдено $1', es: '$1 resultados', th: 'พบ $1 เกม' }[lang];
    const stopStageWord = { en: 'Stopped at Stage $1', ru: 'Дошли до этапа $1', es: 'Hasta Fase $1', th: 'หยุดที่ด่าน $1' }[lang];
    const matchTitleWord = { en: 'Match #$1', ru: 'Матч #$1', es: 'Partida #$1', th: 'แมตช์ #$1' }[lang];
    const openReportWord = { en: 'Open #$1 Report', ru: 'Отчёт #$1', es: 'Ver #$1', th: 'เปิดรายงาน #$1' }[lang];
    const actWord = { en: 'Act $1', ru: 'Акт $1', es: 'Acto $1', th: 'องก์ $1' }[lang];
    const slotWord = { en: 'Slot $1', ru: 'Слот $1', es: 'Posición $1', th: 'ตำแหน่ง $1' }[lang];
    const sockWord = { en: '$1 sockets', ru: '$1 слот.', es: '$1 ranuras', th: '$1 ช่อง' }[lang];
    const itemCntWord = { en: '$1 items', ru: '$1 предм.', es: '$1 obj.', th: '$1 ชิ้น' }[lang];
    const dayLeftWord = { en: '$1d', ru: '$1 дн.', es: '$1 d', th: '$1 วัน' }[lang];
    const timesWord = { en: '$1×', ru: '$1 раз', es: '$1×', th: '$1 ครั้ง' }[lang];
    const winUnit = { en: '$1W', ru: '$1П', es: '$1V', th: '$1 ชนะ' }[lang];
    const lossUnit = { en: '$1L', ru: '$1Пор', es: '$1D', th: '$1 แพ้' }[lang];
    const verifiedClearLbl = { en: 'Verified Diff $1', ru: 'Подтв. Сложн. $1', es: 'Verif. Dif. $1', th: 'ยืนยันระดับ $1' }[lang];
    const flexFloorLbl = { en: '±$1 floors', ru: '±$1 ур.', es: '±$1 niv.', th: '±$1 ระดับ' }[lang];
    const minSyncAgo = { en: 'synced $1m ago', ru: 'синхр. $1м назад', es: 'sincr. hace $1m', th: 'ซิงค์ $1 นาทีที่แล้ว' }[lang];
    const hrSyncAgo = { en: 'synced $1h ago', ru: 'синхр. $1ч назад', es: 'sincr. hace $1h', th: 'ซิงค์ $1 ชม.ที่แล้ว' }[lang];
    const daySyncAgo = { en: 'synced $1d ago', ru: 'синхр. $1д назад', es: 'sincr. hace $1d', th: 'ซิงค์ $1 วันที่แล้ว' }[lang];
    const diffReportWord = { en: 'Diff $1 Report #$2', ru: 'Сложн. $1 Отчёт #$2', es: 'Dif. $1 Informe #$2', th: 'ระดับ $1 รายงาน #$2' }[lang];
    const reportWord = { en: 'Report #$1', ru: 'Отчёт #$1', es: 'Informe #$1', th: 'รายงาน #$1' }[lang];
    const pendingPlayDiff = { en: 'No clear (Played Diff $1)', ru: 'Нет победы (играл Сложн. $1)', es: 'Sin victoria (jugó Dif. $1)', th: 'ยังไม่ผ่าน (เล่นระดับ $1)' }[lang];
    const shortDeaths = { en: '$1D', ru: '$1 См.', es: '$1M', th: 'ตาย $1' }[lang];
    const shortLH = { en: '$1 LH', ru: '$1 Кр.', es: '$1 LH', th: '$1 ครีป' }[lang];
    const armorUnit = { en: '$1 Armor', ru: '$1 Броня', es: '$1 Arm.', th: 'เกราะ $1' }[lang];
    const vsEffArmor = { en: 'vs $1 effective armor', ru: 'против $1 эфф. брони', es: 'vs $1 armadura ef.', th: 'เทียบเกราะสุทธิ $1' }[lang];
    const quadRefPrefix = { en: '4-player squad ref ≈ ', ru: 'Ориентир для 4 игр. ≈ ', es: 'Ref. escuadrón 4 jug. ≈ ', th: 'อ้างอิงทีม 4 คน ≈ ' }[lang];
    const sharePctWord = { en: 'Share $1%', ru: 'Доля $1%', es: 'Cuota $1%', th: 'สัดส่วน $1%' }[lang];
    const inclAghWord = { en: 'incl. Aghanim $1×', ru: 'вкл. Аганим $1×', es: 'incl. Aghanim $1×', th: 'รวม Aghanim $1 ครั้ง' }[lang];
    const unitCntWord = { en: '$1 units', ru: '$1 шт.', es: '$1 unid.', th: '$1 ตัว' }[lang];
    const shopPoolHeroes = { en: '$1 hero shop pools', ru: 'Магазин $1 героев', es: 'Tienda de $1 héroes', th: 'ร้านค้าฮีโร่ $1 ตัว' }[lang];
    const honoredBuilders = { en: '$1 Builders honored', ru: 'Отмечено $1 соавторов', es: '$1 Colaboradores destacados', th: 'ผู้ร่วมสร้าง $1 คน' }[lang];
    const verifiedProsWord = { en: '$1 verified pros', ru: '$1 подтв. про', es: '$1 pros verif.', th: 'โปรยืนยัน $1 คน' }[lang];
    const verifiedCountLbl = { en: '$1 Verified', ru: '$1 подтв.', es: '$1 verif.', th: 'ยืนยัน $1 คน' }[lang];
    const proCountPill = { en: '$1 Pros', ru: '$1 про', es: '$1 pros', th: 'โปร $1 คน' }[lang];
    const d1Recorded = { en: 'D1: $1 runs', ru: 'D1: $1 игр', es: 'D1: $1 partidas', th: 'D1: $1 เกม' }[lang];
    const winsOnlyCnt = { en: 'Wins Only ($1)', ru: 'Только победы ($1)', es: 'Solo victorias ($1)', th: 'เฉพาะชนะ ($1)' }[lang];
    const lossesOnlyCnt = { en: 'Losses Only ($1)', ru: 'Только поражения ($1)', es: 'Solo derrotas ($1)', th: 'เฉพาะแพ้ ($1)' }[lang];
    const allPlayedHeroes = { en: 'All Played Heroes ($1)', ru: 'Все сыгранные герои ($1)', es: 'Todos los héroes jugados ($1)', th: 'ฮีโร่ที่เล่นทั้งหมด ($1)' }[lang];
    const parsedOnlyCnt = { en: 'Parsed Only ($1)', ru: 'Только с разбором ($1)', es: 'Solo analizadas ($1)', th: 'เฉพาะแกะไฟล์ ($1)' }[lang];
    const verifiedOnlyCnt = { en: 'Verified Only ($1)', ru: 'Только подтв. ($1)', es: 'Solo verificados ($1)', th: 'เฉพาะยืนยันแล้ว ($1)' }[lang];
    const baseGemOnlyCnt = { en: 'Base Gem Only ($1)', ru: 'Только баз. гемы ($1)', es: 'Solo Gema Base ($1)', th: 'เฉพาะเจมพื้นฐาน ($1)' }[lang];
    const activeGemOnlyCnt = { en: 'Active Gem Only ($1)', ru: 'Только акт. гемы ($1)', es: 'Solo Gema Activa ($1)', th: 'เฉพาะเจมแอคทีฟ ($1)' }[lang];
    const heroAugCnt = { en: 'Hero Ability Augments ($1)', ru: 'Аугменты способностей ($1)', es: 'Aumentos de Habilidad ($1)', th: 'เสริมสกิลฮีโร่ ($1)' }[lang];
    const souvAugCnt = { en: 'Souvenir Augments ($1)', ru: 'Аугменты сувениров ($1)', es: 'Aumentos de Recuerdos ($1)', th: 'เสริมของที่ระลึก ($1)' }[lang];
    const maxClearedTitle = { en: 'Highest Verified Clear: Diff $1', ru: 'Макс. подтв. победа: Сложн. $1', es: 'Máx. victoria verif.: Dif. $1', th: 'ผ่านระดับสูงสุดที่ยืนยัน: ระดับ $1' }[lang];
    const maxAttemptTitle = { en: 'Highest Verified Attempt: Diff $1', ru: 'Макс. попытка: Сложн. $1', es: 'Máx. intento verif.: Dif. $1', th: 'พยายามสูงสุดที่ยืนยัน: ระดับ $1' }[lang];
    const socketNumPrefix = { en: 'Socket $1: ', ru: 'Слот $1: ', es: 'Ranura $1: ', th: 'ช่องที่ $1: ' }[lang];
    const copyMatchIdWord = { en: 'Copy Match ID $1', ru: 'Копировать ID матча $1', es: 'Copiar ID de partida $1', th: 'คัดลอกเลขแมตช์ $1' }[lang];
    const viewProfileOf = { en: "View $1's Midway of Madness Profile", ru: 'Профиль $1 в Midway of Madness', es: 'Ver perfil de $1 en Midway of Madness', th: 'ดูโปรไฟล์ Midway of Madness ของ $1' }[lang];
    const m2FilesWord = { en: '$1 Midway of Madness files', ru: '$1 файлов Midway of Madness', es: '$1 archivos de Midway of Madness', th: '$1 ไฟล์ Midway of Madness' }[lang];
    const updatedAtWord = { en: 'Updated $1', ru: 'Обновлено $1', es: 'Actualizado $1', th: 'อัปเดต $1' }[lang];
    const siteUpdateWord = { en: 'Site Update ($1): ', ru: 'Обновление сайта ($1): ', es: 'Actualización ($1): ', th: 'อัปเดตเว็บ ($1): ' }[lang];
    const hitPopularComp = { en: 'Matches Global Popular Comp #$1!', ru: 'Совпадает с топ-$1 метовым драфтом!', es: '¡Coincide con el equipo popular #$1!', th: 'ตรงกับทีมยอดนิยมอันดับ #$1 ของโลก!' }[lang];
    const swapInPrefix = { en: 'Swap in: ', ru: 'Можно взять: ', es: 'Cambiar por: ', th: 'เปลี่ยนเป็น: ' }[lang];
    const wickedCurseCnt = { en: '$1 Eldritch Cursed', ru: 'Жуткое проклятие: $1', es: '$1 Maldición Eldritch', th: 'คำสาป Eldritch $1 ชิ้น' }[lang];
    const blessingTierWord = { en: 'Tier $1', ru: 'Тир $1', es: 'Nivel $1', th: 'ขั้น $1' }[lang];
    const gearPtsWord = { en: '$1 Gear pts', ru: '$1 очк.', es: '$1 pts', th: '$1 แต้มเกียร์' }[lang];
    const socketedRatio = { en: 'Socketed $1/$2 sockets', ru: 'Вставлено $1/$2 слот.', es: 'Engarzadas $1/$2 ranuras', th: 'ใส่เจม $1/$2 ช่อง' }[lang];
    const everyMinWord = { en: 'every $1m', ru: 'каждые $1м', es: 'cada $1m', th: 'ทุก $1 นาที' }[lang];
    const everyHrWord = { en: 'every $1h', ru: 'каждые $1ч', es: 'cada $1h', th: 'ทุก $1 ชม.' }[lang];
    const simDiffWord = { en: 'Simulating: Diff $1 (Ability Tier $2/$3 · Asc $4)', ru: 'Симуляция: Сложн. $1 (Ур. способн. $2/$3 · Asc $4)', es: 'Simulando: Dif. $1 (Nivel hab. $2/$3 · Asc $4)', th: 'จำลอง: ระดับ $1 (ขั้นสกิล $2/$3 · Asc $4)' }[lang];
    const pageSummaryWord = { en: '/ $1 pages · $2 matching reports', ru: '/ $1 стр. · $2 совпадений', es: '/ $1 págs · $2 informes', th: '/ $1 หน้า · $2 รายงานที่ตรงกัน' }[lang];
    const globalDbParsedWord = { en: '(Global DB: $1 runs · Parsed: $2 runs)', ru: '(Всего в базе: $1 · С разбором: $2)', es: '(Base global: $1 · Analizadas: $2)', th: '(ฐานข้อมูลรวม: $1 เกม · แกะไฟล์: $2 เกม)' }[lang];
    const lbScopeRangeWord = { en: '($1 runs · Covers Diff $2–Diff $3 · plus $4 unranked runs)', ru: '($1 игр · Сложн. $2–$3 · ещё $4 без ранга)', es: '($1 partidas · Dif. $2–Dif. $3 · más $4 sin rango)', th: '($1 เกม · ครอบคลุมระดับ $2–$3 · และอีก $4 เกมยังไม่จัดระดับ)' }[lang];
    const sampleRunsWord = { en: '$1 samples', ru: '$1 игр', es: '$1 muestras', th: '$1 ตัวอย่าง' }[lang];
    const showingProsWord = { en: 'Showing $1 / $2 active Midway pros', ru: 'Показано $1 / $2 активных про', es: 'Mostrando $1 / $2 pros activos', th: 'แสดงโปรที่เล่นอยู่ $1 / $2 คน' }[lang];
    const proTabRankCnt = { en: '🏅 Pro Rankings ($1)', ru: '🏅 Рейтинг про ($1)', es: '🏅 Ranking Pros ($1)', th: '🏅 อันดับโปร ($1)' }[lang];
    const proTabRunsCnt = { en: '🎬 Top Verified Pro Runs ($1)', ru: '🎬 Топ матчи про ($1)', es: '🎬 Mejores partidas Pro ($1)', th: '🎬 แมตช์ระดับสูงของโปร ($1)' }[lang];
    const cnLiveFilterCnt = { en: '🐟 Douyu / Huya Streamers ($1)', ru: '🐟 Стримеры Douyu/Huya ($1)', es: '🐟 Streamers Douyu/Huya ($1)', th: '🐟 สตรีมเมอร์ Douyu/Huya ($1)' }[lang];
    const twitchFilterCnt = { en: '🟣 Twitch Streamers ($1)', ru: '🟣 Стримеры Twitch ($1)', es: '🟣 Streamers Twitch ($1)', th: '🟣 สตรีมเมอร์ Twitch ($1)' }[lang];
    const cnAllFilterCnt = { en: '🇨🇳 China Region ($1)', ru: '🇨🇳 Китай ($1)', es: '🇨🇳 Región China ($1)', th: '🇨🇳 โซนจีน ($1)' }[lang];
    const intlFilterCnt = { en: '🌍 International ($1)', ru: '🌍 Международные ($1)', es: '🌍 Internacional ($1)', th: '🌍 ต่างประเทศ ($1)' }[lang];
    const curScopePrefix = { en: 'Current Stat Scope: ', ru: 'Текущая выборка: ', es: 'Alcance actual: ', th: 'ขอบเขตสถิติปัจจุบัน: ' }[lang];
    const scopePrefix = { en: 'Scope: ', ru: 'Выборка: ', es: 'Alcance: ', th: 'ขอบเขต: ' }[lang];
    const totalRunsWL = { en: '($1 runs · $2W / $3L)', ru: '($1 игр · $2П / $3Пор)', es: '($1 partidas · $2V / $3D)', th: '($1 เกม · $2 ชนะ / $3 แพ้)' }[lang];
    const verifiedWlData = { en: ' Replay-Verified W/L Data ', ru: ' Данные по реплеям (П/Пор) ', es: ' Datos Verificados (V/D) ', th: ' ข้อมูลรีเพลย์ยืนยัน (ชนะ/แพ้) ' }[lang];
    const verifiedWlBuild = { en: ' Replay-Verified Builds ', ru: ' Сборки по реплеям ', es: ' Builds Verificadas ', th: ' ไอเทมยืนยันจากรีเพลย์ ' }[lang];
    const parsedTagDiff = { en: 'Diff $1 Parsed', ru: 'Сложн. $1 разобрана', es: 'Dif. $1 analizada', th: 'ระดับ $1 แกะไฟล์แล้ว' }[lang];
    const heroAbDetailsCnt = { en: '✨ Official Hero Abilities & Midway Changes ($1)', ru: '✨ Способности героя и изменения Midway ($1)', es: '✨ Habilidades Oficiales y Cambios Midway ($1)', th: '✨ สกิลทางการและปรับแต่งใน Midway ($1)' }[lang];
    const perAscHp = { en: 'Base HP $1 (+$2 / Asc) · Armor $3 (+$4/lvl) · Magic Resist $5% (+$6%/lvl)', ru: 'Баз. HP $1 (+$2 / Asc) · Броня $3 (+$4/ур.) · Сопр. магии $5% (+$6%/ур.)', es: 'HP Base $1 (+$2 / Asc) · Armadura $3 (+$4/niv) · Resist. mágica $5% (+$6%/niv)', th: 'HP พื้นฐาน $1 (+$2 / Asc) · เกราะ $3 (+$4/เวล) · กันเวท $5% (+$6%/เวล)' }[lang];
    const p2SameDiffWait = { en: 'Phase 2 True Form at same diff: only $1 early cast', ru: 'В фазе 2 на этой же сложн.: $1 (опереж.)', es: 'Fase 2 en misma dif.: solo $1', th: 'ร่างจริงเฟส 2 ระดับเดียวกัน: แค่ $1 (ร่ายแทรก)' }[lang];
    const proPendingTip = { en: 'No clear win recorded yet; highest played attempt is a Diff $1 loss', ru: 'Побед ещё нет; макс. записанная попытка — поражение на Сложн. $1', es: 'Sin victorias aún; mayor intento registrado: derrota en Dif. $1', th: 'ยังไม่พบเกมชนะที่ผ่านด่าน สูงสุดที่บันทึกคือแพ้ที่ระดับ $1' }[lang];
    const clickFullReport = { en: 'Click for full 4-player report', ru: 'Открыть полный отчёт 4 игроков', es: 'Clic para informe completo (4 jug.)', th: 'คลิกดูรายงานทีม 4 คนแบบเต็ม' }[lang];
    const bossOptCog1 = { en: 'Cogliacci (Phase 1)', ru: 'Кольяччи (Фаза 1)', es: 'Cogliacci (Fase 1)', th: 'Cogliacci (เฟส 1)' }[lang];
    const metaCompTitle = { en: 'Verified 4-Player Comps & True Win Rates', ru: 'Проверенные драфты из 4 героев и винрейт', es: 'Equipos verificados de 4 y victoria real', th: 'ทีม 4 ฮีโร่ที่ยืนยันและอัตราชนะจริง' }[lang];
    const marsBulwark7038 = { en: '7038 Hidden Buff: Active Bulwark now grants 1/2/3/4 Base Armor (was 0); Armor augment buffed to 3/5/7/9', ru: 'Скрытый бафф 7038: Bulwark даёт 1/2/3/4 базовой брони (было 0), аугмент брони 3/5/7/9', es: 'Buff oculto 7038: Baluarte activo da 1/2/3/4 armadura base (antes 0); aumento 3/5/7/9', th: 'บัฟลับ 7038: เปิด Bulwark เพิ่มเกราะพื้นฐาน 1/2/3/4 (เดิม 0) ออปชันเกราะเพิ่มเป็น 3/5/7/9' }[lang];
    const bossOptCog2 = { en: 'Cogliacci · Carnival True Form (Phase 2)', ru: 'Кольяччи · Истинная форма (Фаза 2)', es: 'Cogliacci · Forma Real (Fase 2)', th: 'Cogliacci · ร่างจริง (เฟส 2)' }[lang];
    const bossOptAgh = { en: 'Apex Mage · Aghanim (Secret Finale)', ru: 'Верховный маг Аганим (Секрет. финал)', es: 'Mago Supremo Aghanim (Final Secreto)', th: 'Aghanim จอมเวทสูงสุด (ด่านลับ)' }[lang];
    const bossOptAuto = { en: '$1 Automaton', ru: 'Автоматон $1', es: 'Autómata $1', th: 'หุ่นยนต์ $1' }[lang];
    const homeHeroSub = { en: 'Diff 1–Diff $1 Replay Exact Tiers + True Win Rates', ru: 'Точные сложности Сложн. 1–$1 по реплеям + реальный винрейт', es: 'Niveles exactos Dif. 1–Dif. $1 por replay + Victoria real', th: 'แยกระดับแม่นยำ ระดับ 1–$1 จากรีเพลย์ + อัตราชนะจริง' }[lang];
    const metaHeroSub = { en: 'Exact Dota 2 replay difficulty tiers (uncapped · live up to Diff $1) for true win rates, pick rates, core builds & 4-player comps — zero cross-tier mixing; plus 8.60M global match trends', ru: 'Точные сложности по реплеям Dota 2 (без лимита · до Сложн. $1): реальный винрейт, пикрейт, билды и 4-игроковые драфты без смешивания; плюс тренды 8.60M матчей', es: 'Niveles exactos por replay de Dota 2 (sin límite · hasta Dif. $1) con victoria real, builds y equipos de 4 sin mezclar niveles; más tendencias de 8.60M partidas', th: 'แยกสถิติตามระดับความยากจากรีเพลย์จริง (ไม่จำกัดเพดาน · ล่าสุดถึง ระดับ $1) ทั้งอัตราชนะจริง ไอเทม และทีม 4 คน ไม่ปนข้ามระดับ พร้อมเทรนด์รวม 8.60M เกม' }[lang];
    const metaCompSub = { en: 'All from "$1" replay W/L stats · 1-click load into 4-Player Comp to check 10 high-diff survival/aura shop coverage', ru: 'Из статистики реплеев «$1» · Загрузите в «Драфт 4» для проверки 10 ключевых аур/сейв-предметов в магазине', es: 'De estadísticas reales de "$1" · Carga en 1 clic en Equipo 4 para comprobar cobertura de 10 auras/defensa', th: 'จากสถิติรีเพลย์จริง "$1" · คลิกเดียวโหลดเข้าจัดทีม 4 คน เพื่อตรวจไอเทมกันตาย/ออร่า 10 ชิ้นในร้านค้า' }[lang];
    const lbHeadSub = { en: 'Strict replay-verified difficulty rankings (uncapped): defaults to verified wins ($1 runs · plus $2 verified losses used for Meta true win rates), tracking global world records with 1-click Match ID copy & Build import.', ru: 'Точный рейтинг по реплеям (без лимита): по умолчанию подтв. победы ($1 игр · ещё $2 поражений идут в реальный винрейт Меты), мировые рекорды, копирование ID и импорт сборок.', es: 'Ranking verificado por replay (sin límite): muestra victorias verificadas ($1 partidas · más $2 derrotas para tasa real en Meta), récords mundiales, copiar ID e importar builds.', th: 'จัดอันดับตามความยากยืนยันจากรีเพลย์ (ไม่จำกัดเพดาน): แสดงเกมชนะที่ยืนยัน ($1 เกม · และเกมแพ้ $2 เกมสำหรับคำนวณอัตราชนะจริงในหน้าเมต้า) พร้อมคัดลอกเลขแมตช์และนำเข้าบิลด์' }[lang];
    const lbLossTip = { en: 'Rankings show clear wins only; plus $1 replay-verified losses counted in Meta true win rates', ru: 'В топе только победы; ещё $1 подтв. поражений учтены в реальном винрейте Меты', es: 'El ranking muestra solo victorias; más $1 derrotas verificadas contadas en la tasa real de Meta', th: 'อันดับแสดงเฉพาะเกมชนะที่ผ่านด่าน ส่วนเกมแพ้ที่ยืนยันอีก $1 เกมนำไปคำนวณอัตราชนะจริงในหน้าเมต้า' }[lang];
    const proSubDesc = { en: 'Covers $1 notable Dota 2 pros & top streamers from Liquipedia + OB / Douyu / Huya / Twitch (Zhou, YYF, LongDD, DD, 820, 430, Burning, ZSMJ, Sccc, PIS, Axx, Gorgc, SingSing, BSJ, Wagamama, Arteezy, NS, etc.), continuously auto-verified via official .dem replays.', ru: 'Охватывает $1 про-игроков и топ-стримеров с Liquipedia + OB / Douyu / Huya / Twitch (Zhou, YYF, LongDD, Gorgc, SingSing, BSJ, Wagamama, Arteezy, NS и др.) с авто-проверкой официальных реплеев .dem.', es: 'Cubre $1 jugadores pro y streamers de Liquipedia + OB / Douyu / Huya / Twitch (Zhou, YYF, LongDD, Gorgc, SingSing, BSJ, Wagamama, Arteezy, NS, etc.), verificados automáticamente con replays .dem.', th: 'ครอบคลุมโปรเพลเยอร์และสตรีมเมอร์ดัง $1 คนจาก Liquipedia + OB / Douyu / Huya / Twitch (Zhou, YYF, LongDD, Gorgc, SingSing, BSJ, Wagamama, Arteezy, NS ฯลฯ) ตรวจสอบรีเพลย์ .dem อัตโนมัติต่อเนื่อง' }[lang];
    const plPrivateHasD1 = { en: '🔒 Valve API confirmed this account has "Expose Public Match Data" disabled in Dota 2, so recent solo matches cannot be auto-fetched. Showing $1 D1 .dem-verified runs below. Enable public data or paste a 10-digit Match ID on the Ranks page to sync!', ru: '🔒 API Valve подтвердил, что у аккаунта отключена «Общедоступная история матчей» в Dota 2. Ниже показаны $1 подтв. игр из базы D1 .dem. Включите историю матчей или вставьте 10-значный ID на странице «Топ»!', es: '🔒 La API de Valve confirmó que esta cuenta tiene desactivado «Exponer datos públicos de partidas» en Dota 2. Mostrando $1 partidas verificadas en D1 .dem. ¡Activa datos públicos o pega un ID de 10 dígitos en Top!', th: '🔒 API ของ Valve ยืนยันว่าบัญชีนี้ปิด "เปิดเผยข้อมูลแมตช์สาธารณะ" ใน Dota 2 ด้านล่างแสดง $1 เกมที่ยืนยันด้วย .dem ในฐานข้อมูล D1 หากต้องการซิงค์เกมล่าสุด ให้เปิดข้อมูลสาธารณะหรือนำเลขแมตช์ 10 หลักไปวางที่หน้าอันดับ!' }[lang];
    const plPrivateNoD1 = { en: '🔒 Valve API confirmed this account has "Expose Public Match Data" disabled in Dota 2, so recent matches cannot be auto-fetched. Enable Settings → Social → Expose Public Match Data, or paste a 10-digit Match ID on the Ranks page!', ru: '🔒 API Valve подтвердил, что у аккаунта отключена «Общедоступная история матчей». Включите Настройки → Сообщество → Общедоступная история матчей или вставьте 10-значный ID на странице «Топ»!', es: '🔒 La API de Valve confirmó que esta cuenta tiene desactivado «Exponer datos públicos de partidas». Activa Ajustes → Social → Exponer datos públicos, o pega un ID de 10 dígitos en la página Top.', th: '🔒 API ของ Valve ยืนยันว่าบัญชีนี้ปิด "เปิดเผยข้อมูลแมตช์สาธารณะ" กรุณาเปิดที่ การตั้งค่า → โซเชียล → เปิดเผยข้อมูลแมตช์สาธารณะ หรือนำเลขแมตช์ 10 หลักไปวางที่หน้าอันดับ!' }[lang];
    const bossEscTitle = { en: '📈 Cogliacci Difficulty Scaling (Diff 1 → Diff $1) & In-Fight Soft-Enrage Mechanics', ru: '📈 Скалирование Кольяччи (Сложн. 1 → Сложн. $1) и механики софт-энрейджа', es: '📈 Escalado de Cogliacci (Dif. 1 → Dif. $1) y mecánicas de enfurecimiento', th: '📈 การสเกลของ Cogliacci (ระดับ 1 → ระดับ $1) และกลไกยิ่งสู้นานยิ่งโหด' }[lang];
    const bossWhipEsc = { en: 'Each Whip cast permanently adds +2 / +3 / +4 fissure radius (caps at 4.0×). Late in the fight one whip covers half the arena; at Diff $1 the channel is only $2s, sharply shrinking margin for error.', ru: 'Каждый удар кнутом навсегда добавляет +2 / +3 / +4 к радиусу трещин (макс. 4.0×). Позже удар накрывает пол-арены; на Сложн. $1 каст всего $2с — окно уклонения минимально.', es: 'Cada látigo añade +2 / +3 / +4 de radio permanente (hasta 4.0×). Al alargar la pelea cubre media arena; en Dif. $1 la canalización es solo $2s.', th: 'ทุกครั้งที่ฟาดแส้ รัศมีรอยแยกจะเพิ่มถาวร +2 / +3 / +4 (สูงสุด 4.0 เท่า) ยิ่งสู้นานยิ่งกินพื้นที่เกือบทั้งลาน และที่ระดับ $1 ร่ายเพียง $2 วิ ทำให้หลบยากขึ้นมาก' }[lang];
    const bossChargeEsc = { en: 'At Diff $1, initial Charge Speed is $2; each cast permanently adds +4% speed & +4% damage (5 casts → $3; 10 casts → $4 & +40% DMG), while throwing bleed daggers ($5).', ru: 'На Сложн. $1 нач. скорость рывка $2; каждый каст навсегда даёт +4% скорости и +4% урона (5 кастов → $3; 10 кастов → $4 и +40% урона), бросая кинжалы ($5).', es: 'En Dif. $1, velocidad inicial $2; cada uso añade +4% velocidad y +4% daño permanente (5 usos → $3; 10 usos → $4 y +40% daño), lanzando dagas ($5).', th: 'ที่ระดับ $1 ความเร็วพุ่งเริ่มต้น $2 ทุกครั้งที่ใช้เพิ่มความเร็วและดาเมจถาวร +4% (5 ครั้ง → $3; 10 ครั้ง → $4 และดาเมจ +40%) พร้อมปามีดเลือดไหล ($5)' }[lang];
    const bossSpotEsc = { en: 'At Diff $1, initial safe ring radius is only $2 (MS $3); each cast permanently shrinks radius by 2.5% and adds +5 MS (8 casts → ~$4 radius, MS $5). Stepping outside deals $6 Max HP/s burn$7!', ru: 'На Сложн. $1 нач. радиус светлого круга всего $2 (скорость $3); каждый каст сжимает круг на 2.5% и даёт +5 скорости (8 кастов → ~$4 радиус, $5 скор.). Вне круга — $6 макс. HP/с$7!', es: 'En Dif. $1, el radio seguro inicial es solo $2 (vel. $3); cada uso reduce el radio 2.5% y suma +5 vel. (8 usos → ~$4 radio, vel. $5). Fuera del anillo: $6 HP máx/s$7!', th: 'ที่ระดับ $1 รัศมีวงปลอดภัยเริ่มต้นแค่ $2 (ความเร็ว $3) ทุกครั้งที่ใช้หดลงถาวร 2.5% และเร็วขึ้น +5 (8 ครั้ง → ~$4, ความเร็ว $5) ออกนอกวงโดนเผา $6 Max HP/วิ$7!' }[lang];
    const bossWheelEsc = { en: 'Each cast permanently adds +8% total Wheels (BKB-piercing $1 Pure DMG / speed $2). $3', ru: 'Каждый каст навсегда даёт +8% к числу колёс ($1 чистого урона сквозь BKB / скор. $2). $3', es: 'Cada uso añade +8% ruedas permanentes ($1 daño puro atraviesa BKB / vel. $2). $3', th: 'ทุกครั้งที่ใช้เพิ่มจำนวนกงล้อถาวร +8% (ดาเมจแท้ $1 ทะลุ BKB / ความเร็ว $2) $3' }[lang];
    const bossChestFormula = { en: 'Formula 30,000 + 2,000×Asc · $1 clowns per chest', ru: 'Формула 30,000 + 2,000×Asc · $1 клоуна из сундука', es: 'Fórmula 30,000 + 2,000×Asc · $1 payasos por cofre', th: 'สูตร 30,000 + 2,000×Asc · ตัวตลก $1 ตัวต่อกล่อง' }[lang];
    const bossP2WheelNote = { en: 'Phase 2 True Form doubles total wheels (+100%) and spawn rate (+100%)! Burst him down before pure-damage wheels fill the arena!', ru: 'В фазе 2 истинной формы число колёс и скорость их спавна удваиваются (+100%)! Убивайте в окно бурста!', es: '¡La Fase 2 duplica (+100%) el total de ruedas y su frecuencia! ¡Usa tu ventana de burst para matarlo rápido!', th: 'เมื่อเข้าสู่ร่างจริงเฟส 2 จำนวนกงล้อและความถี่เพิ่มขึ้น 2 เท่า (+100%)! ต้องรีบเบิร์สต์ให้จบก่อนเต็มลาน!' }[lang];
    const bossP2DaggerNote = { en: ', while throwing bleed daggers ($1/s)', ru: ', одновременно бросая кинжалы с кровотечением ($1/с)', es: ', lanzando dagas de sangrado ($1/s)', th: ' พร้อมปามีดเลือดไหล ($1/วิ)' }[lang];
    const bossP2HealNote = { en: ', and Phase 2 True Form applies -50% healing reduction inside the ring', ru: ', а в фазе 2 внутри круга действует -50% лечения', es: ', y la Fase 2 aplica -50% de curación dentro del anillo', th: ' และในร่างจริงเฟส 2 ในวงยังลดฮีล -50%' }[lang];
    const sockCycleTip = { en: ' — Click to cycle tier', ru: ' — Клик для смены редкости', es: ' — Clic para cambiar calidad', th: ' — คลิกเพื่อวนเปลี่ยนระดับ' }[lang];
    // High-priority v409-v412 dynamic templates (must run BEFORE short single-char rules like 场/人/局/胜!)
    const lbCutoffSub = { en: 'Live stats across $1 unique verified Steam players by personal best cleared difficulty (click any tier to filter)', ru: 'Статистика по $1 уникальным игрокам Steam (по макс. пройденной сложн.; клик — фильтр)', es: 'Estadísticas en vivo de $1 jugadores únicos de Steam por dificultad máxima (clic para filtrar)', th: 'สถิติเรียลไทม์จากผู้เล่น Steam $1 คน ตามระดับสูงสุดที่ผ่าน (คลิกเพื่อกรอง)' }[lang];
    const lbRecordDiff = { en: 'Record Diff $1', ru: 'Рекорд Сложн. $1', es: 'Récord Dif. $1', th: 'สถิติ ระดับ $1' }[lang];
    const lbOnlyPlayersTop = { en: '$1 players · Top $2%', ru: '$1 игр. · Топ $2%', es: '$1 jug. · Top $2%', th: '$1 คน · Top $2%' }[lang];
    const lbCalcExample = { en: 'e.g. Diff $1 ≈ Top $2% · Diff $3 ≈ Top $4% · Diff $5 ≈ Top $6%', ru: 'напр. Сл. $1 ≈ Топ $2% · Сл. $3 ≈ Топ $4% · Сл. $5 ≈ Топ $6%', es: 'ej. Dif. $1 ≈ Top $2% · Dif. $3 ≈ Top $4% · Dif. $5 ≈ Top $6%', th: 'เช่น ระดับ $1 ≈ Top $2% · ระดับ $3 ≈ Top $4% · ระดับ $5 ≈ Top $6%' }[lang];
    const lbCalcBeat = { en: 'Diff $1 beats $2% of players (Top $3% · Rank #$4)', ru: 'Сложн. $1 выше $2% игроков (Топ $3% · в топ-$4)', es: 'Dif. $1 supera al $2% de jugadores (Top $3% · Top $4)', th: 'ระดับ $1 เหนือกว่า $2% ของผู้เล่น (Top $3% · อันดับต้น $4)' }[lang];
    const lbCalcBeatPrefix = { en: 'Diff $1 beats ', ru: 'Сложн. $1 выше ', es: 'Dif. $1 supera al ', th: 'ระดับ $1 เหนือกว่า ' }[lang];
    const lbCalcBeatSuffix = { en: 'of players (Top $1% · Rank #$2)', ru: 'игроков (Топ $1% · в топ-$2)', es: 'de jugadores (Top $1% · Top $2)', th: 'ของผู้เล่น (Top $1% · อันดับต้น $2)' }[lang];
    const plBeatPct = { en: 'Beats $1% of players', ru: 'Выше $1% игроков', es: 'Supera al $1%', th: 'เหนือกว่า $1% ของผู้เล่น' }[lang];
    const lbClickDiffTip = { en: 'Click to view Diff $1 verified clear reports', ru: 'Показать победы на Сложн. $1', es: 'Ver victorias verificadas en Dif. $1', th: 'คลิกดูรายงานผ่านด่านระดับ $1' }[lang];
    const plBasedOnTotal = { en: 'Based on $1 unique verified clearing players', ru: 'На основе $1 уникальных игроков с победами', es: 'Basado en $1 jugadores únicos verificados', th: 'อ้างอิงจากผู้เล่นที่ผ่านด่าน $1 คน' }[lang];
    const deepSub = { en: 'Extracted directly from $1 official .dem replays (incl. $2 real wipes) · 1:1 VPK verified', ru: 'Извлечено из $1 офиц. реплеев .dem (вкл. $2 поражений) · 1:1 по VPK', es: 'Extraído de $1 replays oficiales .dem (incl. $2 derrotas reales) · 1:1 verificado', th: 'ดึงตรงจากรีเพลย์ .dem $1 เกม (รวมแพ้จริง $2 เกม) · ตรวจ 1:1 จาก VPK' }[lang];
    const deepSubMid = { en: ' official .dem replays (incl. ', ru: ' офиц. реплеев .dem (вкл. ', es: ' replays oficiales .dem (incl. ', th: ' รีเพลย์ .dem ทางการ (รวม ' }[lang];
    const deepTab10 = { en: '🔥 Diff 10+ ($1)', ru: '🔥 Сложн. 10+ ($1)', es: '🔥 Dif. 10+ ($1)', th: '🔥 ระดับ 10+ ($1)' }[lang];
    const deepTab20 = { en: '👑 Diff 20+ ($1)', ru: '👑 Сложн. 20+ ($1)', es: '👑 Dif. 20+ ($1)', th: '👑 ระดับ 20+ ($1)' }[lang];
    const showNpcRatio = { en: 'Showing $1 / $2', ru: 'Показано $1 / $2', es: 'Mostrando $1 / $2', th: 'แสดง $1 / $2' }[lang];
    const captainStacksOv = { en: 'Captains/Elites Count for Stacks: None → 1', ru: 'Капитаны/элита дают стаки: Нет → 1', es: 'Capitanes/élites cuentan stacks: No → 1', th: 'กัปตัน/อีลิทนับสแต็ก: ไม่มี → 1' }[lang];
    const deepWipeSummary = { en: 'Final Boss wipes: $1 · Room wipes: $2', ru: 'Вайпы на боссе: $1 · В комнатах: $2', es: 'Jefe final: $1 · En salas: $2', th: 'แพ้บอสใหญ่ $1 · แพ้ระหว่างทาง $2' }[lang];
    const deepWipeCnt = { en: '$1 wipes', ru: '$1 вайпов', es: '$1 derrotas', th: '$1 ครั้งที่แพ้' }[lang];
    const deepEventPicks = { en: '$1 picks', ru: '$1 выборов', es: '$1 selecciones', th: '$1 ครั้งที่เลือก' }[lang];
    const deepWinPct = { en: '$1% Win Rate', ru: '$1% винрейт', es: '$1% Victoria', th: '$1% ชนะ' }[lang];
    const deepRoomShare = { en: '$1% of room wipes', ru: '$1% вайпов комнат', es: '$1% de salas', th: '$1% ของด่านทั่วไป' }[lang];
    const testedRunsParen = { en: '($1 replays)', ru: '($1 реплеев)', es: '($1 replays)', th: '($1 รีเพลย์)' }[lang];
    const tomesCountWord = { en: '📖 Tomes $1', ru: '📖 Томы $1', es: '📖 Tomos $1', th: '📖 สมุด EXP $1' }[lang];
    const eliteAffixDiff = { en: 'Elite Affix · Diff $1+', ru: 'Элитный аффикс · Сложн. $1+', es: 'Afijo Élite · Dif. $1+', th: 'ออปชันอีลิท · ระดับ $1+' }[lang];
    const souvAffixCnt = { en: 'Souvenir Affixes ($1)', ru: 'Аффиксы сувениров ($1)', es: 'Afijos de Souvenir ($1)', th: 'ออปชันของที่ระลึก ($1)' }[lang];
    const globalDiscPoolCnt = { en: '🏷️ Global Discount Pool ($1)', ru: '🏷️ Общий пул скидок ($1)', es: '🏷️ Tienda Descuento Global ($1)', th: '🏷️ ร้านลดราคาทุกฮีโร่ ($1)' }[lang];
    const modalClearTitle = { en: 'Match #$1 · 4-Player Clear Report', ru: 'Матч #$1 · Отчёт победы (4 игрока)', es: 'Partida #$1 · Reporte de victoria (4)', th: 'แมตช์ #$1 · รายงานผ่านด่าน (4 คน)' }[lang];
    const modalLossTitle = { en: 'Match #$1 · 4-Player Wipe Review', ru: 'Матч #$1 · Разбор вайпа (4 игрока)', es: 'Partida #$1 · Revisión de derrota (4)', th: 'แมตช์ #$1 · รายงานแพ้ด่าน (4 คน)' }[lang];
    const modalOdSummary = { en: 'Verified 4-player Midway of Madness clear (Match #$1, $2, Final Boss: $3).', ru: 'Проверенная победа в Midway of Madness (Матч #$1, $2, Финальный босс: $3).', es: 'Victoria verificada de Midway of Madness (Partida #$1, $2, Jefe final: $3).', th: 'แมตช์ผ่านด่านที่ยืนยันแล้ว (ID #$1, $2, บอสใหญ่: $3)' }[lang];
    const modalPersonalDmg = { en: 'Personal Total Dmg', ru: 'Личный урон', es: 'Daño total personal', th: 'ดาเมจรวมส่วนตัว' }[lang];
    const modalRelicsTitle = { en: '🏺 Equipped Souvenirs ($1 · Official .dem Replay)', ru: '🏺 Сувениры в матче ($1 · Офиц. .dem)', es: '🏺 Souvenirs equipados ($1 · .dem oficial)', th: '🏺 ของที่ระลึกที่ใส่ ($1 · รีเพลย์ .dem)' }[lang];
    const modalReachedStage = { en: 'Reached Stage $1', ru: 'Дошли до этапа $1', es: 'Llegó a Etapa $1', th: 'ถึงด่าน $1' }[lang];
    const approxVal = { en: '~$1', ru: '~$1', es: '~$1', th: '~$1' }[lang];

    s = s.replace(/对局\s*#(\d+)\s*·\s*4\s*人通关战报/g, modalClearTitle);
    s = s.replace(/对局\s*#(\d+)\s*·\s*4\s*人败局复盘战报/g, modalLossTitle);
    s = s.replace(/由\s*OpenDota\s*公开接口实时核验通过的\s*4\s*人(?:迷乱奇境|Midway of Madness)胜局[（(]比赛编号\s*(\d+)[，,]\s*用时\s*([\d:]+)[，,]\s*(?:终局\s*Boss|Final Boss)[:：]\s*([^）)]+)[）)][。.]?/g, modalOdSummary);
    s = s.replace(/个人总伤害/g, modalPersonalDmg);
    s = s.replace(/🏺\s*本局实装纪念品\s*\/\s*运气\s*\((\d+)\s*件\s*·\s*官方\s*\.dem\s*实况解包\)/g, modalRelicsTitle);
    s = s.replace(/打到第\s*(\d+)\s*关/g, modalReachedStage);
    s = s.replace(/约\s*([\d.,]+[KMB万]?)/g, approxVal);

    s = s.replace(/按全库\s*([\d,]+)\s*位独立\s*Steam\s*玩家「个人最高录像实证通关难度」实时统计[（(]点击任意段位直接筛榜[）)]/g, lbCutoffSub);
    s = s.replace(/最高纪录\s*难\s*(\d+)/g, lbRecordDiff);
    s = s.replace(/仅\s*([\d,]+)\s*人\s*·\s*(?:前|Top)\s*([\d.]+)%/g, lbOnlyPlayersTop);
    s = s.replace(/例如：难\s*(\d+)\s*≈\s*(?:前|Top)\s*([\d.]+)%\s*·\s*难\s*(\d+)\s*≈\s*(?:前|Top)\s*([\d.]+)%\s*·\s*难\s*(\d+)\s*≈\s*(?:前|Top)\s*([\d.]+)%/g, lbCalcExample);
    s = s.replace(/难\s*(\d+)\s*已超越全服\s*([\d.]+)%\s*玩家[（(](?:前|Top)\s*([\d.]+)%\s*·\s*排前\s*([\d,]+)\s*名[）)]/g, lbCalcBeat);
    s = s.replace(/难\s*(\d+)\s*已超越全服\s*/g, lbCalcBeatPrefix);
    s = s.replace(/玩家[（(](?:前|Top)\s*([\d.]+)%\s*·\s*排前\s*([\d,]+)\s*名[）)]/g, lbCalcBeatSuffix);
    s = s.replace(/超越\s*([\d.]+)%\s*玩家/g, plBeatPct);
    s = s.replace(/点击查看\s*难\s*(\d+)\s*实证通关战报/g, lbClickDiffTip);
    s = s.replace(/基于全库\s*([\d,]+)\s*位独立录像实证通关玩家统计/g, plBasedOnTotal);
    s = s.replace(/直接从\s*([\d,]+)\s*场官方\s*\.dem\s*完整录像提取[（(]含\s*([\d,]+)\s*场真实团灭局[）)]\s*·\s*官方中文词条\s*1:1\s*校验/g, deepSub);
    s = s.replace(/\s*场官方\s*\.dem\s*完整录像提取[（(]含\s*/g, deepSubMid);
    s = s.replace(/🔥\s*难10\+\s*高难\s*\(([\d,]+)\)/g, deepTab10);
    s = s.replace(/👑\s*难20\+\s*冲层\s*\(([\d,]+)\)/g, deepTab20);
    s = s.replace(/显示\s*(\d+)\s*\/\s*(\d+)\s*位活跃迷乱职业选手/g, showingProsWord);
    s = s.replace(/显示\s*(\d+)\s*\/\s*(\d+)\s*位/g, showNpcRatio);
    s = s.replace(/队长\/精英计入叠层:\s*无\s*→\s*1/g, captainStacksOv);
    s = s.replace(/终极Boss翻车\s*([\d,]+)\s*场\s*·\s*路上翻车\s*([\d,]+)\s*场/g, deepWipeSummary);
    s = s.replace(/(\d[\d,]*)\s*场团灭/g, deepWipeCnt);
    s = s.replace(/(\d[\d,]*)\s*人次选用/g, deepEventPicks);
    s = s.replace(/([\d.]+)%\s*胜率/g, deepWinPct);
    s = s.replace(/占路上翻车\s*([\d.]+)%/g, deepRoomShare);
    s = s.replace(/\((\d[\d,]*)\s*局实测\)/g, testedRunsParen);
    s = s.replace(/📖\s*经验书\s*([\d.]+)\s*本/g, tomesCountWord);
    s = s.replace(/精英词缀\s*·\s*难度\s*(\d+)\+/g, eliteAffixDiff);
    s = s.replace(/纪念品词缀\s*\((\d+)\)/g, souvAffixCnt);
    s = s.replace(/🏷️\s*全英雄打折池\s*\((\d+)\)/g, globalDiscPoolCnt);
    s = s.replace(/前\s*([\d.]+)%/g, 'Top $1%');

    s = s.replace(/100K\s*局/g, '100K');
    s = s.replace(/实证\s*4\s*人阵容与真实胜率/g, metaCompTitle);
    s = s.replace(/7038\s*暗改加强：开启护身甲盾新增\s*1\/2\/3\/4\s*点基础护甲（原\s*0），护甲词条上调至\s*3\/5\/7\/9/g, marsBulwark7038);
    s = s.replace(/科里奥克奇\s*·\s*(?:木偶王|Cogliacci)（一阶段）/g, bossOptCog1);
    s = s.replace(/科里奥克奇\s*·\s*狂欢真身（二阶段）/g, bossOptCog2);
    s = s.replace(/巅峰法师\s*·\s*阿哈利姆（隐藏终局）/g, bossOptAgh);
    s = s.replace(/(帕格纳|噬魂鬼|巫妖|变体精灵)自动机/g, (_, h) => {
      const m = { '帕格纳': 'Pugna', '噬魂鬼': 'Lifestealer', '巫妖': 'Lich', '变体精灵': 'Morphling' };
      return bossOptAuto.replace('$1', m[h] || h);
    });
    s = s.replace(/暂未录到通关胜局；已录到最高参战（含蹭车）为难\s*(\d+)\s*败局/g, proPendingTip);
    s = s.replace(/点击查看完整\s*4\s*人战报/g, clickFullReport);
    s = s.replace(/按\s*难1[–\-]难(\d+)\s*录像精确分层\s*\+\s*真胜率统计/g, homeHeroSub);
    s = s.replace(/严格按\s*Dota\s*2\s*官方录像精确难度（不设上限\s*·\s*实时已收录至\s*难(\d+)）分层统计真实胜率、出场率、核心出装与\s*4\s*人阵容，绝不混入其他难度；同时保留\s*[\d.]+\s*万局全服大盘走势/g, metaHeroSub);
    s = s.replace(/全部来自「([^」]+)」真实录像胜负统计\s*·\s*一键载入「4\s*人配阵」自动检查\s*10\s*件高难保命\/光环装商店池覆盖/g, metaCompSub);
    s = s.replace(/严格按录像精校定级分难度展示（不设难度上限）：默认直出录像实证胜局（([\d,]+)\s*局(?:\s*·\s*另有\s*([\d,]+)\s*局败局用于大数据真胜率统计)?），实时收录全服最高世界纪录，支持一键复制录像\s*ID\s*进游戏观战与任意\s*4\s*名队友出装一键导入构筑台。/g, (_, w, l) => {
      if (l) return lbHeadSub.replace('$1', w).replace('$2', l);
      return lang === 'en'
        ? `Strictly bucketed by official .dem verified difficulty (no cap): showing ${w} verified clears with live world records, 1-click Match ID copy, and 4-player build import.`
        : (lang === 'ru'
          ? `Строгая градация по подтверждённой сложности .dem: показано ${w} побед с мировыми рекордами и импортом билдов.`
          : (lang === 'es'
            ? `Clasificación estricta por dificultad .dem verificada: mostrando ${w} victorias verificadas con récords mundiales e importación de builds.`
            : `จัดอันดับตามความยากที่ยืนยันจาก .dem: แสดง ${w} เกมที่ผ่านพร้อมสถิติโลกและนำเข้าบิลด์ 4 คน`));
    });
    s = s.replace(/榜单仅展示通关胜局；另有\s*([\d,]+)\s*局录像实证败局纳入大数据页真实胜率统计/g, lbLossTip);
    s = s.replace(/覆盖\s*Liquipedia\s*职业选手\s*\+\s*OB\s*\/\s*斗鱼\s*\/\s*虎牙\s*\/\s*Twitch\s*等\s*([\d,]+)\s*位知名\s*Dota\s*2\s*选手与顶流主播（[^）]+），每\s*\d+\s*分钟雷达\s*\+\s*每\s*\d+\s*小时专场持续自动抓包官方\s*\.dem\s*核验。/g, proSubDesc);
    s = s.replace(/🔒\s*Valve\s*官方接口确认该账号已关闭\s*Dota\s*2「公开比赛数据」，无法自动拉取最新个人对局；以下展示本站\s*D1\s*通过\s*\.dem\s*穿透收录的\s*(\d+)\s*局实证战绩。如需同步最新局，请开启公开战绩或去「榜单页」粘贴\s*10\s*位录像编号！/g, plPrivateHasD1);
    s = s.replace(/该账号可能未在\s*Dota\s*2\s*游戏内勾选「设置\s*→\s*社交\s*→\s*公开比赛数据」，因此公开接口无法拉取最新场次；以下展示本站\s*D1\s*已通过\s*\.dem\s*穿透收录的\s*(\d+)\s*局实证战绩。如需同步最新对局，请开启公开战绩或去「榜单页」粘贴\s*10\s*位录像编号！/g, plPrivateHasD1);
    s = s.replace(/🔒\s*Valve\s*官方接口确认该账号已关闭\s*Dota\s*2「公开比赛数据」，因此系统无法自动拉取其个人对局列表。请在游戏内开启「设置\s*→\s*社交\s*→\s*公开比赛数据」，或直接前往「榜单页」粘贴\s*10\s*位录像编号\s*20\s*秒穿透上榜！/g, plPrivateNoD1);
    s = s.replace(/📈\s*木偶王随难度变化（难\s*1\s*→\s*难\s*(\d+)）&\s*进场「越打越难」软狂暴机制/g, bossEscTitle);
    s = s.replace(/每释放\s*1\s*次长鞭，小\s*\/\s*中\s*\/\s*大裂地半径永久\s*\+2\s*\/\s*\+3\s*\/\s*\+4（最高可叠至\s*4\.0\s*倍上限）。拖到后期一鞭覆盖大半个场地，叠加难\s*(\d+)\s*引导仅\s*([\d.]+)s，容错急剧下降。/g, bossWhipEsc);
    s = s.replace(/当前难\s*(\d+)\s*初始冲撞移速\s*(\d+)；每放\s*1\s*次永久\s*\+4%\s*移速与\s*\+4%\s*伤害（放\s*5\s*次提速至\s*(\d+)，放\s*10\s*次飙至\s*(\d+)\s*且伤害\s*\+40%），还会沿途甩出流血飞刀（([^）]+)）。/g, bossChargeEsc);
    s = s.replace(/真身二阶段同难度仅\s*([\-+]?[\d.]+s)\s*(?:抢招)?/g, p2SameDiffWait);
    s = s.replace(/，真身二阶段圈内还带\s*-50%\s*治疗削弱/g, bossP2HealNote);
    s = s.replace(/难\s*(\d+)\s*初始安全光圈半径仅\s*(\d+)、移速\s*(\d+)；每放\s*1\s*次安全圈永久缩小\s*2\.5%\s*且移速\s*\+5（放\s*8\s*次半径缩至\s*~(\d+)、移速\s*(\d+)）。一脚踏出黑圈吃\s*([\d.%]+)\s*最大生命\/秒\s*灼烧([^！]*)！/g, bossSpotEsc);
    s = s.replace(/进入真身二阶段后滚轮总数直接\s*\+100%（翻倍）且生成速率\s*\+100%（翻倍）！拖久了满屏纯伤滚轮封死站位，必须抓爆发窗口速杀！/g, bossP2WheelNote);
    s = s.replace(/每放\s*1\s*次滚轮总数永久\s*\+8%（穿\s*BKB\s*纯粹伤害\s*(\d+)\s*\/\s*滚速\s*(\d+)）。(.+)/g, bossWheelEsc);
    s = s.replace(/公式\s*30,000\s*\+\s*2,000×(?:升格|Asc)\s*·\s*每箱\s*(\d+)\s*只小丑/g, bossChestFormula);
    s = s.replace(/\s*—\s*点击循环切换品质/g, sockCycleTip);
    s = s.replace(/✨\s*官方英雄技能与奇境魔改(?:明细|详情)\s*\((\d+)\)/g, heroAbDetailsCnt);
    s = s.replace(/基础血量\s*([\d,]+)\s*（每(?:升格|Ascension)\s*\+([\d,]+)）\s*·\s*护甲\s*(\d+)\s*\(\+(\d+)\/级\)\s*·\s*魔抗\s*(\d+)%\s*\(\+(\d+)%\/级\)/g, perAscHp);
    s = s.replace(/当前模拟：难\s*(\d+)\s*[（(]技能(?:第\s*|等级\s*)(\d+)\s*\/\s*(\d+)\s*档\s*·\s*(?:升格|Asc)\s*(\d+)[）)]/g, simDiffWord);
    s = s.replace(/\/\s*(\d[\d,]*)\s*页\s*·\s*共\s*(\d[\d,]*)\s*条匹配战报/g, pageSummaryWord);
    s = s.replace(/[（(]全服库\s*(\d[\d,]*)\s*局\s*·\s*深度解析\s*(\d[\d,]*)\s*局[）)]/g, globalDbParsedWord);
    s = s.replace(/[（(]共\s*(\d[\d,]*)\s*局\s*·\s*覆盖难\s*(\d+)\s*[–\-]\s*难\s*(\d+)\s*·\s*另有\s*(\d[\d,]*)\s*局未定级战绩可切换查看[）)]/g, lbScopeRangeWord);
    s = s.replace(/[（(]共\s*(\d[\d,]*)\s*局\s*·\s*(\d[\d,]*)\s*胜\s*\/\s*(\d[\d,]*)\s*负[）)]/g, totalRunsWL);
    s = s.replace(/当前统计口径：/g, curScopePrefix);
    s = s.replace(/统计口径：/g, scopePrefix);
    s = s.replace(/录像实证胜负数据/g, verifiedWlData);
    s = s.replace(/录像实证胜负出装/g, verifiedWlBuild);
    s = s.replace(/(\d[\d,]*)\s*局样本/g, sampleRunsWord);
    s = s.replace(/🏅\s*职业选手排名榜\s*\((\d+)\)/g, proTabRankCnt);
    s = s.replace(/🎬\s*职业选手高难实证对局榜\s*\((\d+)\)/g, proTabRunsCnt);
    s = s.replace(/🐟\s*斗鱼\/虎牙主播\s*\((\d+)\)/g, cnLiveFilterCnt);
    s = s.replace(/🟣\s*Twitch\s*主播\s*\((\d+)\)/g, twitchFilterCnt);
    s = s.replace(/🇨🇳\s*全部国区\s*\((\d+)\)/g, cnAllFilterCnt);
    s = s.replace(/🌍\s*国际巨星\s*\((\d+)\)/g, intlFilterCnt);
    s = s.replace(/难\s*(\d+)\s*战报\s*#(\d+)/g, diffReportWord);
    s = s.replace(/战报\s*#(\d+)/g, reportWord);
    s = s.replace(/暂未通关\s*\(参战难\s*(\d+)\)/g, pendingPlayDiff);
    s = s.replace(/难\s*(\d+)\s*已深解析/g, parsedTagDiff);
    s = s.replace(/已点亮\s*(\d+)\s*位共建者/g, honoredBuilders);
    s = s.replace(/已实证\s*(\d+)\s*位职业选手/g, verifiedProsWord);
    s = s.replace(/(\d+)\s*位实证上榜/g, verifiedCountLbl);
    s = s.replace(/(\d+)\s*位职业/g, proCountPill);
    s = s.replace(/(\d+)\s*人实证/g, verifiedCountLbl);
    s = s.replace(/D1\s*收录\s*(\d[\d,]*)\s*局/g, d1Recorded);
    s = s.replace(/仅胜局\s*\((\d[\d,]*)\)/g, winsOnlyCnt);
    s = s.replace(/仅败局\s*\((\d[\d,]*)\)/g, lossesOnlyCnt);
    s = s.replace(/全部已玩英雄\s*\((\d+)\)/g, allPlayedHeroes);
    s = s.replace(/仅深度解析\s*\((\d[\d,]*)\s*局\)/g, parsedOnlyCnt);
    s = s.replace(/仅看已实证上榜\s*\((\d+)\)/g, verifiedOnlyCnt);
    s = s.replace(/仅吃基础宝石\s*\((\d+)\)/g, baseGemOnlyCnt);
    s = s.replace(/仅吃主动宝石\s*\((\d+)\)/g, activeGemOnlyCnt);
    s = s.replace(/英雄技能强化词缀\s*\((\d+)\)/g, heroAugCnt);
    s = s.replace(/纪念品强化词缀\s*\((\d+)\)/g, souvAugCnt);
    s = s.replace(/最高已定级通关：难\s*(\d+)/g, maxClearedTitle);
    s = s.replace(/实证最高冲层：难\s*(\d+)/g, maxAttemptTitle);
    s = s.replace(/最高冲层\s*难\s*(\d+)/g, lang === 'ru' ? 'Макс. штурм Сложн. $1' : lang === 'es' ? 'Máx. intento Dif. $1' : lang === 'th' ? 'ระดับดันสูงสุด $1' : 'Highest Push Diff $1');
    s = s.replace(/(\d+)\s*场新胜局云端解析中/g, lang === 'ru' ? '$1 нов. побед(ы) в анализе' : lang === 'es' ? '$1 nueva(s) victoria(s) en análisis' : lang === 'th' ? '$1 ชัยชนะใหม่กำลังวิเคราะห์' : '$1 new win(s) analyzing in cloud');
    s = s.replace(/已投入点数（全树共\s*(\d+)\s*点）/g, lang === 'ru' ? 'Вложено очков (всего $1 в дереве)' : lang === 'es' ? 'Puntos invertidos ($1 total en el árbol)' : lang === 'th' ? 'แต้มที่ใช้ (ทั้งผัง $1 แต้ม)' : 'Points Spent ($1 total in tree)');
    s = s.replace(/槽位\s*(\d+)：/g, socketNumPrefix);
    s = s.replace(/(?:一键)?复制录像\s*(?:ID|编号)\s*(\d+)/g, copyMatchIdWord);
    s = s.replace(/查看\s*(.+?)\s*的迷乱奇境战绩主页/g, viewProfileOf);
    s = s.replace(/(\d+)\s*个迷乱奇境文件/g, m2FilesWord);
    s = s.replace(/(\d[\d,]*)\s*位英雄商店池/g, shopPoolHeroes);
    s = s.replace(/全\s*31\s*英雄可用/g, lang === 'ru' ? 'Все 31 герой' : lang === 'es' ? 'Todos los 31 héroes' : lang === 'th' ? 'ใช้ได้ทั้ง 31 ฮีโร่' : 'All 31 Heroes');
    s = s.replace(/(\d[\d,]*)\s*英雄可用/g, lang === 'ru' ? '$1 героев' : lang === 'es' ? '$1 héroes' : lang === 'th' ? '$1 ฮีโร่' : '$1 Heroes');
    s = s.replace(/可用英雄（点击直达攻略）/g, lang === 'ru' ? 'Доступные герои (нажмите для гайда)' : lang === 'es' ? 'Héroes disponibles (clic para guía)' : lang === 'th' ? 'ฮีโร่ที่ใช้ได้ (คลิกดูไกด์)' : 'Available Heroes (Click for Guide)');
    s = s.replace(/可用英雄\s*\((\d+)\)：/g, lang === 'ru' ? 'Герои ($1): ' : lang === 'es' ? 'Héroes ($1): ' : lang === 'th' ? 'ฮีโร่ ($1): ' : 'Heroes ($1): ');
    s = s.replace(/更新于\s*([0-9\-: ]+)/g, updatedAtWord);
    s = s.replace(/网站更新\s*\(([^)]+)\)：/g, siteUpdateWord);
    s = s.replace(/命中全服\s*(?:40\s*万|400K)局热门阵容榜\s*#(\d+)！?/g, hitPopularComp);
    s = s.replace(/击杀 \/ 阵亡/g, lang === 'ru' ? 'Убийства / Смерти' : lang === 'es' ? 'Asesinatos / Muertes' : lang === 'th' ? 'สังหาร / ตาย' : 'Kills / Deaths');
    s = s.replace(/已剔除\s*(\d+)\s*木箱\/破坏物/g, lang === 'ru' ? 'исключено $1 ящиков' : lang === 'es' ? '$1 cajas excluidas' : lang === 'th' ? 'ไม่รวม $1 กล่อง' : '$1 crates excluded');
    s = s.replace(/(\d[\d,]*)\s*杀(?=\s*\/|\s*<|$)/g, lang === 'ru' ? '$1 уб.' : lang === 'es' ? '$1 kills' : lang === 'th' ? '$1 สังหาร' : '$1 kills');
    s = s.replace(/可换入：/g, swapInPrefix);
    s = s.replace(/已插\s*(\d+)\/(\d+)\s*孔/g, socketedRatio);
    s = s.replace(/邪异诅咒\s*(\d+)\s*件/g, wickedCurseCnt);
    s = s.replace(/每\s*(\d+)\s*分钟/g, everyMinWord);
    s = s.replace(/每\s*(\d+)\s*小时/g, everyHrWord);
    s = s.replace(/含阿哈利姆\s*(\d[\d,]*)\s*次/g, inclAghWord);
    s = s.replace(/占\s*([\d.]+)%/g, sharePctWord);
    s = s.replace(/对\s*(\d+)\s*有效护甲/g, vsEffArmor);
    s = s.replace(/4\s*人均配队参考\s*≈\s*/g, quadRefPrefix);
    s = s.replace(/(\d+)\s*甲/g, armorUnit);
    s = s.replace(/(\d+)\s*只/g, unitCntWord);
    s = s.replace(/实证通难\s*(\d+)/g, verifiedClearLbl);
    s = s.replace(/上下\s*±\s*(\d+)\s*层/g, flexFloorLbl);
    s = s.replace(/±\s*(\d+)\s*层/g, flexFloorLbl);
    s = s.replace(/(\d+)\s*分钟前同步/g, minSyncAgo);
    s = s.replace(/(\d+)\s*小时前同步/g, hrSyncAgo);
    s = s.replace(/(\d+)\s*天前同步/g, daySyncAgo);
    s = s.replace(/第\s*(\d+)\s*阶/g, blessingTierWord);
    s = s.replace(/(\d+)\s*齿轮点/g, gearPtsWord);
    s = s.replace(/止步第\s*(\d+|\?)\s*关/g, stopStageWord);
    s = s.replace(/第\s*(\d+)\s*关/g, stageWord);
    s = s.replace(/(?:第\s*)?(\d+)\s*幕/g, actWord);
    s = s.replace(/位次\s*(\d+)/g, slotWord);
    s = s.replace(/([+-]?\d+(?:\.\d+)?)%\s*较均值/g, lang === 'en' ? '$1% vs avg' : (lang === 'ru' ? '$1% к сред.' : (lang === 'es' ? '$1% vs prom.' : '$1% เทียบเฉลี่ย')));
    s = s.replace(/难1–难(\d+)\s*全球实证榜/g, lang === 'en' ? 'Diff 1–$1 Global Ranks' : (lang === 'ru' ? 'Топ Сложн. 1–$1' : (lang === 'es' ? 'Top Dif. 1–$1' : 'อันดับความยาก 1–$1')));
    s = s.replace(/🏆\s*难(\d+)\s*全球实证榜\s*&\s*职业榜\s*→/g, lang === 'en' ? '🏆 Diff $1 Global & Pro Ranks →' : (lang === 'ru' ? '🏆 Мировой и Про Топ (Сложн. $1) →' : (lang === 'es' ? '🏆 Top Global y Pros (Dif. $1) →' : '🏆 อันดับโลก & โปร (ระดับ $1) →')));
    s = s.replace(/🏆\s*官方\s*\.dem\s*实证\s*·\s*难1–难(\d+)/g, lang === 'en' ? '🏆 Official .dem · Diff 1–$1' : (lang === 'ru' ? '🏆 Реплеи .dem · Сложн. 1–$1' : (lang === 'es' ? '🏆 Oficial .dem · Dif. 1–$1' : '🏆 ยืนยัน .dem · ระดับ 1–$1')));
    s = s.replace(/\((\d+)难度\)/g, lang === 'en' ? '($1 Diffs)' : (lang === 'ru' ? '($1 уровн.)' : (lang === 'es' ? '($1 Difs)' : '($1 ระดับ)')));
    s = s.replace(/([\d,]+)\s*零缺图/g, lang === 'en' ? '$1 Entries' : (lang === 'ru' ? '$1 записей' : (lang === 'es' ? '$1 Entradas' : '$1 รายการ')));
    s = s.replace(/🌟\s*职业选手\s*&\s*主播排行榜\s*·\s*([\d,]+)\s*(?:位实证上榜|Verified)/g, lang === 'en' ? '🌟 Pro Players & Streamers · $1 Verified' : (lang === 'ru' ? '🌟 Про и стримеры · $1 проверено' : (lang === 'es' ? '🌟 Pros y Streamers · $1 verificados' : '🌟 โปรและสตรีมเมอร์ · ยืนยัน $1 คน')));
    s = s.replace(/🌟\s*Pro Players\s*&\s*主播\s*Leaderboard\s*·\s*([\d,]+)\s*Verified/g, '🌟 Pro Players & Streamers · $1 Verified');
    s = s.replace(/覆盖\s*([\d,]+)\s*位\s*Liquipedia\s*职业选手与\s*OB\s*\/\s*斗鱼\s*\/\s*虎牙\s*\/\s*Twitch\s*主播，自动解包官方\s*\.dem\s*与全球总榜数据互通。/g, lang === 'en' ? 'Tracking $1 Liquipedia pros & OB / Douyu / Huya / Twitch streamers via official .dem replays — unified with Global Ranks.' : (lang === 'ru' ? 'Отслеживание $1 про-игроков и стримеров через .dem реплеи — синхронизировано с мировым топом.' : (lang === 'es' ? 'Rastreando $1 pros de Liquipedia y streamers vía replays .dem oficiales — unido al Top Global.' : 'ติดตามโปรและสตรีมเมอร์ $1 คนผ่านรีเพลย์ .dem เชื่อมกับอันดับโลก')));
    s = s.replace(/覆盖\s*(\d+)\s*个难度/g, coverDiffs);
    s = s.replace(/最高\s*(?:难|Diff|Сложн\.|Dif\.|ระดับ)\s*(\d+)/g, maxDiffLbl);
    s = s.replace(/难\s*(\d+\s*[–\-]\s*\d+|\d+\+?)/g, diffWord + '$1');
    s = s.replace(/客户端\s*(\d+)/g, clientWord);
    s = s.replace(/内部版本\s*(\d+)/g, buildWord);
    s = s.replace(/(\d+)\s*分钟前/g, minAgo);
    s = s.replace(/(\d+)\s*小时前/g, hrAgo);
    s = s.replace(/(\d+)\s*天前/g, dayAgo);
    s = s.replace(/(\d+)\s*天/g, dayLeftWord);
    s = s.replace(/(\d+)\s*分\s*(\d+)\s*秒/g, '$1m $2s');
    s = s.replace(/(\d+)\s*分钟/g, minWord);
    s = s.replace(/(\d+(?:\.\d+)?)\s*秒/g, secWord);
    s = s.replace(/(\d[\d,]*)\s*胜\s*\/\s*(\d[\d,]*)\s*负/g, winLossWord);
    s = s.replace(/(\d[\d,]*)\s*胜/g, winUnit);
    s = s.replace(/(\d[\d,]*)\s*负/g, lossUnit);
    s = s.replace(/(\d[\d,]*)\s*击杀\s*\/\s*(\d[\d,]*)\s*死/g, killDeathWord);
    s = s.replace(/(\d[\d,]*)\s*刀\s*\/\s*(\d[\d,]*)\s*死/g, lhDeathWord);
    s = s.replace(/(\d[\d,]*)\s*死/g, shortDeaths);
    s = s.replace(/(\d[\d,]*)\s*刀/g, shortLH);
    s = s.replace(/阵亡\s*(\d+)\s*次/g, deathsWord);
    s = s.replace(/(\d+)\s*孔/g, sockWord);
    s = s.replace(/(\d+)\s*装/g, itemCntWord);
    s = s.replace(/(\d[\d,]*)\s*次/g, timesWord);
    s = s.replace(/命中\s*(\d[\d,]*)\s*局/g, hitWord);
    s = s.replace(/(\d[\d,]*)\s*局/g, ' ' + runWord);
    s = s.replace(/(\d[\d,]*)\s*场/g, ' ' + matchWord);
    s = s.replace(/(\d[\d,]*)\s*条/g, ' ' + rowWord);
    s = s.replace(/(\d[\d,]*)\s*人/g, ' ' + playerWord);
    s = s.replace(/(\d[\d,]*)\s*点/g, ' ' + ptWord);
    s = s.replace(/对局\s*#(\d+)/g, matchTitleWord);
    s = s.replace(/打开\s*#(\d+)\s*战报/g, openReportWord);
    s = s.replace(/(\d+(?:\.\d+)?)\s*亿/g, (_, num) => {
      const n = parseFloat(num);
      return `${(n * 100).toFixed(0)}M`;
    });
    s = s.replace(/(\d+(?:\.\d+)?)\s*万/g, (_, num) => {
      const n = parseFloat(num);
      return n >= 100 ? `${(n / 100).toFixed(2)}M` : `${(n * 10).toFixed(0)}K`;
    });
    return s;
  }

  function normalizeNonZhPunctuation(s) {
    return s
      .replace(/（/g, ' (')
      .replace(/）/g, ')')
      .replace(/：/g, ': ')
      .replace(/，/g, ', ')
      .replace(/；/g, '; ')
      .replace(/、/g, ', ')
      .replace(/[「」]/g, '"')
      .replace(/Active Gem✅/g, 'Active Gem ✅')
      .replace(/(\d+(?:\.\d+)?[KMB])(runs|matches|partidas|игр|матчей|เกม)/g, '$1 $2')
      .replace(/\b1 matches\b/g, '1 match')
      .replace(/([a-z])Branch\b/g, '$1 Branch')
      .replace(/\baPermanent\b/g, 'a Permanent')
      .replace(/within±(\d+)\s*Diffsof/g, 'within ±$1 Diffs of')
      .replace(/clear\?Make/g, 'clear? Make')
      .replace(/SynergySynergy/g, 'Synergy')
      .replace(/HeroesGuide/g, 'Heroes Guide')
      .replace(/(Before|After|Scope|Rango de estadísticas):([^\s])/g, '$1: $2')
      .replace(/\(\s+/g, '(')
      .replace(/\s+\)/g, ')')
      .replace(/\s+([,;:!?])/g, '$1')
      .replace(/[ \t]{2,}/g, ' ');
  }

  function translateTextString(raw, lang) {
    if (!raw || lang === 'zh') return raw;
    const trimmed = raw.trim();
    if (!/[\u4e00-\u9fff]/.test(raw)) {
      // Allow exact CORE_DICT translations for ASCII chrome labels like 'Boss'
      if (CORE_DICT[trimmed] && CORE_DICT[trimmed][lang]) {
        return raw.replace(trimmed, CORE_DICT[trimmed][lang]);
      }
      return raw;
    }

    let cache = strResultCache[lang];
    if (!cache) cache = strResultCache[lang] = new Map();
    if (cache.has(raw)) return cache.get(raw);

    const { uiMap, subRe } = getCompiledPack(lang);

    // 1. Exact O(1) match on full string (4,300+ strings!)
    if (uiMap[trimmed]) {
      const res = normalizeNonZhPunctuation(raw.replace(trimmed, uiMap[trimmed]));
      cache.set(raw, res);
      return res;
    }

    let s = raw;
    const li = LANG_IDX[lang];

    // 1.5 Long full-sentence phrases ONLY (>= 16 chars) BEFORE regexes so short terms never preempt Step 2 regexes!
    if (/[\u4e00-\u9fff]/.test(s)) {
      for (let i = 0; i < INLINE_PHRASES.length; i++) {
        const row = INLINE_PHRASES[i];
        if (row[0].length >= 16 && s.includes(row[0])) {
          s = s.split(row[0]).join(row[li]);
        }
      }
    }

    // 2. Numeric, time, difficulty, W/L, sockets, stage & full-sentence regex rules (on remaining Chinese)
    if (/[\u4e00-\u9fff]/.test(s)) {
      s = applyRegexPatterns(s, lang);
    }

    // 3a. Split on structural separators (preserving parentheses!) so full phrases with (…) match uiMap intact
    if (/[\u4e00-\u9fff]/.test(s)) {
      s = s.replace(/[^·|/\n•★⚡→]+/g, (seg) => {
        const st = seg.trim();
        if (!st || !/[\u4e00-\u9fff]/.test(st)) return seg;
        if (uiMap[st]) return seg.replace(st, uiMap[st]);
        return seg;
      });
    }

    // 3b. Split on finer separators (parentheses, colons, quotes) for remaining nested fragments
    if (/[\u4e00-\u9fff]/.test(s)) {
      s = s.replace(/[^·|/\n()（）:：•★⚡→「」]+/g, (seg) => {
        const st = seg.trim();
        if (!st || !/[\u4e00-\u9fff]/.test(st)) return seg;
        if (uiMap[st]) return seg.replace(st, uiMap[st]);
        return seg;
      });
    }

    // 4. Inline high-priority phrases (longest-first)
    if (/[\u4e00-\u9fff]/.test(s)) {
      for (let i = 0; i < INLINE_PHRASES.length; i++) {
        const row = INLINE_PHRASES[i];
        if (s.includes(row[0])) {
          s = s.split(row[0]).join(row[li]);
        }
      }
    }

    // 4b. Final delimiter pass for any segments revealed after inline normalization
    if (/[\u4e00-\u9fff]/.test(s)) {
      s = s.replace(/[^·|/\n()（）:：•★⚡→「」]+/g, (seg) => {
        const st = seg.trim();
        if (!st || !/[\u4e00-\u9fff]/.test(st)) return seg;
        if (uiMap[st]) return seg.replace(st, uiMap[st]);
        return seg;
      });
    }

    // 5. Compiled longest-first dictionary phrase regex for any remaining embedded Chinese UI terms
    if (/[\u4e00-\u9fff]/.test(s) && subRe) {
      s = s.replace(subRe, (m) => uiMap[m] || m);
    }

    // 6. Final exact check + Western punctuation/spacing cleanup
    const t2 = s.trim();
    if (uiMap[t2]) {
      s = s.replace(t2, uiMap[t2]);
    }
    s = normalizeNonZhPunctuation(s);

    if (cache.size < 12000) cache.set(raw, s);
    return s;
  }

  function snapshotCatalogZH() {
    if (zhSnapshot || !window.DC || !window.DC.data) return;
    const cat = window.DC.data;
    zhSnapshot = {
      heroes: {},
      heroShopItems: {},
      entries: {},
      items: {},
      shopItems: {},
      abilities: {},
      blessingBranches: {},
      blessingNodes: {},
      npcs: {},
      tools: {},
    };
    (cat.heroes || []).forEach((h) => {
      zhSnapshot.heroes[h.slug] = h.cn;
      if (Array.isArray(h.shop_items)) {
        zhSnapshot.heroShopItems[h.slug] = h.shop_items.map((si) => si.cn);
      }
    });
    (cat.entries || []).forEach((e) => {
      zhSnapshot.entries[e.id] = { title: e.title, cn: e.cn, desc: e.desc, subtag: e.subtag };
    });
    ((cat.shop_matrix && cat.shop_matrix.items) || []).forEach((it) => {
      zhSnapshot.shopItems[it.id] = {
        cn: it.cn,
        desc: it.desc,
        midway_override: Array.isArray(it.midway_override) ? it.midway_override.slice() : null,
      };
    });
    Object.entries(window.DC.itemById || {}).forEach(([k, it]) => {
      zhSnapshot.items[k] = { cn: it.cn, desc: it.desc };
    });
    Object.entries(cat.hero_abilities || {}).forEach(([, list]) => {
      (list || []).forEach((ab) => {
        if (ab && ab.id) zhSnapshot.abilities[ab.id] = { cn: ab.cn, desc: ab.desc };
      });
    });
    (cat.npc_directory || []).forEach((n) => {
      if (n && n.id) zhSnapshot.npcs[n.id] = { cn: n.cn, tag: n.tag, desc: n.desc, advice: n.advice };
    });
    (cat.tool_directory || []).forEach((t) => {
      if (t && t.id) zhSnapshot.tools[t.id] = { cn: t.cn, desc: t.desc, tip: t.tip };
    });
    if (cat.blessings_graph) {
      (cat.blessings_graph.branches || []).forEach((b) => {
        zhSnapshot.blessingBranches[b.id] = b.name;
      });
      (cat.blessings_graph.nodes || []).forEach((n) => {
        zhSnapshot.blessingNodes[n.id] = { cn: n.cn, title: n.title, branch_name: n.branch_name };
      });
    }
  }

  function sanitizeValveDesc(str, rows) {
    if (!str) return str;
    let s = String(str);
    if (Array.isArray(rows) && rows.length) {
      const valMap = Object.create(null);
      rows.forEach((r) => {
        if (!r || !r.key) return;
        const v = Array.isArray(r.tiers) && r.tiers.length
          ? r.tiers.join('/')
          : (r.val !== undefined && r.val !== '' ? String(r.val) : (r.raw || ''));
        if (v) {
          valMap[String(r.key).toLowerCase()] = String(v).replace(/^[+-]/, '').replace(/%$/, '');
        }
      });
      s = s.replace(/%([a-zA-Z0-9_]+)%/g, (m, k) => (valMap[k.toLowerCase()] !== undefined ? valMap[k.toLowerCase()] : m));
      s = s.replace(/\{[a-z]:([a-zA-Z0-9_]+)\}/g, (m, k) => (valMap[k.toLowerCase()] !== undefined ? valMap[k.toLowerCase()] : m));
    }
    s = s.replace(/\{[a-z]:[^}]+\}/g, '');
    s = s.replace(/[+-]?%[a-zA-Z0-9_]+%%?/g, '');
    s = s.replace(/%%/g, '%');
    s = s.replace(
      /((?:Active|Passive|Use|Toggle|Активная|Пассивная|Использование|Переключаемая|Activa|Pasiva|Uso|Alternable|กดใช้|ติดตัว|เปิด\/ปิด):\s*[^\n.:]{2,42}?[a-zа-яёáéíóúñ])([A-ZА-ЯЁÁÉÍÓÚÑ])/g,
      '$1 — $2'
    );
    return s.replace(/\(\s*\)/g, '').replace(/[ \t]{2,}/g, ' ').replace(/\s+([,.;:!?])/g, '$1').trim();
  }

  function applyPackToCatalog(lang, pack) {
    if (!window.DC || !window.DC.data) return;
    snapshotCatalogZH();
    const cat = window.DC.data;

    if (lang === 'zh' || !pack) {
      (cat.heroes || []).forEach((h) => {
        if (zhSnapshot.heroes[h.slug] !== undefined) h.cn = zhSnapshot.heroes[h.slug];
        if (Array.isArray(h.shop_items) && zhSnapshot.heroShopItems[h.slug]) {
          h.shop_items.forEach((si, idx) => {
            if (zhSnapshot.heroShopItems[h.slug][idx] !== undefined) si.cn = zhSnapshot.heroShopItems[h.slug][idx];
          });
        }
      });
      (cat.entries || []).forEach((e) => {
        const s = zhSnapshot.entries[e.id];
        if (s) {
          if (s.title !== undefined) e.title = s.title;
          if (s.cn !== undefined) e.cn = s.cn;
          else delete e.cn;
          e.desc = s.desc;
          if (s.subtag !== undefined) e.subtag = s.subtag;
        }
      });
      ((cat.shop_matrix && cat.shop_matrix.items) || []).forEach((it) => {
        const s = zhSnapshot.shopItems[it.id];
        if (s) {
          it.cn = s.cn;
          it.desc = s.desc;
          if (s.midway_override !== null) it.midway_override = s.midway_override.slice();
        }
      });
      (cat.npc_directory || []).forEach((n) => {
        const s = zhSnapshot.npcs && zhSnapshot.npcs[n.id];
        if (s) { n.cn = s.cn; n.tag = s.tag; n.desc = s.desc; n.advice = s.advice; }
      });
      (cat.tool_directory || []).forEach((t) => {
        const s = zhSnapshot.tools && zhSnapshot.tools[t.id];
        if (s) { t.cn = s.cn; t.desc = s.desc; t.tip = s.tip; }
      });
      Object.entries(cat.hero_abilities || {}).forEach(([, list]) => {
        (list || []).forEach((ab) => {
          const s = zhSnapshot.abilities[ab.id];
          if (s) {
            ab.cn = s.cn;
            ab.desc = s.desc;
          }
        });
      });
      if (cat.blessings_graph) {
        (cat.blessings_graph.branches || []).forEach((b) => {
          if (zhSnapshot.blessingBranches[b.id] !== undefined) b.name = zhSnapshot.blessingBranches[b.id];
        });
        (cat.blessings_graph.nodes || []).forEach((n) => {
          const s = zhSnapshot.blessingNodes[n.id];
          if (s) {
            n.cn = s.cn;
            n.title = s.title;
            n.branch_name = s.branch_name;
          }
        });
      }
      if (typeof window.DC.buildIndexes === 'function') window.DC.buildIndexes(cat);
      Object.entries(window.DC.itemById || {}).forEach(([k, it]) => {
        const s = zhSnapshot.items[k];
        if (s) {
          it.cn = s.cn;
          if (s.desc !== undefined) it.desc = s.desc;
        }
      });
      if (typeof window.DC.buildSearchIndex === 'function') window.DC.buildSearchIndex();
      return;
    }

    const hMap = pack.heroes || {};
    const eMap = pack.entries || {};
    const iMap = pack.items || {};
    const idMap = pack.item_descs || {};
    const aMap = pack.abilities || {};

    (cat.heroes || []).forEach((h) => {
      if (hMap[h.slug]) h.cn = hMap[h.slug];
      if (Array.isArray(h.shop_items)) {
        h.shop_items.forEach((si) => {
          if (iMap[si.id]) si.cn = iMap[si.id];
          else if (eMap[si.id] && eMap[si.id].n) si.cn = eMap[si.id].n;
        });
      }
    });
    (cat.entries || []).forEach((e) => {
      const m = eMap[e.id];
      const orig = zhSnapshot.entries[e.id] || {};
      if (m && m.n && !/^(item_|event_npc_|scaling_item_)/.test(m.n)) {
        e.title = m.n;
        e.cn = m.n;
      } else if (iMap[e.id]) {
        e.title = iMap[e.id];
        e.cn = iMap[e.id];
      } else if (e.en && !/^(item_|event_npc_|scaling_item_)/.test(e.en)) {
        e.title = e.en;
        e.cn = e.en;
      }
      const rows = (e.rows && e.rows.length) ? e.rows : e.stats;
      if (m && m.d) {
        e.desc = sanitizeValveDesc(m.d, rows);
      } else if (idMap[e.id]) {
        e.desc = sanitizeValveDesc(idMap[e.id], rows);
      } else if (orig.desc) {
        e.desc = translateTextString(orig.desc, lang);
      }
      if (orig.subtag) {
        e.subtag = translateTextString(orig.subtag, lang);
      }
    });
    ((cat.shop_matrix && cat.shop_matrix.items) || []).forEach((it) => {
      const orig = zhSnapshot.shopItems[it.id] || {};
      if (iMap[it.id]) it.cn = iMap[it.id];
      else if (eMap[it.id] && eMap[it.id].n && !/^(item_|event_npc_|scaling_item_)/.test(eMap[it.id].n)) it.cn = eMap[it.id].n;
      else if (it.en) it.cn = it.en;
      if (idMap[it.id]) it.desc = sanitizeValveDesc(idMap[it.id], null);
      else if (eMap[it.id] && eMap[it.id].d) it.desc = sanitizeValveDesc(eMap[it.id].d, null);
      else if (orig.desc) it.desc = translateTextString(orig.desc, lang);
      if (Array.isArray(orig.midway_override)) {
        it.midway_override = orig.midway_override.map((line) => translateTextString(line, lang));
      }
    });
    Object.entries((cat.shop_matrix && cat.shop_matrix.comp_meta) || {}).forEach(([cid, cm]) => {
      if (!cm) return;
      if (iMap[cid]) cm.cn = iMap[cid];
      else if (eMap[cid] && eMap[cid].n && !/^(item_|event_npc_|scaling_item_)/.test(eMap[cid].n)) cm.cn = eMap[cid].n;
      else if (cm.en) cm.cn = cm.en;
      if (idMap[cid]) cm.desc = sanitizeValveDesc(idMap[cid], null);
      else if (eMap[cid] && eMap[cid].d) cm.desc = sanitizeValveDesc(eMap[cid].d, null);
    });
    (cat.npc_directory || []).forEach((n) => {
      const orig = (zhSnapshot.npcs && zhSnapshot.npcs[n.id]) || {};
      if (n.en) n.cn = n.en;
      if (orig.tag) n.tag = translateTextString(orig.tag, lang);
      if (orig.desc) n.desc = translateTextString(orig.desc, lang);
      if (orig.advice) n.advice = translateTextString(orig.advice, lang);
    });
    (cat.tool_directory || []).forEach((t) => {
      const orig = (zhSnapshot.tools && zhSnapshot.tools[t.id]) || {};
      if (t.en) t.cn = t.en;
      if (orig.desc) t.desc = translateTextString(orig.desc, lang);
      if (orig.tip) t.tip = translateTextString(orig.tip, lang);
    });
    Object.entries(cat.hero_abilities || {}).forEach(([, list]) => {
      (list || []).forEach((ab) => {
        const m = aMap[ab.id];
        const orig = zhSnapshot.abilities[ab.id] || {};
        if (m && m.n) ab.cn = m.n;
        if (m && m.d) ab.desc = sanitizeValveDesc(m.d, ab.values);
        else if (orig.desc) ab.desc = translateTextString(orig.desc, lang);
      });
    });
    if (cat.blessings_graph) {
      (cat.blessings_graph.branches || []).forEach((b) => {
        const orig = zhSnapshot.blessingBranches[b.id];
        if (orig) b.name = translateTextString(orig, lang);
      });
      (cat.blessings_graph.nodes || []).forEach((n) => {
        const orig = zhSnapshot.blessingNodes[n.id];
        if (orig) {
          if (orig.cn) n.cn = translateTextString(orig.cn, lang);
          if (orig.title) n.title = translateTextString(orig.title, lang);
          if (orig.branch_name) n.branch_name = translateTextString(orig.branch_name, lang);
        }
      });
    }
    if (typeof window.DC.buildIndexes === 'function') window.DC.buildIndexes(cat);
    Object.entries(window.DC.itemById || {}).forEach(([k, it]) => {
      if (iMap[k]) it.cn = iMap[k];
      else if (eMap[k] && eMap[k].n && !/^(item_|event_npc_|scaling_item_)/.test(eMap[k].n)) it.cn = eMap[k].n;
      else if (it.en) it.cn = it.en;
      if (idMap[k]) it.desc = sanitizeValveDesc(idMap[k], null);
      else if (eMap[k] && eMap[k].d) it.desc = sanitizeValveDesc(eMap[k].d, null);
    });
    if (typeof window.DC.buildSearchIndex === 'function') window.DC.buildSearchIndex();
  }

  function snapshotStaticChrome() {
    if (staticTextSnapshots) return;
    staticTextSnapshots = [];
    const chromeRoots = [
      document.getElementById('site-header'),
      document.getElementById('mobile-drawer'),
      document.querySelector('footer'),
      document.getElementById('spotlight-modal'),
      document.getElementById('match-modal'),
      document.getElementById('recipe-modal'),
      document.getElementById('wechat-modal'),
      document.getElementById('sponsor-modal'),
      document.getElementById('feedback-modal'),
    ].filter(Boolean);

    chromeRoots.forEach((root) => {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        if (node.parentElement && node.parentElement.closest('#lang-select, #mobile-lang-select, [data-no-i18n]')) continue;
        if (node.nodeValue && /[\u4e00-\u9fff]/.test(node.nodeValue)) {
          staticTextSnapshots.push({ type: 'text', node, zh: node.nodeValue });
          origTextMap.set(node, node.nodeValue);
        }
      }
      root.querySelectorAll('[placeholder]').forEach((el) => {
        const ph = el.getAttribute('placeholder') || '';
        if (/[\u4e00-\u9fff]/.test(ph)) {
          staticTextSnapshots.push({ type: 'attr', el, attr: 'placeholder', zh: ph });
          if (!el.dataset.zhPlaceholder) el.dataset.zhPlaceholder = ph;
        }
      });
      root.querySelectorAll('[title]').forEach((el) => {
        if (el.closest('#lang-select, #mobile-lang-select, [data-no-i18n]')) return;
        const ti = el.getAttribute('title') || '';
        if (/[\u4e00-\u9fff]/.test(ti)) {
          staticTextSnapshots.push({ type: 'attr', el, attr: 'title', zh: ti });
          if (!el.dataset.zhTitle) el.dataset.zhTitle = ti;
        }
      });
    });
  }

  function restoreStaticChromeZH() {
    if (!staticTextSnapshots) return;
    staticTextSnapshots.forEach((item) => {
      if (item.type === 'text' && item.node) item.node.nodeValue = item.zh;
      else if (item.type === 'attr' && item.el) item.el.setAttribute(item.attr, item.zh);
    });
  }

  function translateDom(root, lang) {
    const targetLang = lang || (window.DC && window.DC.state && window.DC.state.lang) || 'zh';
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const p = node.parentElement;
      if (!p) continue;
      const tag = p.tagName;
      if (tag === 'SCRIPT' || tag === 'STYLE' || p.closest('#lang-select, #mobile-lang-select, [data-no-i18n]')) continue;
      if (targetLang === 'zh') {
        if (origTextMap.has(node)) {
          const zhVal = origTextMap.get(node);
          if (node.nodeValue !== zhVal) node.nodeValue = zhVal;
        }
        continue;
      }
      const cur = node.nodeValue;
      const base = origTextMap.has(node) ? origTextMap.get(node) : cur;
      if (!base) continue;
      const baseTrim = base.trim();
      const hasCjk = /[\u4e00-\u9fff]/.test(base);
      const isCoreAscii = !hasCjk && Boolean(CORE_DICT[baseTrim]);
      if (!hasCjk && !isCoreAscii) continue;
      if (!origTextMap.has(node)) origTextMap.set(node, base);
      const next = translateTextString(base, targetLang);
      if (next !== cur) node.nodeValue = next;
    }
    if (root.querySelectorAll) {
      root.querySelectorAll('input[placeholder], textarea[placeholder]').forEach((el) => {
        if (el.closest('[data-no-i18n]')) return;
        const curPh = el.getAttribute('placeholder') || '';
        if (!el.dataset.zhPlaceholder && /[\u4e00-\u9fff]/.test(curPh)) el.dataset.zhPlaceholder = curPh;
        if (!el.dataset.zhPlaceholder) return;
        const next = targetLang === 'zh' ? el.dataset.zhPlaceholder : translateTextString(el.dataset.zhPlaceholder, targetLang);
        if (next && curPh !== next) el.setAttribute('placeholder', next);
      });
      root.querySelectorAll('[title]').forEach((el) => {
        if (el.closest('#lang-select, #mobile-lang-select, [data-no-i18n]')) return;
        const t = el.getAttribute('title') || '';
        if (!el.dataset.zhTitle && /[\u4e00-\u9fff]/.test(t)) el.dataset.zhTitle = t;
        if (el.dataset.zhTitle) {
          const next = targetLang === 'zh' ? el.dataset.zhTitle : translateTextString(el.dataset.zhTitle, targetLang);
          if (next && t !== next) el.setAttribute('title', next);
        }
      });
    }
  }

  function ensureObserver() {
    if (observer) return;
    observer = new MutationObserver(() => {
      const lang = window.DC && window.DC.state && window.DC.state.lang;
      if (!lang || lang === 'zh') return;
      if (pendingRaf) return;
      pendingRaf = requestAnimationFrame(() => {
        pendingRaf = 0;
        translateDom(document.body, lang);
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  function syncLangSelectors(lang) {
    ['lang-select', 'mobile-lang-select'].forEach((id) => {
      const sel = document.getElementById(id);
      if (sel && sel.value !== lang) sel.value = lang;
    });
    const meta = LANG_META[lang] || LANG_META.zh;
    document.documentElement.lang = meta.htmlLang;
    const curRoute = window.DC && window.DC.state && window.DC.state.route;
    if (curRoute && curRoute !== 'home' && typeof window.DC._updatePageSEO === 'function') {
      window.DC._updatePageSEO({ route: curRoute, params: window.DC.state.params || {} });
    } else if (!window.location.pathname || window.location.pathname === '/' || window.location.pathname === '/index.html') {
      document.title = PAGE_TITLES[lang] || PAGE_TITLES.zh;
    }
    document.body.dataset.lang = lang;
    // Swap brand logo cleanly between Chinese and English/International version
    const logoSrc = lang === 'zh' ? 'art/brand/logo_cn.webp' : 'art/brand/logo_en.webp';
    const logoAlt = lang === 'zh' ? '迷乱奇境' : 'Midway of Madness';
    document.querySelectorAll('img[src*="art/brand/logo_"]').forEach((img) => {
      if (img.getAttribute('src') !== logoSrc) img.setAttribute('src', logoSrc);
      img.setAttribute('alt', logoAlt);
    });
  }

  async function loadPack(lang) {
    if (lang === 'zh') return null;
    if (packCache[lang]) return packCache[lang];
    try {
      const res = await fetch(`data/i18n_${lang}.json?v=${PACK_VER}`);
      if (!res.ok) return null;
      const json = await res.json();
      packCache[lang] = json;
      delete compiledUiCache[lang];
      if (strResultCache[lang]) strResultCache[lang].clear();
      return json;
    } catch {
      return null;
    }
  }

  let langSeq = 0;

  async function setLang(newLang, opts = {}) {
    const mySeq = ++langSeq;
    const lang = SUPPORTED.includes(newLang) ? newLang : 'zh';
    snapshotStaticChrome();
    // Preload locale pack BEFORE flipping DC.state.lang so MutationObserver never flashes half-translated text!
    const pack = await loadPack(lang);
    if (mySeq !== langSeq) return;
    if (window.DC && window.DC.state) {
      window.DC.state.lang = lang;
      if (lang !== 'zh') window.DC.state.showEN = false;
    }
    try {
      localStorage.setItem('dc_lang', lang);
    } catch {}

    syncLangSelectors(lang);
    applyPackToCatalog(lang, pack);

    restoreStaticChromeZH();
    document.querySelectorAll('[data-zh-placeholder]').forEach((el) => {
      el.setAttribute('placeholder', el.dataset.zhPlaceholder);
    });
    document.querySelectorAll('[data-zh-title]').forEach((el) => {
      el.setAttribute('title', el.dataset.zhTitle);
    });

    if (window.DC && window.DC.bootReady && !opts.skipRerender) {
      if (typeof window.DC._syncENUI === 'function') window.DC._syncENUI();
      if (typeof window.DC.rerenderCurrentView === 'function') window.DC.rerenderCurrentView();
    }

    if (lang === 'zh') {
      translateDom(document.body, 'zh');
    } else {
      ensureObserver();
      translateDom(document.body, lang);
      setTimeout(() => translateDom(document.body, lang), 150);
    }

    if (!opts.silent && window.DC && typeof window.DC.toast === 'function') {
      const lbl = (LANG_META[lang] && LANG_META[lang].label) || lang;
      window.DC.toast(`🌐 ${lbl}`, 'info', 1800);
    }
  }

  function bindSelectors() {
    ['lang-select', 'mobile-lang-select'].forEach((id) => {
      const sel = document.getElementById(id);
      if (!sel || sel.dataset.i18nBound) return;
      sel.dataset.i18nBound = '1';
      sel.addEventListener('change', () => setLang(sel.value));
    });
  }

  window.DC_I18N = {
    SUPPORTED,
    LANG_META,
    setLang,
    translateDom,
    apply: translateDom,
    translateText: (s) => translateTextString(s, (window.DC && window.DC.state && window.DC.state.lang) || 'zh'),
    init() {
      snapshotStaticChrome();
      bindSelectors();
      const initial = detectInitialLang();
      if (window.DC && window.DC.state) window.DC.state.lang = initial;
      syncLangSelectors(initial);
      if (initial !== 'zh') {
        setLang(initial, { silent: true });
      }
    },
  };

  document.addEventListener('DOMContentLoaded', () => {
    snapshotStaticChrome();
    bindSelectors();
    const initial = detectInitialLang();
    syncLangSelectors(initial);
    const waitBoot = setInterval(() => {
      if (window.DC && window.DC.bootReady) {
        clearInterval(waitBoot);
        window.DC.setLang = setLang;
        window.DC.t = window.DC_I18N.translateText;
        window.DC_I18N.init();
      }
    }, 80);
  });
})();
