// All Fall From Grace episodes, read from the Riverside RSS feed.
const FEED = "https://api.riverside.com/hosting/k5xF5oeL.rss";
const pick = (s, re) => { const m = s.match(re); return m ? m[1].trim() : ""; };
const clean = (s) => s.replace(/^<!\[CDATA\[|\]\]>$/g, "").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').trim();
export async function onRequestGet() {
  try {
    const res = await fetch(FEED, { cf: { cacheTtl: 600, cacheEverything: true } });
    const xml = await res.text();
    const items = xml.match(/<item>[\s\S]*?<\/item>/g) || [];
    const out = items.map((item) => ({
      title: clean(pick(item, /<title>([\s\S]*?)<\/title>/)),
      date: pick(item, /<pubDate>([\s\S]*?)<\/pubDate>/),
      audio: (item.match(/<enclosure[^>]*url="([^"]+)"/) || [])[1] || "",
      duration: pick(item, /<itunes:duration>([\s\S]*?)<\/itunes:duration>/),
    }));
    return new Response(JSON.stringify(out), { headers: { "content-type": "application/json", "cache-control": "public, max-age=600" } });
  } catch (e) {
    return new Response("[]", { status: 502, headers: { "content-type": "application/json" } });
  }
}
