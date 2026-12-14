/* ============================================================================
   Dota 2 Midway of Madness — 5-Language Internationalization Engine (i18n)
   Languages: zh (简体中文), en (English), ru (Русский), es (Español), th (ไทย)
   Combines Official Valve VPK Entity Packs (data/i18n_{lang}.json) with
   curated 5-language UI chrome & dynamic DOM translation.
   ============================================================================ */
(function () {
  'use strict';

  const SUPPORTED = ['zh', 'en', 'ru', 'es', 'th'];
  const LANG_META = {
    zh: { code: 'zh', htmlLang: 'zh-CN', short: '中文', label: '🇨🇳 简体中文' },
    en: { code: 'en', htmlLang: 'en', short: 'EN', label: '🇬🇧 English' },
    ru: { code: 'ru', htmlLang: 'ru', short: 'RU', label: '🇷🇺 Русский' },
    es: { code: 'es', htmlLang: 'es', short: 'ES', label: '🇪🇸 Español' },
    th: { code: 'th', htmlLang: 'th', short: 'ไทย', label: '🇹🇭 ไทย' },
  };

  const PAGE_TITLES = {
    zh: '迷乱奇境 · Dota 2 Midway of Madness 暗黑马戏团全百科与实时战绩数据站',
    en: 'Midway of Madness · Dota 2 Dark Carnival Wiki, Meta Stats & Live .dem Replay Hub',
    ru: 'Midway of Madness · База знаний Dota 2, мета, билды и разбор реплеев .dem',
    es: 'Midway of Madness · Wiki Dota 2, Meta en Vivo, Builds y Análisis de Replays .dem',
    th: 'Midway of Madness · วิกิ Dota 2 เมต้าเรียลไทม์ จัดทีม และวิเคราะห์รีเพลย์ .dem',
  };

  // Curated 5-language exact UI phrase dictionary (zh -> { en, ru, es, th })
  const DICT = {
    // Top Nav & Drawer
    '首页': { en: 'Home', ru: 'Главная', es: 'Inicio', th: 'หน้าแรก' },
    '大数据': { en: 'Meta', ru: 'Мета', es: 'Meta', th: 'เมต้า' },
    '英雄': { en: 'Heroes', ru: 'Герои', es: 'Héroes', th: 'ฮีโร่' },
    '构筑': { en: 'Builder', ru: 'Билды', es: 'Builds', th: 'จัดบิลด์' },
    '榜单': { en: 'Ranks', ru: 'Топ', es: 'Ranking', th: 'อันดับ' },
    '查战绩': { en: 'Player', ru: 'Игрок', es: 'Jugador', th: 'ค้นหาผู้เล่น' },
    '配阵': { en: 'Comp', ru: 'Драфт', es: 'Equipo', th: 'จัดทีม' },
    '开黑': { en: 'LFG', ru: 'Поиск', es: 'Grupo', th: 'หาตี้' },
    'Boss': { en: 'Boss', ru: 'Боссы', es: 'Jefes', th: 'บอส' },
    '齿轮树': { en: 'Gears', ru: 'Шестерни', es: 'Engranajes', th: 'ผังเกียร์' },
    '图鉴': { en: 'Wiki', ru: 'Вики', es: 'Wiki', th: 'สารานุกรม' },
    '更新': { en: 'Updates', ru: 'Патчи', es: 'Parches', th: 'อัปเดต' },
    '进群': { en: 'Community', ru: 'Сообщество', es: 'Comunidad', th: 'ชุมชน' },
    '搜索': { en: 'Search', ru: 'Поиск', es: 'Buscar', th: 'ค้นหา' },
    '🔍 搜索': { en: '🔍 Search', ru: '🔍 Поиск', es: '🔍 Buscar', th: '🔍 ค้นหา' },
    '💬 进群/KOOK': { en: '💬 Discord / Community', ru: '💬 Discord / Чат', es: '💬 Discord / Comunidad', th: '💬 Discord / กลุ่ม' },
    '实时大数据': { en: 'Live Meta', ru: 'Мета в реальном времени', es: 'Meta en vivo', th: 'เมต้าเรียลไทม์' },
    '构筑台': { en: 'Build Planner', ru: 'Конструктор билдов', es: 'Planificador', th: 'จำลองบิลด์' },
    '开黑大厅': { en: 'LFG Hall', ru: 'Поиск команды', es: 'Sala LFG', th: 'ห้องหาตี้' },
    '排行榜': { en: 'Leaderboard', ru: 'Таблица лидеров', es: 'Clasificación', th: 'กระดานอันดับ' },
    '全图鉴百科': { en: 'Full Encyclopedia', ru: 'Полная вики', es: 'Enciclopedia', th: 'สารานุกรมเต็ม' },
    '📡 实时热修与更新': { en: '📡 Live Patches & Updates', ru: '📡 Патчи и обновления', es: '📡 Parches y cambios', th: '📡 แพตช์และอัปเดตล่าสุด' },
    'dota2midway.site · 迷乱奇境中文数据站': {
      en: 'dota2midway.site · Midway of Madness Global Data Hub',
      ru: 'dota2midway.site · Глобальная база Midway of Madness',
      es: 'dota2midway.site · Hub Global de Midway of Madness',
      th: 'dota2midway.site · ศูนย์ข้อมูล Midway of Madness ระดับโลก',
    },

    // Search Modal
    '全部': { en: 'All', ru: 'Все', es: 'Todo', th: 'ทั้งหมด' },
    '装备/古物': { en: 'Items & Antiques', ru: 'Предметы / Антикв.', es: 'Objetos / Antig.', th: 'ไอเทม / โบราณวัตถุ' },
    '技能': { en: 'Abilities', ru: 'Способности', es: 'Habilidades', th: 'สกิล' },
    '纪念品': { en: 'Souvenirs', ru: 'Сувениры', es: 'Recuerdos', th: 'ของที่ระลึก' },
    'Boss/NPC/祝福': { en: 'Boss / NPC / Blessings', ru: 'Боссы / NPC / Баффы', es: 'Jefes / NPC / Bendic.', th: 'บอส / NPC / พร' },
    '搜索英雄、装备、古物、纪念品、Boss、事件NPC… 或粘贴对局 ID / Steam 好友码': {
      en: 'Search heroes, items, antiques, souvenirs, bosses… or paste Match ID / Steam ID',
      ru: 'Поиск героев, предметов, сувениров, боссов… или вставьте ID матча / Steam ID',
      es: 'Busca héroes, objetos, recuerdos, jefes… o pega un Match ID / Steam ID',
      th: 'ค้นหาฮีโร่ ไอเทม ของที่ระลึก บอส… หรือวาง Match ID / Steam ID',
    },
    '选择': { en: 'Select', ru: 'Выбор', es: 'Elegir', th: 'เลือก' },
    '打开': { en: 'Open', ru: 'Открыть', es: 'Abrir', th: 'เปิด' },
    '随时唤起': { en: 'Quick search', ru: 'Быстрый поиск', es: 'Búsqueda rápida', th: 'ค้นหาด่วน' },

    // Community Modal
    '💬 加入 M2 迷乱奇境双微信开黑群': {
      en: '💬 Join Midway of Madness · M2 Global Community',
      ru: '💬 Сообщество Midway of Madness · M2 (Discord / WeChat)',
      es: '💬 Únete a la Comunidad Midway of Madness · M2',
      th: '💬 เข้าร่วมชุมชน Midway of Madness · M2',
    },
    '💬 综合交流 2 群（1群已满）': { en: '💬 WeChat General Group 2', ru: '💬 WeChat Общий чат 2', es: '💬 WeChat Grupo General 2', th: '💬 กลุ่ม WeChat ทั่วไป 2' },
    '🔥 迷乱高难冲层群': { en: '🔥 WeChat High-Diff Push Group', ru: '🔥 WeChat Высокие сложности', es: '🔥 WeChat Alta Dificultad', th: '🔥 กลุ่ม WeChat ไต่ระดับสูง' },
    '新手入门 · 日常开黑 · 配阵出装答疑': {
      en: 'Beginners · Daily squads · Build Q&A',
      ru: 'Новичкам · Поиск пати · Вопросы по билдам',
      es: 'Principiantes · Grupos diarios · Dudas de builds',
      th: 'มือใหม่ · หาตี้ประจำวัน · ถามตอบบิลด์',
    },
    '难 10+ / 难 15–30+ 高难冲层专群': {
      en: 'Diff 10+ / Diff 15–35+ High-Difficulty Push Squads',
      ru: 'Сложн. 10+ / 15–35+ для пуша рекордов',
      es: 'Dif. 10+ / Dif. 15–35+ para récords',
      th: 'กลุ่มไต่ระดับสูง ระดับ 10+ / 15–35+',
    },
    '微信扫一扫 · 手机可长按识别任意二维码入群，按需求进群不迷路': {
      en: 'Scan QR in WeChat, or join our Global Discord / KOOK voice server below!',
      ru: 'Сканируйте QR в WeChat или заходите в наш глобальный Discord / KOOK ниже!',
      es: 'Escanea el QR en WeChat o únete a nuestro servidor global de Discord / KOOK abajo.',
      th: 'สแกน QR ใน WeChat หรือเข้าร่วม Discord / KOOK ระดับโลกด้านล่างได้เลย!',
    },
    '🌐 加入 M2 全球 Discord 社区（10 个开黑语音房 · 永久有效）': {
      en: '🌐 Join M2 Global Discord Server (10 Squad Voice Rooms · Permanent)',
      ru: '🌐 Глобальный сервер Discord M2 (10 голосовых комнат · Навсегда)',
      es: '🌐 Únete al Discord Global de M2 (10 Salas de Voz · Permanente)',
      th: '🌐 เข้าร่วมเซิร์ฟเวอร์ Discord ระดับโลก M2 (10 ห้องเสียง · ลิงก์ถาวร)',
    },
    'M2 全球 Discord 服务器': {
      en: 'M2 Global Discord Server',
      ru: 'Сервер Discord M2',
      es: 'Discord Global de M2',
      th: 'เซิร์ฟเวอร์ Discord M2',
    },
    '10 个开黑语音房 · 永久链接': {
      en: '10 Squad Voice Rooms · Permanent',
      ru: '10 голосовых комнат · Навсегда',
      es: '10 Salas de Voz · Permanente',
      th: '10 ห้องเสียง · ลิงก์ถาวร',
    },
    '🌐 全球 Discord 语音群': {
      en: '🌐 Global Discord Server',
      ru: '🌐 Discord-сервер',
      es: '🌐 Discord Global',
      th: '🌐 Discord ระดับโลก',
    },
    '🌐 Discord 语音': {
      en: '🌐 Discord',
      ru: '🌐 Discord',
      es: '🌐 Discord',
      th: '🌐 Discord',
    },
    '🎧 直达 M2 KOOK 语音 (ID: 43627612 · 25个开黑房)': {
      en: '🎧 KOOK Voice Server (ID: 43627612 · 25 Squad Rooms)',
      ru: '🎧 Голосовой сервер KOOK (ID: 43627612 · 25 комнат)',
      es: '🎧 Servidor de voz KOOK (ID: 43627612 · 25 salas)',
      th: '🎧 เซิร์ฟเวอร์เสียง KOOK (ID: 43627612 · 25 ห้อง)',
    },
    '🎮 复制站长好友码：359749304': {
      en: '🎮 Copy Admin Steam Friend ID: 359749304',
      ru: '🎮 Копировать Steam ID админа: 359749304',
      es: '🎮 Copiar Steam ID del admin: 359749304',
      th: '🎮 คัดลอก Steam ID แอดมิน: 359749304',
    },
    '⚡ 去开黑名片大厅（自由选难度区间找队友）→': {
      en: '⚡ Open LFG Squad Hall (Pick Difficulty Range) →',
      ru: '⚡ Открыть зал поиска команды (LFG) →',
      es: '⚡ Ir a la Sala LFG (Elegir rango de dificultad) →',
      th: '⚡ ไปที่ห้องหาตี้ LFG (เลือกช่วงระดับความยาก) →',
    },

    // Leaderboard & Match Analyzer
    '🔬 单局录像编号 · 官方 .dem 深度分析 & 自动实证上榜': {
      en: '🔬 Single-Match Official .dem Analyzer & Auto-Verified Leaderboard',
      ru: '🔬 Анализ матча по реплею .dem и авто-добавление в рейтинг',
      es: '🔬 Analizador Oficial .dem por Match ID y Ranking Verificado',
      th: '🔬 วิเคราะห์รีเพลย์ .dem รายแมตช์ และขึ้นอันดับอัตโนมัติ',
    },
    '支持胜局上榜 · 败局复盘 · 纪念品/宝石全解包': {
      en: 'Wins Auto-Rank · Loss Post-Mortem · Full Relics & Gems',
      ru: 'Победы в топ · Разбор поражений · Все сувениры и камни',
      es: 'Victorias al Top · Análisis de derrotas · Recuerdos y Gemas',
      th: 'ชนะขึ้นบอร์ด · วิเคราะห์เกมแพ้ · แกะของที่ระลึกและหินเสริมครบ',
    },
    '粘贴 10 位 Dota 2 录像编号 Match ID（如 9144153853）': {
      en: 'Paste 10-digit Dota 2 Match ID (e.g. 9144153853)',
      ru: 'Вставьте 10-значный ID матча Dota 2 (напр. 9144153853)',
      es: 'Pega un Match ID de Dota 2 de 10 dígitos (ej. 9144153853)',
      th: 'วางเลขแมตช์ Dota 2 10 หลัก (เช่น 9144153853)',
    },
    '🔬 深度分析 & 自动上榜': { en: '🔬 Analyze & Submit', ru: '🔬 Анализ и в топ', es: '🔬 Analizar y Subir', th: '🔬 วิเคราะห์ & ส่งอันดับ' },
    '⏳ .dem 云端解包中…': { en: '⏳ Unpacking .dem…', ru: '⏳ Разбор .dem…', es: '⏳ Analizando .dem…', th: '⏳ กำลังแกะไฟล์ .dem…' },
    '🏔️ 最高难度': { en: '🏔️ Highest Diff', ru: '🏔️ Макс. сложность', es: '🏔️ Mayor Dif.', th: '🏔️ ระดับสูงสุด' },
    '⚡ 最快通关': { en: '⚡ Fastest Clear', ru: '⚡ Спидран', es: '⚡ Más rápido', th: '⚡ จบเร็วสุด' },
    '🔥 最高总伤': { en: '🔥 Top Total Dmg', ru: '🔥 Макс. урон', es: '🔥 Mayor Daño', th: '🔥 ดาเมจรวมสูงสุด' },
    '🎯 最高真Boss伤': { en: '🎯 Top Boss Dmg', ru: '🎯 Урон по боссу', es: '🎯 Daño a Jefe', th: '🎯 ดาเมจบอสสูงสุด' },
    '💚 最高治疗': { en: '💚 Top Healing', ru: '💚 Макс. лечение', es: '💚 Mayor Curación', th: '💚 ฮีลสูงสุด' },
    '🕒 最新入库': { en: '🕒 Latest', ru: '🕒 Новые', es: '🕒 Recientes', th: '🕒 ล่าสุด' },
    '全部 31 英雄': { en: 'All 31 Heroes', ru: 'Все 31 герой', es: 'Los 31 Héroes', th: 'ฮีโร่ทั้ง 31 ตัว' },
    '全部 Boss': { en: 'All Bosses', ru: 'Все боссы', es: 'Todos los Jefes', th: 'บอสทั้งหมด' },
    '🎭 科里奥克奇（木偶王）': { en: '🎭 Cogliacci (Puppet Master)', ru: '🎭 Кольяччи (Кукловод)', es: '🎭 Cogliacci (Titiritero)', th: '🎭 Cogliacci (เจ้าแห่งหุ่นเชิด)' },
    '🔮 隐藏关 · 阿哈利姆': { en: '🔮 Secret · Aghanim', ru: '🔮 Секрет · Аганим', es: '🔮 Secreto · Aghanim', th: '🔮 ด่านลับ · Aghanim' },
    '科里奥克奇（木偶王）': { en: 'Cogliacci (Puppet Master)', ru: 'Кольяччи (Кукловод)', es: 'Cogliacci (Titiritero)', th: 'Cogliacci (เจ้าแห่งหุ่นเชิด)' },
    '阿哈利姆（隐藏关）': { en: 'Aghanim (Secret)', ru: 'Аганим (Секрет)', es: 'Aghanim (Secreto)', th: 'Aghanim (บอสลับ)' },
    '木偶王': { en: 'Cogliacci', ru: 'Кольяччи', es: 'Cogliacci', th: 'Cogliacci' },
    '阿哈利姆': { en: 'Aghanim', ru: 'Аганим', es: 'Aghanim', th: 'Aghanim' },
    '搜索玩家昵称 / 英雄 / 对局号…': {
      en: 'Search player, hero, or Match ID…',
      ru: 'Поиск игрока, героя или ID матча…',
      es: 'Buscar jugador, héroe o Match ID…',
      th: 'ค้นหาชื่อผู้เล่น ฮีโร่ หรือเลขแมตช์…',
    },
    '对局 4 人通关战报': { en: '4-Player Clear Report', ru: 'Отчёт матча (4 игрока)', es: 'Informe de 4 Jugadores', th: 'รายงานผล 4 ผู้เล่น' },
    '装备合成树与宝石规则': { en: 'Item Recipe Tree & Gem Rules', ru: 'Сборка предмета и правила камней', es: 'Árbol de Receta y Reglas de Gemas', th: 'สายผสมไอเทมและกฎหินเสริม' },
    '🔗 复制战报链接': { en: '🔗 Copy Report Link', ru: '🔗 Ссылка на отчёт', es: '🔗 Copiar enlace', th: '🔗 คัดลอกลิงก์รายงาน' },
    '🔄 刷新数据': { en: '🔄 Refresh', ru: '🔄 Обновить', es: '🔄 Actualizar', th: '🔄 รีเฟรช' },
    '🔬 .dem 深度解包': { en: '🔬 Unpack .dem', ru: '🔬 Разобрать .dem', es: '🔬 Analizar .dem', th: '🔬 แกะไฟล์ .dem' },
    '💎 .dem 全4人伤害已核验': { en: '💎 .dem Verified (All 4)', ru: '💎 .dem проверен (все 4)', es: '💎 .dem Verificado (4)', th: '💎 ยืนยันจาก .dem ครบ 4 คน' },
    '败局复盘': { en: 'Loss Analysis', ru: 'Разбор поражения', es: 'Análisis Derrota', th: 'วิเคราะห์เกมแพ้' },
    '通关时长 / Boss 耗时': { en: 'Duration / Boss Metric', ru: 'Длительность / Босс', es: 'Duración / Jefe', th: 'เวลาจบ / บอส' },
    '全队总伤害 (含1号位)': { en: 'Team Total Dmg (All 4)', ru: 'Общий урон команды (все 4)', es: 'Daño Total Equipo (4)', th: 'ดาเมจรวมทั้งทีม (ครบ 4 คน)' },
    '全队总伤害': { en: 'Team Total Damage', ru: 'Общий урон команды', es: 'Daño Total Equipo', th: 'ดาเมจรวมทั้งทีม' },
    '终局真 Boss 伤': { en: 'True Boss Damage', ru: 'Урон по боссу', es: 'Daño Real al Jefe', th: 'ดาเมจบอสจริง' },
    '全队总治疗 / 阵亡': { en: 'Team Healing / Deaths', ru: 'Лечение / Смерти', es: 'Curación / Muertes', th: 'ฮีลรวม / ตายรวม' },
    '个人总伤害 · .dem实况': { en: 'Player Damage · .dem', ru: 'Урон игрока · .dem', es: 'Daño Jugador · .dem', th: 'ดาเมจส่วนตัว · .dem' },
    '个人总伤害': { en: 'Player Damage', ru: 'Урон игрока', es: 'Daño Jugador', th: 'ดาเมจส่วนตัว' },
    '真 Boss 本体伤': { en: 'True Boss Damage', ru: 'Урон по боссу', es: 'Daño al Jefe', th: 'ดาเมจบอสตัวจริง' },
    '团队治疗量': { en: 'Team Healing', ru: 'Лечение команды', es: 'Curación Equipo', th: 'ฮีลให้ทีม' },
    '本局累计金币': { en: 'Total Earned Gold', ru: 'Всего золота за игру', es: 'Oro Total Ganado', th: 'ทองสะสมทั้งเกม' },
    '补刀 / 阵亡': { en: 'Last Hits / Deaths', ru: 'Добивания / Смерти', es: 'Golpes / Muertes', th: 'ครีป / ตาย' },
    '🛠️ 导入构筑台 →': { en: '🛠️ Open in Builder →', ru: '🛠️ В конструктор →', es: '🛠️ Abrir en Builder →', th: '🛠️ นำเข้าสู่ตัวจัดบิลด์ →' },
    '🔎 查该玩家 →': { en: '🔎 View Player →', ru: '🔎 Профиль игрока →', es: '🔎 Ver Jugador →', th: '🔎 ดูโปรไฟล์ผู้เล่น →' },
    '⚔️ 终局 6 格出装（悬停看参数 · 点击看合成树）': {
      en: '⚔️ Final 6-Slot Items (Hover for stats · Click for recipe)',
      ru: '⚔️ Финальные 6 слотов (Наведите для статов · Клик для рецепта)',
      es: '⚔️ 6 Objetos Finales (Pasa el cursor · Clic para receta)',
      th: '⚔️ ไอเทม 6 ช่องสุดท้าย (ชี้เพื่อดูค่าพลัง · คลิกเพื่อดูสายผสม)',
    },
    '🎒 背包物品': { en: '🎒 Backpack', ru: '🎒 Ранец', es: '🎒 Mochila', th: '🎒 กระเป๋าสำรอง' },
    '蓝杖 ✓': { en: 'Scepter ✓', ru: 'Аганим ✓', es: 'Cetro ✓', th: 'คทาฟ้า ✓' },
    '魔晶 ✓': { en: 'Shard ✓', ru: 'Шард ✓', es: 'Fragmento ✓', th: 'ชาร์ด ✓' },
    '蓝杖': { en: 'Scepter', ru: 'Аганим', es: 'Cetro', th: 'คทาฟ้า' },
    '魔晶': { en: 'Shard', ru: 'Шард', es: 'Fragmento', th: 'ชาร์ด' },

    // Common Meta / Home / Hero / Builder / World / LFG / Updates terms
    '胜率': { en: 'Win Rate', ru: 'Винрейт', es: 'Victoria', th: 'อัตราชนะ' },
    '出场率': { en: 'Pick Rate', ru: 'Пикрейт', es: 'Selección', th: 'อัตราเลือก' },
    '样本数': { en: 'Samples', ru: 'Матчи', es: 'Muestras', th: 'จำนวนเกม' },
    '英雄榜': { en: 'Hero Meta', ru: 'Мета героев', es: 'Meta Héroes', th: 'เมต้าฮีโร่' },
    '出装榜': { en: 'Item Meta', ru: 'Мета предметов', es: 'Meta Objetos', th: 'เมต้าไอเทม' },
    '热门阵容': { en: 'Top Comps', ru: 'Топ связки', es: 'Mejores Equipos', th: 'ทีมยอดนิยม' },
    '专属纪念品': { en: 'Exclusive Souvenirs', ru: 'Личные сувениры', es: 'Recuerdos Exclusivos', th: 'ของที่ระลึกเฉพาะตัว' },
    '通用纪念品': { en: 'Universal Souvenirs', ru: 'Общие сувениры', es: 'Recuerdos Universales', th: 'ของที่ระลึกทั่วไป' },
    '英雄技能强化词缀': { en: 'Hero Ability Augments', ru: 'Усиления способностей', es: 'Mejoras de Habilidad', th: 'หินเสริมสกิลฮีโร่' },
    '纪念品强化词缀': { en: 'Souvenir Augments', ru: 'Усиления сувениров', es: 'Mejoras de Recuerdos', th: 'หินเสริมของที่ระลึก' },
    '普通': { en: 'Common', ru: 'Обычн.', es: 'Común', th: 'ธรรมดา' },
    '罕见': { en: 'Uncommon', ru: 'Необычн.', es: 'Poco común', th: 'หายาก' },
    '稀有': { en: 'Rare', ru: 'Редк.', es: 'Raro', th: 'แรร์' },
    '传说': { en: 'Legendary', ru: 'Легенд.', es: 'Legendario', th: 'ตำนาน' },
    '物理': { en: 'Physical', ru: 'Физический', es: 'Físico', th: 'กายภาพ' },
    '魔法': { en: 'Magical', ru: 'Магический', es: 'Mágico', th: 'เวทมนตร์' },
    '纯粹': { en: 'Pure', ru: 'Чистый', es: 'Puro', th: 'เพียว' },
    '是': { en: 'Yes', ru: 'Да', es: 'Sí', th: 'ใช่' },
    '否': { en: 'No', ru: 'Нет', es: 'No', th: 'ไม่' },
    '立即检测更新': { en: 'Check Updates Now', ru: 'Проверить патчи', es: 'Comprobar parches', th: 'ตรวจอัปเดตทันที' },
    '更新日志与官方热修追踪': { en: 'Patch Notes & Live Valve Hotfix Tracker', ru: 'Патчноуты и трекер хотфиксов Valve', es: 'Notas de Parche y Hotfixes en Vivo', th: 'บันทึกอัปเดตและแพตช์ฮอตฟิกซ์ Valve' },
    '经济模拟器': { en: 'Economy Simulator', ru: 'Симулятор экономики', es: 'Simulador de Economía', th: 'จำลองเศรษฐกิจและทอง' },
    'Boss 图鉴': { en: 'Boss Bestiary', ru: 'Бестиарий боссов', es: 'Bestiario de Jefes', th: 'คู่มือบอส' },
    '小游戏与事件': { en: 'Minigames & Events', ru: 'Мини-игры и события', es: 'Minijuegos y Eventos', th: 'มินิเกมและอีเวนต์' },
    '迷乱奇境开黑大厅': { en: 'Midway of Madness LFG Hall', ru: 'Поиск команды Midway of Madness', es: 'Sala LFG Midway of Madness', th: 'ห้องหาตี้ Midway of Madness' },
    '发布开黑名片': { en: 'Post LFG Card', ru: 'Создать карточку LFG', es: 'Publicar Tarjeta LFG', th: 'โพสต์การ์ดหาตี้' },
    '查个人战绩': { en: 'Player Stats Lookup', ru: 'Поиск статистики игрока', es: 'Buscar Jugador', th: 'ค้นหาสถิติผู้เล่น' },
    '立即同步最新 .dem': { en: 'Instant .dem Sync', ru: 'Мгновенный .dem синхр.', es: 'Sincronizar .dem ahora', th: 'ซิงค์ .dem ทันที' },
    '复制': { en: 'Copy', ru: 'Копировать', es: 'Copiar', th: 'คัดลอก' },
    '重置': { en: 'Reset', ru: 'Сброс', es: 'Reiniciar', th: 'รีเซ็ต' },
    '返回': { en: 'Back', ru: 'Назад', es: 'Volver', th: 'กลับ' },
    '展开': { en: 'Expand', ru: 'Развернуть', es: 'Expandir', th: 'ขยาย' },
    '收起': { en: 'Collapse', ru: 'Свернуть', es: 'Contraer', th: 'ย่อ' },
    '上一页': { en: 'Prev', ru: 'Назад', es: 'Ant.', th: 'ก่อนหน้า' },
    '下一页': { en: 'Next', ru: 'Далее', es: 'Sig.', th: 'ถัดไป' },
  };

  // Ordered phrase replacements for compound UI text nodes
  const PHRASE_REPLACEMENTS = [
    ['迷乱奇境 · 暗黑狂欢全能数据中心', 'Midway of Madness · All-in-One Data & Replay Hub', 'Midway of Madness · Единый центр данных и реплеев', 'Midway of Madness · Centro Global de Datos y Replays', 'Midway of Madness · ศูนย์ข้อมูลและรีเพลย์ครบวงจร'],
    ['全 31 英雄竖版图鉴殿堂', 'All 31 Heroes Gallery', 'Галерея всех 31 героев', 'Galería de los 31 Héroes', 'ทำเนียบฮีโร่ทั้ง 31 ตัว'],
    ['实时环境风向标 · 按难度实证拆解', 'Live Meta Pulse · Per-Difficulty Breakdown', 'Пульс меты · Разбор по сложностям', 'Pulso del Meta · Por Dificultad', 'ภาพรวมเมต้าเรียลไทม์ · แยกตามระดับ'],
    ['高难热门英雄 Top 6', 'Top 6 High-Diff Heroes', 'Топ-6 героев выс. сложн.', 'Top 6 Héroes Alta Dif.', '6 อันดับฮีโร่ระดับสูง'],
    ['实战阵容 Top 4', 'Top 4 Proven Squads', 'Топ-4 проверенных пати', 'Top 4 Equipos Probados', '4 อันดับทีมยอดนิยม'],
    ['各难度实测直达 & 核心工具', 'Difficulty Quick Links & Core Tools', 'Быстрый доступ по сложностям и инструменты', 'Accesos por Dificultad y Herramientas', 'ทางลัดระดับความยากและเครื่องมือหลัก'],
    ['分难度大数据与 31 英雄实战图谱', 'Per-Difficulty Meta & 31-Hero Analytics', 'Мета по сложностям и аналитика 31 героя', 'Meta por Dificultad y Analítica de 31 Héroes', 'เมต้าแยกระดับและสถิติฮีโร่ทั้ง 31 ตัว'],
    ['高频核心出装与真实胜率', 'Top Core Items & True Win Rate', 'Топ предметов и реальный винрейт', 'Objetos Clave y Tasa de Victoria', 'ไอเทมหลักและอัตราชนะจริง'],
    ['全 31 英雄真实胜率、出场率与核心出装', 'All 31 Heroes Win Rate, Pick Rate & Core Items', 'Винрейт, пикрейт и сборки всех 31 героев', 'Victoria, Selección y Builds de los 31 Héroes', 'อัตราชนะ อัตราเลือก และไอเทมหลักทั้ง 31 ฮีโร่'],
    ['实证 4 人阵容与真实胜率', 'Verified 4-Hero Comps & Win Rate', 'Проверенные связки 4 героев и винрейт', 'Equipos de 4 Héroes Verificados', 'ทีม 4 ฮีโร่ที่ยืนยันแล้วและอัตราชนะ'],
    ['近 7 日全服对局热度与全难度混合通关率走势', '7-Day Global Activity & Clear Rate Trend', 'Активность и винрейт за 7 дней', 'Actividad y Victoria (Últimos 7 días)', 'แนวโน้มการเล่นและอัตราชนะ 7 วันล่าสุด'],
    ['全服最速通关纪录榜 Top 20', 'Global Top 20 Speedrun Clears', 'Топ-20 спидранов мира', 'Top 20 Speedruns Globales', '20 อันดับจบเกมเร็วที่สุดในโลก'],
    ['选前必看 · 实战定位速览', 'Hero Role & Quick Practical Overview', 'Роль героя и краткий обзор', 'Rol del Héroe y Resumen Práctico', 'บทบาทและภาพรวมก่อนเลือกเล่น'],
    ['官方基础面板（1级）', 'Base Stats (Lv.1)', 'Базовые статы (ур. 1)', 'Estadísticas Base (Nv.1)', 'ค่าพลังพื้นฐาน (เลเวล 1)'],
    ['热门出装 Top 8', 'Top 8 Popular Items', 'Топ-8 популярных предметов', 'Top 8 Objetos Populares', '8 อันดับไอเทมยอดนิยม'],
    ['官方英雄技能与奇境魔改详情', 'Official Abilities & Midway Changes', 'Способности и изменения Midway', 'Habilidades y Cambios de Midway', 'สกิลฮีโร่และการปรับเปลี่ยนใน Midway'],
    ['英雄专属商店池与宝石生效雷达', 'Hero Shop Pool & Gem Compatibility', 'Магазин героя и совместимость камней', 'Tienda del Héroe y Compatibilidad de Gemas', 'ร้านค้าประจำฮีโร่และการทำงานของหินเสริม'],
    ['纪念品与 4 档技能强化词缀', 'Souvenirs & 4-Tier Ability Augments', 'Сувениры и 4 тира усилений умений', 'Recuerdos y Mejoras de 4 Niveles', 'ของที่ระลึกและหินเสริมสกิล 4 ระดับ'],
    ['4 人开黑配阵与高难商店池协同分析器', '4-Hero Squad Draft & Shared Shop Pool Analyzer', 'Анализатор драфта 4 героев и общего магазина', 'Analizador de Equipo (4) y Tienda Compartida', 'วิเคราะห์การจัดทีม 4 คนและร้านค้าร่วมทีม'],
    ['阵容职能雷达与全服大数据校验', 'Squad Role Radar & Global Meta Check', 'Радар ролей и проверка по мете', 'Radar de Roles y Validación Meta', 'เรดาร์บทบาททีมและตรวจสอบกับเมต้า'],
    ['10 件高难保命 & 光环核心装覆盖矩阵', '10 High-Diff Survival & Aura Core Items Matrix', 'Матрица 10 ключевых предметов выживания и аур', 'Matriz de 10 Objetos Clave de Supervivencia', 'ตารางตรวจสอบ 10 ไอเทมเอาตัวรอดและออร่าระดับสูง'],
    ['智能 4 人团队分工与核心出装建议', 'Smart 4-Player Role Split & Item Plan', 'Распределение ролей и план сборок', 'Reparto de Roles y Plan de Objetos', 'คำแนะนำแบ่งหน้าที่และไอเทมทั้ง 4 คน'],
    ['剧场战备台 Pro · 装备构筑、宝石镶孔与 Boss 木桩模拟', 'Theater Build Planner Pro · Items, Gem Sockets & Boss DPS Sim', 'Конструктор билдов Pro · Слоты, камни и DPS по боссу', 'Planificador Pro · Objetos, Gemas y Simulador de DPS', 'ตัวจำลองบิลด์ Pro · ไอเทม ฝังหินเสริม และจำลองดาเมจบอส'],
    ['实时战力面板', 'Live Stat Sheet', 'Панель характеристик', 'Panel de Estadísticas', 'ค่าพลังแบบเรียลไทม์'],
    ['Boss 实战木桩模拟器', 'Boss DPS Dummy Simulator', 'Симулятор урона по боссу', 'Simulador de DPS contra Jefe', 'จำลองดาเมจตีบอส'],
    ['技能速查与奇境魔改', 'Abilities & Midway Changes', 'Способности и правки Midway', 'Habilidades y Cambios', 'เช็กสกิลและการปรับแก้ Midway'],
    ['发布我的冲层开黑名片（7 天有效）', 'Post My LFG Push Card (Valid 7 Days)', 'Опубликовать карточку LFG (7 дней)', 'Publicar mi Tarjeta LFG (7 días)', 'โพสต์การ์ดหาตี้ไต่ระดับ (อายุ 7 วัน)'],
    ['活跃冲层名片', 'Active LFG Cards', 'Активные карточки LFG', 'Tarjetas LFG Activas', 'การ์ดหาตี้ที่ออนไลน์'],
    ['迷乱奇境开黑名片大厅 · 自由选难度区间找队友', 'Midway LFG Hall · Filter by Difficulty Range', 'Зал поиска команды LFG · Фильтр по сложности', 'Sala LFG · Busca equipo por rango de dificultad', 'ห้องหาตี้ LFG · เลือกช่วงระดับความยากหาเพื่อนเล่น'],
    ['公开录像 ID 一览', 'Public Replay IDs', 'Публичные ID реплеев', 'IDs de Replays Públicos', 'รายการเลขรีเพลย์สาธารณะ'],
    ['科里奥克奇（木偶王）', 'Cogliacci (Puppet Master)', 'Кольяччи (Кукловод)', 'Cogliacci (Titiritero)', 'Cogliacci (เจ้าแห่งหุ่นเชิด)'],
    ['阿哈利姆（隐藏关）', 'Aghanim (Secret)', 'Аганим (Секрет)', 'Aghanim (Secreto)', 'Aghanim (บอสลับ)'],
    ['官方 .dem 实况解包', 'Official .dem Replay', 'Офиц. реплей .dem', 'Replay oficial .dem', 'รีเพลย์ทางการ .dem'],
    ['官方 .dem 实证', 'Official .dem Verified', 'Проверено .dem', 'Verificado .dem', 'ยืนยันจาก .dem'],
    ['单局录像编号 · 官方 .dem 深度分析 & 自动实证上榜', 'Single-Match .dem Analyzer & Auto-Verified Leaderboard', 'Анализ реплея .dem и авто-рейтинг', 'Analizador .dem y Ranking Verificado', 'วิเคราะห์รีเพลย์ .dem และขึ้นอันดับอัตโนมัติ'],
    ['4 人通关战报', '4-Player Clear Report', 'Отчёт победы (4 игрока)', 'Informe Victoria (4)', 'รายงานชนะ 4 ผู้เล่น'],
    ['4 人败局复盘战报', '4-Player Loss Analysis', 'Разбор поражения (4)', 'Análisis Derrota (4)', 'รายงานวิเคราะห์เกมแพ้ 4 คน'],
    ['本局实装纪念品 / 运气', 'Equipped Souvenirs / Relics', 'Сувениры в матче', 'Recuerdos equipados', 'ของที่ระลึกที่ใส่ในเกม'],
    ['终局 6 格装备 & 逐件镶嵌强化宝石', 'Final 6-Slot Items & Socketed Augments', 'Финальные 6 слотов и встроенные камни', '6 Objetos Finales y Gemas Engastadas', 'ไอเทม 6 ช่องและหินเสริมที่ฝังแต่ละชิ้น'],
    ['悬停宝石看各档精确数值', 'Hover gems for tier values', 'Наведите на камни для значений', 'Pasa el cursor sobre gemas', 'ชี้ที่หินเพื่อดูค่าแต่ละระดับ'],
    ['终局装备值', 'Final Items Value', 'Цена предметов', 'Valor objetos', 'มูลค่าไอเทมจบเกม'],
    ['余款用于宝石/刷店/买命', 'rest spent on gems/rerolls/lives', 'ост. на камни/реролл/жизни', 'resto en gemas/tienda/vidas', 'ที่เหลือใช้ซื้อหิน/สุ่มร้าน/ซื้อชีวิต'],
    ['纯Boss伤', 'Boss Dmg', 'Урон боссу', 'Daño Boss', 'ดาเมจบอส'],
    ['纯 Boss 伤', 'Boss Dmg', 'Урон боссу', 'Daño Boss', 'ดาเมจบอส'],
    ['最高难度（实证）', 'Highest Clear (Verified)', 'Макс. сложность', 'Mayor Dificultad', 'ระดับสูงสุด (ยืนยัน)'],
    ['最快通关', 'Fastest Clear', 'Спидран', 'Más Rápido', 'จบเร็วที่สุด'],
    ['最高真 Boss 伤', 'Top Boss Damage', 'Макс. урон боссу', 'Mayor Daño a Jefe', 'ดาเมจบอสสูงสุด'],
    ['最高团队治疗', 'Top Team Healing', 'Макс. лечение', 'Mayor Curación', 'ฮีลทีมสูงสุด'],
    ['全球实证总对局', 'Verified Matches', 'Проверено матчей', 'Partidas Verificadas', 'แมตช์ที่ยืนยันแล้ว'],
    ['全球实证胜率', 'Verified Win Rate', 'Винрейт', 'Tasa de Victoria', 'อัตราชนะรวม'],
    ['仅深度解析', 'Parsed Only', 'Только с разбором', 'Solo analizados', 'เฉพาะที่แกะข้อมูลแล้ว'],
    ['已深度解析', 'Parsed', 'Разобрано', 'Analizado', 'แกะข้อมูลแล้ว'],
    ['待深解析', 'Pending', 'Ожидает', 'Pendiente', 'รอแกะข้อมูล'],
    ['自动识别', 'Auto-detect', 'Авто', 'Auto', 'อัตโนมัติ'],
    ['高难冲层', 'High-Diff Push', 'Пуш высоких сложн.', 'Alta Dificultad', 'ไต่ระดับสูง'],
    ['败局复盘', 'Loss Review', 'Разбор поражения', 'Análisis Derrota', 'วิเคราะห์เกมแพ้'],
    ['全队阵亡', 'Team Deaths', 'Смертей команды', 'Muertes equipo', 'ทีมตายรวม'],
    ['装备强化宝石', 'Socketed Gems', 'Камни усилений', 'Gemas de mejora', 'หินเสริมไอเทม'],
    ['技能强化词缀', 'Ability Augments', 'Усиления умений', 'Mejoras de habilidad', 'หินเสริมสกิล'],
    ['共享商店池', 'Shared Shop Pool', 'Общий магазин', 'Tienda compartida', 'ร้านค้าร่วมทีม'],
    ['永久齿轮树', 'Permanent Gear Tree', 'Древо шестерёнок', 'Árbol de Engranajes', 'ผังเกียร์ถาวร'],
    ['实时热修与版本更新', 'Live Patches & Updates', 'Патчи и хотфиксы', 'Parches en Vivo', 'แพตช์และอัปเดตล่าสุด'],
    ['开黑名片大厅', 'LFG Squad Cards', 'Карточки поиска пати', 'Tarjetas LFG', 'การ์ดหาตี้ LFG'],
    ['迷乱奇境', 'Midway of Madness', 'Midway of Madness', 'Midway of Madness', 'Midway of Madness'],
    ['木偶王', 'Cogliacci', 'Кольяччи', 'Cogliacci', 'Cogliacci'],
    ['阿哈利姆', 'Aghanim', 'Аганим', 'Aghanim', 'Aghanim'],
  ];

  const LANG_IDX = { en: 1, ru: 2, es: 3, th: 4 };
  const packCache = {};
  let zhSnapshot = null;
  let staticTextSnapshots = null;
  let observer = null;
  let pendingRaf = 0;

  function detectInitialLang() {
    try {
      const m = window.location.hash.match(/[?&]lang=([a-z]{2})/i) || window.location.search.match(/[?&]lang=([a-z]{2})/i);
      if (m && SUPPORTED.includes(m[1].toLowerCase())) return m[1].toLowerCase();
    } catch {}
    try {
      const saved = localStorage.getItem('dc_lang');
      if (saved && SUPPORTED.includes(saved)) return saved;
    } catch {}
    try {
      const nav = (navigator.language || 'zh').toLowerCase();
      if (nav.startsWith('zh')) return 'zh';
      if (nav.startsWith('ru') || nav.startsWith('uk') || nav.startsWith('be')) return 'ru';
      if (nav.startsWith('es')) return 'es';
      if (nav.startsWith('th')) return 'th';
      if (nav.startsWith('en')) return 'en';
    } catch {}
    return 'zh';
  }

  function snapshotCatalogZH() {
    if (zhSnapshot || !window.DC || !window.DC.data) return;
    const cat = window.DC.data;
    zhSnapshot = {
      heroes: {},
      entries: {},
      items: {},
      abilities: {},
    };
    (cat.heroes || []).forEach((h) => {
      zhSnapshot.heroes[h.slug] = h.cn;
    });
    (cat.entries || []).forEach((e) => {
      zhSnapshot.entries[e.id] = { cn: e.cn, desc: e.desc };
    });
    Object.entries(window.DC.itemById || {}).forEach(([k, it]) => {
      zhSnapshot.items[k] = it.cn;
    });
    Object.entries(cat.hero_abilities || {}).forEach(([, list]) => {
      (list || []).forEach((ab) => {
        if (ab && ab.id) zhSnapshot.abilities[ab.id] = { cn: ab.cn, desc: ab.desc };
      });
    });
  }

  function applyPackToCatalog(lang, pack) {
    if (!window.DC || !window.DC.data) return;
    snapshotCatalogZH();
    const cat = window.DC.data;

    if (lang === 'zh' || !pack) {
      (cat.heroes || []).forEach((h) => {
        if (zhSnapshot.heroes[h.slug] !== undefined) h.cn = zhSnapshot.heroes[h.slug];
      });
      (cat.entries || []).forEach((e) => {
        const s = zhSnapshot.entries[e.id];
        if (s) {
          e.cn = s.cn;
          e.desc = s.desc;
        }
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
      if (typeof window.DC.buildIndexes === 'function') window.DC.buildIndexes(cat);
      Object.entries(window.DC.itemById || {}).forEach(([k, it]) => {
        if (zhSnapshot.items[k] !== undefined) it.cn = zhSnapshot.items[k];
      });
      if (typeof window.DC.buildSearchIndex === 'function') window.DC.buildSearchIndex();
      return;
    }

    const hMap = pack.heroes || {};
    const eMap = pack.entries || {};
    const iMap = pack.items || {};
    const aMap = pack.abilities || {};

    (cat.heroes || []).forEach((h) => {
      if (hMap[h.slug]) h.cn = hMap[h.slug];
    });
    (cat.entries || []).forEach((e) => {
      const m = eMap[e.id];
      if (m) {
        if (m.n) e.cn = m.n;
        if (m.d) e.desc = m.d;
      }
    });
    Object.entries(cat.hero_abilities || {}).forEach(([, list]) => {
      (list || []).forEach((ab) => {
        const m = aMap[ab.id];
        if (m) {
          if (m.n) ab.cn = m.n;
          if (m.d) ab.desc = m.d;
        }
      });
    });
    if (typeof window.DC.buildIndexes === 'function') window.DC.buildIndexes(cat);
    Object.entries(window.DC.itemById || {}).forEach(([k, it]) => {
      if (iMap[k]) it.cn = iMap[k];
    });
    if (typeof window.DC.buildSearchIndex === 'function') window.DC.buildSearchIndex();
  }

  function translateTextString(raw, lang) {
    if (!raw || lang === 'zh') return raw;
    if (!/[\u4e00-\u9fff]/.test(raw)) return raw;
    const trimmed = raw.trim();
    if (!trimmed) return raw;

    const exact = DICT[trimmed];
    if (exact && exact[lang]) {
      return raw.replace(trimmed, exact[lang]);
    }

    const li = LANG_IDX[lang];
    let s = raw;
    for (let i = 0; i < PHRASE_REPLACEMENTS.length; i++) {
      const row = PHRASE_REPLACEMENTS[i];
      if (s.includes(row[0])) {
        s = s.split(row[0]).join(row[li]);
      }
    }

    // Dynamic regex patterns for difficulty, stages, numbers, W/L, K/D
    const diffWord = { en: 'Diff ', ru: 'Сложн. ', es: 'Dif. ', th: 'ระดับ ' }[lang];
    const stageWord = { en: 'Stage $1', ru: 'Этап $1', es: 'Fase $1', th: 'ด่าน $1' }[lang];
    const matchWord = { en: '$1 matches', ru: '$1 матчей', es: '$1 partidas', th: '$1 เกม' }[lang];
    const winLossWord = { en: '$1W / $2L', ru: '$1П / $2Пор', es: '$1V / $2D', th: '$1 ชนะ / $2 แพ้' }[lang];
    const killDeathWord = { en: '$1 K / $2 D', ru: '$1 Уб / $2 См', es: '$1 B / $2 M', th: '$1 ฆ่า / $2 ตาย' }[lang];
    const lhDeathWord = { en: '$1 LH / $2 D', ru: '$1 Кр / $2 См', es: '$1 G / $2 M', th: '$1 ครีป / $2 ตาย' }[lang];
    const deathsWord = { en: '$1 deaths', ru: '$1 см.', es: '$1 muertes', th: 'ตาย $1' }[lang];
    const hitWord = { en: 'Found $1 runs', ru: 'Найдено $1', es: '$1 resultados', th: 'พบ $1 เกม' }[lang];
    const stopStageWord = { en: 'Stopped at Stage $1', ru: 'Дошли до этапа $1', es: 'Hasta Fase $1', th: 'หยุดที่ด่าน $1' }[lang];
    const matchTitleWord = { en: 'Match #$1', ru: 'Матч #$1', es: 'Partida #$1', th: 'แมตช์ #$1' }[lang];
    const openReportWord = { en: 'Open #$1 Report', ru: 'Отчёт #$1', es: 'Ver #$1', th: 'เปิดรายงาน #$1' }[lang];

    s = s.replace(/止步第\s*(\d+|\?)\s*关/g, stopStageWord);
    s = s.replace(/第\s*(\d+)\s*关/g, stageWord);
    s = s.replace(/难\s*(\d+\+?)/g, diffWord + '$1');
    s = s.replace(/(\d[\d,]*)\s*胜\s*\/\s*(\d[\d,]*)\s*负/g, winLossWord);
    s = s.replace(/(\d[\d,]*)\s*击杀\s*\/\s*(\d[\d,]*)\s*死/g, killDeathWord);
    s = s.replace(/(\d[\d,]*)\s*刀\s*\/\s*(\d[\d,]*)\s*死/g, lhDeathWord);
    s = s.replace(/阵亡\s*(\d+)\s*次/g, deathsWord);
    s = s.replace(/命中\s*(\d[\d,]*)\s*局/g, hitWord);
    s = s.replace(/(\d[\d,]*)\s*场/g, matchWord);
    s = s.replace(/对局\s*#(\d+)/g, matchTitleWord);
    s = s.replace(/打开\s*#(\d+)\s*战报/g, openReportWord);
    s = s.replace(/(\d+(?:\.\d+)?)\s*万/g, (_, num) => {
      const n = parseFloat(num);
      return n >= 100 ? `${(n / 100).toFixed(2)}M` : `${(n * 10).toFixed(0)}K`;
    });

    // Final exact check after partial substitutions
    const t2 = s.trim();
    if (DICT[t2] && DICT[t2][lang]) {
      return s.replace(t2, DICT[t2][lang]);
    }
    return s;
  }

  function snapshotStaticChrome() {
    if (staticTextSnapshots) return;
    staticTextSnapshots = [];
    const chromeRoots = [
      document.getElementById('site-header'),
      document.getElementById('mobile-drawer'),
      document.querySelector('footer'),
      document.getElementById('spotlight-modal'),
      document.getElementById('wechat-modal'),
    ].filter(Boolean);

    chromeRoots.forEach((root) => {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        if (node.parentElement && node.parentElement.closest('#lang-select, #mobile-lang-select')) continue;
        if (node.nodeValue && /[\u4e00-\u9fff]/.test(node.nodeValue)) {
          staticTextSnapshots.push({ type: 'text', node, zh: node.nodeValue });
        }
      }
      root.querySelectorAll('[placeholder]').forEach((el) => {
        const ph = el.getAttribute('placeholder') || '';
        if (/[\u4e00-\u9fff]/.test(ph)) {
          staticTextSnapshots.push({ type: 'attr', el, attr: 'placeholder', zh: ph });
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
    if (targetLang === 'zh' || !root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const p = node.parentElement;
      if (!p) continue;
      const tag = p.tagName;
      if (tag === 'SCRIPT' || tag === 'STYLE' || p.closest('#lang-select, #mobile-lang-select, [data-no-i18n]')) continue;
      const orig = node.nodeValue;
      if (!orig || !/[\u4e00-\u9fff]/.test(orig)) continue;
      const next = translateTextString(orig, targetLang);
      if (next !== orig) node.nodeValue = next;
    }
    if (root.querySelectorAll) {
      root.querySelectorAll('input[placeholder], textarea[placeholder]').forEach((el) => {
        if (!el.dataset.zhPlaceholder) el.dataset.zhPlaceholder = el.getAttribute('placeholder') || '';
        const next = translateTextString(el.dataset.zhPlaceholder, targetLang);
        if (next && el.getAttribute('placeholder') !== next) el.setAttribute('placeholder', next);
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
    document.title = PAGE_TITLES[lang] || PAGE_TITLES.zh;
    document.body.dataset.lang = lang;
  }

  async function loadPack(lang) {
    if (lang === 'zh') return null;
    if (packCache[lang]) return packCache[lang];
    try {
      const res = await fetch(`data/i18n_${lang}.json?v=349`);
      if (!res.ok) return null;
      const json = await res.json();
      packCache[lang] = json;
      return json;
    } catch {
      return null;
    }
  }

  async function setLang(newLang, opts = {}) {
    const lang = SUPPORTED.includes(newLang) ? newLang : 'zh';
    snapshotStaticChrome();
    if (window.DC && window.DC.state) {
      window.DC.state.lang = lang;
      // Avoid duplicate "(English)" subtitle when already viewing non-Chinese
      if (lang !== 'zh') window.DC.state.showEN = false;
    }
    try {
      localStorage.setItem('dc_lang', lang);
    } catch {}

    syncLangSelectors(lang);

    const pack = await loadPack(lang);
    applyPackToCatalog(lang, pack);

    // Restore original ZH static chrome first, then translate cleanly to target lang
    restoreStaticChromeZH();
    document.querySelectorAll('[data-zh-placeholder]').forEach((el) => {
      el.setAttribute('placeholder', el.dataset.zhPlaceholder);
    });

    if (window.DC && window.DC.bootReady && !opts.skipRerender) {
      if (typeof window.DC._syncENUI === 'function') window.DC._syncENUI();
      if (typeof window.DC.rerenderCurrentView === 'function') window.DC.rerenderCurrentView();
    }

    if (lang !== 'zh') {
      ensureObserver();
      translateDom(document.body, lang);
      setTimeout(() => translateDom(document.body, lang), 120);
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

  // Expose cleanly on window.DC_I18N & hook into DC once booted
  window.DC_I18N = {
    SUPPORTED,
    LANG_META,
    setLang,
    translateDom,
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

  // Auto-init after DC boots (poll lightly until DC.bootReady)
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
