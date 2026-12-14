const UPSTREAM = 'https://midway-leaderboard-api.cuteyouu.workers.dev';

export async function onRequest(context) {
  const { request } = context;

  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Accept, X-Owner-Secret, X-Card-Token, X-Edit-Token, Authorization',
        'Access-Control-Max-Age': '86400',
      },
    });
  }

  const inUrl = new URL(request.url);
  const targetUrl = UPSTREAM + inUrl.pathname + inUrl.search;

  const fwdHeaders = new Headers();
  for (const [k, v] of request.headers.entries()) {
    const lk = k.toLowerCase();
    if (
      lk === 'host' ||
      lk === 'connection' ||
      lk === 'content-length' ||
      lk === 'cf-connecting-ip' ||
      lk === 'cf-ray' ||
      lk === 'cf-visitor' ||
      lk === 'x-forwarded-for' ||
      lk === 'x-forwarded-host' ||
      lk === 'x-real-ip'
    ) {
      continue;
    }
    fwdHeaders.set(k, v);
  }
  if (!fwdHeaders.has('accept')) {
    fwdHeaders.set('accept', 'application/json');
  }

  const init = {
    method: request.method,
    headers: fwdHeaders,
    redirect: 'follow',
  };
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    init.body = await request.arrayBuffer();
  }

  try {
    const upstreamRes = await fetch(targetUrl, init);
    const outHeaders = new Headers(upstreamRes.headers);
    outHeaders.set('Access-Control-Allow-Origin', '*');
    outHeaders.set('X-Edge-Proxy', 'edgeone-midway-api');
    outHeaders.delete('content-encoding');
    outHeaders.delete('content-length');
    if (request.method !== 'GET') {
      outHeaders.set('Cache-Control', 'no-store');
    } else if (!outHeaders.has('Cache-Control')) {
      outHeaders.set('Cache-Control', 'public, max-age=30');
    }
    return new Response(upstreamRes.body, {
      status: upstreamRes.status,
      statusText: upstreamRes.statusText,
      headers: outHeaders,
    });
  } catch (err) {
    return new Response(
      JSON.stringify({
        ok: false,
        error: 'upstream_proxy_failed',
        detail: String((err && err.message) || err),
      }),
      {
        status: 502,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Access-Control-Allow-Origin': '*',
          'Cache-Control': 'no-store',
        },
      }
    );
  }
}

export default onRequest;
