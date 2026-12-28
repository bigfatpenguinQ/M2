package main

import (
	"encoding/json"
	"flag"
	"fmt"
	"io"
	"math"
	"os"
	"sort"
	"strings"

	"github.com/dotabuff/manta"
	"github.com/dotabuff/manta/dota"
)

type Gem struct {
	ID  string `json:"id"`
	Lv  int    `json:"lv"`
	Eld int    `json:"e,omitempty"`
}

type ItemBuild struct {
	Slot int    `json:"s"`
	ID   string `json:"id"`
	Gems []Gem  `json:"g,omitempty"`
}

type TimelineBuy struct {
	Round int    `json:"r"`
	ID    string `json:"id"`
}

type RelicTiming struct {
	Round int `json:"r"`
	Sec   int `json:"t,omitempty"`
}

type relicAcqInfo struct {
	tick  uint32
	round int
	sec   int
}

type PlayerBuild struct {
	Slot       int           `json:"s"`
	Hero       string        `json:"h"`
	AccountID  int64         `json:"aid,omitempty"`
	Name       string        `json:"nm,omitempty"`
	Relics     []string      `json:"r,omitempty"`
	RelicTimes []RelicTiming `json:"rt,omitempty"`
	Items      []ItemBuild   `json:"i,omitempty"`
	Skills     []string      `json:"sk,omitempty"`
	Timeline   []TimelineBuy `json:"tl,omitempty"`
	Scepter    bool          `json:"sc,omitempty"`
	Shard      bool          `json:"sh,omitempty"`
	RespLeft   int           `json:"rl,omitempty"`
	Lives      int           `json:"l,omitempty"`
	Tomes      int           `json:"t,omitempty"`
	Rerolls    int           `json:"rr,omitempty"`
	Damage     int64         `json:"d,omitempty"`
	BossDamage int64         `json:"bd,omitempty"`
	Healing    int64         `json:"hl,omitempty"`
	Kills      int           `json:"k,omitempty"`
	Crates     int           `json:"cr,omitempty"`
	TotalGold  int           `json:"tg,omitempty"`
	GoldSpent  int           `json:"gs,omitempty"`
	NetWorth   int           `json:"nw,omitempty"`
}

type DemPlayerIdentity struct {
	Slot      int    `json:"s"`
	Hero      string `json:"h,omitempty"`
	AccountID int64  `json:"aid,omitempty"`
	Name      string `json:"nm,omitempty"`
}

type FullBuild struct {
	Round   int           `json:"round,omitempty"`
	Arena   string        `json:"arena,omitempty"`
	Boss    string        `json:"boss,omitempty"`
	Players []PlayerBuild `json:"p"`
}

type Result struct {
	OK         bool       `json:"ok"`
	RawDiff    int32      `json:"raw_diff"`
	Difficulty int32      `json:"difficulty"`
	GameMode   int32      `json:"game_mode"`
	GameState  int32      `json:"game_state"`
	GameBuild  uint32     `json:"game_build"`
	Tick       uint32              `json:"tick"`
	Seed       int32               `json:"seed,omitempty"`
	Truncated  bool                `json:"truncated,omitempty"`
	Players    []DemPlayerIdentity `json:"players,omitempty"`
	Build      *FullBuild          `json:"build,omitempty"`
	Error      string              `json:"error,omitempty"`
}

func toInt(v interface{}) int {
	if v == nil {
		return 0
	}
	switch t := v.(type) {
	case int:
		return t
	case int32:
		return int(t)
	case int64:
		return int(t)
	case uint32:
		return int(t)
	case uint64:
		return int(t)
	case float32:
		f := float64(t)
		if math.IsNaN(f) || math.IsInf(f, 0) {
			return 0
		}
		return int(f)
	case float64:
		if math.IsNaN(t) || math.IsInf(t, 0) {
			return 0
		}
		return int(t)
	default:
		var n int
		fmt.Sscanf(fmt.Sprintf("%v", v), "%d", &n)
		return n
	}
}

func toHandle(v interface{}) uint64 {
	if v == nil {
		return 0
	}
	switch t := v.(type) {
	case uint32:
		return uint64(t)
	case uint64:
		return t
	case int32:
		if t < 0 {
			return 0
		}
		return uint64(t)
	case int64:
		if t < 0 {
			return 0
		}
		return uint64(t)
	default:
		var n uint64
		fmt.Sscanf(fmt.Sprintf("%v", v), "%d", &n)
		return n
	}
}

func derefEntity(ents map[int32]*manta.Entity, h uint64) *manta.Entity {
	if h == 0 || h == 16777215 {
		return nil
	}
	idx := int32(h & 0x3FFF)
	e := ents[idx]
	if e == nil {
		return nil
	}
	// Strict Source 2 handle serial verification: prevents reading recycled entity slots
	if (uint32(e.GetSerial()) & 0x1FFFF) != uint32(h>>14) {
		return nil
	}
	return e
}

var timelineSkipItems = map[string]bool{
	"tango": true, "tango_single": true, "flask": true, "clarity": true, "branches": true,
	"tpscroll": true, "enchanted_mango": true, "greater_mango": true, "faerie_fire": true,
	"greater_faerie_fire": true, "ward_observer": true, "ward_sentry": true, "ward_dispenser": true,
	"dust": true, "smoke_of_deceit": true, "quelling_blade": true, "ring_of_protection": true,
	"ring_of_regen": true, "sobi_mask": true, "wind_lace": true, "cloak": true, "gloves": true,
	"gauntlets": true, "slippers": true, "mantle": true, "circlet": true, "crown": true,
	"diadem": true, "belt_of_strength": true, "boots_of_elves": true, "robe": true,
	"ogre_axe": true, "blade_of_alacrity": true, "staff_of_wizardry": true, "point_booster": true,
	"vitality_booster": true, "energy_booster": true, "platemail": true, "chainmail": true,
	"broadsword": true, "claymore": true, "mithril_hammer": true, "javelin": true,
	"quarterstaff": true, "demon_edge": true, "eagle": true, "reaver": true, "mystic_staff": true,
	"relic": true, "hyperstone": true, "ultimate_orb": true, "lifesteal": true,
	"helm_of_iron_will": true, "ring_of_health": true, "void_stone": true, "shadow_amulet": true,
	"blight_stone": true, "orb_of_venom": true, "orb_of_frost": true, "infused_raindrop": true,
	"fluffy_hat": true, "voodoo_mask": true, "boots": true, "magic_stick": true, "buckler": true,
	"ring_of_basilius": true, "headdress": true, "blight_stone_dc": true,
	"blades_of_attack": true, "talisman_of_evasion": true, "blitz_knuckles": true,
	"tiara_of_selemene": true, "pers": true, "soul_booster": true, "shawl": true,
	"wizard_hat": true, "bracer": true, "wraith_band": true, "null_talisman": true,
	"cornucopia": true, "diadem_dc": true, "ghost": true, "platemail_dc": true,
}

// Non-monster destructibles / props / cages / wards that Dota 2 counts in raw last_hits
// but the Midway in-game scoreboard does NOT count as monster kills.
var nonEnemyKillTargets = map[string]bool{
	"npc_dota_crate":                                 true,
	"npc_dota_vase":                                  true,
	"npc_dota_dark_carnival_rescue_prison":           true,
	"npc_dota_dark_carnival_elite_chest":             true,
	"npc_dota_cogliacci_weak_man_tonic_vessel":       true,
	"npc_dota_cogliacci_summon_box":                  true,
	"npc_dota_dark_carnival_gaoler_lamp":             true,
	"npc_dota_dark_carnival_undying_clown_tombstone": true,
	"npc_dota_dark_carnival_zealot_mound":            true,
	"npc_dota_boss_aghanim_crystal":                  true,
	"npc_dota_lich_ice_spire":                        true,
	"npc_dota_pugna_nether_ward":                     true,
	"npc_dota_dark_carnival_shrine":                  true,
	"npc_dota_dark_carnival_retrieval_object":        true,
}

func isTimelineCoreItem(shortID string) bool {
	if shortID == "" || strings.HasPrefix(shortID, "recipe_") || strings.HasPrefix(shortID, "dark_carnival_affix_") || strings.HasPrefix(shortID, "dark_carnival_relic_") || strings.HasPrefix(shortID, "dark_carnival_socket_") || strings.HasPrefix(shortID, "dark_carnival_health_") || strings.HasPrefix(shortID, "dark_carnival_mana_") {
		return false
	}
	return !timelineSkipItems[shortID]
}

func main() {
	inspect := flag.Bool("inspect", false, "Dump CDOTAGamerulesProxy difficulty/mode fields")
	full := flag.Bool("full", false, "Parse entire replay to extract endgame Relics & socketed Augments")
	maxTick := flag.Uint("max-tick", 600, "Stop parsing after this game tick (ignored when -full is set)")
	flag.Parse()

	var reader io.Reader = os.Stdin
	if flag.NArg() > 0 {
		f, err := os.Open(flag.Arg(0))
		if err != nil {
			outErr(fmt.Sprintf("open error: %v", err))
			os.Exit(1)
		}
		defer f.Close()
		reader = f
	}

	p, err := manta.NewStreamParser(reader)
	if err != nil {
		outErr(fmt.Sprintf("parser init error: %v", err))
		os.Exit(1)
	}

	res := Result{
		RawDiff: -1,
	}
	foundGR := false
	foundSeed := false
	var grDump map[string]interface{}

	// Full-build tracking state (only populated when -full is enabled)
	var ents map[int32]*manta.Entity
	var dcMode, affixMgr, dataRad, playerRes *manta.Entity
	var heroDmg, heroBossDmg map[string]int64
	var heroKills, heroCrates map[string]int
	var detectedBoss string
	var currentRound int
	var gameTime, gameStartTime float32
	var relicAcq map[int]map[string]relicAcqInfo
	var heroTimeline map[string][]TimelineBuy
	var heroTimelineSeen map[string]map[string]bool
	var heroSkillOrder map[int][]string
	var abilPrevLv map[int32]int
	type abilOwnerInfo struct {
		pid    int
		slot   int
		serial uint32
	}
	var abilOwners map[int32]abilOwnerInfo
	var abilPicks map[int32]int
	var lastSkillTick map[int]uint32
	var heroEntByPid map[int]*manta.Entity
	var heroIdxToPid map[int32]int
	fileInfoPlayers := map[int]DemPlayerIdentity{}
	var sawDemoStop bool
	p.Callbacks.OnCDemoStop(func(m *dota.CDemoStop) error {
		sawDemoStop = true
		return nil
	})
	p.Callbacks.OnCDemoFileInfo(func(m *dota.CDemoFileInfo) error {
		if gi := m.GetGameInfo(); gi != nil && gi.GetDota() != nil {
			for i, pi := range gi.GetDota().GetPlayerInfo() {
				sid := pi.GetSteamid()
				var aid int64
				if sid > 76561197960265728 {
					aid = int64(sid - 76561197960265728)
				}
				heroSlug := strings.TrimPrefix(pi.GetHeroName(), "npc_dota_hero_")
				fileInfoPlayers[i] = DemPlayerIdentity{
					Slot:      i,
					Hero:      heroSlug,
					AccountID: aid,
					Name:      strings.TrimSpace(pi.GetPlayerName()),
				}
			}
		}
		return nil
	})
	if *full {
		ents = make(map[int32]*manta.Entity, 512)
		heroDmg = make(map[string]int64, 8)
		heroBossDmg = make(map[string]int64, 8)
		heroKills = make(map[string]int, 8)
		heroCrates = make(map[string]int, 8)
		relicAcq = make(map[int]map[string]relicAcqInfo, 8)
		heroTimeline = make(map[string][]TimelineBuy, 4)
		heroTimelineSeen = make(map[string]map[string]bool, 4)
		heroSkillOrder = make(map[int][]string, 4)
		abilPrevLv = make(map[int32]int, 128)
		abilOwners = make(map[int32]abilOwnerInfo, 64)
		abilPicks = make(map[int32]int, 64)
		lastSkillTick = make(map[int]uint32, 8)
		heroEntByPid = make(map[int]*manta.Entity, 8)
		heroIdxToPid = make(map[int32]int, 4)
		p.Callbacks.OnCMsgDOTACombatLogEntry(func(m *dota.CMsgDOTACombatLogEntry) error {
			tp := m.GetType()
			if tp == dota.DOTA_COMBATLOG_TYPES_DOTA_COMBATLOG_PURCHASE {
				tgt, _ := p.LookupStringByIndex("CombatLogNames", int32(m.GetTargetName()))
				if !strings.HasPrefix(tgt, "npc_dota_hero_") {
					return nil
				}
				slug := strings.TrimPrefix(tgt, "npc_dota_hero_")
				itemRaw, _ := p.LookupStringByIndex("CombatLogNames", int32(m.GetValue()))
				itemShort := strings.TrimPrefix(itemRaw, "item_")
				if !isTimelineCoreItem(itemShort) {
					return nil
				}
				if heroTimelineSeen[slug] == nil {
					heroTimelineSeen[slug] = map[string]bool{}
				}
				if !heroTimelineSeen[slug][itemShort] && len(heroTimeline[slug]) < 12 {
					heroTimelineSeen[slug][itemShort] = true
					rnd := currentRound
					if rnd < 1 {
						rnd = 1
					}
					heroTimeline[slug] = append(heroTimeline[slug], TimelineBuy{Round: rnd, ID: itemShort})
				}
				return nil
			}
			if tp == dota.DOTA_COMBATLOG_TYPES_DOTA_COMBATLOG_DEATH {
				tt := m.GetTargetTeam()
				if (tt != 3 && tt != 4) || m.GetTargetIsSelf() {
					return nil
				}
				tgt, _ := p.LookupStringByIndex("CombatLogNames", int32(m.GetTargetName()))
				if tgt == "" || strings.HasPrefix(tgt, "npc_dota_hero_") {
					return nil
				}
				src, _ := p.LookupStringByIndex("CombatLogNames", int32(m.GetDamageSourceName()))
				var att string
				if strings.HasPrefix(src, "npc_dota_hero_") {
					att = src
				} else {
					att, _ = p.LookupStringByIndex("CombatLogNames", int32(m.GetAttackerName()))
					if !strings.HasPrefix(att, "npc_dota_hero_") {
						return nil
					}
				}
				slug := strings.TrimPrefix(att, "npc_dota_hero_")
				if nonEnemyKillTargets[tgt] {
					heroCrates[slug]++
				} else {
					heroKills[slug]++
				}
				return nil
			}
			if tp != dota.DOTA_COMBATLOG_TYPES_DOTA_COMBATLOG_DAMAGE {
				return nil
			}
			val := int64(m.GetValue())
			tt := m.GetTargetTeam()
			// Exclude friendly-fire (team 2), self-damage, and Round-10 PvP (custom teams 6..9):
			// only count damage dealt to enemy NPCs (Dire=3, Neutrals=4) with non-hero target names.
			if val <= 0 || (tt != 3 && tt != 4) || m.GetTargetIsSelf() {
				return nil
			}
			tgt, _ := p.LookupStringByIndex("CombatLogNames", int32(m.GetTargetName()))
			if strings.HasPrefix(tgt, "npc_dota_hero_") {
				return nil
			}
			// Prefer DamageSourceName when it is a hero so illusions of allies (e.g. Dark Seer Wall/Normal Punch)
			// and summons / wards / turrets / mines / Bogg credit the owning hero rather than the copied/summoned unit.
			src, _ := p.LookupStringByIndex("CombatLogNames", int32(m.GetDamageSourceName()))
			var att string
			if strings.HasPrefix(src, "npc_dota_hero_") {
				att = src
			} else {
				att, _ = p.LookupStringByIndex("CombatLogNames", int32(m.GetAttackerName()))
				if !strings.HasPrefix(att, "npc_dota_hero_") {
					return nil
				}
			}
			slug := strings.TrimPrefix(att, "npc_dota_hero_")
			heroDmg[slug] += val
			if tgt == "npc_dota_boss_cogliacci" {
				heroBossDmg[slug] += val
				if detectedBoss == "" {
					detectedBoss = "cogliacci"
				}
			} else if tgt == "npc_dota_boss_aghanim" {
				heroBossDmg[slug] += val
				detectedBoss = "aghanim"
			}
			return nil
		})
	}

	p.OnEntity(func(e *manta.Entity, op manta.EntityOp) error {
		cls := e.GetClassName()
		if *full {
			idx := e.GetIndex()
			if op.Flag(manta.EntityOpDeleted) {
				delete(ents, idx)
				delete(abilPrevLv, idx)
				delete(abilOwners, idx)
				delete(abilPicks, idx)
				if pid, ok := heroIdxToPid[idx]; ok {
					delete(heroIdxToPid, idx)
					if heroEntByPid[pid] == e {
						delete(heroEntByPid, pid)
					}
				}
			} else if cls == "CDOTA_DarkCarnival_GameMode" {
				dcMode = e
				ents[idx] = e
				if r := toInt(e.Get("m_nCurrentRoundNumber")); r > currentRound {
					currentRound = r
				}
			} else if cls == "CDOTA_DarkCarnival_AffixManager" {
				affixMgr = e
				ents[idx] = e
			} else if cls == "CDOTA_DataRadiant" {
				dataRad = e
			} else if cls == "CDOTA_PlayerResource" {
				playerRes = e
			} else if strings.HasPrefix(cls, "CDOTA_Unit_Hero_") {
				ents[idx] = e
				hRep := toHandle(e.Get("m_hReplicatingOtherHeroModel"))
				if hRep == 0 || hRep == 16777215 {
					pid := toInt(e.Get("m_iPlayerID"))
					if pid >= 0 && pid <= 10 {
						heroEntByPid[pid] = e
						heroIdxToPid[idx] = pid
						// Map hero's learnable ability slots (0..5 spells + 6..13 talents) -> owner info
						for s := 0; s < 14; s++ {
							ah := toHandle(e.Get(fmt.Sprintf("m_vecAbilities.%04d", s)))
							if ah != 0 && ah != 16777215 {
								aIdx := int32(ah & 0x3FFF)
								abilOwners[aIdx] = abilOwnerInfo{pid: pid, slot: s, serial: uint32(ah >> 14)}
							}
						}
					}
				}
			} else if strings.HasPrefix(cls, "CDOTA_Item_") {
				ents[idx] = e
				if strings.Contains(cls, "DarkCarnival_Relic_") {
					pid := toInt(e.Get("m_iPlayerOwnerID"))
					if pid >= 0 && pid <= 10 {
						nm := ""
						if v := e.Get("m_pEntity.m_nameStringTableIndex"); v != nil {
							if sName, okS := p.LookupStringByIndex("EntityNames", int32(toInt(v))); okS && sName != "" {
								nm = strings.TrimPrefix(sName, "item_dark_carnival_relic_")
							}
						}
						if nm != "" {
							if relicAcq[pid] == nil {
								relicAcq[pid] = map[string]relicAcqInfo{}
							}
							if _, exists := relicAcq[pid][nm]; !exists {
								sec := int(p.Tick / 30)
								if gameStartTime > 0 && gameTime >= gameStartTime {
									sec = int(gameTime - gameStartTime)
								}
								relicAcq[pid][nm] = relicAcqInfo{
									tick:  p.Tick,
									round: currentRound,
									sec:   sec,
								}
							}
						}
					}
				}
			} else if strings.HasPrefix(cls, "CDOTA_Ability_") || cls == "CDOTABaseAbility" {
				lv := toInt(e.Get("m_iLevel"))
				if op.Flag(manta.EntityOpCreated) {
					// Record initial level (e.g., innate abilities start at lv=1 on spawn) without logging as a skill pick
					abilPrevLv[idx] = lv
					return nil
				}
				prev := abilPrevLv[idx]
				if lv > prev {
					abilPrevLv[idx] = lv
					if info, ok := abilOwners[idx]; ok && (uint32(e.GetSerial())&0x1FFFF) == info.serial && len(heroSkillOrder[info.pid]) < 16 {
						// Deduplicate twin-stance abilities (e.g. Kez Sai/Katana mirror skills auto-level on the exact same tick)
						if lastSkillTick[info.pid] == p.Tick {
							return nil
						}
						nm := ""
						if v := e.Get("m_pEntity.m_nameStringTableIndex"); v != nil {
							if sName, okS := p.LookupStringByIndex("EntityNames", int32(toInt(v))); okS {
								nm = sName
							}
						}
						if nm != "" &&
							!strings.Contains(nm, "dark_carnival_respawn") &&
							!strings.Contains(nm, "high_five") &&
							!strings.Contains(nm, "seasonal_") &&
							!strings.Contains(nm, "special_bonus_attributes") &&
							!strings.HasSuffix(nm, "_return") &&
							!strings.HasSuffix(nm, "_cancel") &&
							!strings.HasSuffix(nm, "_stop") &&
							nm != "generic_hidden" &&
							nm != "ability_capture" {
							// Cap normal player-spent skill points (basic <= 4, ult <= 3, talent <= 1) so +level gems don't pollute order
							maxPicks := 4
							if info.slot >= 6 {
								maxPicks = 1
							} else if info.slot == 5 {
								maxPicks = 3
							}
							if abilPicks[idx] < maxPicks {
								lastSkillTick[info.pid] = p.Tick
								for step := prev; step < lv && abilPicks[idx] < maxPicks && len(heroSkillOrder[info.pid]) < 16; step++ {
									abilPicks[idx]++
									heroSkillOrder[info.pid] = append(heroSkillOrder[info.pid], nm)
								}
							}
						}
					}
				}
			}
		} else if cls == "CDOTA_PlayerResource" {
			playerRes = e
		}

		if cls == "CDOTAGamerulesProxy" {
			if raw, ok := e.GetInt32("m_pGameRules.m_nCustomGameDifficulty"); ok {
				res.RawDiff = raw
				res.Difficulty = raw // Valve m_nCustomGameDifficulty is already 1-based (1=难1, 5=难5, 30=难30)
				foundGR = true
			}
			if gm, ok := e.GetInt32("m_pGameRules.m_iGameMode"); ok {
				res.GameMode = gm
			}
			if gs, ok := e.GetInt32("m_pGameRules.m_nGameState"); ok {
				res.GameState = gs
			}
			if *full {
				if gt, ok := e.GetFloat32("m_pGameRules.m_fGameTime"); ok && gt > 0 {
					gameTime = gt
				}
				if gst, ok := e.GetFloat32("m_pGameRules.m_flGameStartTime"); ok && gst > 0 {
					gameStartTime = gst
				}
			}
			if *inspect {
				grDump = e.Map()
			}
		} else if cls == "CDOTA_DarkCarnival_GameMode" {
			if seed, ok := e.GetInt32("m_nRandomSeed"); ok && seed != 0 {
				res.Seed = seed
				foundSeed = true
			}
		}

		if !*full {
			if !*inspect && foundGR && (foundSeed || p.Tick >= 10) {
				p.Stop()
			} else if *maxTick > 0 && p.Tick >= uint32(*maxTick) {
				p.Stop()
			}
		}
		return nil
	})

	err = p.Start()
	res.GameBuild = p.GameBuild
	res.Tick = p.Tick

	// Extract real Steam AccountIDs & names directly from .dem (unmasks private OpenDota profiles!)
	prIdent := map[int]DemPlayerIdentity{}
	if playerRes != nil {
		for i := 0; i < 4; i++ {
			sid := toHandle(playerRes.Get(fmt.Sprintf("m_vecPlayerData.%04d.m_iPlayerSteamID", i)))
			var aid int64
			if sid > 76561197960265728 {
				aid = int64(sid - 76561197960265728)
			}
			nm, _ := playerRes.GetString(fmt.Sprintf("m_vecPlayerData.%04d.m_iszPlayerName", i))
			nm = strings.TrimSpace(nm)
			if aid > 0 || nm != "" {
				prIdent[i] = DemPlayerIdentity{Slot: i, AccountID: aid, Name: nm}
			}
		}
	}
	for i := 0; i < 4; i++ {
		fi, okFi := fileInfoPlayers[i]
		pr, okPr := prIdent[i]
		if okFi || okPr {
			merged := DemPlayerIdentity{Slot: i}
			if okPr {
				merged.AccountID = pr.AccountID
				merged.Name = pr.Name
			}
			if okFi {
				if merged.AccountID == 0 {
					merged.AccountID = fi.AccountID
				}
				if merged.Name == "" {
					merged.Name = fi.Name
				}
				merged.Hero = fi.Hero
			}
			res.Players = append(res.Players, merged)
		}
	}

	streamTruncated := *full && !sawDemoStop && res.GameState != 6 && res.GameState != 7
	if streamTruncated {
		res.Truncated = true
	}

	if *full && foundGR && res.RawDiff >= 0 && !streamTruncated {
		res.Build = extractFullBuild(p, ents, dcMode, affixMgr, dataRad, res.Players, heroDmg, heroBossDmg, heroKills, heroCrates, detectedBoss, heroSkillOrder, heroTimeline, relicAcq)
	}

	if foundGR && res.RawDiff >= 0 {
		res.OK = true
	} else if err != nil && err != io.EOF && !strings.Contains(strings.ToLower(err.Error()), "eof") {
		res.Error = err.Error()
	} else {
		res.Error = "CDOTAGamerulesProxy.m_nCustomGameDifficulty not found in stream"
	}

	if *inspect {
		filtered := map[string]interface{}{}
		for k, v := range grDump {
			lk := strings.ToLower(k)
			if strings.Contains(lk, "diff") || strings.Contains(lk, "mode") || strings.Contains(lk, "custom") || strings.Contains(lk, "state") {
				switch fv := v.(type) {
				case float32:
					if math.IsNaN(float64(fv)) || math.IsInf(float64(fv), 0) {
						v = nil
					}
				case float64:
					if math.IsNaN(fv) || math.IsInf(fv, 0) {
						v = nil
					}
				}
				filtered[k] = v
			}
		}
		enc := json.NewEncoder(os.Stdout)
		enc.SetIndent("", "  ")
		_ = enc.Encode(map[string]interface{}{
			"result":    res,
			"gamerules": filtered,
		})
		return
	}

	enc := json.NewEncoder(os.Stdout)
	_ = enc.Encode(res)
	if !res.OK {
		os.Exit(1)
	}
}

func extractFullBuild(p *manta.Parser, ents map[int32]*manta.Entity, dcMode, am, dataRad *manta.Entity, demPlayers []DemPlayerIdentity, heroDmg, heroBossDmg map[string]int64, heroKills, heroCrates map[string]int, detectedBoss string, heroSkillOrder map[int][]string, heroTimeline map[string][]TimelineBuy, relicAcq map[int]map[string]relicAcqInfo) *FullBuild {
	getName := func(e *manta.Entity) string {
		if e == nil {
			return ""
		}
		if v := e.Get("m_pEntity.m_nameStringTableIndex"); v != nil {
			if nm, ok := p.LookupStringByIndex("EntityNames", int32(toInt(v))); ok && nm != "" {
				return nm
			}
		}
		return e.GetClassName()
	}

	// 1. Collect real heroes (exclude illusions) keyed by m_iPlayerID
	heroesByPid := map[int]*manta.Entity{}
	for _, e := range ents {
		if !strings.HasPrefix(e.GetClassName(), "CDOTA_Unit_Hero_") {
			continue
		}
		hRep := toHandle(e.Get("m_hReplicatingOtherHeroModel"))
		if hRep != 0 && hRep != 16777215 {
			continue
		}
		pid := toInt(e.Get("m_iPlayerID"))
		if pid >= 0 && pid <= 10 {
			heroesByPid[pid] = e
		}
	}
	pids := make([]int, 0, len(heroesByPid))
	for pid := range heroesByPid {
		pids = append(pids, pid)
	}
	sort.Ints(pids)

	// 2. Collect live Relic entities grouped by m_iPlayerOwnerID, sorted strictly by acquisition time
	relicsByPid := map[int][]string{}
	relicTimesByPid := map[int][]RelicTiming{}
	relicSeen := map[int]map[string]bool{}
	for _, e := range ents {
		if !strings.Contains(e.GetClassName(), "DarkCarnival_Relic_") {
			continue
		}
		pid := toInt(e.Get("m_iPlayerOwnerID"))
		nm := strings.TrimPrefix(getName(e), "item_dark_carnival_relic_")
		if nm == "" {
			continue
		}
		if relicSeen[pid] == nil {
			relicSeen[pid] = map[string]bool{}
		}
		if !relicSeen[pid][nm] {
			relicSeen[pid][nm] = true
			relicsByPid[pid] = append(relicsByPid[pid], nm)
		}
	}
	for pid, list := range relicsByPid {
		sort.Slice(list, func(i, j int) bool {
			ai, oki := relicAcq[pid][list[i]]
			aj, okj := relicAcq[pid][list[j]]
			if oki && okj && ai.tick != aj.tick {
				return ai.tick < aj.tick
			}
			if oki != okj {
				return oki
			}
			return list[i] < list[j]
		})
		relicsByPid[pid] = list
		times := make([]RelicTiming, len(list))
		hasAny := false
		for i, nm := range list {
			if info, ok := relicAcq[pid][nm]; ok {
				times[i] = RelicTiming{Round: info.round, Sec: info.sec}
				hasAny = true
			}
		}
		if hasAny {
			relicTimesByPid[pid] = times
		}
	}

	// 3. Identify stashed (unsocketed) affix entity indices so they are excluded (strict handle serial check!)
	stashedAffix := map[int32]bool{}
	if am != nil {
		for i := 0; i < 64; i++ {
			v := am.Get(fmt.Sprintf("m_vecStashedItems.%04d.m_hItem", i))
			if v == nil {
				break
			}
			if af := derefEntity(ents, toHandle(v)); af != nil && af.GetClassName() == "CDOTA_Item_DarkCarnival_Affix" {
				stashedAffix[af.GetIndex()] = true
			}
		}
	}

	// 4. Map equipped item entity index -> socketed gems from AffixManager (strict handle serial + owner check!)
	itemGems := map[int32][]Gem{}
	seenItemState := map[int32]bool{}
	usedAffix := map[int32]bool{}
	if am != nil {
		for i := 0; i < 64; i++ {
			hv := am.Get(fmt.Sprintf("m_vecItemState.%04d.m_hItem", i))
			if hv == nil {
				break
			}
			it := derefEntity(ents, toHandle(hv))
			if it == nil || !strings.HasPrefix(it.GetClassName(), "CDOTA_Item_") {
				continue
			}
			itIdx := it.GetIndex()
			if seenItemState[itIdx] {
				continue
			}
			seenItemState[itIdx] = true
			itOwner := toInt(it.Get("m_iPlayerOwnerID"))

			var gems []Gem
			for j := 0; j < 8; j++ {
				sv := am.Get(fmt.Sprintf("m_vecItemState.%04d.m_vecSocketState.%04d.m_hAffix", i, j))
				if sv == nil {
					break
				}
				af := derefEntity(ents, toHandle(sv))
				if af == nil || af.GetClassName() != "CDOTA_Item_DarkCarnival_Affix" {
					continue
				}
				afIdx := af.GetIndex()
				if stashedAffix[afIdx] || usedAffix[afIdx] {
					continue
				}
				if toInt(af.Get("m_iPlayerOwnerID")) != itOwner {
					continue
				}
				usedAffix[afIdx] = true
				eldRaw := toInt(af.Get("m_nEldritchAffixID"))
				eld := 0
				if eldRaw > 1 && eldRaw%2 == 0 {
					eld = eldRaw >> 1
				}
				gems = append(gems, Gem{
					ID:  strings.TrimPrefix(getName(af), "item_dark_carnival_affix_"),
					Lv:  toInt(af.Get("m_iLevel")),
					Eld: eld,
				})
			}
			if len(gems) > 0 {
				itemGems[itIdx] = gems
			}
		}
	}

	fb := &FullBuild{
		Boss: detectedBoss,
	}
	if dcMode != nil {
		fb.Round = toInt(dcMode.Get("m_nCurrentRoundNumber"))
		if a, ok := dcMode.GetString("m_sMinimapName"); ok {
			fb.Arena = a
		}
	}

	identBySlot := map[int]DemPlayerIdentity{}
	identByHero := map[string]DemPlayerIdentity{}
	for _, dp := range demPlayers {
		identBySlot[dp.Slot] = dp
		if dp.Hero != "" {
			identByHero[dp.Hero] = dp
		}
	}

	for slotIdx, pid := range pids {
		h := heroesByPid[pid]
		heroSlug := strings.TrimPrefix(getName(h), "npc_dota_hero_")
		ident, okId := identByHero[heroSlug]
		if !okId {
			ident = identBySlot[pid]
			if ident.AccountID == 0 && ident.Name == "" {
				ident = identBySlot[slotIdx]
			}
		}
		// Compact skill order (strip heroSlug_ prefix where safe, keep special_bonus_* intact)
		var skCompact []string
		for _, ab := range heroSkillOrder[pid] {
			shortAb := ab
			if strings.HasPrefix(ab, heroSlug+"_") {
				shortAb = strings.TrimPrefix(ab, heroSlug+"_")
			}
			skCompact = append(skCompact, shortAb)
		}
		pb := PlayerBuild{
			Slot:       slotIdx,
			Hero:       heroSlug,
			AccountID:  ident.AccountID,
			Name:       ident.Name,
			Relics:     relicsByPid[pid],
			RelicTimes: relicTimesByPid[pid],
			Skills:     skCompact,
			Timeline:   heroTimeline[heroSlug],
			Damage:     heroDmg[heroSlug],
			BossDamage: heroBossDmg[heroSlug],
			Kills:      heroKills[heroSlug],
			Crates:     heroCrates[heroSlug],
		}
		if dcMode != nil {
			pb.Lives = toInt(dcMode.Get(fmt.Sprintf("m_vecPlayerData.%04d.m_nLivesPuchased", slotIdx)))
			pb.Tomes = toInt(dcMode.Get(fmt.Sprintf("m_vecPlayerData.%04d.m_nTomesPuchased", slotIdx)))
			pb.Rerolls = toInt(dcMode.Get(fmt.Sprintf("m_vecPlayerData.%04d.m_nShopRollCount", slotIdx)))
			pb.RespLeft = toInt(dcMode.Get(fmt.Sprintf("m_vecPlayerData.%04d.m_nRespawnsLeft", slotIdx)))
			if b, ok := dcMode.GetBool(fmt.Sprintf("m_vecPlayerData.%04d.m_bScepterPurchased", slotIdx)); ok {
				pb.Scepter = b
			}
			if b, ok := dcMode.GetBool(fmt.Sprintf("m_vecPlayerData.%04d.m_bShardPurchased", slotIdx)); ok {
				pb.Shard = b
			}
		}
		if dataRad != nil {
			pb.Healing = int64(toInt(dataRad.Get(fmt.Sprintf("m_vecDataTeam.%04d.m_fHealing", slotIdx))))
			pb.TotalGold = toInt(dataRad.Get(fmt.Sprintf("m_vecDataTeam.%04d.m_iTotalEarnedGold", slotIdx)))
			pb.GoldSpent = toInt(dataRad.Get(fmt.Sprintf("m_vecDataTeam.%04d.m_iGoldSpentOnItems", slotIdx)))
			pb.NetWorth = toInt(dataRad.Get(fmt.Sprintf("m_vecDataTeam.%04d.m_iNetWorth", slotIdx)))
		}
		for s := 0; s < 9; s++ {
			hv := h.Get(fmt.Sprintf("m_hItems.%04d", s))
			if hv == nil {
				continue
			}
			it := derefEntity(ents, toHandle(hv))
			if it == nil {
				continue
			}
			itIdx := it.GetIndex()
			itName := strings.TrimPrefix(getName(it), "item_")
			pb.Items = append(pb.Items, ItemBuild{
				Slot: s,
				ID:   itName,
				Gems: itemGems[itIdx],
			})
		}
		fb.Players = append(fb.Players, pb)
	}

	return fb
}

func outErr(msg string) {
	enc := json.NewEncoder(os.Stdout)
	_ = enc.Encode(Result{OK: false, RawDiff: -1, Error: msg})
}
