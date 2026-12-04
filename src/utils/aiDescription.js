/**
 * Shared client helper for generating Albanian product descriptions via
 * the admin-only /api/ai-description endpoint, with a local fallback
 * when running Vite dev without Cloudflare Pages Functions.
 */
export const AI_TONE_OPTIONS = [
  { id: 'professional', label: 'Profesional' },
  { id: 'persuasive', label: 'Bindës / Shitës' },
  { id: 'short', label: 'I shkurtër' },
];

function localFallbackDescription({ name, categoryName, price, badge, keywords, tone }) {
  const cleanName = String(name || 'Ky produkt').trim();
  const catLabel = categoryName ? ` në kategorinë ${categoryName}` : '';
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

export async function generateProductDescription({
  name,
  categoryName = '',
  price = '',
  badge = '',
  currentDescription = '',
  keywords = '',
  tone = 'professional',
}) {
  const trimmedName = String(name || '').trim();
  if (!trimmedName) {
    throw new Error('Shkruani fillimisht emrin e produktit që AI të gjenerojë përshkrimin.');
  }

  try {
    const res = await fetch('/api/ai-description', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: trimmedName,
        category: categoryName,
        price,
        badge,
        currentDescription,
        keywords,
        tone,
      }),
    });

    if (res.ok) {
      const data = await res.json();
      if (data?.success && data?.description) {
        return {
          description: data.description,
          source: data.source || 'ai',
        };
      }
    }
  } catch {
    // Network / local dev without Functions: fall through to local fallback
  }

  return {
    description: localFallbackDescription({
      name: trimmedName,
      categoryName,
      price,
      badge,
      keywords,
      tone,
    }),
    source: 'local-fallback',
  };
}
