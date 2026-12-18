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
  const PACK_VER = '365';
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
    '齿轮树': { en: 'Gears', ru: 'Шестерни', es: 'Engranajes', th: 'เกียร์' },
    '图鉴': { en: 'Wiki', ru: 'Вики', es: 'Wiki', th: 'วิกิ' },
    '更新': { en: 'Updates', ru: 'Патчи', es: 'Parches', th: 'อัปเดต' },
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
  };

  // High-priority multi-character inline phrases (always applied before regexes)
  const INLINE_PHRASES = [
    ['100K局录像实证数据库 · 24h 自动扩库进度条', '100K Replay-Verified Database · 24h Auto-Sync Progress', 'База на 100K реплеев · 24ч авто-сбор', 'Base de 100K Replays Verificados · Progreso 24h', 'ฐานข้อมูลรีเพลย์ 100K เกม · แถบความคืบหน้า 24 ชม.'],
    ['每 30 分钟雷达 + 每小时扩库', '30m Radar + Hourly Sync', 'Радар 30м + сбор каждый час', 'Radar 30m + Sync cada hora', 'เรดาร์ทุก 30 นาที + เก็บข้อมูลทุกชั่วโมง'],
    ['录像实证定级（含胜负）', 'Replay-Verified (W & L)', 'Проверено по реплеям (П/Пор)', 'Verificadas por Replay (V/D)', 'ยืนยันจากรีเพลย์ (ชนะ/แพ้)'],
    ['全难度无上限混合 · 通关率', 'All Difficulties Mixed · Clear Rate', 'Все сложности · Процент побед', 'Todas las Dificultades · Tasa Victoria', 'รวมทุกระดับ · อัตราผ่านด่าน'],
    ['已实证定级', 'Verified', 'Проверено', 'Verificadas', 'ยืนยันแล้ว'],
    ['录像实证胜局', 'Verified Wins', 'Подтв. победы', 'Victorias verif.', 'เกมชนะที่ยืนยัน'],
    ['败局计入胜率', 'losses in win rate', 'поражений в стате', 'derrotas en tasa', 'เกมแพ้รวมในอัตราชนะ'],
    ['最近入库', 'Last synced', 'Обновлено', 'Últ. ingreso', 'อัปเดตล่าสุด'],
    ['真实胜率', 'True Win Rate', 'Реал. винрейт', 'Victoria real', 'อัตราชนะจริง'],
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
    ['科里奥克奇（木偶王）', 'Cogliacci (Puppet Master)', 'Кольяччи (Кукловод)', 'Cogliacci (Titiritero)', 'Cogliacci (เจ้าแห่งหุ่นเชิด)'],
    ['阿哈利姆（隐藏关）', 'Aghanim (Secret Boss)', 'Аганим (Секретный)', 'Aghanim (Jefe Secreto)', 'Aghanim (บอสลับ)'],
    ['官方 .dem 实况解包', 'Official .dem Replay', 'Офиц. реплей .dem', 'Replay oficial .dem', 'รีเพลย์ทางการ .dem'],
    ['官方 .dem 实证', 'Official .dem Verified', 'Проверено .dem', 'Verificado .dem', 'ยืนยันจาก .dem'],
    ['纯Boss伤', 'Boss Dmg', 'Урон боссу', 'Daño Boss', 'ดาเมจบอส'],
    ['纯 Boss 伤', 'Boss Dmg', 'Урон боссу', 'Daño Boss', 'ดาเมจบอส'],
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
    ['M2 KOOK 语音', 'M2 KOOK Voice', 'Голос KOOK M2', 'Voz KOOK M2', 'เสียง KOOK M2'],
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
  ];

  const LANG_IDX = { en: 1, ru: 2, es: 3, th: 4 };
  const packCache = {};
  const compiledUiCache = {};
  const strResultCache = {}; // lang -> Map(zh -> translated)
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

    s = s.replace(/100K\s*局/g, '100K');
    s = s.replace(/实证通难\s*(\d+)/g, verifiedClearLbl);
    s = s.replace(/上下\s*±\s*(\d+)\s*层/g, flexFloorLbl);
    s = s.replace(/±\s*(\d+)\s*层/g, flexFloorLbl);
    s = s.replace(/(\d+)\s*分钟前同步/g, minSyncAgo);
    s = s.replace(/(\d+)\s*小时前同步/g, hrSyncAgo);
    s = s.replace(/(\d+)\s*天前同步/g, daySyncAgo);
    s = s.replace(/止步第\s*(\d+|\?)\s*关/g, stopStageWord);
    s = s.replace(/第\s*(\d+)\s*关/g, stageWord);
    s = s.replace(/(\d+)\s*幕/g, actWord);
    s = s.replace(/位次\s*(\d+)/g, slotWord);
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
    s = s.replace(/阵亡\s*(\d+)\s*次/g, deathsWord);
    s = s.replace(/(\d+)\s*孔/g, sockWord);
    s = s.replace(/(\d+)\s*装/g, itemCntWord);
    s = s.replace(/(\d[\d,]*)\s*次/g, timesWord);
    s = s.replace(/命中\s*(\d[\d,]*)\s*局/g, hitWord);
    s = s.replace(/(\d[\d,]*)\s*局/g, runWord);
    s = s.replace(/(\d[\d,]*)\s*场/g, matchWord);
    s = s.replace(/(\d[\d,]*)\s*条/g, rowWord);
    s = s.replace(/(\d[\d,]*)\s*人/g, playerWord);
    s = s.replace(/(\d[\d,]*)\s*点/g, ptWord);
    s = s.replace(/对局\s*#(\d+)/g, matchTitleWord);
    s = s.replace(/打开\s*#(\d+)\s*战报/g, openReportWord);
    s = s.replace(/(\d+(?:\.\d+)?)\s*万/g, (_, num) => {
      const n = parseFloat(num);
      return n >= 100 ? `${(n / 100).toFixed(2)}M` : `${(n * 10).toFixed(0)}K`;
    });
    return s;
  }

  function translateTextString(raw, lang) {
    if (!raw || lang === 'zh') return raw;
    if (!/[\u4e00-\u9fff]/.test(raw)) return raw;

    let cache = strResultCache[lang];
    if (!cache) cache = strResultCache[lang] = new Map();
    if (cache.has(raw)) return cache.get(raw);

    const trimmed = raw.trim();
    const { uiMap, subRe } = getCompiledPack(lang);

    // 1. Exact O(1) match on full string (3,000+ strings!)
    if (uiMap[trimmed]) {
      const res = raw.replace(trimmed, uiMap[trimmed]);
      cache.set(raw, res);
      return res;
    }

    let s = raw;
    const li = LANG_IDX[lang];

    // 2. Inline high-priority phrases
    for (let i = 0; i < INLINE_PHRASES.length; i++) {
      const row = INLINE_PHRASES[i];
      if (s.includes(row[0])) {
        s = s.split(row[0]).join(row[li]);
      }
    }

    // 3. Split on common UI separators (·, /, |, (, )) and check uiMap for each piece
    if (/[\u4e00-\u9fff]/.test(s)) {
      s = s.replace(/[^·|/\n()（）]+/g, (seg) => {
        const st = seg.trim();
        if (!st || !/[\u4e00-\u9fff]/.test(st)) return seg;
        if (uiMap[st]) return seg.replace(st, uiMap[st]);
        return seg;
      });
    }

    // 4. Numeric, time, difficulty, W/L, sockets, stage & match regex rules (BEFORE partial subRe!)
    if (/[\u4e00-\u9fff]/.test(s)) {
      s = applyRegexPatterns(s, lang);
    }

    // 5. Compiled longest-first dictionary phrase regex for any remaining embedded Chinese UI terms
    if (/[\u4e00-\u9fff]/.test(s) && subRe) {
      s = s.replace(subRe, (m) => uiMap[m] || m);
    }

    // 6. Final exact check after partial cleanups
    const t2 = s.trim();
    if (uiMap[t2]) {
      s = s.replace(t2, uiMap[t2]);
    }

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
    };
    (cat.heroes || []).forEach((h) => {
      zhSnapshot.heroes[h.slug] = h.cn;
      if (Array.isArray(h.shop_items)) {
        zhSnapshot.heroShopItems[h.slug] = h.shop_items.map((si) => si.cn);
      }
    });
    (cat.entries || []).forEach((e) => {
      zhSnapshot.entries[e.id] = { title: e.title, cn: e.cn, desc: e.desc };
    });
    ((cat.shop_matrix && cat.shop_matrix.items) || []).forEach((it) => {
      zhSnapshot.shopItems[it.id] = { cn: it.cn, desc: it.desc };
    });
    Object.entries(window.DC.itemById || {}).forEach(([k, it]) => {
      zhSnapshot.items[k] = { cn: it.cn, desc: it.desc };
    });
    Object.entries(cat.hero_abilities || {}).forEach(([, list]) => {
      (list || []).forEach((ab) => {
        if (ab && ab.id) zhSnapshot.abilities[ab.id] = { cn: ab.cn, desc: ab.desc };
      });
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
          e.desc = s.desc;
        }
      });
      ((cat.shop_matrix && cat.shop_matrix.items) || []).forEach((it) => {
        const s = zhSnapshot.shopItems[it.id];
        if (s) {
          it.cn = s.cn;
          it.desc = s.desc;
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
      if (m && m.n) {
        e.title = m.n;
        e.cn = m.n;
      } else if (iMap[e.id]) {
        e.title = iMap[e.id];
        e.cn = iMap[e.id];
      }
      if (m && m.d) {
        e.desc = m.d;
      } else if (idMap[e.id]) {
        e.desc = idMap[e.id];
      } else if (orig.desc) {
        e.desc = translateTextString(orig.desc, lang);
      }
    });
    ((cat.shop_matrix && cat.shop_matrix.items) || []).forEach((it) => {
      const orig = zhSnapshot.shopItems[it.id] || {};
      if (iMap[it.id]) it.cn = iMap[it.id];
      else if (eMap[it.id] && eMap[it.id].n) it.cn = eMap[it.id].n;
      else if (it.en) it.cn = it.en;
      if (idMap[it.id]) it.desc = idMap[it.id];
      else if (eMap[it.id] && eMap[it.id].d) it.desc = eMap[it.id].d;
      else if (orig.desc) it.desc = translateTextString(orig.desc, lang);
    });
    Object.entries(cat.hero_abilities || {}).forEach(([, list]) => {
      (list || []).forEach((ab) => {
        const m = aMap[ab.id];
        const orig = zhSnapshot.abilities[ab.id] || {};
        if (m && m.n) ab.cn = m.n;
        if (m && m.d) ab.desc = m.d;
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
      else if (eMap[k] && eMap[k].n) it.cn = eMap[k].n;
      if (idMap[k]) it.desc = idMap[k];
      else if (eMap[k] && eMap[k].d) it.desc = eMap[k].d;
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
      document.getElementById('wechat-modal'),
      document.getElementById('sponsor-modal'),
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
      root.querySelectorAll('[title]').forEach((el) => {
        if (el.closest('#lang-select, #mobile-lang-select')) return;
        const t = el.getAttribute('title') || '';
        if (!el.dataset.zhTitle && /[\u4e00-\u9fff]/.test(t)) el.dataset.zhTitle = t;
        if (el.dataset.zhTitle) {
          const next = translateTextString(el.dataset.zhTitle, targetLang);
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
    document.title = PAGE_TITLES[lang] || PAGE_TITLES.zh;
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

  async function setLang(newLang, opts = {}) {
    const lang = SUPPORTED.includes(newLang) ? newLang : 'zh';
    snapshotStaticChrome();
    if (window.DC && window.DC.state) {
      window.DC.state.lang = lang;
      if (lang !== 'zh') window.DC.state.showEN = false;
    }
    try {
      localStorage.setItem('dc_lang', lang);
    } catch {}

    syncLangSelectors(lang);

    const pack = await loadPack(lang);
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

    if (lang !== 'zh') {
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
