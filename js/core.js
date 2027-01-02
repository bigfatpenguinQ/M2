/* ============================================================================
   Dota 2 Midway of Madness — Shared Core Engine (window.DC)
   dota2midway.site · js/core.js
   ============================================================================ */
(function () {
  'use strict';

  // Exact Dota 2 numeric hero_id <-> Midway hero slug map (31 playable heroes)
  const HERO_ID_TO_SLUG = {
    2: 'axe',
    5: 'crystal_maiden',
    9: 'mirana',
    21: 'windrunner',
    23: 'kunkka',
    25: 'lina',
    35: 'sniper',
    40: 'venomancer',
    50: 'dazzle',
    55: 'dark_seer',
    70: 'ursa',
    71: 'spirit_breaker',
    72: 'gyrocopter',
    74: 'invoker',
    90: 'keeper_of_the_light',
    95: 'troll_warlord',
    98: 'shredder',
    104: 'legion_commander',
    105: 'techies',
    111: 'oracle',
    113: 'arc_warden',
    123: 'hoodwink',
    126: 'void_spirit',
    128: 'snapfire',
    129: 'mars',
    135: 'dawnbreaker',
    136: 'marci',
    138: 'muerta',
    145: 'kez',
    150: 'bex',
    155: 'largo',
  };

  const SLUG_TO_HERO_ID = {};
  Object.keys(HERO_ID_TO_SLUG).forEach((id) => {
    SLUG_TO_HERO_ID[HERO_ID_TO_SLUG[id]] = Number(id);
  });

  // Chinese community nicknames for Spotlight Search & filters
  const HERO_ALIASES = {
    shredder: ['伐木机', '锯子', '飞锯', 'timbersaw'],
    keeper_of_the_light: ['光法', '老头', '白胡子', 'kotl'],
    legion_commander: ['军团', 'lc'],
    kez: ['凯', '鸟人', '武士鸟'],
    venomancer: ['剧毒', 'veno'],
    arc_warden: ['电狗', '守望者', '双狗', 'aw', 'zet'],
    techies: ['炸弹人', '炸弹', '地雷'],
    troll_warlord: ['巨魔', '战将', 'troll'],
    dazzle: ['暗牧', '戴泽', '薄葬'],
    axe: ['斧王', '转转', '红胖'],
    kunkka: ['船长', '水船', 'coco'],
    largo: ['蛤蟆', '青蛙', '吟游诗人', '青蛙哥'],
    hoodwink: ['松鼠', '小松鼠', '森海'],
    crystal_maiden: ['冰女', '水晶', 'cm'],
    ursa: ['拍拍', '拍拍熊', '熊战'],
    sniper: ['火枪', '狙击', '炮台'],
    mars: ['马尔斯', '玛尔斯', '战神'],
    marci: ['马戏', '玛西', '拳女'],
    muerta: ['奶绿', '琼英', '女枪', '死神'],
    snapfire: ['老奶奶', '奶奶', '电炎', '喷火'],
    gyrocopter: ['飞机', '直升机', '炮台', 'gyro'],
    dawnbreaker: ['大锤', '破晓', '锤妹', 'db'],
    invoker: ['卡尔', '祈求', '冰雷火'],
    oracle: ['神谕', '神谕者'],
    mirana: ['白虎', '兔女', '月之女祭司', 'pom'],
    lina: ['火女', '莉娜'],
    void_spirit: ['紫猫', '虚灵', 'vs'],
    spirit_breaker: ['白牛', '裂魂', '裂魂人', 'sb'],
    bex: ['贝格', '小丑狗', '贝格至友'],
    windrunner: ['风行', '风行者', 'wr'],
    dark_seer: ['黑贤', '兔子', 'ds'],
  };

  const ATTR_META = {
    str: { key: 'str', cn: '力量', short: '力', cls: 'attr-str', color: '#ef5350' },
    agi: { key: 'agi', cn: '敏捷', short: '敏', cls: 'attr-agi', color: '#4ade80' },
    int: { key: 'int', cn: '智力', short: '智', cls: 'attr-int', color: '#38bdf8' },
    all: { key: 'all', cn: '全才', short: '全', cls: 'attr-all', color: '#e5c16b' },
  };

  const STAT_LABELS = {
    all: { cn: '全属性', suffix: '' },
    str: { cn: '力量', suffix: '' },
    agi: { cn: '敏捷', suffix: '' },
    int: { cn: '智力', suffix: '' },
    hp: { cn: '生命值', suffix: '' },
    hp_regen: { cn: '生命恢复', suffix: '/s' },
    mana: { cn: '魔法值', suffix: '' },
    mana_regen: { cn: '魔法恢复', suffix: '/s' },
    armor: { cn: '护甲', suffix: '' },
    mr: { cn: '魔法抗性', suffix: '%' },
    dmg: { cn: '攻击力', suffix: '' },
    as: { cn: '攻击速度', suffix: '' },
    ms: { cn: '移动速度', suffix: '' },
    ms_pct: { cn: '移速加成', suffix: '%' },
    evasion: { cn: '闪避', suffix: '%' },
    lifesteal: { cn: '物理吸血', suffix: '%' },
    spell_amp: { cn: '技能增强', suffix: '%' },
    spell_lifesteal: { cn: '技能吸血', suffix: '%' },
    cdr: { cn: '冷却缩减', suffix: '%' },
    primary_stat: { cn: '主属性', suffix: '' },
    primary_stat_universal: { cn: '全才属性', suffix: '' },
  };

  // Comprehensive Dota 2 KV / Item / Ability / Gem Stat Key Localization Map (normalized lowercase)
  const STAT_KEY_MAP = {
    // QA-flagged & Core Item/Ability Keys
    'armor aura': '护甲光环',
    'tornado speed': '龙卷风移速',
    'cyclone duration': '吹风时长',
    'blink range clamp': '闪烁距离',
    'warrior health tooltip': '召唤物生命',
    'warrior health': '召唤物生命',
    'warrior damage tooltip': '召唤物攻击',
    'warrior damage': '召唤物攻击',
    'warrior mana break tooltip': '召唤物削蓝',
    'warrior mana break': '召唤物削蓝',
    'archer damage': '弓手攻击',
    'archer damage tooltip': '弓手攻击',
    'archer health': '弓手生命',
    'archer health tooltip': '弓手生命',
    'silence damage percent': '沉默引爆增伤%',
    'silence duration': '沉默时长',
    'burn dps units': '灼烧秒伤',
    'burn per second': '灼烧秒伤',
    'burn radius': '灼烧范围',
    'burn slow': '灼烧减速',
    'cold slow melee': '近战寒冰减速',
    'cold slow ranged': '远程寒冰减速',
    'cold attack slow melee': '近战寒冰降攻速',
    'cold attack slow ranged': '远程寒冰降攻速',
    'cold duration': '寒冰持续',
    'attacks increase counter': '反击触发攻击次数',
    'leap speed': '跳跃速度',
    'leap acceleration': '跳跃加速度',
    'bonus armor': '护甲',
    'bonus damage': '攻击力',
    'bonus health': '生命值',
    'bonus mana': '魔法值',
    'bonus all stats': '全属性',
    'bonus strength': '力量',
    'bonus agility': '敏捷',
    'bonus intellect': '智力',
    'bonus intelligence': '智力',
    'bonus attack speed': '攻速',
    'bonus movement speed': '移速',
    'bonus movement': '移速',
    'bonus attack range': '攻击距离',
    'bonus agi active': '主动敏捷加成',
    'bonus aoe': '范围加成',
    'bonus chance': '触发概率',
    'bonus chance damage': '触发额外伤害',
    'bonus chance damage illu': '幻象触发伤害',
    'bonus heal': '额外治疗',
    'bonus ms duration': '加速持续',
    'bonus spell resist': '魔抗加成',
    'bonus stat': '属性加成',
    'health regen': '回血',
    'mana regen': '回蓝',
    'magic resistance': '魔抗',
    'spell amp': '技能增强',
    'lifesteal percent': '吸血%',
    'spell lifesteal': '技能吸血',
    'spell lifesteal aura': '技能吸血光环',
    'spell lifesteal while active': '主动技能吸血',
    'cooldown reduction': '冷却缩减',
    'cast range bonus': '施法距离',
    'cast range on enemy': '对敌施法距离',
    'cast range enemy': '对敌施法距离',
    'enemy cast range': '对敌施法距离',
    'aura radius': '光环范围',
    'aura ally bonus armor': '友军护甲光环',
    'aura attack speed': '攻速光环',
    'aura magic resistance': '魔抗光环',
    'aura health regen': '回血光环',
    'aura movement speed': '移速光环',
    'aura negative armor': '减甲光环',
    'aura spell vulnerability': '法术易伤光环',
    'damage aura': '攻击力光环',
    'lifesteal aura': '吸血光环',
    'lifesteal creeps tooltip': '小兵吸血',
    'mana regen aura': '回蓝光环',
    'damage': '伤害',
    'duration': '持续时间',
    'duration ally': '友军持续',
    'radius': '范围',
    'range': '距离',
    'move slow': '移速减缓',
    'attack slow': '攻速降低',
    'shield': '护盾值',
    'heal': '治疗量',
    'heal amount': '治疗量',
    'heal radius': '治疗范围',
    'absorb amount': '伤害吸收',
    'active damage': '主动伤害',
    'active health steal': '主动吸取生命',
    'active mres reduction': '主动降魔抗',
    'active radius': '主动范围',
    'base proc dmg': '基础触发伤害',
    'blast damage': '冲击伤害',
    'blast damage base': '冲击基础伤害',
    'blast debuff duration': '冲击减益时长',
    'blast enemy move slow': '冲击移速减缓',
    'blast movement speed': '冲击移速',
    'blast radius': '冲击范围',
    'blast speed': '冲击速度',
    'blast stat multiplier': '冲击属性倍率',
    'blast width end': '冲击末端宽度',
    'blast width initial': '冲击初始宽度',
    'buff duration': '增益时长',
    'building damage pct': '建筑伤害%',
    'chain chance': '闪电链概率',
    'chain damage': '闪电链伤害',
    'chain leap radius': '闪电链弹跳范围',
    'chain targets': '闪电链目标数',
    'cleave damage': '分裂伤害',
    'cleave damage percent creep': '小兵分裂%',
    'cleave distance': '分裂距离',
    'cleave ending width': '分裂末端宽度',
    'cleave starting width': '分裂起始宽度',
    'consume attack speed': '吞噬攻速',
    'consume night vision': '吞噬夜间视野',
    'count': '数量',
    'damage base': '基础伤害',
    'damage pct instant': '瞬时伤害%',
    'damage pct over time': '持续伤害%',
    'debuff radius': '减益范围',
    'endurance attack speed': '耐力攻速',
    'endurance move speed': '耐力移速',
    'enemy length': '对敌距离',
    'haste': '极速',
    'haste duration': '极速时长',
    'health steal': '生命窃取',
    'image duration': '幻象时长',
    'number of images': '幻象数量',
    'increased magic damage': '魔法增伤',
    'illusion effectiveness': '幻象继承效率',
    'illusion multiplier pct': '幻象倍率%',
    'impact damage units': '撞击伤害',
    'invuln duration': '无敌时长',
    'mana amount': '魔法量',
    'mana gain': '魔法获取',
    'max attacks': '最大攻击次数',
    'max distance': '最大距离',
    'min distance': '最小距离',
    'movement speed percent bonus melee': '近战移速加成%',
    'movespeed steal pct': '移速窃取%',
    'passive debuff duration': '被动减益时长',
    'phase duration': '相位时长',
    'poison base damage': '毒素基础伤害',
    'poison duration': '毒素时长',
    'proc chance': '触发概率',
    'proc damage creeps': '小兵触发伤害',
    'proc damage heroes': '英雄触发伤害',
    'proc dmg pct': '触发伤害%',
    'projectile speed': '弹道速度',
    'pull duration': '牵引时长',
    'quell melee damage': '近战补刀伤害',
    'quell ranged damage': '远程补刀伤害',
    'range duration': '距离增益时长',
    'reduction duration': '削弱时长',
    'replenish amount': '恢复量',
    'replenish health': '生命恢复',
    'replenish mana': '魔法恢复',
    'replenish radius': '恢复范围',
    'resist debuff duration': '降抗时长',
    'static chance': '静电触发率',
    'static damage': '静电伤害',
    'static duration': '静电时长',
    'static release radius': '静电释放范围',
    'static primary radius': '静电主范围',
    'static seconary radius': '静电次范围',
    'static secondary radius': '静电次范围',
    'static strikes': '静电触发次数',
    'secondary target angle': '次目标角度',
    'secondary target range bonus': '次目标额外距离',
    'spell reduce': '技能降伤',
    'stack duration': '叠层时长',
    'tooltip drop damage': '坠落伤害',
    'travel damage radius': '途径伤害范围',
    'unholy rage duration': '邪力狂暴时长',
    'unholy bonus armor': '邪力护甲',
    'unholy bonus damage': '邪力攻击力',
    'unholy bonus slow resistance': '邪力减速抗性',
    'unholy bonus strength': '邪力力量',
    'unholy lifesteal percent': '邪力吸血%',
    'upgrade day vision': '升级日间视野',
    'upgraded cleave bonus': '升级分裂加成',
    'upgraded damage bonus': '升级伤害加成',
    'attack damage': '攻击力',
    'attack speed': '攻速',
    'attack range': '攻击距离',
    'move speed': '移速',
    'movement speed': '移速',
    'cast range': '施法距离',
    'stun duration': '眩晕时长',
    'slow duration': '减速时长',
    'root duration': '缠绕时长',
    'channel time': '持续施法',
    'cooldown': '冷却时间',
    'mana cost': '魔法消耗',
    'crit chance': '暴击率',
    'crit mult': '暴击倍率',
    'evasion': '闪避',
    'status resistance': '状态抗性',
    'slow resistance': '减速抗性',
    'armor reduction': '护甲降低',
    'magic resistance reduction': '魔抗降低',
    'damage per second': '每秒伤害',
    'dps': '秒伤',
    // Additional exact Valve ability/relic/item stat keys (0 English leaks in ZH!)
    'abilities on cooldown': '冷却中技能数',
    'acquire radius': '索敌范围',
    'activation delay': '激活延迟',
    'aftershock range': '余震范围',
    'air time': '滞空时间',
    'ally hero portals': '友军传送门',
    'attach detect radius': '附着检测范围',
    'back angle': '背面判定角度',
    'bat time': '基础攻击间隔',
    'battle burst duration': '战意爆发时长',
    'body distance': '本体距离',
    'body speed': '本体速度',
    'body width': '本体宽度',
    'bonus accuracy': '必中概率',
    'bounds radius': '边界范围',
    'captain hit radius': '队长命中范围',
    'captain revenant count': '队长亡魂数',
    'casts per drop': '每次掉落施法数',
    'charge think interval': '充能检测间隔',
    'confusion attack range bonus': '混乱攻击距离加成',
    'confusion attack range min': '混乱最小攻击距离',
    'confusion fake self attack lifetime': '混乱假自攻时长',
    'confusion force attack buffer': '混乱强制攻击缓冲',
    'confusion movement speed pct': '混乱移速%',
    'cub forward offset': '幼熊前移距离',
    'cub spacing': '幼熊间距',
    'curiosity attack damage': '好奇心攻击力',
    'curiosity duration': '好奇心时长',
    'curiosity radius': '好奇心范围',
    'damage reset interval': '伤害重置间隔',
    'dive radius': '俯冲范围',
    'dive root duration': '俯冲缠绕时长',
    'drop delay': '坠落延迟',
    'drop knockback distance': '坠落击退距离',
    'drop knockback duration': '坠落击退时长',
    'drop radius': '坠落范围',
    'effect radius': '效果范围',
    'egg duration': '彩蛋时长',
    'explode on expire': '到期自爆',
    'explosion radius': '爆炸范围',
    'fireball speed': '火球速度',
    'fireball width': '火球宽度',
    'fish model scale': '鱼形态体型倍率',
    'fly height': '飞行高度',
    'flying movement': '飞行移动',
    'follow distance': '跟随距离',
    'frenzy helix interval': '狂乱反击间隔',
    'global aura': '全图光环',
    'global cast range': '全图施法距离',
    'golem duration': '地狱火时长',
    'golem gold bounty': '地狱火赏金',
    'golem movement speed': '地狱火移速',
    'grace period': '宽限时间',
    'ground duration pct': '地面持续%',
    'hawk base attack interval': '战鹰基础攻击间隔',
    'hawk base magic resist': '战鹰基础魔抗',
    'hawk base max health': '战鹰基础生命',
    'hawk spawn interval': '战鹰召唤间隔',
    'health bar offset': '血条偏移',
    'health bar offset per stack': '每层血条偏移',
    'health loss window': '失血统计窗口',
    'ice wall slow pct': '冰墙减速%',
    'icicle speed': '冰锥速度',
    'icicle width': '冰锥宽度',
    'illusion damage in pct': '幻象承伤%',
    'image slash delay': '残影斩击延迟',
    'immolation tick interval': '献祭每跳间隔',
    'incoming damage multiplier': '承受伤害倍率',
    'katana bleed duration': '长刀流血时长',
    'katana distance': '长刀距离',
    'kick air height': '踢飞高度',
    'kick push length': '踢飞击退距离',
    'land distance': '着陆距离',
    'landing time': '着陆时间',
    'latch distance': '钩锁距离',
    'latch speed': '钩锁速度',
    'launch duration': '发射时长',
    'launch height': '发射高度',
    'launch interval': '发射间隔',
    'lifesteal from creeps': '小兵吸血',
    'long travel time': '长途飞行时间',
    'max live bombs': '场上炸弹上限',
    'max mines': '地雷上限',
    'max model scale': '最大体型倍率',
    'max model scale pct': '最大体型%',
    'max model scale strength': '最大体型力量',
    'max retarget attempts': '最大重寻目标次数',
    'max skeletons': '骷髅上限',
    'max step distance': '单步最大距离',
    'max step per think': '单帧步进上限',
    'meteor burn duration': '陨石灼烧时长',
    'min movespeed override': '最低移速保底',
    'missile range': '飞弹距离',
    'missile speed': '飞弹速度',
    'missile target range': '飞弹目标距离',
    'missile width': '飞弹宽度',
    'model scale': '体型倍率',
    'movement burst duration': '爆发移速时长',
    'orbit radius': '环绕范围',
    'orbit speed': '环绕速度',
    'particle reference width': '特效参考宽度',
    'particle scale pct': '特效缩放%',
    'pass hit cooldown': '穿过命中冷却',
    'path radius': '路径范围',
    'pickup sound volume': '拾取音效音量',
    'post swiftslash invulnerability duration': '迅疾闪后无敌时长',
    'punch air height': '击飞高度',
    'quill max damage': '刺针最大伤害',
    'quill radius': '刺针范围',
    'quill stack duration': '刺针叠层时长',
    'radial count': '放射数量',
    'radius explosion': '爆炸范围',
    'revenant height': '亡魂高度',
    'revenant think interval': '亡魂检测间隔',
    'ricochet radius end': '弹跳末端范围',
    'roaming radius': '游荡范围',
    'roaming seconds per rotation': '游荡旋转周期',
    'rotation time': '旋转时间',
    'scepter bonus levels': '神杖额外等级',
    'search interval': '搜寻间隔',
    'sidegunner radius': '侧翼机枪范围',
    'skeleton acquire radius': '骷髅索敌范围',
    'skeleton follow distance': '骷髅跟随距离',
    'slow resistance burst duration': '减速抗性爆发时长',
    'soldier offset': '士兵偏移距离',
    'song radius': '歌声范围',
    'spin duration': '旋转时长',
    'spread speed': '扩散速度',
    'str to int': '力量转智力',
    'sun strike burn duration': '阳炎冲击灼烧时长',
    'sun strike damage pct': '阳炎冲击伤害%',
    'swiftslash attack rate multiplier': '迅疾闪攻速倍率',
    'swiftslash radius': '迅疾闪范围',
    'takeoff time': '起飞时间',
    'taunted attack counter': '嘲讽反击计数',
    'teleport distance': '传送距离',
    'tidebringer charges': '潮汐使者充能',
    'torrent distance': '洪流距离',
    'torrent storm interval': '洪流风暴间隔',
    'torrent storm radius': '洪流风暴范围',
    'travel speed': '飞行速度',
    'tree impact speed divisor': '撞树减速系数',
    'trigger casts': '触发施法次数',
    'trigger window': '触发窗口期',
    'trooper base damage': '小兵基础攻击',
    'trooper base damage multiplier': '小兵基础攻击倍率',
    'trooper movement speed': '小兵移速',
    'trooper think interval': '小兵检测间隔',
    'turn rate max': '最大转身速率',
    'turn rate min': '最小转身速率',
    'turn rate slow pct': '转身减速%',
    'turret hp': '炮台生命',
    'turret placement radius': '炮台部署范围',
    'venom duration': '剧毒时长',
    'visual duration': '视觉时长',
    'vuln duration': '易伤时长',
    'whirl height': '旋风高度',
    'whirl rotation time': '旋风旋转时间',
    'whirlwind pct tooltip': '旋风%',
    'zombie health': '僵尸生命',
    'zombie search radius': '僵尸索敌范围',
    'engorge damage': '吞噬伤害',
    'max throw duration': '最大投掷时长',
    // Additional exact Valve hero ability stat keys (eliminates CN/EN mixed fallback gibberish)
    'abilitycastpoint': '施法前摇',
    'affects allies': '作用于友军',
    'affects enemies': '作用于敌军',
    'air duration': '滞空时长',
    'air height': '滞空高度',
    'ally factor': '友军系数',
    'angle per ring portal': '每环传送门角度',
    'anim delay': '动画延迟',
    'animation rate': '动画速率',
    'arrow max stunrange': '月神之箭最大眩晕距离',
    'arrow range': '月神之箭距离',
    'arrow speed': '月神之箭速度',
    'arrow vision': '月神之箭视野',
    'arrow width': '月神之箭宽度',
    'attack factor': '攻击系数',
    'attack radius': '攻击范围',
    'attack speed interval': '攻速间隔',
    'attacks increase counter': '攻击增加计数',
    'aura fade time': '光环消散时间',
    'axe movement speed': '飞斧移速',
    'axe speed': '飞斧速度',
    'axe width': '飞斧宽度',
    'barrage duration': '弹幕时长',
    'base attack time': '基础攻击间隔',
    'blast speed': '冲击波速度',
    'blast width end': '冲击波末端宽度',
    'blast width initial': '冲击波起始宽度',
    'blind duration': '致盲时长',
    'bodyguard attack range buffer': '保镖攻击距离缓冲',
    'bolt speed': '飞弹速度',
    'bonus damage distance': '额外伤害距离',
    'bounce range': '弹跳距离',
    'bounty xp': '经验赏金',
    'break range': '拉断距离',
    'buff duration': '增益时长',
    'cannot be dispelled': '不可驱散',
    'chain radius': '锁链范围',
    'cleave attacks': '分裂攻击次数',
    'cleave ending width': '分裂末端宽度',
    'cleave starting width': '分裂起始宽度',
    'collect distance': '收集距离',
    'cooldown reduction on kill': '击杀减冷却',
    'cooldown reduction per orb': '每颗法球减冷却',
    'courier speed': '信使移速',
    'creep lifesteal reduction pct': '对小兵吸血衰减%',
    'creep multiplier': '小兵倍率',
    'damage delay': '伤害延迟',
    'damage duration': '伤害持续时长',
    'damage interval': '伤害间隔',
    'damage modifier': '伤害修正',
    'damage threshold': '伤害阈值',
    'destination fx radius': '落点特效范围',
    'double target': '双目标',
    'dragon slave distance': '龙破斩距离',
    'dragon slave speed': '龙破斩速度',
    'duration reduction': '时长缩减',
    'enabled': '启用',
    'end distance': '末端距离',
    'end radius': '末端范围',
    'evasion multiplier': '闪避倍率',
    'explosion delay': '爆炸延迟',
    'explosion radius': '爆炸范围',
    'fail stun duration': '未命中眩晕时长',
    'first ability level': '一技能等级',
    'first ring distance offset': '首环距离偏移',
    'focusfire fire on the move': '集中火力移动射击',
    'follow distance': '跟随距离',
    'fow duration': '视野持续时长',
    'fow range': '视野范围',
    'frostbite radius': '冰封禁制范围',
    'fx halo height': '光环特效高度',
    'ghostship speed': '幽灵船速度',
    'gold bonus pct': '额外金币%',
    'gold bounty pct': '金币赏金%',
    'has debuff': '附带减益',
    'heal amplification': '治疗增强',
    'high damage speech threshold': '高伤语音阈值',
    'hit count': '命中次数',
    'hit radius': '命中范围',
    'hits to kill': '击杀所需命中次数',
    'hop duration': '跳跃时长',
    'hop height': '跳跃高度',
    'horror split range max': '恐惧分裂最大距离',
    'horror split range min': '恐惧分裂最小距离',
    'images do damage percent': '幻象造成伤害%',
    'images take damage percent': '幻象承受伤害%',
    'increase rate': '增长速率',
    'initial travel speed': '初始飞行速度',
    'int bonus pct': '智力加成%',
    'intelligence per speed': '每点移速需智力',
    'jump duration': '跳跃时长',
    'jump height': '跳跃高度',
    'katana distance': '武士刀距离',
    'knockback enemy angle variance': '击退角度偏差',
    'knockback height': '击退高度',
    'knockback reduction': '击退减免',
    'land distance': '着陆距离',
    'landing gesture duration': '着陆动作时长',
    'landing radius': '着陆范围',
    'leap acceleration': '跳跃加速度',
    'leap bonus duration': '跳跃增益时长',
    'leap speed': '跳跃速度',
    'lifesteal from creeps': '对小兵吸血',
    'madness': '狂热',
    'mana leak pct': '法力流失%',
    'max channel time': '最大持续施法时间',
    'max damage time': '最大伤害时间',
    'max distance': '最大距离',
    'max distance break': '最大拉断距离',
    'max hits per unit': '单目标最大命中次数',
    'max leash distance': '最大束缚距离',
    'max partner penalty': '最大队友惩罚',
    'max range': '最大距离',
    'max spread targets': '最大扩散目标数',
    'max target distance': '最大目标距离',
    'max velocity': '最大速率',
    'min lob travel time': '最短抛射时间',
    'min range': '最小距离',
    'min target distance': '最小目标距离',
    'min travel distance': '最短飞行距离',
    'miss rate': '落空概率',
    'modelscale': '模型缩放',
    'movement per vision': '每视野移速',
    'no cc effect pct': '免疫控制效果%',
    'off duration': '关闭时长',
    'on count': '开启次数',
    'on duration': '开启时长',
    'outer damage': '外圈伤害',
    'pierce hero damage reduction pct': '穿透英雄减伤%',
    'pierce units': '穿透单位数',
    'poison sting potency': '剧毒刺威力',
    'pop damage delay': '引爆伤害延迟',
    'portals per ring': '每环传送门数',
    'pre flight time': '起飞前摇',
    'pre land anim time': '着陆前摇',
    'priortize creep heroes': '优先英雄级单位',
    'process procs': '触发攻击特效',
    'projectile radius': '弹道半径',
    'projectile speed': '弹道速度',
    'projectile travel time': '弹道飞行时间',
    'projectile vision': '弹道视野',
    'projectile width': '弹道宽度',
    'projectile width start': '弹道起始宽度',
    'proximity bonus factor': '近距离加成系数',
    'proximity bonus radius': '近距离加成范围',
    'proximity threshold': '近距离阈值',
    'pull all in radius': '全体牵引范围',
    'pull angle': '牵引角度',
    'pull duration': '牵引时长',
    'pull offset': '牵引偏移',
    'pulse debuff duration': '脉冲减益时长',
    'pulse interval': '脉冲间隔',
    'purifying flames damage reduction pct': '涤罪之焰减伤%',
    'radius tree': '树木范围',
    'redirect chance': '转移概率',
    'replica damage incoming': '复制体承受伤害',
    'replica scale': '复制体体型倍率',
    'rhythm grace period': '节奏宽容期',
    'ricochet distance multiplier': '弹射距离倍率',
    'rocket interval': '火箭间隔',
    'rum factor': '朗姆酒系数',
    'rune pull max speed as multiplier of pull strength': '符文牵引最大速度倍率',
    'scepter heal pct': '神杖治疗%',
    'second ability level': '二技能等级',
    'secondary projectile time max': '次级弹道最大时间',
    'secondary projectile time min': '次级弹道最小时间',
    'self bonus': '自身加成',
    'shackle angle': '束缚角度',
    'shackle distance': '束缚距离',
    'smoothness': '平滑度',
    'song cost reduction per stack': '每层歌声耗蓝降低',
    'soul return min speed': '灵魂返回最低速度',
    'soul return time': '灵魂返回时间',
    'spear distance from wall': '战矛距墙距离',
    'spear speed': '战矛速度',
    'spear vision': '战矛视野',
    'speed initial': '初始速度',
    'stacks per captain hit': '每次队长命中叠层',
    'stacks per hero attack': '每次英雄攻击叠层',
    'start radius': '起始范围',
    'stomp interval': '践踏间隔',
    'strike interval': '打击间隔',
    'target search bonus range': '索敌额外范围',
    'tentacle health': '触手生命',
    'third ability level': '三技能等级',
    'tick rate': '触发频率',
    'time between flurries': '连击间隔',
    'transform duration': '变身时长',
    'unfocused cancel initial cooldown': '失焦取消初始冷却',
    'view restrict': '视野限制',
    'visual height': '视觉高度',
    'visualzdelta': '视觉高度偏移',
    'ward damage spread': '守卫伤害扩散',
    'ward model scale': '守卫模型缩放',
    'whirling tick': '旋风每跳间隔',
    'width': '宽度',
    'zchangespeed': '高度变化速度',
  };

  const STAT_TOKEN_MAP = {
    bonus: '',
    tooltip: '',
    units: '',
    pct: '%',
    percent: '%',
    percentage: '%',
    armor: '护甲',
    damage: '伤害',
    dmg: '伤害',
    dps: '秒伤',
    health: '生命',
    hp: '生命',
    mana: '魔法',
    mp: '魔法',
    regen: '恢复',
    aura: '光环',
    duration: '时长',
    time: '时间',
    interval: '间隔',
    delay: '延迟',
    radius: '范围',
    range: '距离',
    distance: '距离',
    width: '宽度',
    height: '高度',
    angle: '角度',
    speed: '速度',
    acceleration: '加速度',
    ms: '移速',
    movespeed: '移速',
    movement: '移速',
    move: '移动',
    attack: '攻击',
    attacks: '攻击',
    cast: '施法',
    cooldown: '冷却',
    cd: '冷却',
    reduction: '降低',
    reduce: '降低',
    slow: '减速',
    stun: '眩晕',
    silence: '沉默',
    root: '缠绕',
    fear: '恐惧',
    taunt: '嘲讽',
    disarm: '缴械',
    hex: '妖术',
    blind: '致盲',
    burn: '灼烧',
    cold: '寒冰',
    frost: '霜冻',
    poison: '毒素',
    bleed: '流血',
    shield: '护盾',
    barrier: '护盾',
    absorb: '吸收',
    heal: '治疗',
    healing: '治疗',
    lifesteal: '吸血',
    spell: '技能',
    magic: '魔法',
    magical: '魔法',
    physical: '物理',
    pure: '纯粹',
    resist: '抗性',
    resistance: '抗性',
    mres: '魔抗',
    amp: '增强',
    amplification: '增强',
    evasion: '闪避',
    crit: '暴击',
    critical: '暴击',
    cleave: '分裂',
    splash: '溅射',
    bounce: '弹跳',
    bounces: '弹跳',
    chain: '连锁',
    chance: '概率',
    proc: '触发',
    max: '最大',
    min: '最小',
    base: '基础',
    extra: '额外',
    total: '总',
    per: '每',
    sec: '秒',
    stack: '叠层',
    stacks: '叠层',
    charge: '充能',
    charges: '充能',
    count: '次数',
    counter: '计数',
    targets: '目标数',
    target: '目标',
    ally: '友军',
    allies: '友军',
    enemy: '敌方',
    enemies: '敌方',
    hero: '英雄',
    heroes: '英雄',
    creep: '小兵',
    creeps: '小兵',
    illusion: '幻象',
    illu: '幻象',
    melee: '近战',
    ranged: '远程',
    active: '主动',
    passive: '被动',
    toggle: '切换',
    buff: '增益',
    debuff: '减益',
    vision: '视野',
    day: '日间',
    night: '夜间',
    str: '力量',
    strength: '力量',
    agi: '敏捷',
    agility: '敏捷',
    int: '智力',
    intellect: '智力',
    intelligence: '智力',
    stat: '属性',
    stats: '属性',
    all: '全',
    primary: '主',
    leap: '跳跃',
    jump: '跳跃',
    blink: '闪烁',
    dash: '冲刺',
    push: '击退',
    knockback: '击退',
    pull: '拉扯',
    tornado: '龙卷风',
    cyclone: '吹风',
    blast: '冲击',
    wave: '波',
    beam: '光束',
    bolt: '飞弹',
    arrow: '箭矢',
    projectile: '弹道',
    projectile_speed: '弹道速度',
    aoe: '范围',
    steal: '窃取',
    drain: '吸取',
    break: '削弱',
    multiplier: '倍率',
    mult: '倍率',
    factor: '系数',
    scale: '倍率',
    scaling: '成长',
    level: '等级',
    kill: '击杀',
    hit: '命中',
    hits: '命中次数',
    strike: '打击',
    strikes: '次数',
    invuln: '无敌',
    linger: '残留',
    fade: '渐隐',
    tick: '每跳',
    regen_pct: '恢复%',
    threshold: '阈值',
    limit: '上限',
    cap: '上限',
    clamp: '上限',
    increase: '提升',
    decrease: '降低',
    gain: '获取',
    cost: '消耗',
    gold: '金币',
    xp: '经验',
    bounty: '赏金',
    warrior: '召唤物',
    archer: '弓手',
    summon: '召唤物',
    clone: '分身',
    clones: '分身',
    ward: '守卫',
    trap: '陷阱',
    mine: '地雷',
    spirit: '灵体',
    shard: '魔晶',
    scepter: '神杖',
    start: '起始',
    starting: '起始',
    end: '末端',
    ending: '末端',
    initial: '初始',
    final: '最终',
    secondary: '次级',
    seconary: '次级',
    self: '自身',
    stunrange: '眩晕距离',
    attack_speed: '攻速',
  };

  const VALID_VIEWS = new Set([
    'home',
    'meta',
    'heroes',
    'builder',
    'leaderboard',
    'pro',
    'player',
    'overlay',
    'comp',
    'lfg',
    'tools',
    'boss',
    'upgrades',
    'catalog',
    'updates',
  ]);

  const STORAGE_KEYS = {
    showEN: 'dc_show_en_v3',
    favorites: 'dc_favorites_v3',
    cogNodes: 'dc_cog_nodes_v3',
    selectedHero: 'dc_selected_hero_v3',
    builderState: 'dc_builder_state_v3',
  };

  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeJSON(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {
      // Ignore private mode / quota errors
    }
  }

  // ==========================================================================
  // Public Namespace: window.DC
  // ==========================================================================
  // Route production /api/* and /opendota/* directly through Cloudflare Custom Domain
  // api.dota2midway.site (zero EdgeOne Edge Function quota, direct Mainland China access,
  // 10M/mo Workers Paid allowance), with automatic fallback to workers.dev / OpenDota.
  const IS_EDGEONE_PROD =
    typeof window !== 'undefined' &&
    window.location &&
    /(^|\.)dota2midway\.site$/i.test(window.location.hostname);
  const API_CUSTOM = 'https://api.dota2midway.site';
  const API_FALLBACK = 'https://midway-leaderboard-api.cuteyouu.workers.dev';
  const OPENDOTA_CUSTOM = 'https://api.dota2midway.site/opendota';
  const OPENDOTA_FALLBACK = 'https://api.opendota.com/api';

  const DC = {
    API_BASE: IS_EDGEONE_PROD ? API_CUSTOM : API_FALLBACK,
    API_FALLBACK,
    OPENDOTA_BASE: IS_EDGEONE_PROD ? OPENDOTA_CUSTOM : OPENDOTA_FALLBACK,
    OPENDOTA_FALLBACK,
    CATALOG_URL: 'catalog.json?v=479',
    ITEM_ICON_VER: '417',
    PRO_PLAYERS_URL: 'data/pro_players.json?v=377',
    proList: [],
    proById: {},
    proMeta: null,
    proLb: null,
    proLbStatus: 'idle',

    HERO_ID_TO_SLUG,
    SLUG_TO_HERO_ID,
    HERO_ALIASES,
    ATTR_META,
    STAT_LABELS,
    VALID_VIEWS,

    // Live Data Stores
    data: null,
    meta: null,
    updates: null,
    metaStatus: 'loading',
    updatesStatus: 'loading',
    bootReady: false,

    // Persistent & Ephemeral UI State
    state: {
      route: 'home',
      params: {},
      showEN: readJSON(STORAGE_KEYS.showEN, false) === true,
      favorites: readJSON(STORAGE_KEYS.favorites, []),
      cogNodes: readJSON(STORAGE_KEYS.cogNodes, []),
      selectedHero: readJSON(STORAGE_KEYS.selectedHero, 'axe') || 'axe',
      builderState: readJSON(STORAGE_KEYS.builderState, null),
    },

    // Pre-built Lookup Indexes
    heroBySlug: {},
    heroById: {},
    itemById: {},
    entryById: {},
    entriesByCategory: {},
    bossById: {},
    abilityById: {},
    npcById: {},
    toolById: {},
    blessingById: {},
    heroMetaBySlug: {},

    // Private Caches & View Registry
    _views: {},
    _socketCache: {},
    _searchIndex: [],
    _activeTipTarget: null,
    _spotlightIdx: 0,
    _spotlightFilter: 'all',
    _spotlightMatches: [],
    _lastRouteKey: '',

    // ------------------------------------------------------------------------
    // State Persistence
    // ------------------------------------------------------------------------
    saveState() {
      writeJSON(STORAGE_KEYS.showEN, Boolean(DC.state.showEN));
      writeJSON(STORAGE_KEYS.favorites, Array.isArray(DC.state.favorites) ? DC.state.favorites : []);
      writeJSON(STORAGE_KEYS.cogNodes, Array.isArray(DC.state.cogNodes) ? DC.state.cogNodes : []);
      writeJSON(STORAGE_KEYS.selectedHero, DC.state.selectedHero || 'axe');
      if (DC.state.builderState !== null) {
        writeJSON(STORAGE_KEYS.builderState, DC.state.builderState);
      }
    },

    toggleFavorite(key) {
      if (!key) return false;
      const list = Array.isArray(DC.state.favorites) ? DC.state.favorites : [];
      const idx = list.indexOf(key);
      let added = false;
      if (idx >= 0) {
        list.splice(idx, 1);
      } else {
        list.push(key);
        added = true;
      }
      DC.state.favorites = list;
      DC.saveState();
      return added;
    },

    isFavorite(key) {
      return Array.isArray(DC.state.favorites) && DC.state.favorites.includes(key);
    },

    // ------------------------------------------------------------------------
    // Formatting, Escaping & Bilingual Helpers
    // ------------------------------------------------------------------------
    esc(str) {
      if (str === null || str === undefined) return '';
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    },

    cleanName(str) {
      if (str === null || str === undefined) return '';
      let s = String(str)
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'");
      s = s.replace(/<\s*blank\s*>/gi, '匿名玩家').trim();
      return s;
    },

    fmtNum(n, digits = 0) {
      if (n === null || n === undefined || n === '' || Number.isNaN(Number(n))) return '—';
      const num = Number(n);
      const locale = (DC.state && DC.state.lang && DC.state.lang !== 'zh') ? 'en-US' : 'zh-CN';
      return num.toLocaleString(locale, {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      });
    },

    fmtCompact(n) {
      if (n === null || n === undefined || Number.isNaN(Number(n))) return '—';
      const num = Number(n);
      const abs = Math.abs(num);
      const isNonZh = Boolean(DC.state && DC.state.lang && DC.state.lang !== 'zh');
      if (isNonZh) {
        if (abs >= 1e6) return (num / 1e6).toFixed(2) + 'M';
        if (abs >= 1e3) return (num / 1e3).toFixed(1) + 'K';
        return DC.fmtNum(num);
      }
      if (abs >= 1e8) return (num / 1e8).toFixed(2) + '亿';
      if (abs >= 1e4) return (num / 1e4).toFixed(1) + '万';
      return DC.fmtNum(num);
    },

    fmtTime(sec) {
      if (sec === null || sec === undefined || Number.isNaN(Number(sec)) || Number(sec) < 0) return '—';
      const total = Math.floor(Number(sec));
      const h = Math.floor(total / 3600);
      const m = Math.floor((total % 3600) / 60);
      const s = total % 60;
      const pad = (v) => String(v).padStart(2, '0');
      return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
    },

    fmtPct(n, digits = 1) {
      if (n === null || n === undefined || n === '' || !Number.isFinite(Number(n))) return '—';
      return `${Number(n).toFixed(digits)}%`;
    },

    fmtCleanVal(val) {
      if (val === null || val === undefined) return '';
      if (typeof val === 'number') {
        if (!Number.isFinite(val)) return String(val);
        return Number(val.toFixed(4)).toString();
      }
      return String(val).replace(/(^|[^.\d])(-?\d+)\.(\d+)(?![.\d])/g, (match, prefix, intPart, decPart) => {
        const trimmed = decPart.replace(/0+$/, '');
        return `${prefix}${trimmed ? `${intPart}.${trimmed}` : intPart}`;
      });
    },

    localizeStatKey(raw) {
      if (raw === null || raw === undefined) return '';
      const original = String(raw).trim();
      if (!original) return '';
      // Preserve strings that are already localized in Chinese (translate cleanly for non-zh)
      if (/[\u4e00-\u9fff]/.test(original)) {
        if (DC.state && DC.state.lang && DC.state.lang !== 'zh' && window.DC_I18N && typeof window.DC_I18N.translateText === 'function') {
          return window.DC_I18N.translateText(original);
        }
        return original.replace(/Attack Damage/gi, '攻击力');
      }
      // For non-Chinese languages, keep clean human-readable English stat keys directly
      if (DC.state && DC.state.lang && DC.state.lang !== 'zh') {
        const cleanEn = original
          .replace(/([a-z])([A-Z])/g, '$1 $2')
          .replace(/[_\-]+/g, ' ')
          .replace(/\s+(tooltip|units|value|val)$/i, '')
          .replace(/\bpct\b/gi, '%')
          .replace(/\s+/g, ' ')
          .trim();
        return cleanEn.replace(/\b[a-z]/g, (ch) => ch.toUpperCase());
      }
      const norm = original
        .replace(/([a-z])([A-Z])/g, '$1 $2')
        .replace(/[_\-]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .toLowerCase();
      if (STAT_KEY_MAP[norm]) return STAT_KEY_MAP[norm];
      // Also check without trailing "tooltip" / "units" / "pct"
      const stripped = norm.replace(/\s+(tooltip|units|value|val)$/, '').trim();
      if (STAT_KEY_MAP[stripped]) return STAT_KEY_MAP[stripped];
      if (STAT_LABELS[norm.replace(/\s+/g, '_')]) return STAT_LABELS[norm.replace(/\s+/g, '_')].cn;

      // Fallback word-token translation: only accept when ALL tokens map cleanly (prevents CN/EN gibberish)
      const tokens = norm.split(' ').filter(Boolean);
      const translated = [];
      let unmatched = 0;
      tokens.forEach((tok) => {
        if (Object.prototype.hasOwnProperty.call(STAT_TOKEN_MAP, tok)) {
          const mapped = STAT_TOKEN_MAP[tok];
          if (mapped && translated[translated.length - 1] !== mapped) {
            translated.push(mapped);
          }
        } else {
          unmatched += 1;
        }
      });
      if (unmatched === 0 && translated.length) {
        // Put '%' at the end if present
        const hasPct = translated.includes('%');
        const body = translated.filter((t) => t !== '%').join('');
        return hasPct ? `${body}%` : body;
      }
      return original
        .replace(/([a-z])([A-Z])/g, '$1 $2')
        .replace(/[_\-]+/g, ' ')
        .replace(/\s+(tooltip|units|value|val)$/i, '')
        .replace(/\bpct\b/gi, '%')
        .replace(/\s+/g, ' ')
        .trim()
        .replace(/\b[a-z]/g, (ch) => ch.toUpperCase());
    },

    bindImeInput(el, handler) {
      if (!el || typeof handler !== 'function') return;
      let composing = false;
      el.addEventListener('compositionstart', () => { composing = true; });
      el.addEventListener('compositionend', (e) => {
        composing = false;
        handler(e);
      });
      el.addEventListener('input', (e) => {
        if (composing || (e && e.isComposing)) return;
        handler(e);
      });
    },

    calcBossStatsAtDiff(boss, diffN) {
      const er = (DC.data && DC.data.economy_rules) || {};
      const ascCfg = er.ascension_scaling || {};
      const normPctVal = (v, cap = 100) => {
        const n = Number(v || 0);
        if (!Number.isFinite(n)) return 0;
        return n > cap ? n / 100 : n;
      };
      const d = Math.max(1, Number(diffN || 1));
      const asc = d - 1;
      const knee = Number(ascCfg.reduced_scaling_start_level || 5);
      const redStart = Math.max(0, knee - 1); // Diff 6+ (asc >= 5) enters reduced 1/3 scaling
      const redFactor = Number(ascCfg.reduced_scaling_factor || (1 / 3));
      const hpPct = normPctVal(ascCfg.health_per_level_pct, 100) || 9;
      const dmgPct = normPctVal(ascCfg.damage_per_level_pct, 100) || 6;

      // Verified against Diff 5 / 7 / 19 / 41 / 44 / 50 real .dem replays (±2 HP, ±0.0 ARM, ±0.0% MR):
      // Bosses only receive the reduced ascension modifier from Diff 6+ (redAsc * 3% HP),
      // while Cosmic Roshan / regular enemies receive the full curve (4 + redAsc/3).
      const isHazard = boss.tier === 'hazard' || boss.id === 'cosmic_roshan';
      const isP1 = boss.id === 'cogliacci';
      const isP2 = boss.id === 'cogliacci_transformed';
      const redAsc = Math.max(0, asc - redStart);
      const effAsc = isHazard ? (asc <= redStart ? asc : redStart + redAsc * redFactor) : (redAsc * redFactor);
      const baseMult = (isP1 && d >= 4) ? 0.6 : 1.0;
      const hpMult = baseMult + (hpPct / 100) * effAsc;
      const dmgMult = 1 + (dmgPct / 100) * (asc <= redStart ? asc : redStart + redAsc * redFactor);

      const lvSteps = isP2 ? d : asc;
      const baseHp = Number(boss.hp || 0);
      const hpGain = Number(boss.hp_gain || 0);
      const hp = isHazard ? Math.round(baseHp * hpMult) : Math.round((baseHp + hpGain * lvSteps) * hpMult);

      // Verified real Valve engine hard caps on Boss CreatureLevelUp:
      // Armor caps at 150.0 (90.0% physical reduction, hit at Diff 44 for Cogliacci);
      // Magic Resistance caps at 90.0% (hit at Diff 11 for Cogliacci, Diff 20-21 for mid-bosses).
      const rawArmor = Number(boss.armor || 0) + Number(boss.armor_gain || 0) * lvSteps;
      const armor = isHazard ? rawArmor : Math.min(150, rawArmor);
      const physRed = ((0.06 * armor) / (1 + 0.06 * Math.abs(armor))) * 100;

      const rawMr = Number(boss.mr || 0) + Number(boss.mr_gain || 0) * lvSteps;
      const mr = isHazard ? rawMr : Math.min(90, rawMr);

      const atkMin = Number(boss.atk_min || 0);
      const atkMax = Number(boss.atk_max || 0);
      const scaledAtkMin = Math.round(atkMin * dmgMult);
      const scaledAtkMax = Math.round(atkMax * dmgMult);

      const ms = Number(boss.move_speed || 0);

      return {
        asc,
        lvSteps,
        knee,
        redFactor,
        effAsc,
        hpPct,
        dmgPct,
        hpMult,
        dmgMult,
        hp,
        armor,
        rawArmor,
        armorCapped: !isHazard && rawArmor > 150,
        physRed,
        mr,
        rawMr,
        mrCapped: !isHazard && rawMr > 90,
        atkMin: scaledAtkMin,
        atkMax: scaledAtkMax,
        hasAtk: atkMax > 0,
        ms,
        isHazard,
      };
    },

    timeAgo(ts) {
      if (!ts) return '—';
      let ms = typeof ts === 'number' ? ts : Date.parse(ts);
      if (Number.isNaN(ms)) {
        const num = Number(ts);
        if (Number.isNaN(num)) return '—';
        ms = num;
      }
      if (ms < 1e12) ms *= 1000;
      const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
      if (diffSec < 60) return '刚刚';
      if (diffSec < 3600) return `${Math.floor(diffSec / 60)} 分钟前`;
      if (diffSec < 86400) return `${Math.floor(diffSec / 3600)} 小时前`;
      if (diffSec < 2592000) return `${Math.floor(diffSec / 86400)} 天前`;
      const dt = new Date(ms);
      return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
    },

    name(obj, enOverride) {
      if (!obj) return '';
      let cn = '';
      let en = '';
      if (typeof obj === 'string') {
        cn = DC.cleanName(obj);
        en = DC.cleanName(enOverride || '');
      } else {
        cn = DC.cleanName(obj.cn || obj.title || obj.name || obj.en || obj.id || '');
        en = DC.cleanName(enOverride !== undefined ? enOverride : obj.en || '');
      }
      if (!DC.state.showEN || !en) return cn;
      if (cn.toLowerCase().includes(en.toLowerCase())) return cn;
      return `${cn} (${en})`;
    },

    nameHtml(obj, enOverride) {
      if (!obj) return '';
      let cn = '';
      let en = '';
      if (typeof obj === 'string') {
        cn = DC.cleanName(obj);
        en = DC.cleanName(enOverride || '');
      } else {
        cn = DC.cleanName(obj.cn || obj.title || obj.name || obj.en || obj.id || '');
        en = DC.cleanName(enOverride !== undefined ? enOverride : obj.en || '');
      }
      if (!en || cn.toLowerCase().includes(en.toLowerCase())) {
        return DC.esc(cn);
      }
      return `${DC.esc(cn)}<span class="en-sub">${DC.esc(en)}</span>`;
    },

    tipAttrs(type, id) {
      if (!type || !id) return '';
      return `data-tip-type="${DC.esc(type)}" data-tip-id="${DC.esc(id)}"`;
    },

    // ------------------------------------------------------------------------
    // Catalog Indexing & Socket Calculator
    // ------------------------------------------------------------------------
    buildIndexes(data) {
      // Cache-bust all art/items/*.png paths (e.g. 94 BGRA->RGBA repaired Source 2 item icons)
      const bustVer = DC.ITEM_ICON_VER || '417';
      const bustItemIcons = (node) => {
        if (!node || typeof node !== 'object') return;
        if (Array.isArray(node)) {
          for (let i = 0; i < node.length; i += 1) {
            const v = node[i];
            if (typeof v === 'string' && /^art\/items\/[^?]+\.png$/i.test(v)) {
              node[i] = `${v}?v=${bustVer}`;
            } else if (v && typeof v === 'object') {
              bustItemIcons(v);
            }
          }
          return;
        }
        const keys = Object.keys(node);
        for (let i = 0; i < keys.length; i += 1) {
          const k = keys[i];
          const v = node[k];
          if (typeof v === 'string' && /^art\/items\/[^?]+\.png$/i.test(v)) {
            node[k] = `${v}?v=${bustVer}`;
          } else if (v && typeof v === 'object') {
            bustItemIcons(v);
          }
        }
      };
      bustItemIcons(data);

      DC.data = data;
      DC.heroBySlug = {};
      DC.heroById = {};
      DC.itemById = {};
      DC.entryById = {};
      DC.entriesByCategory = {};
      DC.bossById = {};
      DC.abilityById = {};
      DC.npcById = {};
      DC.toolById = {};
      DC.blessingById = {};
      DC._socketCache = {};

      // 1. Hero Unlocks Map
      const unlockMap = {};
      (data.hero_unlocks || []).forEach((u) => {
        if (u && u.hero) unlockMap[u.hero] = Number(u.cost || 0);
      });

      // 2. Heroes (all 31 enriched with hero_id, stats, abilities, guide, unlockCost)
      (data.heroes || []).forEach((h) => {
        const slug = h.slug;
        const heroId = SLUG_TO_HERO_ID[slug] || null;
        const stats = (data.hero_stats && data.hero_stats[slug]) || {};
        const abilities = (data.hero_abilities && data.hero_abilities[slug]) || [];
        const guide = (data.hero_guides && data.hero_guides[slug]) || null;
        const unlockCost = unlockMap[slug] || 0;
        const enriched = {
          ...h,
          hero_id: heroId,
          stats,
          primary_attr: stats.primary_attr || 'all',
          abilities,
          guide,
          unlockCost,
          isFree: unlockCost === 0,
          aliases: HERO_ALIASES[slug] || [],
        };
        DC.heroBySlug[slug] = enriched;
        if (heroId !== null) {
          DC.heroById[heroId] = enriched;
          DC.heroById[String(heroId)] = enriched;
        }
        abilities.forEach((ab) => {
          if (ab && ab.id) {
            DC.abilityById[ab.id] = {
              ...ab,
              heroSlug: slug,
              heroCn: h.cn,
              heroEn: h.en,
              isBoss: false,
            };
          }
        });
      });

      // 3. Entries (1187 entries across all 10 categories)
      (data.entries || []).forEach((e) => {
        if (!e || !e.id) return;
        DC.entryById[e.id] = e;
        const cat = e.category || 'other';
        if (!DC.entriesByCategory[cat]) DC.entriesByCategory[cat] = [];
        DC.entriesByCategory[cat].push(e);
      });

      // 4. Items & Antiques Unified Index (comp_meta + shop_matrix.items + antique entries + numeric_stats)
      const compMeta = (data.shop_matrix && data.shop_matrix.comp_meta) || {};
      const numStats = data.item_numeric_stats || {};

      // Pass A: Base components from comp_meta
      Object.keys(compMeta).forEach((id) => {
        const cm = compMeta[id] || {};
        const fallbackEn = id.replace(/^item_/, '').replace(/_/g, ' ').replace(/\b[a-z]/g, (ch) => ch.toUpperCase());
        DC.itemById[id] = {
          id,
          cn: cm.cn || id,
          en: cm.en || fallbackEn,
          icon: cm.icon || '',
          cost: Number(cm.cost || 0),
          kind: 'component',
          desc: cm.desc || '',
          cooldown: cm.cooldown || '',
          mana_cost: cm.mana_cost || '',
          gem_rules: cm.gem_rules || { stat_bonus: [], active_bonus: [], scales_stat: false, scales_active: false },
          midway_override: cm.midway_override || [],
          recipes: cm.recipes || [],
          direct_heroes: [],
          via_heroes: {},
          lto_upgrade_heroes: {},
          lto_global: false,
          numeric_stats: numStats[id] || null,
          builds_into: [],
        };
      });

      // Pass B: Shop matrix items (richer metadata + hero pools)
      ((data.shop_matrix && data.shop_matrix.items) || []).forEach((it) => {
        if (!it || !it.id) return;
        const prev = DC.itemById[it.id] || {};
        DC.itemById[it.id] = {
          ...prev,
          ...it,
          cost: Number(it.cost !== undefined ? it.cost : prev.cost || 0),
          gem_rules: it.gem_rules || prev.gem_rules || { stat_bonus: [], active_bonus: [], scales_stat: false, scales_active: false },
          midway_override: (it.midway_override && it.midway_override.length) ? it.midway_override : (prev.midway_override || []),
          recipes: (it.recipes && it.recipes.length) ? it.recipes : (prev.recipes || []),
          numeric_stats: numStats[it.id] || prev.numeric_stats || null,
          builds_into: prev.builds_into || [],
        };
      });

      // Pass C: Antiques from entries (ensure antiques have full recipes, stats, group, heroes)
      (DC.entriesByCategory.antique || []).forEach((ant) => {
        const prev = DC.itemById[ant.id] || {};
        DC.itemById[ant.id] = {
          ...prev,
          id: ant.id,
          cn: ant.title || prev.cn || ant.id,
          en: ant.en || prev.en || '',
          icon: ant.icon || prev.icon || '',
          cost: Number(ant.cost !== undefined ? ant.cost : prev.cost || 0),
          kind: 'antique',
          group: ant.group || '',
          desc: ant.desc || prev.desc || '',
          desc_en: ant.desc_en || '',
          cooldown: ant.cd || prev.cooldown || '',
          mana_cost: ant.mana || prev.mana_cost || '',
          gem_rules: ant.gem_rules || prev.gem_rules || { stat_bonus: [], active_bonus: [], scales_stat: false, scales_active: false },
          midway_override: (ant.midway_override && ant.midway_override.length) ? ant.midway_override : (prev.midway_override || []),
          recipes: (ant.recipes && ant.recipes.length) ? ant.recipes : (prev.recipes || []),
          direct_heroes: (prev.direct_heroes && prev.direct_heroes.length) ? prev.direct_heroes : (ant.heroes || []),
          stats: ant.stats || prev.stats || [],
          scaling: ant.scaling || prev.scaling || [],
          numeric_stats: numStats[ant.id] || prev.numeric_stats || null,
          builds_into: prev.builds_into || [],
          patch: ant.patch || 'UNCHANGED',
        };
      });

      // Pass D: Reverse-index builds_into for every component
      Object.values(DC.itemById).forEach((it) => {
        const recs = DC.getItemRecipes(it.id);
        const seenParents = new Set();
        recs.forEach((rec) => {
          (rec.comps || []).forEach((cid) => {
            if (!DC.itemById[cid]) return;
            const key = `${cid}->${it.id}`;
            if (!seenParents.has(key)) {
              seenParents.add(key);
              if (!DC.itemById[cid].builds_into.includes(it.id)) {
                DC.itemById[cid].builds_into.push(it.id);
              }
            }
          });
        });
      });

      // 5. Bosses & Boss Abilities (preserve P1 on shared unit_id / ability IDs)
      (data.bestiary || []).forEach((b) => {
        if (!b || !b.id) return;
        DC.bossById[b.id] = b;
        if (b.unit_id && !DC.bossById[b.unit_id]) DC.bossById[b.unit_id] = b;
        (b.abilities || []).forEach((ab) => {
          if (ab && ab.id && !DC.abilityById[ab.id]) {
            DC.abilityById[ab.id] = {
              ...ab,
              bossId: b.id,
              bossCn: b.cn,
              isBoss: true,
            };
          }
        });
      });

      // 6. NPCs, Tools & Blessings Graph Nodes
      (data.npc_directory || []).forEach((n) => {
        if (n && n.id) DC.npcById[n.id] = n;
      });
      (data.tool_directory || []).forEach((t) => {
        if (t && t.id) DC.toolById[t.id] = t;
        if (t && t.item_id) DC.toolById[t.item_id] = t;
      });
      ((data.blessings_graph && data.blessings_graph.nodes) || []).forEach((node) => {
        if (!node || !node.id) return;
        DC.blessingById[node.id] = node;
        DC.blessingById[`blessing_${node.id}`] = node;
      });

      // 7. Build Spotlight Search Index
      DC._buildSearchIndex();
    },

    getItemRecipes(itemId) {
      if (!itemId) return [];
      const out = [];
      const item = DC.itemById[itemId];
      const entry = DC.entryById[itemId];
      const compMeta = (DC.data && DC.data.shop_matrix && DC.data.shop_matrix.comp_meta) || {};
      const rawRecipes =
        (entry && Array.isArray(entry.recipes) && entry.recipes.length && entry.recipes) ||
        (item && Array.isArray(item.recipes) && item.recipes.length && item.recipes) ||
        (compMeta[itemId] && Array.isArray(compMeta[itemId].recipes) && compMeta[itemId].recipes) ||
        [];

      rawRecipes.forEach((r) => {
        if (!r) return;
        let comps = [];
        if (Array.isArray(r.comps) && r.comps.length) {
          comps = r.comps.slice();
        } else if (Array.isArray(r.components) && r.components.length) {
          comps = r.components.map((c) => (typeof c === 'string' ? c : c.id)).filter(Boolean);
        }
        if (comps.length) {
          out.push({
            comps,
            scroll_cost: Number(r.scroll_cost || 0),
          });
        }
      });
      return out;
    },

    recursiveSockets(itemId, seen) {
      if (!itemId) return 0;
      if (!seen && DC._socketCache[itemId] !== undefined) return DC._socketCache[itemId];
      const visited = seen || new Set();
      if (visited.has(itemId)) return 1;
      const nextSeen = new Set(visited);
      nextSeen.add(itemId);

      const recs = DC.getItemRecipes(itemId);
      if (!recs.length || !recs[0].comps.length) {
        if (!seen) DC._socketCache[itemId] = 1;
        return 1;
      }
      const total = recs[0].comps.reduce((acc, cid) => acc + DC.recursiveSockets(cid, nextSeen), 0);
      const val = Math.max(1, total);
      if (!seen) DC._socketCache[itemId] = val;
      return val;
    },

    getHeroMeta(slugOrId) {
      if (!slugOrId) return null;
      const slug = typeof slugOrId === 'number' || /^\d+$/.test(String(slugOrId))
        ? HERO_ID_TO_SLUG[Number(slugOrId)]
        : String(slugOrId);
      if (!slug) return null;
      return DC.heroMetaBySlug[slug] || null;
    },

    // ------------------------------------------------------------------------
    // Network Helpers (Same-Origin EdgeOne Proxy First -> Direct Upstream Fallback)
    // ------------------------------------------------------------------------
    async _apiRequest(method, path, body, timeoutMs = 12000, extraHeaders = {}) {
      const normPath = path.startsWith('/') ? path : '/' + path;
      const bases = path.startsWith('http')
        ? ['']
        : DC.API_BASE !== DC.API_FALLBACK
          ? [DC.API_BASE, DC.API_FALLBACK]
          : [DC.API_BASE];

      let lastErr = null;
      for (let i = 0; i < bases.length; i += 1) {
        const base = bases[i];
        const url = path.startsWith('http') ? path : `${base}${normPath}`;
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), timeoutMs);
        try {
          const headers = { Accept: 'application/json', ...(extraHeaders || {}) };
          const init = { method, signal: ctrl.signal, headers };
          if (body !== undefined && method !== 'GET' && method !== 'HEAD') {
            headers['Content-Type'] = 'application/json';
            init.body = JSON.stringify(body || {});
          }
          const res = await fetch(url, init);
          const ct = (res.headers.get('content-type') || '').toLowerCase();
          const json = ct.includes('json') ? await res.json().catch(() => null) : null;

          // If same-origin proxy isn't active (returns HTML / 404 / 502 / 503), fall back cleanly
          if (i < bases.length - 1 && (!ct.includes('json') || res.status === 404 || res.status === 502 || res.status === 503 || res.status === 504)) {
            lastErr = new Error((json && json.error) || `HTTP ${res.status}`);
            continue;
          }
          if (!res.ok) {
            throw new Error((json && json.error) || `HTTP ${res.status}`);
          }
          return json;
        } catch (err) {
          lastErr = err;
          // Only retry fallback on network/abort/proxy failures, not explicit 4xx business errors
          const msg = String((err && err.message) || '');
          if (i < bases.length - 1 && !/^HTTP 4\d\d$/.test(msg)) {
            continue;
          }
          throw err;
        } finally {
          clearTimeout(timer);
        }
      }
      throw lastErr || new Error('API request failed');
    },

    _apiGetCache: new Map(),
    _apiInflight: new Map(),

    _apiCacheTtl(normPath) {
      // Never cache real-time polling or explicit force-refresh endpoints
      if (/sync-status|analyze-status|force=1|refresh=1|\/api\/analytics/.test(normPath)) return 0;
      if (/^\/api\/match\/\d+\/build/.test(normPath)) return 600000; // 10 min (completed .dem build is immutable)
      if (/^\/api\/updates\b|^\/api\/meta\b|^\/api\/lfg\/detect\b/.test(normPath)) return 180000; // 3 min
      if (/^\/api\/sponsors\b/.test(normPath)) return 120000; // 2 min
      if (/^\/api\/runs\b/.test(normPath)) return 75000; // 75s
      if (/^\/api\/lfg\b/.test(normPath)) return 45000; // 45s
      if (/^\/api\/player\/\d+\/runs\b/.test(normPath)) return 30000; // 30s
      return 0;
    },

    invalidateApiCache(prefix = '') {
      if (!prefix) {
        DC._apiGetCache.clear();
        return;
      }
      for (const k of Array.from(DC._apiGetCache.keys())) {
        if (k.startsWith(prefix)) DC._apiGetCache.delete(k);
      }
    },

    async apiGet(path, timeoutMs = 12000) {
      const normPath = path.startsWith('/') ? path : '/' + path;
      const ttl = path.startsWith('http') ? 0 : DC._apiCacheTtl(normPath);
      if (ttl > 0) {
        const hit = DC._apiGetCache.get(normPath);
        if (hit && Date.now() - hit.ts < ttl) return hit.data;
        const inflight = DC._apiInflight.get(normPath);
        if (inflight) return inflight;
      }
      const p = DC._apiRequest('GET', path, undefined, timeoutMs).then((data) => {
        const isEmptyProLb = normPath === '/api/pro-leaderboard' && (!data || !Array.isArray(data.players) || data.players.length === 0);
        if (ttl > 0 && data && data.ok !== false && !isEmptyProLb) {
          DC._apiGetCache.set(normPath, { ts: Date.now(), data });
          if (DC._apiGetCache.size > 120) {
            const oldest = DC._apiGetCache.keys().next().value;
            if (oldest) DC._apiGetCache.delete(oldest);
          }
        }
        return data;
      }).finally(() => {
        DC._apiInflight.delete(normPath);
      });
      if (ttl > 0) DC._apiInflight.set(normPath, p);
      return p;
    },

    async apiPost(path, body, timeoutMs = 15000, extraHeaders = {}) {
      const res = await DC._apiRequest('POST', path, body, timeoutMs, extraHeaders);
      const norm = path.startsWith('/') ? path : '/' + path;
      if (norm.startsWith('/api/lfg')) DC.invalidateApiCache('/api/lfg');
      else if (norm.includes('/sync')) DC.invalidateApiCache('/api/player/');
      else if (norm.includes('/analyze') || norm.startsWith('/api/import')) {
        DC.invalidateApiCache('/api/runs');
        DC.invalidateApiCache('/api/match/');
      }
      return res;
    },

    async apiPatch(path, body, extraHeaders = {}, timeoutMs = 15000) {
      const res = await DC._apiRequest('PATCH', path, body, timeoutMs, extraHeaders);
      if (String(path).includes('/lfg')) DC.invalidateApiCache('/api/lfg');
      return res;
    },

    async apiDelete(path, extraHeaders = {}, timeoutMs = 15000) {
      const res = await DC._apiRequest('DELETE', path, undefined, timeoutMs, extraHeaders);
      if (String(path).includes('/lfg')) DC.invalidateApiCache('/api/lfg');
      return res;
    },

    _odMemCache: new Map(),

    async fetchOpenDota(path, timeoutMs = 10000) {
      const normPath = path.startsWith('/') ? path : '/' + path;
      const cacheHit = !path.startsWith('http') ? DC._odMemCache.get(normPath) : null;
      if (cacheHit && Date.now() - cacheHit.ts < 120000) {
        return cacheHit.data;
      }

      // 2-tier resilient base order (with 429/5xx automatic failover + 120s in-memory cache):
      // 1) Direct api.opendota.com FIRST — each visitor's own residential IP has an independent
      //    3,000/day + 60/min quota (avoids Cloudflare Workers' shared egress IP being permanently -78k 429'd!)
      // 2) Fallback to api.dota2midway.site/opendota ONLY if direct fails/blocks/times out.
      const bases = path.startsWith('http')
        ? ['']
        : IS_EDGEONE_PROD
          ? [DC.OPENDOTA_FALLBACK, DC.OPENDOTA_BASE]
          : [DC.OPENDOTA_FALLBACK];

      let lastErr = null;
      for (let i = 0; i < bases.length; i += 1) {
        const base = bases[i];
        const url = path.startsWith('http') ? path : `${base}${normPath}`;
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), timeoutMs);
        try {
          const res = await fetch(url, { signal: ctrl.signal, headers: { Accept: 'application/json' } });
          const ct = (res.headers.get('content-type') || '').toLowerCase();
          if (i < bases.length - 1 && (!ct.includes('json') || res.status === 404 || res.status === 429 || res.status >= 500)) {
            lastErr = new Error(`OpenDota HTTP ${res.status}`);
            continue;
          }
          if (!res.ok) throw new Error(`OpenDota HTTP ${res.status}`);
          const data = await res.json();
          if (!path.startsWith('http')) {
            DC._odMemCache.set(normPath, { ts: Date.now(), data });
            if (DC._odMemCache.size > 60) {
              const oldestKey = DC._odMemCache.keys().next().value;
              if (oldestKey) DC._odMemCache.delete(oldestKey);
            }
          }
          return data;
        } catch (err) {
          lastErr = err;
          if (i < bases.length - 1) continue;
          throw err;
        } finally {
          clearTimeout(timer);
        }
      }
      throw lastErr || new Error('OpenDota request failed');
    },

    // ------------------------------------------------------------------------
    // Reusable UI Render Helpers
    // ------------------------------------------------------------------------
    renderHeroCardV(slug, opts = {}) {
      const h = DC.heroBySlug[slug];
      if (!h) return '';
      const attr = ATTR_META[h.primary_attr] || ATTR_META.all;
      const meta = DC.getHeroMeta(slug);
      const wr = meta && meta.winrate !== undefined && meta.winrate !== null && Number.isFinite(Number(meta.winrate)) ? Number(meta.winrate) : null;
      const wrNorm = wr;
      const wrCls = wrNorm === null ? '' : (wrNorm >= 62 ? 'wr-high' : wrNorm >= 50 ? 'wr-mid' : 'wr-low');
      const isActive = Boolean(opts.active);
      const tag = opts.asLink ? 'a' : 'button';
      const hrefAttr = opts.asLink ? `href="#/hero/${DC.esc(slug)}"` : 'type="button"';
      const extraAttrs = opts.attrs || '';
      const unlockHtml = h.isFree
        ? '<span class="unlock-badge is-free">免费</span>'
        : `<span class="unlock-badge is-cog">⚙ ${h.unlockCost}</span>`;
      const wrHtml = wrNorm !== null
        ? `<span class="wr-pill ${wrCls}">${wrNorm.toFixed(1)}%</span>`
        : `<span class="wr-pill">${h.exclusive_relics} 专属</span>`;

      const portraitSrc = String(h.vert_icon || h.icon || '').trim();
      return `<${tag} ${hrefAttr} class="hero-card-v${isActive ? ' is-active' : ''}" data-hero-slug="${DC.esc(slug)}" ${DC.tipAttrs('hero', slug)} ${extraAttrs}>
        ${portraitSrc ? `<img class="hcv-img" src="${DC.esc(portraitSrc)}" alt="${DC.esc(h.cn)}" loading="lazy">` : ''}
        <div class="hcv-vignette"></div>
        <div class="hcv-top">
          <span class="attr-badge ${attr.cls}">${attr.short}</span>
          ${opts.hideUnlock ? '' : unlockHtml}
        </div>
        <div class="hcv-bottom">
          <div class="hcv-name">${DC.nameHtml(h)}</div>
          <div class="hcv-meta">
            ${wrHtml}
            ${opts.badgeRight ? opts.badgeRight : `<span class="text-muted">${h.shop_items ? h.shop_items.length : 0}装</span>`}
          </div>
        </div>
      </${tag}>`;
    },

    renderItemChip(itemId, opts = {}) {
      const it = DC.itemById[itemId];
      if (!it) return `<span class="tag-pill">${DC.esc(itemId)}</span>`;
      const sockets = DC.recursiveSockets(itemId);
      const costText = it.cost ? `${DC.fmtNum(it.cost)}g` : '';
      const iconSrc = String(it.icon || '').trim();
      return `<button type="button" class="item-chip ${opts.className || ''}" data-open-recipe="${DC.esc(itemId)}" ${DC.tipAttrs(it.kind === 'antique' ? 'antique' : 'item', itemId)}>
        ${iconSrc ? `<img src="${DC.esc(iconSrc)}" alt="${DC.esc(it.cn)}" loading="lazy">` : ''}
        <span>${DC.nameHtml(it)}</span>
        ${opts.showSockets !== false ? `<span class="socket-chip">🔩${sockets}</span>` : ''}
        ${opts.showCost && costText ? `<span class="ic-cost">${costText}</span>` : ''}
      </button>`;
    },

    // ------------------------------------------------------------------------
    // View Registry & Hash Router
    // ------------------------------------------------------------------------
    registerView(name, renderFn) {
      if (!name || typeof renderFn !== 'function') return;
      DC._views[name] = renderFn;
      // If boot finished and this is the currently active view, hydrate immediately
      if (DC.bootReady && DC.state.route === name) {
        DC._renderActiveView();
      }
    },

    getViewContainer(name) {
      return document.getElementById(`view-${name}`);
    },

    parseHash(rawHash) {
      const cleaned = String(rawHash || window.location.hash || '#/').replace(/^#\/?/, '').trim();
      if (!cleaned) return { route: 'home', params: {} };

      const [pathPart, queryPart] = cleaned.split('?');
      const segments = pathPart.split('/').filter(Boolean).map((s) => {
        try { return decodeURIComponent(s); } catch { return s; }
      });
      const params = {};

      if (queryPart) {
        const sp = new URLSearchParams(queryPart);
        sp.forEach((v, k) => { params[k] = v; });
      }

      const head = (segments[0] || 'home').toLowerCase();
      const arg = segments[1] || '';

      // Route Aliases
      if (head === 'tier') return { route: 'meta', params: { ...params, subtab: 'tier' } };
      if (head === 'build') { if (arg) params.slug = arg; return { route: 'builder', params }; }
      if (head === 'pros') return { route: 'pro', params };
      if (head === 'gears' || head === 'gear') return { route: 'upgrades', params };
      if (head === 'wiki') { if (arg && !params.subtab) params.subtab = arg; return { route: 'catalog', params }; }
      if (head === 'stages') return { route: 'boss', params: { ...params, subtab: 'stages' } };
      if (head === 'creeps' || head === 'enemies' || head === 'mobs') return { route: 'boss', params: { ...params, subtab: 'creeps' } };
      if (head === 'shop') return { route: 'catalog', params: { ...params, subtab: 'shop' } };
      if (head === 'patch') return { route: 'catalog', params: { ...params, subtab: 'patch' } };
      if (head === 'lfg' || head === 'team' || head === 'group' || head === 'party') {
        if (arg && !params.subtab) params.subtab = arg;
        return { route: 'lfg', params };
      }
      if (head === 'tools' || head === 'toolbox') {
        if (arg && !params.subtab) params.subtab = arg;
        return { route: 'tools', params };
      }
      if (head === 'shuffle' || head === 'chest') return { route: 'tools', params: { ...params, subtab: 'shuffle' } };
      if (head === 'wheel' || head === 'roulette') return { route: 'tools', params: { ...params, subtab: 'wheel' } };
      if (head === 'souvenirs' || head === 'checklist') return { route: 'tools', params: { ...params, subtab: 'souvenirs' } };
      if (head === 'rubick' || head === 'exchange') return { route: 'tools', params: { ...params, subtab: 'rubick' } };
      if (head === 'shop' || head === 'reroll') return { route: 'tools', params: { ...params, subtab: 'shop' } };
      if (head === 'hero' || head === 'heroes') {
        if (arg) {
          if (!DC.heroBySlug || !Object.keys(DC.heroBySlug).length || DC.heroBySlug[arg]) {
            DC.state.selectedHero = arg;
            DC.saveState();
          }
          params.slug = arg;
        }
        return { route: 'heroes', params };
      }
      if (head === 'player') {
        if (arg) params.id = arg;
        return { route: 'player', params };
      }
      if (head === 'overlay') {
        if (arg && !params.id) params.id = arg;
        return { route: 'overlay', params };
      }
      if (head === 'builder') {
        if (arg) params.slug = arg;
        return { route: 'builder', params };
      }
      if (head === 'boss') {
        if (arg) params.id = arg;
        return { route: 'boss', params };
      }
      if (head === 'catalog') {
        if (arg && !params.subtab) params.subtab = arg;
        return { route: 'catalog', params };
      }
      if (head === 'updates' || head === 'patch' || head === 'changelog') {
        return { route: 'updates', params };
      }

      if (VALID_VIEWS.has(head)) {
        if (arg) params.arg = arg;
        return { route: head, params };
      }
      return { route: 'home', params };
    },

    resolveInitialRoute() {
      const h = String(window.location.hash || '').trim();
      if (h && h !== '#' && h !== '#/') return h;
      let p = String(window.location.pathname || '/').replace(/\/index\.html$/i, '').replace(/\/+$/, '');
      p = p.replace(/^\/(en|ru|es|th)(?=\/|$)/i, '');
      if (p && p !== '' && p !== '/') {
        const sp = new URLSearchParams(window.location.search || '');
        sp.delete('lang');
        const qs = sp.toString();
        return `#${p}${qs ? `?${qs}` : ''}`;
      }
      return h || '#/';
    },

    navigate(hash, opts = {}) {
      DC.closeModals();
      DC.closeMobileDrawer();
      DC.hideTooltip();

      let target = String(hash || '#/');
      if (!target.startsWith('#')) {
        target = target.startsWith('/') ? `#${target}` : `#/${target}`;
      }

      const p = String(window.location.pathname || '/');
      if (p !== '/' && p !== '/index.html') {
        try {
          window.history.pushState(null, '', `/${target}`);
        } catch {
          window.location.hash = target;
          return;
        }
        DC._applyRoute(target, opts);
        return;
      }

      if (window.location.hash !== target) {
        window.location.hash = target;
      } else {
        DC._applyRoute(target, opts);
      }
    },

    _updatePageSEO(parsed) {
      try {
        const lang = (DC.state && DC.state.lang) || 'zh';
        const r = (parsed && parsed.route) || 'home';
        const params = (parsed && parsed.params) || {};
        let title = '';
        if (r === 'heroes' && params.slug && DC.heroBySlug && DC.heroBySlug[params.slug]) {
          const h = DC.heroBySlug[params.slug];
          title = lang === 'zh'
            ? `${h.cn} (${h.en}) 迷乱奇境攻略、80点齿轮加点与出装 — dota2midway`
            : lang === 'ru'
              ? `${h.en} — Гайд, билд и шестерёнки (Ярмарка безумия) | dota2midway`
              : `${h.en} Build Guide, 80-Pt Cogwheel & Souvenirs — Midway of Madness | dota2midway`;
        } else if (r === 'tools') {
          const st = String(params.subtab || '').toLowerCase();
          const toolTitles = {
            block: {
              zh: '近战格挡计算器 (难1–999 邪异/Boss零伤线) — dota2midway',
              en: 'Melee Damage Block Calculator (Diff 1–999) — Midway of Madness | dota2midway',
              ru: 'Калькулятор блока урона (Сложн. 1–999) — Ярмарка безумия | dota2midway',
            },
            shop: {
              zh: '后台商店刷新模拟器 (主动强化概率/12×权重) — dota2midway',
              en: 'Backstage Shop Reroll Simulator (Active Item Odds) — Midway of Madness | dota2midway',
              ru: 'Симулятор магазина и рероллов — Ярмарка безумия | dota2midway',
            },
            rubick: {
              zh: '拉比克兑换计算器 (全31英雄古董与神圣宝石概率) — dota2midway',
              en: 'Rubick Exchange Calculator (All 31 Heroes & Antiques) — Midway of Madness | dota2midway',
              ru: 'Калькулятор обмена Рубика — Ярмарка безумия | dota2midway',
            },
            shuffle: {
              zh: '第10关 24箱开箱追踪器 (0.2秒自动解算) — dota2midway',
              en: 'Stage 10 24-Box Auto-Tracker (0.2s CV Solver) — Midway of Madness | dota2midway',
              ru: 'Трекер 24 сундуков 10-го этапа (0.2с) — Ярмарка безумия | dota2midway',
            },
            souvenirs: {
              zh: '3合1成就截图识别 (184纪念品/22古董/31英雄) — dota2midway',
              en: '3-in-1 Souvenir & Achievement Screenshot Scanner — Midway of Madness | dota2midway',
              ru: 'Сканер сувениров и достижений по скриншоту — Ярмарка безумия | dota2midway',
            },
            armor: {
              zh: '减甲增伤 / CDR / EHP / 难N Boss斩杀计算器 — dota2midway',
              en: 'Armor Reduction, CDR, EHP & Boss Kill Calculator — Midway of Madness | dota2midway',
              ru: 'Калькулятор брони, КД, EHP и боссов — Ярмарка безумия | dota2midway',
            },
            wheel: {
              zh: '31英雄命运转盘 & 4人阵容体检 — dota2midway',
              en: '31-Hero Squad Roulette Wheel — Midway of Madness | dota2midway',
              ru: 'Рулетка 31 героя и синергия отряда — Ярмарка безумия | dota2midway',
            },
          };
          const pick = toolTitles[st];
          if (pick) title = pick[lang] || pick.en;
          else title = lang === 'zh' ? '迷乱奇境 10 大实用小工具与计算器 — dota2midway' : lang === 'ru' ? '10 инструментов и калькуляторов — Ярмарка безумия | dota2midway' : '10 Midway of Madness Calculators & Simulators — dota2midway';
        } else {
          const map = {
            meta: { zh: '实时大数据与分难度英雄胜率榜 — dota2midway', en: 'Live Meta & Diff 1–109+ Hero Tier List — Midway of Madness | dota2midway', ru: 'Мета и тир-лист героев (Сложн. 1–109+) — dota2midway' },
            heroes: { zh: '全 31 英雄攻略、80点齿轮加点与出装 — dota2midway', en: 'All 31 Heroes Build Guides & 80-Pt Cogwheel — Midway of Madness | dota2midway', ru: 'Гайды на всех 31 героев — Ярмарка безумия | dota2midway' },
            leaderboard: { zh: '全球难109+排行榜与阿哈利姆隐藏关榜 — dota2midway', en: 'Global Diff 1–109+ & Secret Boss Aghanim Leaderboard — dota2midway', ru: 'Мировой топ Сложн. 1–109+ и Аганим — dota2midway' },
            pro: { zh: '580+ 职业选手与主播排行榜 — dota2midway', en: '580+ Liquipedia Pros & Streamers Leaderboard — Midway of Madness | dota2midway', ru: 'Топ 580+ про-игроков и стримеров — dota2midway' },
            builder: { zh: '6格装备与宝石孔位构筑台 — dota2midway', en: '6-Slot Gear & Gem Socket Builder — Midway of Madness | dota2midway', ru: 'Конструктор сборок и самоцветов — dota2midway' },
            comp: { zh: '4人阵容配阵器与商店池联动 — dota2midway', en: '4-Player Squad Comp & Shop Pool Synergy — Midway of Madness | dota2midway', ru: 'Подбор отряда из 4 героев и синергия магазина — dota2midway' },
            boss: { zh: '全9大Boss与36种小怪机制图鉴 — dota2midway', en: 'All 9 Bosses & 36 Creeps Mechanics & Scaling — Midway of Madness | dota2midway', ru: 'Все 9 боссов и 36 крипов — механики и скейлинг | dota2midway' },
            upgrades: { zh: '80点齿轮树星盘加点模拟器 — dota2midway', en: '80-Point Cogwheel Upgrade Tree Planner — Midway of Madness | dota2midway', ru: 'Дерево улучшений (80 очков шестерён) — dota2midway' },
            catalog: { zh: '184纪念品 / 22古董 / 84宝石全图鉴百科 — dota2midway', en: '184 Souvenirs, 22 Antiques & 84 Gems Encyclopedia — dota2midway', ru: 'Энциклопедия: 184 сувенира, 22 антика и 84 самоцвета — dota2midway' },
            lfg: { zh: '开黑名片大厅 — 找同难度队友 — dota2midway', en: 'Co-op LFG Hall — Find Midway of Madness Teammates | dota2midway', ru: 'Поиск отряда (LFG) — Ярмарка безумия | dota2midway' },
            updates: { zh: 'Valve 实时热修与底层更新监控 — dota2midway', en: 'Live Valve Hotfix & Patch Diff Monitor — Midway of Madness | dota2midway', ru: 'Мониторинг хотфиксов и патчей Valve — dota2midway' },
          };
          if (map[r]) title = map[r][lang] || map[r].en;
        }
        if (title) document.title = title;
      } catch {}
    },

    _applyRoute(rawHash, opts = {}) {
      DC.closeModals();
      DC.closeMobileDrawer();
      DC.hideTooltip();

      const parsed = DC.parseHash(rawHash);
      DC.state.route = parsed.route;
      DC.state.params = parsed.params;

      const isOverlay = parsed.route === 'overlay';
      document.documentElement.classList.toggle('is-overlay-mode', isOverlay);
      document.body.classList.toggle('is-overlay-mode', isOverlay);

      // Toggle visible view section
      document.querySelectorAll('.app-view').forEach((sec) => {
        sec.classList.toggle('active', sec.dataset.view === parsed.route);
      });

      // Highlight nav items (desktop + mobile) — Pros shares Ranks, Comp shares Build, Boss/Gears/Catalog share Wiki; Updates stays standalone
      const desktopRouteMap = {
        pro: 'leaderboard',
        comp: 'builder',
        catalog: 'wiki',
        boss: 'wiki',
        upgrades: 'wiki',
      };
      const desktopNavRoute = desktopRouteMap[parsed.route] || parsed.route;
      const mobileNavRoute = parsed.route === 'pro' ? 'leaderboard' : parsed.route;
      document.querySelectorAll('.main-nav [data-route], .brand-link[data-route]').forEach((el) => {
        el.classList.toggle('is-active', el.dataset.route === desktopNavRoute);
      });
      document.querySelectorAll('.main-nav [data-subroute]').forEach((el) => {
        el.classList.toggle('is-active', el.dataset.subroute === parsed.route);
      });
      document.querySelectorAll('.mobile-nav-list [data-route]').forEach((el) => {
        el.classList.toggle('is-active', el.dataset.route === mobileNavRoute);
      });

      DC._renderActiveView();
      DC._updatePageSEO(parsed);
      DC._pingAnalytics(parsed.route);

      if (!opts.noScroll) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },

    _pingAnalytics(route) {
      try {
        const key = `${route || 'home'}:${DC.state.lang || 'zh'}`;
        const now = Date.now();
        if (!DC._pingedRoutes) DC._pingedRoutes = new Map();
        const prevTs = DC._pingedRoutes.get(key) || 0;
        // Deduplicate repeat route switches within 3 minutes (preserves 100% exact Daily UV while saving ~70% ping Worker calls!)
        if (now - prevTs < 180000) return;
        DC._pingedRoutes.set(key, now);
        const payload = JSON.stringify({ route: route || 'home', lang: DC.state.lang || 'zh' });
        const url = `${DC.API_BASE}/api/ping`;
        // Use CORS-simple fetch (text/plain + credentials:'omit' + keepalive) instead of navigator.sendBeacon:
        // sendBeacon forces credentials:'include' and triggers preflight failures cross-origin on api.dota2midway.site,
        // while text/plain skips OPTIONS preflight entirely (saving 50% of Worker requests!).
        fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
          body: payload,
          credentials: 'omit',
          keepalive: true,
        }).catch(() => {});
      } catch {}
    },

    _renderActiveView() {
      if (!DC.data) return;
      const route = DC.state.route;
      const container = DC.getViewContainer(route);
      if (!container) return;
      const fn = DC._views[route];
      if (typeof fn === 'function') {
        try {
          fn(container, DC.state.params || {});
        } catch (err) {
          console.error(`[DC] View "${route}" render error:`, err);
          container.innerHTML = `<div class="error-state"><strong>页面渲染遇到异常</strong><p style="margin-top:8px">${DC.esc(err && err.message ? err.message : String(err))}</p></div>`;
        }
      } else {
        container.innerHTML = `<div class="empty-state theater-frame"><h2 class="display-title text-gold">模块加载中…</h2><p class="text-dim" style="margin-top:8px">正在准备「${DC.esc(route)}」视图模块，请稍候。</p></div>`;
      }
    },

    rerenderCurrentView() {
      DC._renderActiveView();
    },

    // ------------------------------------------------------------------------
    // EN Terminology Toggle
    // ------------------------------------------------------------------------
    toggleEN(forceVal) {
      DC.state.showEN = typeof forceVal === 'boolean' ? forceVal : !DC.state.showEN;
      DC.saveState();
      DC._syncENUI();
      if (DC.bootReady) {
        DC.rerenderCurrentView();
      }
    },

    _syncENUI() {
      const on = Boolean(DC.state.showEN);
      document.body.classList.toggle('show-en', on);
      const label = on ? '中/EN ✓' : 'EN术语';
      const btn = document.getElementById('toggle-en');
      if (btn) {
        btn.classList.toggle('is-active', on);
        btn.setAttribute('aria-pressed', String(on));
        btn.textContent = label;
      }
      const mbtn = document.getElementById('mobile-toggle-en');
      if (mbtn) {
        mbtn.classList.toggle('is-active', on);
        mbtn.textContent = label;
      }
    },

    // ------------------------------------------------------------------------
    // Global Floating Rich Hover Tooltip Engine
    // ------------------------------------------------------------------------
    initTooltips() {
      const tipEl = document.getElementById('dc-tooltip');
      if (!tipEl) return;

      document.addEventListener('pointerover', (e) => {
        if (e.pointerType === 'touch') return;
        const target = e.target && e.target.closest ? e.target.closest('[data-tip-type][data-tip-id]') : null;
        if (!target || target === DC._activeTipTarget) return;
        const type = target.getAttribute('data-tip-type');
        const id = target.getAttribute('data-tip-id');
        const html = DC._buildTooltipHtml(type, id);
        if (!html) return;
        DC._activeTipTarget = target;
        tipEl.innerHTML = html;
        tipEl.classList.add('is-visible');
        tipEl.setAttribute('aria-hidden', 'false');
        DC._positionTooltip(e.clientX, e.clientY);
      });

      document.addEventListener('pointermove', (e) => {
        if (!DC._activeTipTarget || e.pointerType === 'touch') return;
        DC._positionTooltip(e.clientX, e.clientY);
      });

      document.addEventListener('pointerout', (e) => {
        if (!DC._activeTipTarget) return;
        const related = e.relatedTarget;
        if (related && DC._activeTipTarget.contains && DC._activeTipTarget.contains(related)) return;
        const nextTarget = related && related.closest ? related.closest('[data-tip-type][data-tip-id]') : null;
        if (nextTarget === DC._activeTipTarget) return;
        DC.hideTooltip();
      });

      document.addEventListener('pointerdown', () => DC.hideTooltip(), { passive: true });
      document.addEventListener('touchstart', () => DC.hideTooltip(), { passive: true });
      window.addEventListener('scroll', () => DC.hideTooltip(), { passive: true });
      document.addEventListener('scroll', () => DC.hideTooltip(), { passive: true, capture: true });
      window.addEventListener('blur', () => DC.hideTooltip());
    },

    hideTooltip() {
      const tipEl = document.getElementById('dc-tooltip');
      DC._activeTipTarget = null;
      if (tipEl) {
        tipEl.classList.remove('is-visible');
        tipEl.setAttribute('aria-hidden', 'true');
      }
    },

    _positionTooltip(cx, cy) {
      const tipEl = document.getElementById('dc-tooltip');
      if (!tipEl) return;
      const pad = 14;
      const offset = 16;
      const rect = tipEl.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      let left = cx + offset;
      let top = cy + offset;

      if (left + rect.width + pad > vw) {
        left = cx - rect.width - offset;
      }
      if (left < pad) left = pad;

      if (top + rect.height + pad > vh) {
        top = cy - rect.height - offset;
      }
      if (top < pad) top = pad;

      tipEl.style.left = `${Math.round(left)}px`;
      tipEl.style.top = `${Math.round(top)}px`;
    },

    _formatNumericStatsRows(numStats) {
      if (!numStats || typeof numStats !== 'object') return '';
      const keys = Object.keys(numStats);
      if (!keys.length) return '';
      const rows = keys.slice(0, 8).map((k) => {
        const meta = STAT_LABELS[k] || { cn: DC.localizeStatKey(k), suffix: '' };
        const val = numStats[k];
        const sign = Number(val) > 0 ? '+' : '';
        return `<div class="tip-stat-row"><span class="tip-stat-k">${DC.esc(meta.cn)}</span><span class="tip-stat-v">${sign}${DC.esc(DC.fmtCleanVal(val))}${meta.suffix}</span></div>`;
      });
      return `<div class="tip-stats">${rows.join('')}</div>`;
    },

    _buildTooltipHtml(type, id) {
      if (!DC.data || !type || !id) return '';

      // 1. Item / Antique
      if (type === 'item' || type === 'antique') {
        const it = DC.itemById[id] || DC.entryById[id];
        if (!it) return '';
        const cn = DC.cleanName(it.cn || it.title || id);
        const en = DC.cleanName(it.en || '');
        const sockets = DC.recursiveSockets(id);
        const recipes = DC.getItemRecipes(id);
        const gr = it.gem_rules || {};
        const overrides = Array.isArray(it.midway_override) ? it.midway_override : [];

        const badges = [];
        if (it.cost) badges.push(`<span class="stat-chip text-gold">🪙 ${DC.fmtNum(it.cost)}</span>`);
        badges.push(`<span class="socket-chip">🔩 ${sockets} 孔</span>`);
        if (it.kind === 'antique') badges.push('<span class="tag-pill text-amber">古董</span>');
        if (gr.scales_stat) badges.push('<span class="gem-badge-stat">基础宝石 ✅</span>');
        if (gr.scales_active) badges.push('<span class="gem-badge-active">主动宝石 ✅</span>');
        if (!gr.scales_stat && !gr.scales_active) badges.push('<span class="gem-badge-none">无宝石缩放</span>');

        const ovHtml = overrides.length
          ? `<div class="override-cyan" style="margin-bottom:8px"><div class="ov-title">⚡ 迷乱奇境魔改</div>${overrides.slice(0, 3).map((x) => `<div>• ${DC.esc(x)}</div>`).join('')}</div>`
          : '';

        const statsHtml = DC._formatNumericStatsRows(it.numeric_stats);
        const desc = it.desc ? `<div class="tip-desc">${DC.esc(it.desc.length > 210 ? it.desc.slice(0, 210) + '…' : it.desc)}</div>` : '';
        const foot = (recipes.length || (it.builds_into && it.builds_into.length))
          ? `<div class="tip-foot"><span>点击查看合成树与宝石明细</span><span>${recipes.length ? `${recipes[0].comps.length} 配件` : '基础件'}</span></div>`
          : '';

        const iconSrc = String(it.icon || '').trim();
        return `
          <div class="tip-head">
            ${iconSrc ? `<img class="tip-icon" src="${DC.esc(iconSrc)}" alt="">` : ''}
            <div>
              <div class="tip-title">${DC.esc(cn)}</div>
              ${en ? `<div class="tip-en">${DC.esc(en)}</div>` : ''}
            </div>
          </div>
          <div class="tip-badges">${badges.join('')}</div>
          ${ovHtml}
          ${statsHtml}
          ${desc}
          ${foot}
        `;
      }

      // 2. Hero
      if (type === 'hero') {
        const h = DC.heroBySlug[id] || DC.heroById[id];
        if (!h) return '';
        const attr = ATTR_META[h.primary_attr] || ATTR_META.all;
        const st = h.stats || {};
        const meta = DC.getHeroMeta(h.slug);
        const wrText = meta && meta.winrate != null ? DC.fmtPct(meta.winrate) : '—';
        const hIcon = String(h.icon || '').trim();
        return `
          <div class="tip-head">
            ${hIcon ? `<img class="tip-icon is-square" src="${DC.esc(hIcon)}" alt="">` : ''}
            <div>
              <div class="tip-title">${DC.esc(h.cn)}</div>
              <div class="tip-en">${DC.esc(h.en)} · ${attr.cn}英雄</div>
            </div>
          </div>
          <div class="tip-badges">
            <span class="attr-badge ${attr.cls}">${attr.cn}</span>
            ${h.isFree ? '<span class="unlock-badge is-free">初始免费</span>' : `<span class="unlock-badge is-cog">⚙ ${h.unlockCost} 解锁</span>`}
            ${meta ? `<span class="stat-chip text-emerald">胜率 ${wrText}</span>` : ''}
          </div>
          <div class="tip-stats">
            <div class="tip-stat-row"><span class="tip-stat-k">力量</span><span class="tip-stat-v">${DC.fmtCleanVal(st.base_str || 0)} (+${DC.fmtCleanVal(st.str_gain || 0)})</span></div>
            <div class="tip-stat-row"><span class="tip-stat-k">敏捷</span><span class="tip-stat-v">${DC.fmtCleanVal(st.base_agi || 0)} (+${DC.fmtCleanVal(st.agi_gain || 0)})</span></div>
            <div class="tip-stat-row"><span class="tip-stat-k">智力</span><span class="tip-stat-v">${DC.fmtCleanVal(st.base_int || 0)} (+${DC.fmtCleanVal(st.int_gain || 0)})</span></div>
            <div class="tip-stat-row"><span class="tip-stat-k">移速/射程</span><span class="tip-stat-v">${DC.fmtCleanVal(st.move_speed || 0)} / ${DC.fmtCleanVal(st.attack_range || 0)}</span></div>
          </div>
          <div class="tip-foot"><span>专属纪念品 ${h.exclusive_relics} · 商店装 ${h.shop_items ? h.shop_items.length : 0}</span><span>点击查看详情</span></div>
        `;
      }

      // 3. Ability
      if (type === 'ability') {
        const ab = DC.abilityById[id];
        if (!ab) return '';
        const vals = Array.isArray(ab.values) ? ab.values.slice(0, 6) : [];
        const valRows = vals.length
          ? `<div class="tip-stats">${vals.map((v) => `<div class="tip-stat-row"><span class="tip-stat-k">${DC.esc(DC.localizeStatKey(v.label || v.key))}</span><span class="tip-stat-v${v.scales_affix ? ' text-amber' : ''}">${DC.esc(DC.fmtCleanVal(v.val))}${v.scales_affix ? ' ★' : ''}</span></div>`).join('')}</div>`
          : '';
        const abIcon = String(ab.icon || '').trim();
        return `
          <div class="tip-head">
            ${abIcon ? `<img class="tip-icon is-square" src="${DC.esc(abIcon)}" alt="">` : ''}
            <div>
              <div class="tip-title">${DC.esc(ab.cn || ab.id)}</div>
              <div class="tip-en">${DC.esc(ab.en || '')}${ab.heroCn ? ` · ${DC.esc(ab.heroCn)}` : ''}</div>
            </div>
          </div>
          <div class="tip-badges">
            ${ab.cooldown && ab.cooldown !== '0' ? `<span class="stat-chip">⏱ ${DC.esc(DC.fmtCleanVal(ab.cooldown))}s</span>` : ''}
            ${ab.mana_cost && ab.mana_cost !== '0' ? `<span class="stat-chip text-cyan">💧 ${DC.esc(DC.fmtCleanVal(ab.mana_cost))}</span>` : ''}
            ${ab.pierces_bkb === '是' ? '<span class="tag-pill text-crimson">无视减益免疫</span>' : ''}
          </div>
          ${valRows}
          ${ab.desc ? `<div class="tip-desc">${DC.esc(ab.desc.slice(0, 220))}</div>` : ''}
          ${vals.some((v) => v.scales_affix) ? '<div class="tip-foot"><span class="text-amber">★ 金色数值受技能词缀强化</span></div>' : ''}
        `;
      }

      // 4. Boss
      if (type === 'boss') {
        const b = DC.bossById[id];
        if (!b) return '';
        return `
          <div class="tip-head">
            ${b.icon ? `<img class="tip-icon is-square" src="${DC.esc(b.icon)}" alt="">` : ''}
            <div>
              <div class="tip-title">${DC.esc(b.cn)}</div>
              <div class="tip-en">${DC.esc(b.act || b.en)}</div>
            </div>
          </div>
          <div class="tip-stats">
            <div class="tip-stat-row"><span class="tip-stat-k">基础血量</span><span class="tip-stat-v">${DC.fmtNum(b.hp)}</span></div>
            <div class="tip-stat-row"><span class="tip-stat-k">每级成长</span><span class="tip-stat-v">+${DC.fmtNum(b.hp_gain)}</span></div>
            <div class="tip-stat-row"><span class="tip-stat-k">护甲</span><span class="tip-stat-v">${b.armor} (+${b.armor_gain})</span></div>
            <div class="tip-stat-row"><span class="tip-stat-k">魔抗</span><span class="tip-stat-v">${b.mr}% (+${b.mr_gain}%)</span></div>
          </div>
          ${b.tactics ? `<div class="tip-desc">${DC.esc(b.tactics.slice(0, 200))}</div>` : ''}
        `;
      }

      // 5. Blessing Node (from blessings_graph)
      if (type === 'blessing') {
        const node = DC.blessingById[id];
        const ent = DC.entryById[id] || DC.entryById[`blessing_${id}`];
        if (node) {
          return `
            <div class="tip-head">
              ${node.icon ? `<img class="tip-icon is-square" src="${DC.esc(node.icon)}" alt="">` : ''}
              <div>
                <div class="tip-title">${DC.esc(node.title || node.cn)}</div>
                <div class="tip-en">${DC.esc(node.branch_name)}分支 · 第 ${(node.tier || 0) + 1} 阶</div>
              </div>
            </div>
            <div class="tip-badges">
              <span class="unlock-badge is-cog">⚙ 消耗 ${node.cost} 齿轮点</span>
              ${node.is_keystone ? '<span class="gem-badge-active">★ 关键星石</span>' : ''}
            </div>
            ${ent && ent.desc ? `<div class="tip-desc">${DC.esc(ent.desc)}</div>` : ''}
          `;
        }
      }

      // 6. NPC / Tool
      if (type === 'npc' && DC.npcById[id]) {
        const n = DC.npcById[id];
        return `
          <div class="tip-head">
            ${n.icon ? `<img class="tip-icon is-square" src="${DC.esc(n.icon)}" alt="">` : ''}
            <div><div class="tip-title">${DC.esc(n.cn)}</div><div class="tip-en">${DC.esc(n.en || '')}</div></div>
          </div>
          ${n.tag ? `<div class="tip-badges"><span class="tag-pill text-gold">${DC.esc(n.tag)}</span></div>` : ''}
          <div class="tip-desc">${DC.esc(n.desc || '')}</div>
          ${n.advice ? `<div class="tip-foot"><span>💡 ${DC.esc(n.advice.slice(0, 110))}</span></div>` : ''}
        `;
      }

      if (type === 'tool' && DC.toolById[id]) {
        const t = DC.toolById[id];
        return `
          <div class="tip-head">
            ${t.icon ? `<img class="tip-icon is-square" src="${DC.esc(t.icon)}" alt="">` : ''}
            <div><div class="tip-title">${DC.esc(t.cn)}</div><div class="tip-en">${DC.esc(t.en || '')}</div></div>
          </div>
          ${t.cost_str ? `<div class="tip-badges"><span class="stat-chip text-gold">${DC.esc(t.cost_str)}</span></div>` : ''}
          <div class="tip-desc">${DC.esc(t.desc || '')}</div>
        `;
      }

      // 7. Generic Entry (souvenir, relic, tarot, elite, eldritch, hero affix, event, entry)
      const ent = DC.entryById[id];
      if (!ent) return '';
      const rows = Array.isArray(ent.rows) ? ent.rows.slice(0, 5) : [];
      const rowHtml = rows.length
        ? `<div class="tip-stats" style="grid-template-columns:1fr">${rows.map((r) => `<div class="tip-stat-row"><span class="tip-stat-k">${DC.esc(DC.localizeStatKey(r.label || r.key))}</span><span class="tip-stat-v">${DC.esc(Array.isArray(r.tiers) ? r.tiers.map((t) => DC.fmtCleanVal(t)).join(' / ') : DC.fmtCleanVal(r.raw || ''))}</span></div>`).join('')}</div>`
        : '';
      const entIcon = String(ent.icon || '').trim();
      const entHeroes = !ent.exclusive && Array.isArray(ent.heroes)
        ? ent.heroes.map((slug) => DC.heroBySlug[slug]).filter(Boolean)
        : [];
      const heroListFoot = entHeroes.length
        ? `<div class="tip-foot" style="flex-direction:column;align-items:flex-start;gap:3px"><span class="text-gold">🛡️ ${entHeroes.length >= 31 ? '全 31 英雄可用' : `可用英雄 (${entHeroes.length})：${entHeroes.slice(0, 8).map((h) => DC.esc(h.cn)).join('、')}${entHeroes.length > 8 ? '…' : ''}`}</span></div>`
        : '';
      return `
        <div class="tip-head">
          ${entIcon ? `<img class="tip-icon is-square" src="${DC.esc(entIcon)}" alt="">` : ''}
          <div>
            <div class="tip-title">${DC.esc(DC.cleanName(ent.title || ent.id))}</div>
            ${ent.en ? `<div class="tip-en">${DC.esc(ent.en)}</div>` : ''}
          </div>
        </div>
        <div class="tip-badges">
          ${ent.subtag ? `<span class="tag-pill text-gold">${DC.esc(ent.subtag)}</span>` : ''}
          ${ent.exclusive ? '<span class="gem-badge-active">英雄专属</span>' : ''}
          ${ent.patch === 'NEW' ? '<span class="patch-badge-new">NEW</span>' : ''}
          ${ent.patch === 'CHANGED' ? '<span class="patch-badge-changed">改动</span>' : ''}
        </div>
        ${rowHtml}
        ${ent.desc ? `<div class="tip-desc">${DC.esc(ent.desc.slice(0, 220))}</div>` : ''}
        ${heroListFoot}
      `;
    },

    // ------------------------------------------------------------------------
    // Interactive Visual Item Recipe Tree & Gem Rules Modal
    // ------------------------------------------------------------------------
    openRecipeModal(itemId) {
      if (!itemId || !DC.itemById[itemId]) {
        DC.toast('未找到该装备的详细数据', 'warn');
        return;
      }
      DC.hideTooltip();
      const it = DC.itemById[itemId];
      const modal = document.getElementById('recipe-modal');
      const titleEl = document.getElementById('recipe-modal-title');
      const bodyEl = document.getElementById('recipe-modal-body');
      if (!modal || !titleEl || !bodyEl) return;

      const sockets = DC.recursiveSockets(itemId);
      const gr = it.gem_rules || {};
      const overrides = Array.isArray(it.midway_override) ? it.midway_override : [];
      const recipes = DC.getItemRecipes(itemId);

      titleEl.innerHTML = `${DC.nameHtml(it)} <span class="socket-chip" style="margin-left:8px;vertical-align:middle">🔩 ${sockets} 孔</span>`;

      // Recursive tree builder (safe depth cap 4)
      const renderTreeBranch = (cid, isRoot = false, depth = 0, trail = new Set()) => {
        const node = DC.itemById[cid];
        const cn = node ? DC.cleanName(node.cn) : cid;
        const cost = node && node.cost ? `${DC.fmtNum(node.cost)}g` : '';
        const sock = DC.recursiveSockets(cid);
        const iconSrc = node && node.icon ? String(node.icon).trim() : '';
        const icon = iconSrc ? `<img src="${DC.esc(iconSrc)}" alt="">` : '';

        const nodeHtml = `<button type="button" class="rt-node${isRoot ? ' is-root' : ''}" data-open-recipe="${DC.esc(cid)}" ${DC.tipAttrs(node && node.kind === 'antique' ? 'antique' : 'item', cid)}>
          ${icon}
          <span class="rt-node-info">
            <span>${DC.esc(cn)}</span>
            <span class="rt-node-meta">${cost}${cost ? ' · ' : ''}🔩${sock}</span>
          </span>
        </button>`;

        if (depth >= 4 || trail.has(cid)) return `<div class="rt-branch">${nodeHtml}</div>`;
        const nextTrail = new Set(trail);
        nextTrail.add(cid);
        const cRecs = DC.getItemRecipes(cid);
        if (!cRecs.length || !cRecs[0].comps.length) {
          return `<div class="rt-branch">${nodeHtml}</div>`;
        }
        const firstRec = cRecs[0];
        const childrenHtml = firstRec.comps
          .map((subId) => `<div class="rt-child-wrap">${renderTreeBranch(subId, false, depth + 1, nextTrail)}</div>`)
          .join('');
        const scrollHtml = firstRec.scroll_cost > 0
          ? `<div class="rt-child-wrap"><span class="rt-scroll-pill">📜 卷轴 ${DC.fmtNum(firstRec.scroll_cost)}g</span></div>`
          : '';

        return `<div class="rt-branch">${nodeHtml}<div class="rt-children">${childrenHtml}${scrollHtml}</div></div>`;
      };

      const gemStatList = Array.isArray(gr.stat_bonus) ? gr.stat_bonus : [];
      const gemActiveList = Array.isArray(gr.active_bonus) ? gr.active_bonus : [];
      const directHeroes = Array.isArray(it.direct_heroes) ? it.direct_heroes : [];
      const buildsInto = Array.isArray(it.builds_into) ? it.builds_into : [];

      bodyEl.innerHTML = `
        <div class="flex-wrap" style="margin-bottom:14px">
          ${it.cost ? `<span class="stat-chip text-gold">🪙 总价 ${DC.fmtNum(it.cost)} 金币</span>` : ''}
          <span class="socket-chip">🔩 递归总槽位 ${sockets} 孔</span>
          ${it.cooldown ? `<span class="stat-chip">⏱ 冷却 ${DC.esc(DC.fmtCleanVal(it.cooldown))}s</span>` : ''}
          ${it.mana_cost ? `<span class="stat-chip text-cyan">💧 耗蓝 ${DC.esc(DC.fmtCleanVal(it.mana_cost))}</span>` : ''}
          ${it.lto_global ? '<span class="tag-pill text-gold">限时特惠全局池</span>' : ''}
          ${gr.scales_stat ? '<span class="gem-badge-stat">基础属性宝石 ✅</span>' : '<span class="gem-badge-none">基础属性宝石 ✕</span>'}
          ${gr.scales_active ? '<span class="gem-badge-active">主动强化宝石 ✅</span>' : '<span class="gem-badge-none">主动强化宝石 ✕</span>'}
        </div>

        ${overrides.length ? `
          <div class="override-cyan" style="margin-bottom:14px">
            <div class="ov-title">⚡ 迷乱奇境专属魔改参数</div>
            ${overrides.map((line) => `<div>• ${DC.esc(DC.fmtCleanVal(line))}</div>`).join('')}
          </div>
        ` : ''}

        ${it.desc ? `<div class="velvet-card card-pad" style="margin-bottom:14px;white-space:pre-line;color:var(--text-dim);font-size:13px">${DC.esc(it.desc)}</div>` : ''}

        <div class="velvet-card card-pad">
          <div class="flex-between" style="margin-bottom:6px;flex-wrap:wrap;gap:6px">
            <span class="rm-box-title" style="margin:0">🌳 交互式合成路线图（点击任意配件可继续下钻）</span>
            ${recipes.length > 1 ? `<span class="tag-pill">含 ${recipes.length} 种合成配方（展示主路线）</span>` : ''}
          </div>
          <div class="recipe-tree">
            ${renderTreeBranch(itemId, true, 0)}
          </div>
        </div>

        <div class="rm-grid">
          <div class="rm-box">
            <div class="rm-box-title"><span>💎 基础属性宝石生效项</span><span class="rm-count-badge">(${gemStatList.length})</span></div>
            <div class="rm-chip-list">
              ${gemStatList.length
                ? gemStatList.map((s) => `<span class="gem-badge-stat">${DC.esc(DC.localizeStatKey(s))}</span>`).join('')
                : '<span class="text-muted">该装备不受基础属性宝石放大</span>'}
            </div>
          </div>
          <div class="rm-box">
            <div class="rm-box-title"><span>🔥 主动强化宝石生效项</span><span class="rm-count-badge">(${gemActiveList.length})</span></div>
            <div class="rm-chip-list">
              ${gemActiveList.length
                ? gemActiveList.map((s) => `<span class="gem-badge-active">${DC.esc(DC.localizeStatKey(s))}</span>`).join('')
                : '<span class="text-muted">该装备不受主动强化宝石放大</span>'}
            </div>
          </div>
        </div>

        ${buildsInto.length ? `
          <div class="rm-box" style="margin-top:14px">
            <div class="rm-box-title"><span>⬆️ 可进一步合成</span><span class="rm-count-badge">(${buildsInto.length})</span></div>
            <div class="rm-chip-list">
              ${buildsInto.map((pid) => DC.renderItemChip(pid, { showCost: true })).join('')}
            </div>
          </div>
        ` : ''}

        ${directHeroes.length ? `
          <div class="rm-box" style="margin-top:14px">
            <div class="rm-box-title"><span>🛡️ 商店直出英雄池</span><span class="rm-count-badge">(${directHeroes.length} / 31)</span></div>
            <div class="rm-chip-list">
              ${directHeroes.map((slug) => {
                const h = DC.heroBySlug[slug];
                if (!h) return '';
                const hIcon = String(h.icon || '').trim();
                return `<a href="#/hero/${DC.esc(slug)}" class="item-chip" ${DC.tipAttrs('hero', slug)}>${hIcon ? `<img src="${DC.esc(hIcon)}" alt="" style="width:24px;height:24px;border-radius:50%">` : ''}<span>${DC.esc(h.cn)}</span></a>`;
              }).join('')}
            </div>
          </div>
        ` : ''}
      `;

      DC.closeModals('recipe-modal');
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
    },

    // ------------------------------------------------------------------------
    // Shared Match Report Modal Control
    // ------------------------------------------------------------------------
    setMatchModal(title, html) {
      const modal = document.getElementById('match-modal');
      const titleEl = document.getElementById('match-modal-title');
      const bodyEl = document.getElementById('match-modal-body');
      if (!modal || !titleEl || !bodyEl) return;
      titleEl.innerHTML = title || '对局 4 人通关战报';
      bodyEl.innerHTML = html || '';
      DC.closeModals('match-modal');
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
    },

    openMatchModal(titleOrHtml, maybeHtml) {
      if (maybeHtml !== undefined) {
        DC.setMatchModal(titleOrHtml, maybeHtml);
      } else {
        DC.setMatchModal('对局 4 人通关战报', titleOrHtml);
      }
    },

    openWechatModal() {
      const modal = document.getElementById('wechat-modal');
      if (!modal) return;
      DC.closeModals('wechat-modal');
      DC.closeMobileDrawer();
      DC.hideTooltip();
      // Always bust browser disk cache on QR images so long-open SPA tabs never show a full/expired group QR
      const bust = Math.floor(Date.now() / 60000);
      modal.querySelectorAll('img.wechat-qr-img').forEach((img) => {
        const base = (img.getAttribute('src') || '').split('?')[0];
        if (base) img.setAttribute('src', `${base}?t=${bust}`);
      });
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
    },

    // ------------------------------------------------------------------------
    // Sponsor Badges, 100K Builders Wall & WeChat Support Modal
    // ------------------------------------------------------------------------
    SPONSOR_TIERS: {
      founder: {
        tier: 'founder',
        icon: '👑',
        label: '站长 · 数据站创始人',
        shortLabel: '站长',
        cls: 'is-founder',
        hasGoldFrame: true,
        accent: '#fde68a',
      },
      patron: {
        tier: 'patron',
        icon: '👑',
        label: '迷乱领主',
        shortLabel: '迷乱领主',
        cls: 'is-patron',
        hasGoldFrame: true,
        accent: '#fca5a5',
      },
      builder: {
        tier: 'builder',
        icon: '🏅',
        label: '100K 共建者',
        shortLabel: '100K 共建者',
        cls: 'is-builder',
        hasGoldFrame: true,
        accent: '#f3d98b',
      },
      supporter: {
        tier: 'supporter',
        icon: '☕',
        label: '奶茶赞助者',
        shortLabel: '奶茶赞助者',
        cls: 'is-supporter',
        hasGoldFrame: false,
        accent: '#6ee7b7',
      },
    },
    sponsorsList: [],
    sponsorsById: {},
    sponsorsLoaded: false,

    getSponsor(aid) {
      if (aid === null || aid === undefined || aid === '') return null;
      const key = String(aid).replace(/\D/g, '');
      if (!key) return null;
      return DC.sponsorsById[key] || null;
    },

    getSponsorTierMeta(tier) {
      return DC.SPONSOR_TIERS[String(tier || '').toLowerCase()] || DC.SPONSOR_TIERS.supporter;
    },

    renderSponsorBadge(aid, opts = {}) {
      const sp = typeof aid === 'object' && aid ? aid : DC.getSponsor(aid);
      if (!sp) return '';
      const meta = DC.getSponsorTierMeta(sp.tier);
      const custom = String(sp.custom_title || '').trim();
      let text = `${meta.icon} ${meta.label}`;
      if (sp.tier === 'founder' && custom) {
        text = `${meta.icon} 站长 · ${custom}`;
      } else if (sp.tier === 'patron' && custom) {
        text = `${meta.icon} ${meta.label} · ${custom}`;
      } else if (opts.compact) {
        text = `${meta.icon} ${meta.shortLabel}`;
      }
      const titleTip = `${text} · 感谢支持 dota2midway.site 100K 数据站`;
      return `<span class="sponsor-badge ${meta.cls}${opts.compact ? ' is-compact' : ''}" title="${DC.esc(titleTip)}">${DC.esc(text)}</span>`;
    },

    getPro(aid) {
      if (aid === null || aid === undefined || aid === '') return null;
      return DC.proById[String(aid)] || null;
    },

    renderProBadge(aid, opts = {}) {
      const pro = typeof aid === 'object' && aid ? aid : DC.getPro(aid);
      if (!pro) return '';
      const tag = pro.team_tag ? `[${pro.team_tag}] ` : '';
      const prefix = opts.compact ? 'PRO · ' : `🏆 PRO · ${tag}`;
      const tip = `${pro.name}${pro.team_name ? ` (${pro.team_name})` : ''} · Liquipedia 认证 Dota 2 职业选手`;
      return `<span class="tag-pill" style="font-size:${opts.compact ? '10.5px' : '11.5px'};padding:${opts.compact ? '0 6px' : '2px 8px'};color:#fef08a;border-color:rgba(250,204,21,0.65);background:linear-gradient(135deg,rgba(180,83,9,0.38),rgba(14,116,144,0.34));font-weight:800" title="${DC.esc(tip)}">${DC.esc(prefix)}<span data-no-i18n>${DC.esc(pro.name)}</span></span>`;
    },

    async loadProPlayers() {
      try {
        const res = await fetch(DC.PRO_PLAYERS_URL, { headers: { Accept: 'application/json' } });
        if (!res.ok) return;
        const json = await res.json();
        DC.proMeta = json;
        DC.proList = Array.isArray(json.players) ? json.players : [];
        DC.proById = {};
        DC.proList.forEach((p) => {
          if (p && p.account_id) DC.proById[String(p.account_id)] = p;
        });
        window.dispatchEvent(new CustomEvent('dc:pros-ready', { detail: json }));
      } catch (e) {
        console.warn('[DC] pro_players.json load skipped:', e && e.message);
      }
    },

    async loadProLeaderboard(force = false) {
      if (force) DC.invalidateApiCache('/api/pro-leaderboard');
      if (!force && DC.proLb && Array.isArray(DC.proLb.players) && DC.proLb.players.length > 0 && DC.proLbStatus === 'ready') {
        return DC.proLb;
      }
      if (!force && DC._proLbPromise) return DC._proLbPromise;
      DC.proLbStatus = 'loading';
      const job = (async () => {
        for (let attempt = 0; attempt < 2; attempt++) {
          try {
            if (attempt > 0) DC.invalidateApiCache('/api/pro-leaderboard');
            const res = await DC.apiGet('/api/pro-leaderboard', 15000);
            if (res && res.ok && Array.isArray(res.players) && res.players.length > 0) {
              DC.proLb = res;
              DC.proLbStatus = 'ready';
              window.dispatchEvent(new CustomEvent('dc:pro-lb-ready', { detail: res }));
              return res;
            }
          } catch (e) {
            console.warn(`[DC] /api/pro-leaderboard attempt ${attempt + 1} failed:`, e && e.message);
          }
          if (attempt === 0) await new Promise((r) => setTimeout(r, 650));
        }
        DC.proLbStatus = DC.proLb && Array.isArray(DC.proLb.players) && DC.proLb.players.length > 0 ? 'ready' : 'error';
        return DC.proLb;
      })().finally(() => {
        DC._proLbPromise = null;
      });
      DC._proLbPromise = job;
      return job;
    },

    async loadSponsors(force = false) {
      if (force) DC.invalidateApiCache('/api/sponsors');
      try {
        const res = await DC.apiGet('/api/sponsors', 8000);
        if (res && res.ok) {
          DC.sponsorsList = Array.isArray(res.sponsors) ? res.sponsors : [];
          DC.sponsorsById = {};
          DC.sponsorsList.forEach((s) => {
            if (s && s.account_id) DC.sponsorsById[String(s.account_id)] = s;
          });
          DC.sponsorsLoaded = true;
          DC.renderSponsorWall();
          window.dispatchEvent(new CustomEvent('dc:sponsors-ready', { detail: DC.sponsorsList }));
        }
      } catch (err) {
        console.warn('[DC] /api/sponsors unavailable:', err && err.message);
      }
      return DC.sponsorsList;
    },

    renderSponsorWall() {
      const box = document.getElementById('sponsor-wall-list');
      if (!box) return;
      const list = Array.isArray(DC.sponsorsList) ? DC.sponsorsList : [];
      const countEl = document.getElementById('sponsor-wall-count');
      if (countEl) {
        countEl.textContent = list.length
          ? `已点亮 ${list.length} 位共建者 · 点击任意铭牌直达战绩页`
          : '实时同步自 Cloudflare D1 · 成为首位共建者';
      }
      if (!list.length) {
        box.innerHTML = `<div class="text-dim" style="font-size:12.5px">共建鸣谢墙席位虚位以待，欢迎扫码支持点亮你的专属金色铭牌！</div>`;
        return;
      }
      box.innerHTML = list.map((s) => {
        const meta = DC.getSponsorTierMeta(s.tier);
        const custom = String(s.custom_title || '').trim();
        const sub = custom || meta.label;
        return `
          <a href="#/player/${DC.esc(s.account_id)}" class="sponsor-wall-pill ${meta.cls}" data-modal-close title="查看 ${DC.esc(s.display_name)} 的迷乱奇境战绩主页">
            <span class="sponsor-wall-ico" aria-hidden="true">${meta.icon}</span>
            <span class="sponsor-wall-info">
              <strong class="sponsor-wall-name" data-no-i18n>${DC.esc(s.display_name || `Player #${s.account_id}`)}</strong>
              <span class="sponsor-wall-sub">${DC.esc(sub)} · #${DC.esc(s.account_id)}</span>
            </span>
          </a>
        `;
      }).join('');
      const sponsorModal = document.getElementById('sponsor-modal');
      if (window.DC_I18N && typeof window.DC_I18N.translateDom === 'function') {
        window.DC_I18N.translateDom(sponsorModal || box);
      }
    },

    openSponsorModal() {
      const modal = document.getElementById('sponsor-modal');
      if (!modal) return;
      DC.closeModals('sponsor-modal');
      DC.closeMobileDrawer();
      DC.hideTooltip();
      const bust = Math.floor(Date.now() / 60000);
      modal.querySelectorAll('img.sponsor-qr-img').forEach((img) => {
        const base = (img.getAttribute('src') || '').split('?')[0];
        if (base) img.setAttribute('src', `${base}?t=${bust}`);
      });
      DC.renderSponsorWall();
      DC.loadSponsors(false);
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
    },

    openFeedbackModal(defaultCat) {
      const modal = document.getElementById('feedback-modal');
      if (!modal) return;
      DC.closeModals('feedback-modal');
      DC.closeMobileDrawer();
      DC.hideTooltip();
      const cat = ['bug', 'feature', 'business', 'other'].includes(String(defaultCat || '').toLowerCase())
        ? String(defaultCat).toLowerCase()
        : 'bug';
      DC._fbCategory = cat;
      modal.querySelectorAll('[data-fb-cat]').forEach((b) => {
        b.classList.toggle('is-active', b.getAttribute('data-fb-cat') === cat);
      });
      const statusEl = document.getElementById('fb-status');
      if (statusEl) {
        statusEl.className = 'fb-status';
        statusEl.textContent = '';
      }
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
      const msgEl = document.getElementById('fb-message');
      if (msgEl) setTimeout(() => msgEl.focus(), 60);
    },

    async copyEmail(email) {
      const clean = String(email || 'contact@dota2midway.site').trim();
      if (!clean) return;
      const ok = await DC.copyText(clean);
      const lang = (DC.state && DC.state.lang) || 'zh';
      const T = {
        zh: [`✅ 已复制联系邮箱：${clean}`, `请手动复制邮箱：${clean}`],
        en: [`✅ Copied email: ${clean}`, `Please copy manually: ${clean}`],
        ru: [`✅ Почта скопирована: ${clean}`, `Скопируйте вручную: ${clean}`],
        es: [`✅ Correo copiado: ${clean}`, `Cópialo manualmente: ${clean}`],
        th: [`✅ คัดลอกอีเมลแล้ว: ${clean}`, `กรุณาคัดลอกด้วยตนเอง: ${clean}`],
      }[lang] || [`✅ Copied email: ${clean}`, `Please copy manually: ${clean}`];
      DC.toast(ok ? T[0] : T[1], ok ? 'success' : 'warn');
    },

    buildCleanShareUrl(routePath, queryObj) {
      const lang = (DC.state && DC.state.lang) || 'zh';
      const cleanPath = String(routePath || '/').startsWith('/') ? String(routePath || '/') : `/${routePath}`;
      const prefix = (lang === 'en' || lang === 'ru') ? `/${lang}` : '';
      const sp = new URLSearchParams();
      if (queryObj && typeof queryObj === 'object') {
        Object.entries(queryObj).forEach(([k, v]) => {
          if (v !== undefined && v !== null && v !== '') sp.set(k, String(v));
        });
      }
      const qs = sp.toString();
      const origin = (window.location.origin && /^https?:/i.test(window.location.origin) && !/127\.0\.0\.1|localhost/.test(window.location.origin))
        ? window.location.origin
        : 'https://dota2midway.site';
      return `${origin}${prefix}${cleanPath}${qs ? `?${qs}` : ''}`;
    },

    async copyCleanShareUrl(routePath, queryObj) {
      const url = DC.buildCleanShareUrl(routePath, queryObj);
      const ok = await DC.copyText(url);
      const lang = (DC.state && DC.state.lang) || 'zh';
      const msg = ok
        ? ({ zh: '✅ 专属分享链接已复制！发给队友点开即还原当前参数', en: '✅ Shareable link copied! Anyone opening it sees your exact setup.', ru: '✅ Ссылка скопирована! Откроется с вашими точными настройками.' }[lang] || '✅ Shareable link copied!')
        : url;
      DC.toast(msg, ok ? 'success' : 'warn');
      return url;
    },

    async copyText(text) {
      const str = String(text || '').trim();
      if (!str) return false;
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          await navigator.clipboard.writeText(str);
          return true;
        }
      } catch {
        // Fallback below
      }
      try {
        const ta = document.createElement('textarea');
        ta.value = str;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-9999px';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        const ok = document.execCommand('copy');
        ta.remove();
        return Boolean(ok);
      } catch {
        return false;
      }
    },

    async copySteamId(id) {
      const clean = String(id || '').trim();
      if (!clean) return;
      const ok = await DC.copyText(clean);
      if (ok) {
        DC.toast(`✅ 已复制 Steam 好友码：${clean}（进 Dota 2 / Steam 添加好友即可）`, 'success');
      } else {
        DC.toast(`请手动复制 Steam 好友码：${clean}`, 'warn');
      }
    },

    closeModals(exceptId) {
      document.querySelectorAll('.modal-backdrop.open').forEach((m) => {
        if (exceptId && m.id === exceptId) return;
        m.classList.remove('open');
        m.setAttribute('aria-hidden', 'true');
      });
    },

    // ------------------------------------------------------------------------
    // Mobile Drawer Control
    // ------------------------------------------------------------------------
    openMobileDrawer() {
      const drawer = document.getElementById('mobile-drawer');
      const bd = document.getElementById('mobile-drawer-backdrop');
      const btn = document.getElementById('mobile-menu-btn');
      if (drawer) { drawer.classList.add('open'); drawer.setAttribute('aria-hidden', 'false'); }
      if (bd) { bd.classList.add('open'); bd.setAttribute('aria-hidden', 'false'); }
      if (btn) btn.setAttribute('aria-expanded', 'true');
    },

    closeMobileDrawer() {
      const drawer = document.getElementById('mobile-drawer');
      const bd = document.getElementById('mobile-drawer-backdrop');
      const btn = document.getElementById('mobile-menu-btn');
      if (drawer) { drawer.classList.remove('open'); drawer.setAttribute('aria-hidden', 'true'); }
      if (bd) { bd.classList.remove('open'); bd.setAttribute('aria-hidden', 'true'); }
      if (btn) btn.setAttribute('aria-expanded', 'false');
    },

    // ------------------------------------------------------------------------
    // Global `/` Spotlight Search Engine
    // ------------------------------------------------------------------------
    _buildSearchIndex() {
      const idx = [];
      const data = DC.data;
      if (!data) return;

      // Heroes
      Object.values(DC.heroBySlug).forEach((h) => {
        idx.push({
          group: 'hero',
          tag: '英雄',
          id: h.slug,
          title: h.cn,
          en: h.en,
          sub: `${(ATTR_META[h.primary_attr] || ATTR_META.all).cn} · ${h.isFree ? '免费' : `${h.unlockCost} 齿轮解锁`} · ${h.exclusive_relics} 专属纪念品`,
          icon: h.icon,
          keywords: `${h.cn} ${h.en} ${h.slug} ${(h.aliases || []).join(' ')}`.toLowerCase(),
          action: () => DC.navigate(`#/hero/${h.slug}`),
        });
      });

      // Items & Antiques
      Object.values(DC.itemById).forEach((it) => {
        idx.push({
          group: 'item',
          tag: it.kind === 'antique' ? '古董' : '装备',
          id: it.id,
          title: DC.cleanName(it.cn),
          en: DC.cleanName(it.en),
          sub: `${it.cost ? `${DC.fmtNum(it.cost)}g · ` : ''}🔩${DC.recursiveSockets(it.id)}孔${it.gem_rules && it.gem_rules.scales_active ? ' · 主动宝石✅' : ''}`,
          icon: it.icon,
          keywords: `${it.cn} ${it.en} ${it.id} ${it.kind}`.toLowerCase(),
          action: () => DC.openRecipeModal(it.id),
        });
      });

      // Hero Abilities
      Object.values(DC.abilityById).forEach((ab) => {
        if (ab.isBoss) return;
        idx.push({
          group: 'ability',
          tag: '技能',
          id: ab.id,
          title: DC.cleanName(ab.cn || ab.id),
          en: DC.cleanName(ab.en || ''),
          sub: `${ab.heroCn || ''} 技能`,
          icon: ab.icon,
          keywords: `${ab.cn || ''} ${ab.en || ''} ${ab.heroCn || ''} ${ab.id}`.toLowerCase(),
          action: () => DC.navigate(`#/hero/${ab.heroSlug}`),
        });
      });

      // Relics / Souvenirs
      (DC.entriesByCategory.relic || []).forEach((r) => {
        idx.push({
          group: 'relic',
          tag: '纪念品',
          id: r.id,
          title: DC.cleanName(r.title),
          en: DC.cleanName(r.en),
          sub: r.exclusive ? '英雄专属纪念品' : '通用纪念品',
          icon: r.icon,
          keywords: `${r.title} ${r.en} ${r.desc || ''}`.toLowerCase(),
          action: () => {
            if (r.hero) DC.navigate(`#/hero/${r.hero}`);
            else DC.navigate(`#/catalog?subtab=relic&q=${encodeURIComponent(r.title)}`);
          },
        });
      });

      // Bosses
      (data.bestiary || []).forEach((b) => {
        idx.push({
          group: 'world',
          tag: 'Boss',
          id: b.id,
          title: DC.cleanName(b.cn),
          en: DC.cleanName(b.en),
          sub: b.act || '奇境 Boss',
          icon: b.icon,
          keywords: `${b.cn} ${b.en} ${b.act || ''} boss`.toLowerCase(),
          action: () => DC.navigate(`#/boss/${b.id}`),
        });
      });

      // NPCs
      (data.npc_directory || []).forEach((n) => {
        idx.push({
          group: 'world',
          tag: 'NPC',
          id: n.id,
          title: DC.cleanName(n.cn),
          en: DC.cleanName(n.en),
          sub: n.tag || '奇境事件 NPC',
          icon: n.icon,
          keywords: `${n.cn} ${n.en} ${n.tag || ''} npc`.toLowerCase(),
          action: () => DC.navigate('#/boss?subtab=stages'),
        });
      });

      // Blessings
      ((data.blessings_graph && data.blessings_graph.nodes) || []).forEach((node) => {
        idx.push({
          group: 'world',
          tag: '齿轮祝福',
          id: node.id,
          title: DC.cleanName(node.title || node.cn),
          en: '',
          sub: `${node.branch_name}分支 · ${node.cost} 齿轮点`,
          icon: node.icon,
          keywords: `${node.title} ${node.cn} ${node.branch_name} 齿轮 祝福`.toLowerCase(),
          action: () => DC.navigate('#/upgrades'),
        });
      });

      // Carnival Toolbox Utilities (all 10 interactive tools searchable via "/" Spotlight!)
      const toolEntries = [
        { id: 'tool_block', title: '近战英雄先天格挡计算器', en: 'Melee Innate Damage Block Calculator', sub: '难1–999 零伤阈值 · 邪异/精英/Boss 格挡判定', icon: 'art/items/crimson_guard.png', keywords: 'block melee innate damage zero dmg eldritch elite boss crimson vanguard 格挡 近战 先天 零伤 邪异 блок ближний', hash: '#/tools/block' },
        { id: 'tool_shop', title: '奇境真实商店刷新模拟器', en: 'Authentic Shop Reroll Simulator', sub: '幕数物价上限 · 12×小件升级权重 · 实时精确概率', icon: 'art/antiques/dark_carnival_gold_bag_pickup.png', keywords: 'shop reroll simulator odds weight active gem necro 商店 刷新 模拟 概率 死灵书 主动宝石 лавка реролл', hash: '#/tools/shop' },
        { id: 'tool_rubick', title: '拉比克装备兑换概率计算器', en: 'Rubick Exchange Probability Calculator', sub: '全31英雄 · 10秒原价/垫宝石 · 古董与T6神圣概率', icon: 'art/antiques/dark_carnival_souvenir_upgrader.png', keywords: 'rubick exchange trade antique divine scepter shattered 拉比克 兑换 古董 神圣宝石 破碎神杖 рубик обмен', hash: '#/tools/rubick' },
        { id: 'tool_armor', title: 'Dota 2 减甲增伤曲线计算器', en: 'Armor Reduction & Physical DPS Curve', sub: '正甲破甲收益 · 负甲递减与 2.00× 封顶曲线', icon: 'art/items/desolator.png', keywords: 'armor reduction minus physical dps curve desolator assault 减甲 护甲 增伤 物理 броня', hash: '#/tools/armor' },
        { id: 'tool_kill', title: '难N 邪异怪 / Boss 血量与斩杀线计算器', en: 'Diff-N Eldritch Mob & Boss Kill Calculator', sub: '官方 .dem ±1 血公式 · 一刀秒杀与击杀刀数', icon: 'art/bosses/cogliacci.png', keywords: 'kill oneshot burst eldritch boss hp cogliacci aghanim 斩杀 秒杀 血量 邪异 木偶王 ваншот', hash: '#/tools/kill' },
        { id: 'tool_cdr', title: '冷却缩减 (CDR) & 攻速 BAT 阈值计算器', en: 'Multiplicative CDR & Attack Speed BAT Calc', sub: '乘法减CD无缝覆盖 · 全31英雄 BAT 与 700 攻速上限', icon: 'art/items/octarine_core.png', keywords: 'cdr cooldown reduction attack speed bat uptime octarine 冷却 缩减 攻速 阈值 перезарядка скорость', hash: '#/tools/cdr' },
        { id: 'tool_ehp', title: '魔抗乘法叠加 & 综合肉度 EHP 计算器', en: 'Magic Resistance & Combined EHP Calculator', sub: '物理/魔法有效血量 · 闪避/减伤与下一件防御对比', icon: 'art/items/pipe.png', keywords: 'ehp magic resist mr pipe shroud glimmer tank survival 魔抗 肉度 有效血量 烟斗 сопротивление магии', hash: '#/tools/ehp' },
        { id: 'tool_shuffle', title: '第10关洗牌开箱自动追踪器 (24箱)', en: 'Stage 10 Mystery Shuffle 24-Box Auto-Tracker', sub: '0.2秒本地自动解算 7 轮洗牌 · 4人500金报点', icon: 'art/antiques/dark_carnival_life_pickup.png', keywords: 'shuffle box chest mystery stage 10 tracker 500g 洗牌 开箱 24箱 盲盒 追踪 сундуки', hash: '#/tools/shuffle' },
        { id: 'tool_souvenirs', title: '3合1 成就截图扫描器 (纪念品/古董/全英雄)', en: '3-in-1 Achievement Screenshot Scanner', sub: '粘贴截图自动查 184纪念品 / 22古董 / 31全英雄缺漏', icon: 'art/antiques/dark_carnival_aghanims_tome.png', keywords: 'souvenir antique achievement scanner screenshot missing 纪念品 古董 成就 截图 扫描 缺漏 сувениры достижения', hash: '#/tools/souvenirs' },
        { id: 'tool_wheel', title: '31英雄命运转盘 & 4人随机车队', en: 'Dark Carnival 31-Hero Roulette Wheel', sub: '一键随机摇英雄或4人开黑阵容体检', icon: 'art/antiques/dark_carnival_curiosity_pickup.png', keywords: 'wheel roulette random hero squad 4p 转盘 选人 随机 车队 рулетка', hash: '#/tools/wheel' },
      ];
      toolEntries.forEach((t) => {
        idx.push({
          group: 'tool',
          tag: '小工具',
          id: t.id,
          title: t.title,
          en: t.en,
          sub: t.sub,
          icon: t.icon,
          keywords: `${t.title} ${t.en} ${t.sub} ${t.keywords}`.toLowerCase(),
          action: () => DC.navigate(t.hash),
        });
      });

      DC._searchIndex = idx;
    },

    openSearch(initialQuery = '') {
      const modal = document.getElementById('spotlight-modal');
      const input = document.getElementById('spotlight-input');
      if (!modal || !input) return;

      DC.closeModals('spotlight-modal');
      DC.closeMobileDrawer();
      DC.hideTooltip();

      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
      input.value = initialQuery;
      DC._spotlightIdx = 0;
      DC._renderSpotlight(initialQuery);
      setTimeout(() => {
        input.focus();
        input.select();
      }, 30);
    },

    _renderSpotlight(rawQuery) {
      const resEl = document.getElementById('spotlight-results');
      if (!resEl) return;
      const q = String(rawQuery || '').trim();
      const ql = q.toLowerCase();
      const filter = DC._spotlightFilter;
      const actions = [];

      // Numeric 7–11 digit ID shortcut -> Player lookup or Match import
      if (/^\d{7,12}$/.test(q)) {
        actions.push({
          isAction: true,
          title: `作为 Steam 好友码查询个人战绩：${q}`,
          sub: '跳转至「查战绩」页面自动拉取该玩家迷乱奇境历史通关记录',
          icon: 'art/brand/emblem_act2.webp',
          tag: '查战绩',
          action: () => DC.navigate(`#/player/${q}`),
        });
        actions.push({
          isAction: true,
          title: `作为对局 Match ID 导入排行榜：${q}`,
          sub: '跳转至「榜单」页面并自动填入对局 ID 发起解析入库',
          icon: 'art/ui/obj_boss.png',
          tag: '导对局',
          action: () => DC.navigate(`#/leaderboard?import=${q}`),
        });
      }

      let list = DC._searchIndex;
      if (filter !== 'all') {
        list = list.filter((x) => x.group === filter);
      }

      let matched;
      if (!ql) {
        // Default curated quick picks
        const heroes = list.filter((x) => x.group === 'hero').slice(0, 6);
        const others = list.filter((x) => x.group !== 'hero').slice(0, 6);
        matched = [...heroes, ...others].slice(0, 12);
      } else {
        matched = list
          .map((item) => {
            let score = 0;
            const tl = (item.title || '').toLowerCase();
            const el = (item.en || '').toLowerCase();
            if (tl === ql || el === ql) score = 100;
            else if (tl.startsWith(ql) || el.startsWith(ql)) score = 75;
            else if (tl.includes(ql) || el.includes(ql)) score = item.group === 'tool' ? 68 : 48;
            else if (item.keywords.includes(ql)) score = item.group === 'tool' ? 36 : 20;
            return score > 0 ? { item, score } : null;
          })
          .filter(Boolean)
          .sort((a, b) => b.score - a.score)
          .slice(0, 24)
          .map((x) => x.item);
      }

      DC._spotlightMatches = [...actions, ...matched];
      if (DC._spotlightIdx >= DC._spotlightMatches.length) DC._spotlightIdx = 0;

      if (!DC._spotlightMatches.length) {
        resEl.innerHTML = `<div class="empty-state" style="margin:12px">未找到与「${DC.esc(q)}」匹配的条目，试试英雄简称（如“拍拍”“电狗”“火枪”）或粘贴 9~10 位对局/好友码。</div>`;
        return;
      }

      resEl.innerHTML = DC._spotlightMatches
        .map((m, i) => `
          <button type="button" class="spotlight-item${m.isAction ? ' spotlight-action-card' : ''}${i === DC._spotlightIdx ? ' is-selected' : ''}" data-sidx="${i}">
            ${m.icon ? `<img src="${DC.esc(m.icon)}" alt="" loading="lazy">` : ''}
            <div class="spotlight-item-main">
              <div class="spotlight-item-title">${DC.esc(m.title)}${m.en && DC.state.showEN ? ` <span class="text-muted">(${DC.esc(m.en)})</span>` : ''}</div>
              <div class="spotlight-item-sub">${DC.esc(m.sub || '')}</div>
            </div>
            <span class="tag-pill text-gold">${DC.esc(m.tag)}</span>
          </button>
        `)
        .join('');
    },

    // ------------------------------------------------------------------------
    // Toast Notifications
    // ------------------------------------------------------------------------
    toast(msg, kind = 'info', duration = 3200) {
      const stack = document.getElementById('dc-toast-stack');
      if (!stack || !msg) return;
      const el = document.createElement('div');
      el.className = `dc-toast toast-${kind}`;
      el.textContent = String(msg);
      stack.appendChild(el);
      setTimeout(() => {
        el.classList.add('is-leaving');
        setTimeout(() => el.remove(), 220);
      }, duration);
    },

    // ------------------------------------------------------------------------
    // Global Events & Bootloader
    // ------------------------------------------------------------------------
    _bindGlobalEvents() {
      // Header Search & EN Toggle
      const searchBtn = document.getElementById('open-search-btn');
      if (searchBtn) searchBtn.addEventListener('click', () => DC.openSearch());

      const enBtn = document.getElementById('toggle-en');
      if (enBtn) enBtn.addEventListener('click', () => DC.toggleEN());

      // Mobile Drawer Controls
      const mBtn = document.getElementById('mobile-menu-btn');
      if (mBtn) mBtn.addEventListener('click', () => DC.openMobileDrawer());
      const mClose = document.getElementById('mobile-drawer-close');
      if (mClose) mClose.addEventListener('click', () => DC.closeMobileDrawer());
      const mBd = document.getElementById('mobile-drawer-backdrop');
      if (mBd) mBd.addEventListener('click', () => DC.closeMobileDrawer());
      const mSearch = document.getElementById('mobile-search-btn');
      if (mSearch) mSearch.addEventListener('click', () => DC.openSearch());
      const mEn = document.getElementById('mobile-toggle-en');
      if (mEn) mEn.addEventListener('click', () => DC.toggleEN());

      document.querySelectorAll('.mobile-nav-link').forEach((link) => {
        link.addEventListener('click', () => DC.closeMobileDrawer());
      });

      // Modal Backdrops & Close Buttons
      document.querySelectorAll('.modal-backdrop').forEach((bd) => {
        bd.addEventListener('click', (e) => {
          if (e.target === bd) DC.closeModals();
        });
      });
      document.querySelectorAll('[data-modal-close]').forEach((btn) => {
        btn.addEventListener('click', () => DC.closeModals());
      });

      // Spotlight Input, Filters & Result Clicks
      const spInput = document.getElementById('spotlight-input');
      if (spInput) {
        spInput.addEventListener('input', () => {
          DC._spotlightIdx = 0;
          DC._renderSpotlight(spInput.value);
        });
        spInput.addEventListener('keydown', (e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (DC._spotlightMatches.length) {
              DC._spotlightIdx = (DC._spotlightIdx + 1) % DC._spotlightMatches.length;
              DC._renderSpotlight(spInput.value);
            }
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (DC._spotlightMatches.length) {
              DC._spotlightIdx = (DC._spotlightIdx - 1 + DC._spotlightMatches.length) % DC._spotlightMatches.length;
              DC._renderSpotlight(spInput.value);
            }
          } else if (e.key === 'Enter') {
            e.preventDefault();
            const pick = DC._spotlightMatches[DC._spotlightIdx];
            if (pick && typeof pick.action === 'function') {
              DC.closeModals();
              pick.action();
            }
          }
        });
      }

      const spFilters = document.getElementById('spotlight-filters');
      if (spFilters) {
        spFilters.addEventListener('click', (e) => {
          const btn = e.target.closest('[data-sfilter]');
          if (!btn) return;
          DC._spotlightFilter = btn.getAttribute('data-sfilter') || 'all';
          spFilters.querySelectorAll('[data-sfilter]').forEach((b) => b.classList.toggle('is-active', b === btn));
          DC._spotlightIdx = 0;
          DC._renderSpotlight(spInput ? spInput.value : '');
        });
      }

      const spResults = document.getElementById('spotlight-results');
      if (spResults) {
        spResults.addEventListener('click', (e) => {
          const row = e.target.closest('[data-sidx]');
          if (!row) return;
          const pick = DC._spotlightMatches[Number(row.getAttribute('data-sidx'))];
          if (pick && typeof pick.action === 'function') {
            DC.closeModals();
            pick.action();
          }
        });
      }

      // Global Delegated Clicks (WeChat Modal, Copy Steam Friend ID, Recipe Modal)
      document.addEventListener('click', (e) => {
        if (!e.target || !e.target.closest) return;

        const wechatTrigger = e.target.closest('[data-open-wechat]');
        if (wechatTrigger) {
          e.preventDefault();
          DC.openWechatModal();
          return;
        }

        const sponsorTrigger = e.target.closest('[data-open-sponsor]');
        if (sponsorTrigger) {
          e.preventDefault();
          DC.openSponsorModal();
          return;
        }

        const feedbackTrigger = e.target.closest('[data-open-feedback]');
        if (feedbackTrigger) {
          e.preventDefault();
          DC.openFeedbackModal(feedbackTrigger.getAttribute('data-open-feedback'));
          return;
        }

        const copyEmailTrigger = e.target.closest('[data-copy-email]');
        if (copyEmailTrigger) {
          e.preventDefault();
          DC.copyEmail(copyEmailTrigger.getAttribute('data-copy-email'));
          return;
        }

        const modalCloseEl = e.target.closest('[data-modal-close]');
        if (modalCloseEl && modalCloseEl.tagName === 'A') {
          DC.closeModals();
        }

        const copySteamTrigger = e.target.closest('[data-copy-steam]');
        if (copySteamTrigger) {
          e.preventDefault();
          const fid = copySteamTrigger.getAttribute('data-copy-steam');
          if (fid) DC.copySteamId(fid);
          return;
        }

        const recipeTrigger = e.target.closest('[data-open-recipe]');
        if (recipeTrigger) {
          e.preventDefault();
          const itemId = recipeTrigger.getAttribute('data-open-recipe');
          if (itemId) DC.openRecipeModal(itemId);
        }
      });

      // Global Keyboard Shortcuts: `/` or `Cmd+K` for Spotlight, `Escape` to close modals/drawer
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          DC.closeModals();
          DC.closeMobileDrawer();
          DC.hideTooltip();
          return;
        }
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
          e.preventDefault();
          DC.openSearch();
          return;
        }
        if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey) {
          const tag = (document.activeElement && document.activeElement.tagName || '').toLowerCase();
          if (tag === 'input' || tag === 'textarea' || tag === 'select' || (document.activeElement && document.activeElement.isContentEditable)) {
            return;
          }
          e.preventDefault();
          DC.openSearch();
        }
      });

      // Hash & Clean-URL Popstate Router Listeners
      window.addEventListener('hashchange', () => {
        DC._applyRoute(DC.resolveInitialRoute());
      });
      window.addEventListener('popstate', () => {
        DC._applyRoute(DC.resolveInitialRoute(), { noScroll: true });
      });

      // Feedback Modal Category Pills & Submit
      const fbCatRow = document.getElementById('fb-cat-row');
      if (fbCatRow) {
        fbCatRow.addEventListener('click', (e) => {
          const btn = e.target.closest('[data-fb-cat]');
          if (!btn) return;
          DC._fbCategory = btn.getAttribute('data-fb-cat') || 'bug';
          fbCatRow.querySelectorAll('[data-fb-cat]').forEach((b) => b.classList.toggle('is-active', b === btn));
        });
      }

      const fbForm = document.getElementById('feedback-form');
      if (fbForm) {
        fbForm.addEventListener('submit', async (e) => {
          e.preventDefault();
          const msgEl = document.getElementById('fb-message');
          const contactEl = document.getElementById('fb-contact');
          const hpEl = document.getElementById('fb-website');
          const btnEl = document.getElementById('fb-submit-btn');
          const statusEl = document.getElementById('fb-status');
          const lang = (DC.state && DC.state.lang) || 'zh';
          const MSG = {
            zh: {
              short: '请至少输入 4 个字的反馈内容。',
              sending: '提交中…',
              ok: '✅ 已收到你的反馈！站长会尽快查看（如需发截图也可直接发邮件至 contact@dota2midway.site）。',
              err: '提交失败，请稍后重试或直接发邮件至 contact@dota2midway.site。',
              submit: '🚀 提交反馈',
            },
            en: {
              short: 'Please enter at least 4 characters.',
              sending: 'Sending…',
              ok: '✅ Feedback received! Thanks — for screenshots you can also email contact@dota2midway.site.',
              err: 'Failed to submit. Please try again or email contact@dota2midway.site directly.',
              submit: '🚀 Send Feedback',
            },
            ru: {
              short: 'Введите минимум 4 символа.',
              sending: 'Отправка…',
              ok: '✅ Спасибо! Сообщение получено. Скриншоты также можно прислать на contact@dota2midway.site.',
              err: 'Ошибка отправки. Попробуйте позже или напишите на contact@dota2midway.site.',
              submit: '🚀 Отправить',
            },
            es: {
              short: 'Escribe al menos 4 caracteres.',
              sending: 'Enviando…',
              ok: '✅ ¡Recibido! Gracias — para capturas también puedes escribir a contact@dota2midway.site.',
              err: 'Error al enviar. Inténtalo de nuevo o escribe a contact@dota2midway.site.',
              submit: '🚀 Enviar',
            },
            th: {
              short: 'กรุณากรอกอย่างน้อย 4 ตัวอักษร',
              sending: 'กำลังส่ง…',
              ok: '✅ ได้รับข้อความแล้ว ขอบคุณครับ! (ส่งภาพหน้าจอเพิ่มได้ที่ contact@dota2midway.site)',
              err: 'ส่งไม่สำเร็จ กรุณาลองใหม่หรือส่งอีเมลมาที่ contact@dota2midway.site',
              submit: '🚀 ส่งข้อความ',
            },
          }[lang] || {};

          const message = (msgEl ? msgEl.value : '').trim();
          if (message.length < 4) {
            if (statusEl) {
              statusEl.className = 'fb-status is-err';
              statusEl.textContent = MSG.short || 'Please enter at least 4 characters.';
            }
            if (msgEl) msgEl.focus();
            return;
          }

          if (btnEl) {
            btnEl.disabled = true;
            btnEl.textContent = MSG.sending || 'Sending…';
          }
          if (statusEl) {
            statusEl.className = 'fb-status';
            statusEl.textContent = '';
          }

          try {
            const resp = await fetch(`${DC.API_BASE}/api/feedback`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                category: DC._fbCategory || 'bug',
                message,
                contact: (contactEl ? contactEl.value : '').trim(),
                page: window.location.hash || '#/',
                lang,
                website: hpEl ? hpEl.value : '',
              }),
            });
            const data = await resp.json().catch(() => ({}));
            if (!resp.ok || !data.ok) {
              throw new Error(data.error || `HTTP ${resp.status}`);
            }
            if (msgEl) msgEl.value = '';
            if (statusEl) {
              statusEl.className = 'fb-status is-ok';
              statusEl.textContent = MSG.ok;
            }
            DC.toast(MSG.ok, 'success', 4200);
          } catch (err) {
            if (statusEl) {
              statusEl.className = 'fb-status is-err';
              statusEl.textContent = (err && err.message && /wait|too many/i.test(err.message)) ? err.message : MSG.err;
            }
          } finally {
            if (btnEl) {
              btnEl.disabled = false;
              btnEl.textContent = MSG.submit || '🚀 Send Feedback';
            }
          }
        });
      }
    },

    reloadHeroGuides() {
      if (DC.heroGuidesStatus === 'loading' && DC._heroGuidesInflight) return DC._heroGuidesInflight;
      DC.heroGuidesStatus = 'loading';
      window.dispatchEvent(new CustomEvent('dc:hero-guides-ready', { detail: DC.heroGuides || null }));

      const fetchGuidesOnce = (attempt = 1) => DC.apiGet('/api/hero-guides', 20000)
        .then((res) => {
          if (!res || !res.heroes) throw new Error('Invalid hero-guides payload');
          DC.heroGuides = res;
          DC.heroGuidesStatus = 'ready';
          DC._heroGuidesInflight = null;
          try { sessionStorage.setItem('dc_hero_guides_cache_v1', JSON.stringify(res)); } catch {}
          window.dispatchEvent(new CustomEvent('dc:hero-guides-ready', { detail: res }));
          return res;
        })
        .catch((err) => {
          console.warn(`[DC] /api/hero-guides attempt ${attempt} failed:`, err && err.message);
          if (attempt < 3) {
            return new Promise((resolve) => setTimeout(() => resolve(fetchGuidesOnce(attempt + 1)), attempt * 1400));
          }
          DC._heroGuidesInflight = null;
          if (!DC.heroGuides) {
            DC.heroGuidesStatus = 'error';
            window.dispatchEvent(new CustomEvent('dc:hero-guides-ready', { detail: null }));
          }
          return null;
        });

      DC._heroGuidesInflight = fetchGuidesOnce(1);
      return DC._heroGuidesInflight;
    },

    async _fetchLiveFeeds() {
      // Fetch /api/meta and /api/updates in parallel without blocking initial catalog render
      DC.metaStatus = 'loading';
      DC.updatesStatus = 'loading';
      // Hydrate instant session cache if available so souvenir winrates never vanish on refresh/network blip
      if (!DC.heroGuides) {
        try {
          const cached = sessionStorage.getItem('dc_hero_guides_cache_v1');
          if (cached) {
            const parsed = JSON.parse(cached);
            if (parsed && parsed.heroes) {
              DC.heroGuides = parsed;
              DC.heroGuidesStatus = 'ready';
            }
          }
        } catch {}
      }
      const heroGuidesPromise = DC.reloadHeroGuides();

      const fetchMetaOnce = (attempt = 1) => DC.apiGet('/api/meta', 18000)
        .then((res) => {
          if (!res) {
            DC.metaStatus = 'error';
            window.dispatchEvent(new CustomEvent('dc:meta-ready', { detail: null }));
            return;
          }
          DC.meta = res;
          DC.metaStatus = 'ready';
          DC.heroMetaBySlug = {};
          (res.hero_meta || []).forEach((h) => {
            const slug = h.slug || HERO_ID_TO_SLUG[Number(h.hero_id)];
            if (slug) DC.heroMetaBySlug[slug] = h;
          });
          window.dispatchEvent(new CustomEvent('dc:meta-ready', { detail: res }));
        })
        .catch((err) => {
          console.warn(`[DC] /api/meta attempt ${attempt} failed:`, err && err.message);
          if (attempt < 2) {
            setTimeout(() => fetchMetaOnce(attempt + 1), 1500);
            return;
          }
          DC.metaStatus = 'error';
          window.dispatchEvent(new CustomEvent('dc:meta-ready', { detail: null }));
        });
      const metaPromise = fetchMetaOnce(1);

      const updatesPromise = DC.apiGet('/api/updates', 10000)
        .then((res) => {
          if (!res) {
            DC.updatesStatus = 'error';
            window.dispatchEvent(new CustomEvent('dc:updates-ready', { detail: null }));
            return;
          }
          DC.updates = res;
          DC.updatesStatus = 'ready';
          window.dispatchEvent(new CustomEvent('dc:updates-ready', { detail: res }));
        })
        .catch((err) => {
          DC.updatesStatus = 'error';
          console.warn('[DC] /api/updates unavailable:', err && err.message);
          window.dispatchEvent(new CustomEvent('dc:updates-ready', { detail: null }));
        });

      const sponsorsPromise = DC.loadSponsors(false);
      const prosPromise = DC.loadProPlayers();

      await Promise.allSettled([metaPromise, heroGuidesPromise, updatesPromise, sponsorsPromise, prosPromise]);
    },

    async boot() {
      DC._syncENUI();
      DC._bindGlobalEvents();
      DC.initTooltips();

      try {
        const res = await fetch(DC.CATALOG_URL, { headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const catalog = await res.json();
        DC.buildIndexes(catalog);

        // Update Client Version Pills
        const verText = `Client ${catalog.version || '7030'}`;
        ['nav-client-ver', 'mobile-client-ver', 'footer-client-ver'].forEach((id) => {
          const el = document.getElementById(id);
          if (el) el.textContent = verText;
        });

        DC.bootReady = true;
        window.dispatchEvent(new CustomEvent('dc:catalog-ready', { detail: catalog }));

        // Render initial route immediately (supports both #/... and clean SEO pathnames like /tools/block/ or /heroes/arc_warden/)
        DC._applyRoute(DC.resolveInitialRoute(), { noScroll: true });

        // Hydrate live meta & updates in background
        DC._fetchLiveFeeds();
      } catch (err) {
        console.error('[DC] Boot failed:', err);
        const home = document.getElementById('view-home');
        if (home) {
          home.innerHTML = `
            <div class="error-state theater-frame" style="max-width:640px;margin:40px auto">
              <h2 class="display-title text-crimson">奇境百科核心数据加载失败</h2>
              <p style="margin:10px 0 18px">${DC.esc(err && err.message ? err.message : String(err))}</p>
              <button type="button" class="btn-gold" onclick="location.reload()">重新载入</button>
            </div>
          `;
        }
      }
    },
  };

  window.DC = DC;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => DC.boot());
  } else {
    DC.boot();
  }
})();
