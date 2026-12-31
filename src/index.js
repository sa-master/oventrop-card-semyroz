// Різдвяні привітання на візитках: показати, доки хтось не натисне «Дякую!»
const CARDS = {
  semyroz: "https://semyroz.pages.dev",
  nizhnik: "https://ivan-nizhnik.pages.dev",
  rakov: "https://oleksii-rakov.pages.dev",
  morhunov: "https://yaroslav-morhunov.pages.dev",
  sribnyi: "https://denys-sribnyi.pages.dev",
  solovey: "https://tetiana-solovey.pages.dev",
  shynaiev: "https://serhii-shynaiev.pages.dev",
};

export default {
  async fetch(request, env) {
    const id = new URL(request.url).pathname.slice(1);

    if (id === "") {
      const lines = [];
      for (const name of Object.keys(CARDS)) {
        const read = await env.KV.get(name);
        lines.push(name + ": " + (read ? "прочитано " + read : "ще не прочитано"));
      }
      return new Response(lines.join("\n"), {
        headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
      });
    }

    if (!Object.hasOwn(CARDS, id)) return new Response("not found", { status: 404 });

    const headers = {
      "access-control-allow-origin": CARDS[id],
      "access-control-allow-methods": "GET, POST",
      "cache-control": "no-store",
      "content-type": "application/json",
    };

    if (request.method === "OPTIONS") return new Response(null, { headers });

    if (request.method === "POST") {
      if (request.headers.get("origin") !== CARDS[id]) return new Response("forbidden", { status: 403 });
      if (!(await env.KV.get(id))) {
        await env.KV.put(id, new Date().toLocaleString("uk-UA", { timeZone: "Europe/Kyiv" }));
      }
      return new Response('{"ok":true}', { headers });
    }

    const read = await env.KV.get(id);
    return new Response(JSON.stringify({ show: !read }), { headers });
  },
};
