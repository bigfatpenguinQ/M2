const UPSTREAM = 'https://api.opendota.com/api';

export async function onRequest(context) {
  const { request } = context;

  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Accept',
        'Access-Control-Max-Age': '86400',
      },
    });
  }

  const inUrl = new URL(request.url);
  const subPath = inUrl.pathname.replace(/^\/opendota/, '') || '/';
  const targetUrl = UPSTREAM + subPath + inUrl.search;

  const init = {
    method: request.method,
    headers: {
      Accept: 'application/json',
      'User-Agent': 'dota2midway.site/1.0',
    },
    redirect: 'follow',
  };
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    init.body = await request.arrayBuffer();
  }

  try {
    const upstreamRes = await fetch(targetUrl, init);
    const outHeaders = new Headers(upstreamRes.headers);
    outHeaders.set('Access-Control-Allow-Origin', '*');
    outHeaders.set('X-Edge-Proxy', 'edgeone-opendota');
    outHeaders.delete('content-encoding');
    outHeaders.delete('content-length');
    return new Response(upstreamRes.body, {
      status: upstreamRes.status,
      statusText: upstreamRes.statusText,
      headers: outHeaders,
    });
  } catch (err) {
    return new Response(
      JSON.stringify({
        error: 'opendota_proxy_failed',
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
