import React, { useState } from 'react';
import { Sparkles, Loader2 } from 'lucide-react';
import { AI_TONE_OPTIONS, generateProductDescription } from '../utils/aiDescription';

/**
 * Admin-only inline AI description generator bar used inside product modals.
 */
export default function AiDescriptionButton({
  productName,
  categoryId,
  categories = [],
  price,
  badge,
  currentDescription,
  onGenerated,
  onError,
}) {
  const [tone, setTone] = useState('professional');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    if (!productName || !productName.trim()) {
      if (onError) onError('Shkruani fillimisht emrin e produktit që AI të gjenerojë përshkrimin.');
      return;
    }

    setIsGenerating(true);
    if (onError) onError('');
    try {
      const catObj = categories.find((c) => c.id === categoryId);
      const result = await generateProductDescription({
        name: productName,
        categoryName: catObj?.name || categoryId || '',
        price,
        badge,
        currentDescription,
        tone,
      });
      if (onGenerated) onGenerated(result.description);
    } catch (err) {
      if (onError) onError(err.message || 'Nuk u arrit gjenerimi i përshkrimit me AI.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
      <select
        value={tone}
        onChange={(e) => setTone(e.target.value)}
        disabled={isGenerating}
        title="Zgjidhni tonin e përshkrimit AI"
        style={{
          padding: '4px 8px',
          borderRadius: '8px',
          border: '1px solid #cbd5e1',
          background: '#f8fafc',
          fontSize: '0.75rem',
          fontWeight: 600,
          color: '#334155',
          cursor: 'pointer',
        }}
      >
        {AI_TONE_OPTIONS.map((t) => (
          <option key={t.id} value={t.id}>
            {t.label}
          </option>
        ))}
      </select>

      <button
        type="button"
        onClick={handleGenerate}
        disabled={isGenerating}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '5px',
          padding: '5px 11px',
          borderRadius: '8px',
          border: 'none',
          background: isGenerating
            ? '#94a3b8'
            : 'linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%)',
          color: '#fff',
          fontSize: '0.76rem',
          fontWeight: 700,
          cursor: isGenerating ? 'wait' : 'pointer',
          boxShadow: '0 2px 8px rgba(79, 70, 229, 0.25)',
          transition: 'opacity 0.15s',
        }}
      >
        {isGenerating ? (
          <Loader2 size={13} className="spin" />
        ) : (
          <Sparkles size={13} />
        )}
        <span>{isGenerating ? 'Duke gjeneruar...' : 'Gjenero me AI'}</span>
      </button>
    </div>
  );
}
