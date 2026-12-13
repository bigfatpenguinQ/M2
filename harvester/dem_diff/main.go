package main

import (
	"encoding/json"
	"flag"
	"fmt"
	"io"
	"os"
	"strings"

	"github.com/dotabuff/manta"
)

type Result struct {
	OK         bool   `json:"ok"`
	RawDiff    int32  `json:"raw_diff"`
	Difficulty int32  `json:"difficulty"`
	GameMode   int32  `json:"game_mode"`
	GameState  int32  `json:"game_state"`
	GameBuild  uint32 `json:"game_build"`
	Tick       uint32 `json:"tick"`
	Seed       int32  `json:"seed,omitempty"`
	Error      string `json:"error,omitempty"`
}

func main() {
	inspect := flag.Bool("inspect", false, "Dump CDOTAGamerulesProxy difficulty/mode fields")
	maxTick := flag.Uint("max-tick", 600, "Stop parsing after this game tick")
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

	p.OnEntity(func(e *manta.Entity, op manta.EntityOp) error {
		cls := e.GetClassName()
		if cls == "CDOTAGamerulesProxy" {
			if raw, ok := e.GetInt32("m_pGameRules.m_nCustomGameDifficulty"); ok {
				res.RawDiff = raw
				res.Difficulty = raw + 1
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

		// Stop as soon as we have GameRulesProxy (and either DarkCarnival_GameMode or tick >= 10)
		if !*inspect && foundGR && (foundSeed || p.Tick >= 10) {
			p.Stop()
		} else if *maxTick > 0 && p.Tick >= uint32(*maxTick) {
			p.Stop()
		}
		return nil
	})

	err = p.Start()
	res.GameBuild = p.GameBuild
	res.Tick = p.Tick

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
			"result":     res,
			"gamerules":  filtered,
		})
		return
	}

	enc := json.NewEncoder(os.Stdout)
	_ = enc.Encode(res)
	if !res.OK {
		os.Exit(1)
	}
}

func outErr(msg string) {
	enc := json.NewEncoder(os.Stdout)
	_ = enc.Encode(Result{OK: false, RawDiff: -1, Error: msg})
}
