package main

import (
	"encoding/json"
	"flag"
	"fmt"
	"io"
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

type PlayerBuild struct {
	Slot       int         `json:"s"`
	Hero       string      `json:"h"`
	AccountID  int64       `json:"aid,omitempty"`
	Name       string      `json:"nm,omitempty"`
	Relics     []string    `json:"r,omitempty"`
	Items      []ItemBuild `json:"i,omitempty"`
	Lives      int         `json:"l,omitempty"`
	Tomes      int         `json:"t,omitempty"`
	Rerolls    int         `json:"rr,omitempty"`
	Damage     int64       `json:"d,omitempty"`
	BossDamage int64       `json:"bd,omitempty"`
	Healing    int64       `json:"hl,omitempty"`
	TotalGold  int         `json:"tg,omitempty"`
	GoldSpent  int         `json:"gs,omitempty"`
	NetWorth   int         `json:"nw,omitempty"`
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
		return int(t)
	case float64:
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
	var detectedBoss string
	fileInfoPlayers := map[int]DemPlayerIdentity{}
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
		p.Callbacks.OnCMsgDOTACombatLogEntry(func(m *dota.CMsgDOTACombatLogEntry) error {
			if m.GetType() != dota.DOTA_COMBATLOG_TYPES_DOTA_COMBATLOG_DAMAGE {
				return nil
			}
			val := int64(m.GetValue())
			if val <= 0 || m.GetTargetTeam() == 2 {
				return nil
			}
			att, _ := p.LookupStringByIndex("CombatLogNames", int32(m.GetAttackerName()))
			if !strings.HasPrefix(att, "npc_dota_hero_") {
				return nil
			}
			slug := strings.TrimPrefix(att, "npc_dota_hero_")
			heroDmg[slug] += val
			tgt, _ := p.LookupStringByIndex("CombatLogNames", int32(m.GetTargetName()))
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
			} else if cls == "CDOTA_DarkCarnival_GameMode" {
				dcMode = e
				ents[idx] = e
			} else if cls == "CDOTA_DarkCarnival_AffixManager" {
				affixMgr = e
				ents[idx] = e
			} else if cls == "CDOTA_DataRadiant" {
				dataRad = e
			} else if cls == "CDOTA_PlayerResource" {
				playerRes = e
			} else if strings.HasPrefix(cls, "CDOTA_Unit_Hero_") || strings.HasPrefix(cls, "CDOTA_Item_") {
				ents[idx] = e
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

	if *full && foundGR && res.RawDiff >= 0 {
		res.Build = extractFullBuild(p, ents, dcMode, affixMgr, dataRad, res.Players, heroDmg, heroBossDmg, detectedBoss)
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

func extractFullBuild(p *manta.Parser, ents map[int32]*manta.Entity, dcMode, am, dataRad *manta.Entity, demPlayers []DemPlayerIdentity, heroDmg, heroBossDmg map[string]int64, detectedBoss string) *FullBuild {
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

	// 2. Collect live Relic entities grouped by m_iPlayerOwnerID
	relicsByPid := map[int][]string{}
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
	for pid := range relicsByPid {
		sort.Strings(relicsByPid[pid])
	}

	// 3. Identify stashed (unsocketed) affix entity indices so they are excluded
	stashedAffix := map[int32]bool{}
	if am != nil {
		for i := 0; i < 64; i++ {
			v := am.Get(fmt.Sprintf("m_vecStashedItems.%04d.m_hItem", i))
			if v == nil {
				break
			}
			h := toHandle(v)
			if h != 0 && h != 16777215 {
				stashedAffix[int32(h&0x3FFF)] = true
			}
		}
	}

	// 4. Map equipped item entity index -> socketed gems from AffixManager
	// First occurrence per item index wins; cross-check owner ID and deduplicate affix entities
	itemGems := map[int32][]Gem{}
	seenItemState := map[int32]bool{}
	usedAffix := map[int32]bool{}
	if am != nil {
		for i := 0; i < 64; i++ {
			hv := am.Get(fmt.Sprintf("m_vecItemState.%04d.m_hItem", i))
			if hv == nil {
				break
			}
			h := toHandle(hv)
			if h == 0 || h == 16777215 {
				continue
			}
			itIdx := int32(h & 0x3FFF)
			if seenItemState[itIdx] {
				continue
			}
			it := ents[itIdx]
			if it == nil || !strings.HasPrefix(it.GetClassName(), "CDOTA_Item_") {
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
				sh := toHandle(sv)
				if sh == 0 || sh == 16777215 {
					continue
				}
				afIdx := int32(sh & 0x3FFF)
				if stashedAffix[afIdx] || usedAffix[afIdx] {
					continue
				}
				af := ents[afIdx]
				if af == nil || af.GetClassName() != "CDOTA_Item_DarkCarnival_Affix" {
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
		pb := PlayerBuild{
			Slot:       slotIdx,
			Hero:       heroSlug,
			AccountID:  ident.AccountID,
			Name:       ident.Name,
			Relics:     relicsByPid[pid],
			Damage:     heroDmg[heroSlug],
			BossDamage: heroBossDmg[heroSlug],
		}
		if dcMode != nil {
			pb.Lives = toInt(dcMode.Get(fmt.Sprintf("m_vecPlayerData.%04d.m_nLivesPuchased", slotIdx)))
			pb.Tomes = toInt(dcMode.Get(fmt.Sprintf("m_vecPlayerData.%04d.m_nTomesPuchased", slotIdx)))
			pb.Rerolls = toInt(dcMode.Get(fmt.Sprintf("m_vecPlayerData.%04d.m_nShopRollCount", slotIdx)))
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
			ih := toHandle(hv)
			if ih == 0 || ih == 16777215 {
				continue
			}
			itIdx := int32(ih & 0x3FFF)
			it := ents[itIdx]
			if it == nil {
				continue
			}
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
