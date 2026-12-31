// Runs for the project videos only (see wrangler.jsonc). Cloudflare answers a request for a piece of a file
// with the whole file, and Safari on iPhones may then refuse to play it. This returns the piece that was asked for.
export default {
  async fetch(request, env) {
    const full = await env.ASSETS.fetch(request);
    if (full.status !== 200) return full;
    const headers = new Headers(full.headers);
    headers.set('Accept-Ranges', 'bytes');
    const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('Range') || '');
    const known = request.headers.get('If-Range');
    if (request.method !== 'GET' || !range || !(range[1] || range[2]) || (known && known !== headers.get('ETag')))
      return new Response(full.body, { status: 200, headers });

    const file = await full.arrayBuffer(), size = file.byteLength;
    const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));   // "-500" means the last 500 bytes
    const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
    if (start > end) {
      headers.set('Content-Range', `bytes */${size}`);
      headers.set('Content-Length', '0');
      return new Response(null, { status: 416, headers });
    }
    headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
    headers.set('Content-Length', String(end - start + 1));
    return new Response(file.slice(start, end + 1), { status: 206, headers });
  }
};
