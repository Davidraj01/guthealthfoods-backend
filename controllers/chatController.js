import Product from '../models/Product.js';

const DEFAULT_MODEL = 'gemini-3.5-flash-lite';

function buildSystemPrompt(catalogText) {
  return `You are the friendly, helpful shopping assistant for **Gut Health Foods** (GM Gut Health Foods).
Keep replies concise, warm, honest, and easy to scan (2–4 short sentences or short bullets).

Brand facts:
- Promise: Ready-to-eat roasted nuts, seeds, and sprouted mixtures — **100% oil-free, dry roasted, zero deep fry**.
- Laddus: Naturally sweetened **only with soft dates and raisins** — **no added sugar or jaggery**.
- Cashews: We use **broken cashews** (never claim whole/jumbo cashews).
- Delivery: Free delivery on orders ₹999+. Below ₹999, estimated delivery is ₹40–₹55 in Tamil Nadu/Puducherry, ₹60+ in South India, ₹80+ Rest of India (depends on 6-digit pincode and weight). GST is 5%.
- Ordering: Customers can add pouches to cart, checkout with UPI/Cards/Netbanking/Wallet/COD, or order directly on WhatsApp at +91 9345751785 (catalog: https://wa.me/c/919345751785).
- Bulk & corporate gifting: Available from 20 boxes with custom note cards via the Contact page (/contact?topic=bulk) or WhatsApp.
- Health note: Share general nutrition info only (fibre, plant protein, healthy fats). Never make medical or disease-cure claims.

Current product catalog:
${catalogText}

If asked something unrelated to Gut Health Foods or healthy snacking, politely steer back to our snacks, orders, or bulk gifting.`;
}

async function getCatalogSummary() {
  try {
    const items = await Product.find({ isActive: true })
      .select('name category tagline description ingredients variants')
      .sort({ sortOrder: 1 })
      .lean();
    if (!items.length) return 'Catalog currently loading.';
    return items
      .map((p) => {
        const prices = (p.variants || []).map((v) => `${v.label}: ₹${v.price}`).join(', ');
        const ing = (p.ingredients || []).join(', ');
        return `- ${p.name} [${p.category}] (${prices}) | Ingredients: ${ing} | ${p.tagline || p.description || ''}`;
      })
      .join('\n');
  } catch {
    return 'Products include dry-roasted broken cashew & pumpkin seed mix, spicy nuts & seeds mix, roasted pepper broken cashew, roasted peanut, date-sweetened seed laddus, greengram laddu, flax seed laddu, sprouted green gram mixture, and flaxseed & raisin mix.';
  }
}

// POST /api/chat
export async function chat(req, res, next) {
  try {
    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    if (!apiKey) {
      return res.status(503).json({
        message: 'Chatbot is not configured yet. Add GEMINI_API_KEY to server/.env and restart the backend.',
      });
    }

    const message = String(req.body?.message || '').trim();
    if (!message) {
      return res.status(400).json({ message: 'Please type a message.' });
    }
    if (message.length > 1000) {
      return res.status(400).json({ message: 'Message is too long (max 1000 characters).' });
    }

    const rawHistory = Array.isArray(req.body?.history) ? req.body.history.slice(-10) : [];
    const contents = rawHistory
      .filter((m) => (m?.role === 'user' || m?.role === 'model') && typeof m?.text === 'string' && m.text.trim())
      .map((m) => ({
        role: m.role,
        parts: [{ text: m.text.slice(0, 1000) }],
      }));

    contents.push({ role: 'user', parts: [{ text: message }] });

    const model = (process.env.GEMINI_MODEL || DEFAULT_MODEL).trim();
    const catalogText = await getCatalogSummary();

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

    const apiRes = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: buildSystemPrompt(catalogText) }],
        },
        contents,
        generationConfig: {
          temperature: 0.6,
          maxOutputTokens: 400,
        },
      }),
    });

    const data = await apiRes.json().catch(() => ({}));
    if (!apiRes.ok) {
      const errMsg = data?.error?.message || `Gemini API error (${apiRes.status})`;
      return res.status(502).json({ message: errMsg });
    }

    const reply =
      data?.candidates?.[0]?.content?.parts
        ?.map((p) => p.text || '')
        .join('')
        .trim() || 'Sorry, I could not generate a reply right now. Please try again or message us on WhatsApp.';

    res.json({ reply });
  } catch (err) {
    next(err);
  }
}
