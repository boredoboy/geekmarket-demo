/**
 * GeekMarket — Cloudflare Worker: приймає замовлення з сайту і шле їх у Telegram.
 *
 * Змінні (Workers → Settings → Variables and Secrets):
 *   BOT_TOKEN        — токен бота від @BotFather            (Secret!)
 *   CHAT_ID          — id чату/групи, куди слати замовлення
 *   ALLOWED_ORIGINS  — через кому, напр. https://boredoboy.github.io
 *
 * Токен бота НІКОЛИ не кладемо в код сайту, тільки сюди.
 */

const MAX_ITEMS = 30;

const escHtml = (s) =>
  String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const clip = (s, n) => String(s ?? "").trim().slice(0, n);

function jsonResponse(body, status, headers) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...headers }
  });
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const allowed = (env.ALLOWED_ORIGINS || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const originOk = allowed.includes(origin);

    const cors = {
      "Access-Control-Allow-Origin": originOk ? origin : "null",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
      Vary: "Origin"
    };

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (request.method !== "POST") return jsonResponse({ ok: false, error: "method" }, 405, cors);
    if (!originOk) return jsonResponse({ ok: false, error: "forbidden" }, 403, cors);
    if (!env.BOT_TOKEN || !env.CHAT_ID) return jsonResponse({ ok: false, error: "not_configured" }, 500, cors);

    let data;
    try {
      data = await request.json();
    } catch {
      return jsonResponse({ ok: false, error: "bad_json" }, 400, cors);
    }

    // --- Валідація ---
    const contact = clip(data.contact, 80);
    const delivery = clip(data.delivery, 240);
    const rawItems = Array.isArray(data.items) ? data.items.slice(0, MAX_ITEMS) : [];

    const items = rawItems
      .map((i) => ({
        title: clip(i.title, 120),
        price: Number(i.price),
        qty: Number(i.qty)
      }))
      .filter(
        (i) =>
          i.title &&
          Number.isFinite(i.price) && i.price >= 0 && i.price <= 20000 &&
          Number.isInteger(i.qty) && i.qty >= 1 && i.qty <= 99
      );

    if (contact.length < 3 || items.length === 0) {
      return jsonResponse({ ok: false, error: "invalid" }, 400, cors);
    }

    // Суму рахуємо самі, а не довіряємо клієнту
    const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);
    const orderId = Date.now().toString(36).slice(-5).toUpperCase();

    const lines = items.map(
      (i, idx) => `${idx + 1}. ${escHtml(i.title)} × ${i.qty} — ${(i.price * i.qty).toLocaleString("uk-UA")} грн`
    );

    const text = [
      `🛒 <b>Нове замовлення #${orderId}</b>`,
      "",
      ...lines,
      "",
      `💰 <b>Разом: ${total.toLocaleString("uk-UA")} грн</b>`,
      `🚚 ${escHtml(delivery)}`,
      `📞 ${escHtml(contact)}`
    ].join("\n");

    // --- Відправка в Telegram ---
    const tg = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: env.CHAT_ID,
        text,
        parse_mode: "HTML",
        disable_web_page_preview: true
      })
    });

    if (!tg.ok) {
      return jsonResponse({ ok: false, error: "telegram" }, 502, cors);
    }

    return jsonResponse({ ok: true, orderId }, 200, cors);
  }
};
