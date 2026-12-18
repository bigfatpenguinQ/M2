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
`,
  { keepCase: true }
).root;

const CMsgClientHello = root.lookupType("CMsgClientHello");
const CMsgGCMatchDetailsRequest = root.lookupType("CMsgGCMatchDetailsRequest");
const CMsgGCMatchDetailsResponse = root.lookupType("CMsgGCMatchDetailsResponse");

function log(msg) {
  process.stderr.write(`${msg}\n`);
}

function parseArgs(argv) {
  const args = { matches: [], lane: "all", maxPerAccount: 45, out: "", delayMs: 180 };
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
  // Scales smoothly with pool size: 3–4 -> 1, 5–9 -> 2, 10–29 -> 4, 30+ -> 8 dedicated instant accounts!
  const instantCount = n >= 30 ? 8 : (n >= 10 ? 4 : (n >= 5 ? 2 : 1));
  const instantPrimary = pool.slice(0, instantCount);
  const bgPool = pool.slice(instantCount);
  const slot = Math.floor(Date.now() / (30 * 60 * 1000)) % bgPool.length;
  const rotatedBg = [...bgPool.slice(slot), ...bgPool.slice(0, slot)];
  if (lane === "instant") {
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

async function main() {
  const args = parseArgs(process.argv);
  const pool = loadTokenPool();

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
