#!/usr/bin/env node
/**
 * Multi-account Dota 2 Steam GC replay_salt & cluster resolver.
 * Queries Valve GC directly via CMsgGCMatchDetailsRequest (msg 7095),
 * completely bypassing OpenDota's `event match cannot be parsed` block.
 *
 * Reads tokens from env STEAM_GC_TOKENS (JSON array of {label, token} or strings).
 * Never logs tokens or credentials. Logs diagnostics to stderr, pure JSON to stdout (or --out).
 */

import fs from "node:fs";
import SteamUser from "steam-user";
import protobuf from "protobufjs";

const DOTA_APPID = 570;
const k_EMsgGCClientWelcome = 4004;
const k_EMsgGCClientHello = 4006;
const k_EMsgGCMatchDetailsRequest = 7095;
const k_EMsgGCMatchDetailsResponse = 7096;
const k_EMsgDOTAGetPlayerMatchHistory = 7408;
const k_EMsgDOTAGetPlayerMatchHistoryResponse = 7409;

const root = protobuf.parse(
  `
syntax = "proto2";
message CMsgClientHello {
  optional uint32 version = 1;
  optional uint32 client_session_need = 3;
  optional uint32 engine = 7;
}
message CMsgGCMatchDetailsRequest {
  optional uint64 match_id = 1;
}
message CMsgDOTAMatch {
  optional uint32 duration = 3;
  optional uint64 match_id = 6;
  optional uint32 cluster = 10;
  optional fixed32 replay_salt = 13;
  optional uint32 game_mode = 31;
}
message CMsgGCMatchDetailsResponse {
  optional uint32 result = 1;
  optional CMsgDOTAMatch match = 2;
}
message CMsgDOTAGetPlayerMatchHistory {
  optional uint32 account_id = 1;
  optional uint64 start_at_match_id = 2;
  optional uint32 matches_requested = 3;
  optional int32 hero_id = 4;
  optional uint32 request_id = 5;
  optional bool include_practice_matches = 7;
  optional bool include_custom_games = 8;
  optional bool include_event_games = 9;
}
message CMsgDOTAGetPlayerMatchHistoryResponse {
  message Match {
    optional uint64 match_id = 1;
    optional uint32 start_time = 2;
    optional int32 hero_id = 3;
    optional bool winner = 4;
    optional uint32 game_mode = 5;
    optional uint32 duration = 11;
  }
  repeated Match matches = 1;
  optional uint32 request_id = 2;
}
`,
  { keepCase: true }
).root;

const CMsgClientHello = root.lookupType("CMsgClientHello");
const CMsgGCMatchDetailsRequest = root.lookupType("CMsgGCMatchDetailsRequest");
const CMsgGCMatchDetailsResponse = root.lookupType("CMsgGCMatchDetailsResponse");
const CMsgDOTAGetPlayerMatchHistory = root.lookupType("CMsgDOTAGetPlayerMatchHistory");
const CMsgDOTAGetPlayerMatchHistoryResponse = root.lookupType("CMsgDOTAGetPlayerMatchHistoryResponse");

function log(msg) {
  process.stderr.write(`${msg}\n`);
}

function parseArgs(argv) {
  const args = {
    matches: [],
    historyAccounts: [],
    historyLimit: 30,
    lane: "all",
    maxPerAccount: 45,
    out: "",
    delayMs: 180,
  };
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    const v = argv[i + 1];
    if (k === "--matches" && v) {
      args.matches.push(...v.split(",").map((s) => s.trim()).filter((s) => /^\d{8,12}$/.test(s)));
      i++;
    } else if (k === "--matches-file" && v) {
      const txt = fs.readFileSync(v, "utf8");
      args.matches.push(...txt.split(/[\s,]+/).map((s) => s.trim()).filter((s) => /^\d{8,12}$/.test(s)));
      i++;
    } else if (k === "--history-accounts" && v) {
      args.historyAccounts.push(...v.split(",").map((s) => s.trim()).filter((s) => /^\d{4,10}$/.test(s)));
      i++;
    } else if (k === "--history-limit" && v) {
      args.historyLimit = Math.max(5, Math.min(100, parseInt(v, 10) || 30));
      i++;
    } else if (k === "--lane" && v) {
      args.lane = v.trim().toLowerCase();
      i++;
    } else if (k === "--max-per-account" && v) {
      args.maxPerAccount = Math.max(1, Math.min(95, parseInt(v, 10) || 45));
      i++;
    } else if (k === "--delay-ms" && v) {
      args.delayMs = Math.max(50, Math.min(2000, parseInt(v, 10) || 180));
      i++;
    } else if (k === "--out" && v) {
      args.out = v.trim();
      i++;
    }
  }
  // Deduplicate preserving order
  args.matches = [...new Set(args.matches)];
  args.historyAccounts = [...new Set(args.historyAccounts)];
  return args;
}

function loadTokenPool() {
  const raw = (process.env.STEAM_GC_TOKENS || "").trim();
  if (!raw) return [];
  let parsed = [];
  if (raw.startsWith("[")) {
    try {
      parsed = JSON.parse(raw);
    } catch {
      parsed = [];
    }
  } else {
    parsed = raw.split(/[\r\n,]+/).map((s) => s.trim()).filter(Boolean);
  }
  const pool = [];
  for (let i = 0; i < parsed.length; i++) {
    const item = parsed[i];
    if (typeof item === "string" && item.trim()) {
      pool.push({ label: `gc${i + 1}`, token: item.trim() });
    } else if (item && typeof item === "object" && typeof item.token === "string" && item.token.trim()) {
      pool.push({ label: `gc${i + 1}`, token: item.token.trim() });
    }
  }
  return pool;
}

function orderPoolForLane(pool, lane) {
  const n = pool.length;
  if (n <= 1) return pool;
  if (n === 2) {
    // Hard isolate pool[0] for instant and pool[1] for background radar so radar can NEVER exhaust instant!
    if (lane === "radar" || lane === "snowball") return [pool[1]];
    return [pool[0], pool[1]];
  }
  // N >= 3: HARD-RESERVE instantPrimary exclusively for `instant` lane so player self-service always has fresh GC quota!
  // Scales smoothly with pool size: 3–4 -> 1, 5–9 -> 2, 10–29 -> 4, 30–39 -> 8, 40+ -> 16 dedicated instant lanes!
  const instantCount = n >= 40 ? 16 : (n >= 30 ? 8 : (n >= 10 ? 4 : (n >= 5 ? 2 : 1)));
  const instantPrimary = pool.slice(0, instantCount);
  const bgPool = pool.slice(instantCount);
  const slot = Math.floor(Date.now() / (30 * 60 * 1000)) % bgPool.length;
  const rotatedBg = [...bgPool.slice(slot), ...bgPool.slice(0, slot)];
  if (lane === "instant") {
    // Hard-pin to dedicated slot K (from GC_INSTANT_SLOT) so 16 concurrent instant jobs NEVER collide on the same Steam account!
    const envSlot = process.env.GC_INSTANT_SLOT;
    if (envSlot !== undefined && envSlot !== "" && /^\d+$/.test(envSlot.trim())) {
      const k = parseInt(envSlot.trim(), 10) % instantPrimary.length;
      return [instantPrimary[k], ...rotatedBg.slice(-2)];
    }
    const instSlot = Math.floor(Date.now() / (5 * 60 * 1000)) % instantPrimary.length;
    const rotatedInst = [...instantPrimary.slice(instSlot), ...instantPrimary.slice(0, instSlot)];
    return [...rotatedInst, ...rotatedBg];
  }
  if (lane === "snowball") {
    return rotatedBg.slice().reverse();
  }
  if (lane === "radar") {
    return rotatedBg;
  }
  return [...rotatedBg, ...instantPrimary];
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function queryWithAccount(acct, remainingIds, maxPerAccount, delayMs, results) {
  const client = new SteamUser({ autoRelogin: false });
  let gcReady = false;
  let helloTimer = null;
  let deadReason = null;
  const pending = new Map();

  const cleanup = () => {
    if (helloTimer) {
      clearInterval(helloTimer);
      helloTimer = null;
    }
    for (const [k, p] of pending.entries()) {
      p.reject(new Error(deadReason || "session_closed"));
      pending.delete(k);
    }
    try {
      client.gamesPlayed([]);
    } catch {}
    try {
      client.logOff();
    } catch {}
  };

  try {
    const readyPromise = new Promise((resolve, reject) => {
      const loginTimer = setTimeout(() => reject(new Error("login_or_gc_timeout")), 22000);

      client.on("error", (err) => {
        deadReason = `steam_error:${err?.eresult || err?.message || "unknown"}`;
        clearTimeout(loginTimer);
        reject(new Error(deadReason));
      });
      client.on("disconnected", (eresult, msg) => {
        deadReason = `disconnected:${eresult}:${msg || ""}`;
        if (!gcReady) {
          clearTimeout(loginTimer);
          reject(new Error(deadReason));
        }
      });

      client.once("loggedOn", () => {
        client.setPersona(SteamUser.EPersonaState.Online);
        client.gamesPlayed([DOTA_APPID]);
        const sendHello = () => {
          if (gcReady || deadReason) return;
          try {
            const buf = Buffer.from(CMsgClientHello.encode({ engine: 1 }).finish());
            client.sendToGC(DOTA_APPID, k_EMsgGCClientHello, {}, buf);
          } catch {}
        };
        sendHello();
        helloTimer = setInterval(sendHello, 2200);
      });

      client.on("receivedFromGC", (appid, msgType, payload) => {
        if (appid !== DOTA_APPID) return;
        if (msgType === k_EMsgGCClientWelcome) {
          if (!gcReady) {
            gcReady = true;
            clearTimeout(loginTimer);
            if (helloTimer) {
              clearInterval(helloTimer);
              helloTimer = null;
            }
            resolve();
          }
        } else if (msgType === k_EMsgGCMatchDetailsResponse) {
          try {
            const resp = CMsgGCMatchDetailsResponse.decode(payload);
            const obj = CMsgGCMatchDetailsResponse.toObject(resp, { longs: String });
            const mid = obj.match?.match_id ? String(obj.match.match_id) : null;
            if (mid && pending.has(mid)) {
              pending.get(mid).resolve(obj);
              pending.delete(mid);
            } else if (pending.size === 1) {
              const [onlyKey, onlyP] = pending.entries().next().value;
              onlyP.resolve(obj);
              pending.delete(onlyKey);
            }
          } catch {}
        }
      });

      client.logOn({ refreshToken: acct.token });
    });

    await readyPromise;
    log(`[GC ${acct.label}] Connected & GCReady`);

    let queried = 0;
    let consecutiveFail = 0;

    while (remainingIds.length > 0 && queried < maxPerAccount && !deadReason) {
      const mid = remainingIds[0];
      const t0 = Date.now();
      queried++;
      try {
        const resp = await new Promise((resolve, reject) => {
          const tm = setTimeout(() => {
            pending.delete(mid);
            reject(new Error("gc_timeout"));
          }, 7000);
          pending.set(mid, {
            resolve: (v) => {
              clearTimeout(tm);
              resolve(v);
            },
            reject: (e) => {
              clearTimeout(tm);
              reject(e);
            },
          });
          const reqBuf = Buffer.from(CMsgGCMatchDetailsRequest.encode({ match_id: mid }).finish());
          client.sendToGC(DOTA_APPID, k_EMsgGCMatchDetailsRequest, {}, reqBuf);
        });

        const resCode = Number(resp.result || 0);
        const m = resp.match || {};
        const cluster = Number(m.cluster || 0);
        const salt = Number(m.replay_salt || 0);
        const gameMode = Number(m.game_mode || 0);
        const duration = Number(m.duration || 0);

        if (resCode === 1 && cluster > 0 && salt > 0) {
          remainingIds.shift();
          consecutiveFail = 0;
          results[mid] = {
            ok: true,
            cluster,
            replay_salt: salt,
            game_mode: gameMode,
            duration,
            replay_url: `http://replay${cluster}.valve.net/570/${mid}_${salt}.dem.bz2`,
            ms: Date.now() - t0,
            acct: acct.label,
          };
        } else if (resCode === 15) {
          // Blocked by Valve permanently; do not retry on another account
          remainingIds.shift();
          consecutiveFail = 0;
          results[mid] = { ok: false, result: resCode, error: "valve_blocked" };
        } else {
          // Possible rate limit / transient failure -> leave in queue for next account if repeated
          consecutiveFail++;
          log(`[GC ${acct.label}] Match ${mid} returned result=${resCode} cluster=${cluster} salt=${salt} (fail=${consecutiveFail})`);
          if (consecutiveFail >= 3) {
            log(`[GC ${acct.label}] 3 consecutive non-OK responses -> rotating to next account`);
            break;
          }
          // Single non-OK (e.g. invalid/expired match) -> skip this match
          remainingIds.shift();
          results[mid] = { ok: false, result: resCode, error: `gc_result_${resCode}` };
        }
      } catch (e) {
        consecutiveFail++;
        log(`[GC ${acct.label}] Match ${mid} err=${e.message} (fail=${consecutiveFail})`);
        if (deadReason || consecutiveFail >= 2) {
          // Leave current mid in remainingIds so next account tries it!
          log(`[GC ${acct.label}] Rotating account after ${e.message}`);
          break;
        }
      }

      if (remainingIds.length > 0 && queried < maxPerAccount && !deadReason) {
        await sleep(delayMs);
      }
    }

    log(`[GC ${acct.label}] Done batch: queried=${queried}, remaining=${remainingIds.length}`);
  } catch (e) {
    log(`[GC ${acct.label}] Session error: ${e.message}`);
  } finally {
    cleanup();
    await sleep(300);
  }
}

async function queryHistoryWithAccount(acct, remainingAids, historyLimit, maxPerAccount, delayMs, histResults) {
  const client = new SteamUser({ autoRelogin: false });
  let gcReady = false;
  let helloTimer = null;
  let deadReason = null;
  const pending = new Map();
  let reqSeq = 100;

  const cleanup = () => {
    if (helloTimer) {
      clearInterval(helloTimer);
      helloTimer = null;
    }
    for (const [k, p] of pending.entries()) {
      p.reject(new Error(deadReason || "session_closed"));
      pending.delete(k);
    }
    try { client.gamesPlayed([]); } catch {}
    try { client.logOff(); } catch {}
  };

  try {
    const readyPromise = new Promise((resolve, reject) => {
      const loginTimer = setTimeout(() => reject(new Error("login_or_gc_timeout")), 22000);
      client.on("error", (err) => {
        deadReason = `steam_error:${err?.eresult || err?.message || "unknown"}`;
        clearTimeout(loginTimer);
        reject(new Error(deadReason));
      });
      client.on("disconnected", (eresult, msg) => {
        deadReason = `disconnected:${eresult}:${msg || ""}`;
        if (!gcReady) {
          clearTimeout(loginTimer);
          reject(new Error(deadReason));
        }
      });
      client.once("loggedOn", () => {
        client.setPersona(SteamUser.EPersonaState.Online);
        client.gamesPlayed([DOTA_APPID]);
        const sendHello = () => {
          if (gcReady || deadReason) return;
          try {
            const buf = Buffer.from(CMsgClientHello.encode({ engine: 1 }).finish());
            client.sendToGC(DOTA_APPID, k_EMsgGCClientHello, {}, buf);
          } catch {}
        };
        sendHello();
        helloTimer = setInterval(sendHello, 2200);
      });
      client.on("receivedFromGC", (appid, msgType, payload) => {
        if (appid !== DOTA_APPID) return;
        if (msgType === k_EMsgGCClientWelcome) {
          if (!gcReady) {
            gcReady = true;
            clearTimeout(loginTimer);
            if (helloTimer) { clearInterval(helloTimer); helloTimer = null; }
            resolve();
          }
        } else if (msgType === k_EMsgDOTAGetPlayerMatchHistoryResponse) {
          try {
            const resp = CMsgDOTAGetPlayerMatchHistoryResponse.decode(payload);
            const obj = CMsgDOTAGetPlayerMatchHistoryResponse.toObject(resp, { longs: String });
            const rid = String(obj.request_id || "");
            if (rid && pending.has(rid)) {
              pending.get(rid).resolve(obj);
              pending.delete(rid);
            } else if (pending.size === 1) {
              const [onlyKey, onlyP] = pending.entries().next().value;
              onlyP.resolve(obj);
              pending.delete(onlyKey);
            }
          } catch {}
        }
      });
      client.logOn({ refreshToken: acct.token });
    });

    await readyPromise;
    log(`[GC-Hist ${acct.label}] Connected & GCReady`);

    let queried = 0;
    let consecutiveFail = 0;
    while (remainingAids.length > 0 && queried < maxPerAccount && !deadReason) {
      const aidStr = remainingAids[0];
      const aidNum = parseInt(aidStr, 10);
      queried++;
      try {
        // Fetch up to 2 pages (20 matches/page) so players who also play Ranked still yield Midway games!
        let cursor = "0";
        const collected = [];
        for (let page = 0; page < 2 && collected.length < historyLimit; page++) {
          const rid = String(++reqSeq);
          const resp = await new Promise((resolve, reject) => {
            const tm = setTimeout(() => {
              pending.delete(rid);
              reject(new Error("gc_hist_timeout"));
            }, 7000);
            pending.set(rid, {
              resolve: (v) => { clearTimeout(tm); resolve(v); },
              reject: (e) => { clearTimeout(tm); reject(e); },
            });
            const reqPayload = {
              account_id: aidNum,
              matches_requested: Math.min(20, historyLimit),
              request_id: parseInt(rid, 10),
              include_event_games: true,
              include_custom_games: false,
              include_practice_matches: false,
            };
            if (cursor !== "0") reqPayload.start_at_match_id = cursor;
            const reqBuf = Buffer.from(CMsgDOTAGetPlayerMatchHistory.encode(reqPayload).finish());
            client.sendToGC(DOTA_APPID, k_EMsgDOTAGetPlayerMatchHistory, {}, reqBuf);
          });

          const matches = Array.isArray(resp.matches) ? resp.matches : [];
          if (!matches.length) break;
          for (const m of matches) {
            const mid = String(m.match_id || "");
            if (!mid) continue;
            if (Number(m.game_mode || 0) === 19 && Number(mid) >= 9000000000) {
              collected.push({
                match_id: mid,
                start_time: Number(m.start_time || 0),
                hero_id: Number(m.hero_id || 0),
                radiant_win: Boolean(m.winner),
                game_mode: 19,
                duration: Number(m.duration || 0),
              });
            }
          }
          const lastMid = String(matches[matches.length - 1].match_id || "0");
          if (matches.length < 20 || lastMid === "0" || lastMid === cursor) break;
          cursor = String(BigInt(lastMid) - 1n);
          await sleep(Math.max(120, delayMs));
        }

        remainingAids.shift();
        consecutiveFail = 0;
        histResults[aidStr] = { ok: true, matches: collected, acct: acct.label };
      } catch (e) {
        consecutiveFail++;
        log(`[GC-Hist ${acct.label}] aid=${aidStr} err=${e.message} (fail=${consecutiveFail})`);
        if (deadReason || consecutiveFail >= 2) break;
        remainingAids.shift();
        histResults[aidStr] = { ok: false, error: e.message, matches: [] };
      }
      if (remainingAids.length > 0 && queried < maxPerAccount && !deadReason) {
        await sleep(delayMs);
      }
    }
    log(`[GC-Hist ${acct.label}] Done batch: queried=${queried}, remaining=${remainingAids.length}`);
  } catch (e) {
    log(`[GC-Hist ${acct.label}] Session error: ${e.message}`);
  } finally {
    cleanup();
    await sleep(300);
  }
}

async function main() {
  const args = parseArgs(process.argv);
  const pool = loadTokenPool();

  if (args.historyAccounts.length > 0) {
    if (pool.length === 0) {
      const empty = { ok: false, error: "missing_STEAM_GC_TOKENS", accounts: {} };
      const outStr = JSON.stringify(empty);
      if (args.out) fs.writeFileSync(args.out, outStr);
      else process.stdout.write(outStr + "\n");
      process.exit(0);
    }
    const ordered = orderPoolForLane(pool, args.lane);
    const remainingAids = [...args.historyAccounts];
    const histResults = {};
    log(`[GC History] lane=${args.lane} accounts_req=${remainingAids.length} pool=${ordered.length}`);
    for (const acct of ordered) {
      if (remainingAids.length === 0) break;
      await queryHistoryWithAccount(acct, remainingAids, args.historyLimit, args.maxPerAccount, args.delayMs, histResults);
    }
    const okCount = Object.values(histResults).filter((r) => r && r.ok).length;
    const outStr = JSON.stringify({ ok: okCount > 0, resolved: okCount, requested: args.historyAccounts.length, accounts: histResults });
    if (args.out) fs.writeFileSync(args.out, outStr);
    else process.stdout.write(outStr + "\n");
    process.exit(0);
  }

  if (args.matches.length === 0) {
    const empty = { ok: true, resolved: 0, requested: 0, matches: {} };
    const outStr = JSON.stringify(empty);
    if (args.out) fs.writeFileSync(args.out, outStr);
    else process.stdout.write(outStr + "\n");
    process.exit(0);
  }

  if (pool.length === 0) {
    const empty = { ok: false, error: "missing_STEAM_GC_TOKENS", resolved: 0, requested: args.matches.length, matches: {} };
    const outStr = JSON.stringify(empty);
    if (args.out) fs.writeFileSync(args.out, outStr);
    else process.stdout.write(outStr + "\n");
    process.exit(0);
  }

  const ordered = orderPoolForLane(pool, args.lane);
  const remaining = [...args.matches];
  const results = {};
  log(`[GC Resolver] lane=${args.lane} requested=${remaining.length} accounts=${ordered.map((a) => a.label).join(",")}`);

  // Hard global watchdog
  const watchdog = setTimeout(() => {
    log("[GC Resolver] Global watchdog triggered");
    const resolvedCount = Object.values(results).filter((r) => r && r.ok).length;
    const payload = JSON.stringify({ ok: resolvedCount > 0, resolved: resolvedCount, requested: args.matches.length, matches: results });
    if (args.out) fs.writeFileSync(args.out, payload);
    else process.stdout.write(payload + "\n");
    process.exit(0);
  }, 115000);
  watchdog.unref();

  for (const acct of ordered) {
    if (remaining.length === 0) break;
    await queryWithAccount(acct, remaining, args.maxPerAccount, args.delayMs, results);
  }

  const resolvedCount = Object.values(results).filter((r) => r && r.ok).length;
  const payload = JSON.stringify({
    ok: resolvedCount > 0,
    resolved: resolvedCount,
    requested: args.matches.length,
    matches: results,
  });
  if (args.out) fs.writeFileSync(args.out, payload);
  else process.stdout.write(payload + "\n");
  process.exit(0);
}

main().catch((e) => {
  log(`[GC Resolver FATAL] ${e.message}`);
  process.stdout.write(JSON.stringify({ ok: false, error: e.message, resolved: 0, matches: {} }) + "\n");
  process.exit(0);
});
