function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}

const TONE_INSTRUCTIONS = {
  professional: 'Shkruaj me ton profesional, të qartë dhe informues, duke theksuar cilësinë, materialet dhe përdorimin praktik.',
  persuasive: 'Shkruaj me ton bindës dhe tërheqës për blerësin, duke theksuar përfitimet kryesore dhe vlerën për shtëpinë.',
  short: 'Shkruaj një përshkrim të shkurtër, të pastër dhe konciz (2-3 fjali të qarta).',
};

function buildPrompt({ name, category, price, badge, currentDescription, keywords, tone }) {
  const toneGuide = TONE_INSTRUCTIONS[tone] || TONE_INSTRUCTIONS.professional;
  const parts = [
    `Emri i produktit: ${name}`,
    category ? `Kategoria: ${category}` : null,
    price ? `Çmimi: €${price}` : null,
    badge ? `Etiketa: ${badge}` : null,
    keywords ? `Fjalë kyçe / detaje shtesë nga administratori: ${keywords}` : null,
    currentDescription ? `Përshkrimi aktual (përmirësoje ose pasuroje): ${currentDescription}` : null,
  ].filter(Boolean);

  return {
    system: [
      'Ti je një ekspert i marketingut dhe e-commerce për dyqanin online "MixZone" në Kosovë (produkte shtëpiake, kuzhine, dekor, banjo dhe tekstile).',
      'Shkruaj VETËM përshkrimin e produktit në gjuhën shqipe (pa tituj, pa thonjëza, pa shpjegime shtesë, pa markdown).',
      toneGuide,
      'Përdor 2 deri në 4 fjali natyrale, gramatikisht të sakta në shqip, të përshtatshme direkt për kartën e produktit.'
    ].join(' '),
    user: `Gjenero një përshkrim tërheqës për këtë produkt:\n${parts.join('\n')}`
  };
}

function buildFallbackDescription({ name, category, price, badge, keywords, tone }) {
  const cleanName = String(name || 'Ky produkt').trim();
  const catLabel = category ? ` në kategorinë ${category}` : '';
  const kwText = keywords ? ` Veçanërisht i dalluar për: ${keywords.trim()}.` : '';
  const badgeText = badge ? ` (${badge})` : '';

  if (tone === 'short') {
    return `${cleanName}${badgeText} sjell cilësi të lartë dhe dizajn praktik për shtëpinë tuaj.${kwText} I përshtatshëm për përdorim të përditshëm me garanci cilësie nga MixZone.`;
  }

  if (tone === 'persuasive') {
    return `Përmirësoni komoditetin e shtëpisë tuaj me ${cleanName}${badgeText} – zgjedhja ideale${catLabel} që bashkon elegancën me funksionalitetin.${kwText} I krijuar nga materiale të qëndrueshme për përdorim afatgjatë${price ? `, tani me çmim të shkëlqyer prej €${price}` : ''}. Porosit tani me dërgesë të shpejtë 24-48h në të gjithë Kosovën!`;
  }

  return `${cleanName}${badgeText} është një artikull cilësor${catLabel}, i projektuar për të ofruar praktikë, estetikë dhe qëndrueshmëri në përdorim të përditshëm.${kwText} Me punim të kujdesshëm dhe dizajn modern, përshtatet lehtësisht me çdo ambient shtëpiak dhe ofron vlerë të lartë për çmimin e tij.`;
}

export async function onRequestPost(context) {
  try {
    const body = await context.request.json();
    const name = (body.name || '').trim();
    if (!name) {
      return jsonResponse({ success: false, error: 'Emri i produktit është i detyrueshëm.' }, 400);
    }

    const payload = {
      name,
      category: (body.category || '').trim(),
      price: body.price ? String(body.price).trim() : '',
      badge: (body.badge || '').trim(),
      currentDescription: (body.currentDescription || '').trim(),
      keywords: (body.keywords || '').trim(),
      tone: body.tone || 'professional',
    };

    const { system, user } = buildPrompt(payload);

    // 1. Try Cloudflare Workers AI binding if configured
    if (context.env.AI && typeof context.env.AI.run === 'function') {
      try {
        const aiResult = await context.env.AI.run('@cf/meta/llama-3.1-8b-instruct', {
          messages: [
            { role: 'system', content: system },
            { role: 'user', content: user },
          ],
          max_tokens: 280,
          temperature: 0.7,
        });

        const text = (aiResult?.response || aiResult?.result?.response || '').trim();
        if (text) {
          return jsonResponse({ success: true, description: text, source: 'workers-ai' });
        }
      } catch (aiErr) {
        console.error('Workers AI error:', aiErr);
      }
    }

    // 2. Try Gemini API if GEMINI_API_KEY is configured
    if (context.env.GEMINI_API_KEY) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(context.env.GEMINI_API_KEY)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: `${system}\n\n${user}` }] }],
              generationConfig: { temperature: 0.7, maxOutputTokens: 280 },
            }),
          }
        );
        if (res.ok) {
          const data = await res.json();
          const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
          if (text) {
            return jsonResponse({ success: true, description: text, source: 'gemini' });
          }
        }
      } catch (gemErr) {
        console.error('Gemini API error:', gemErr);
      }
    }

    // 3. Smart template fallback (always returns a usable Albanian description)
    return jsonResponse({
      success: true,
      description: buildFallbackDescription(payload),
      source: 'smart-template',
    });
  } catch (err) {
    return jsonResponse({ success: false, error: err.message || 'Gabim gjatë gjenerimit.' }, 500);
  }
}
