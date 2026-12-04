import React, { useState, useEffect } from 'react';
import { Sparkles, Loader2, CheckCircle2, Save, X } from 'lucide-react';
import { AI_TONE_OPTIONS, generateProductDescription } from '../utils/aiDescription';

/**
 * Admin-only AI Product Description Studio rendered inside AdminDashboard.
 */
export default function AiProductStudio({ products = [], categories = [], onSaveProduct, onClose }) {
  const [selectedProductId, setSelectedProductId] = useState(products[0]?.id ? String(products[0].id) : '');
  const [keywords, setKeywords] = useState('');
  const [tone, setTone] = useState('professional');
  const [draftDescription, setDraftDescription] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  const selectedProduct = products.find((p) => String(p.id) === String(selectedProductId)) || null;

  useEffect(() => {
    if (!selectedProduct && products.length > 0) {
      setSelectedProductId(String(products[0].id));
    }
  }, [products, selectedProduct]);

  useEffect(() => {
    setDraftDescription(selectedProduct?.description || '');
    setSavedNotice(false);
    setError('');
  }, [selectedProductId]);

  const handleGenerate = async () => {
    if (!selectedProduct) {
      setError('Zgjidhni një produkt fillimisht.');
      return;
    }
    setIsGenerating(true);
    setError('');
    setSavedNotice(false);
    try {
      const catObj = categories.find((c) => c.id === selectedProduct.category);
      const res = await generateProductDescription({
        name: selectedProduct.name,
        categoryName: catObj?.name || selectedProduct.category || '',
        price: selectedProduct.price,
        badge: selectedProduct.badge || '',
        currentDescription: selectedProduct.description || '',
        keywords,
        tone,
      });
      setDraftDescription(res.description);
    } catch (err) {
      setError(err.message || 'Ndodhi një gabim gjatë gjenerimit me AI.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = () => {
    if (!selectedProduct || !draftDescription.trim()) {
      setError('Përshkrimi nuk mund të jetë bosh.');
      return;
    }
    if (onSaveProduct) {
      onSaveProduct({
        ...selectedProduct,
        description: draftDescription.trim(),
      });
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3000);
    }
  };

  return (
    <div
      style={{
        background: 'linear-gradient(135deg, #f5f3ff 0%, #eef2ff 100%)',
        border: '1px solid #c4b5fd',
        borderRadius: '14px',
        padding: '20px',
        marginTop: '18px',
        marginBottom: '18px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', marginBottom: '14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Sparkles size={18} />
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.05rem', color: '#1e1b4b' }}>
              AI Gjenerues i Përshkrimeve (Vetëm Admin)
            </h3>
            <p style={{ margin: 0, fontSize: '0.82rem', color: '#4c1d95' }}>
              Zgjidhni një produkt dhe gjeneroni automatikisht një përshkrim profesional në gjuhën shqipe.
            </p>
          </div>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            style={{
              background: '#fff',
              border: '1px solid #cbd5e1',
              borderRadius: '8px',
              padding: '6px',
              cursor: 'pointer',
              color: '#475569',
              display: 'flex',
              alignItems: 'center',
            }}
            title="Mbyll panelin AI"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {error && (
        <div
          style={{
            background: '#fef2f2',
            border: '1px solid #fecaca',
            color: '#b91c1c',
            padding: '8px 12px',
            borderRadius: '8px',
            fontSize: '0.84rem',
            marginBottom: '12px',
          }}
        >
          {error}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px', marginBottom: '12px' }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#312e81', marginBottom: '5px' }}>
            Produkti:
          </label>
          <select
            value={selectedProductId}
            onChange={(e) => setSelectedProductId(e.target.value)}
            style={{
              width: '100%',
              padding: '9px 12px',
              borderRadius: '10px',
              border: '1px solid #c7d2fe',
              background: '#fff',
              fontSize: '0.88rem',
              fontWeight: 600,
              color: '#0f172a',
            }}
          >
            {products.map((p) => (
              <option key={p.id} value={String(p.id)}>
                {p.name} (€{Number(p.price || 0).toFixed(2)})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#312e81', marginBottom: '5px' }}>
            Toni i Përshkrimit:
          </label>
          <select
            value={tone}
            onChange={(e) => setTone(e.target.value)}
            style={{
              width: '100%',
              padding: '9px 12px',
              borderRadius: '10px',
              border: '1px solid #c7d2fe',
              background: '#fff',
              fontSize: '0.88rem',
              fontWeight: 600,
              color: '#0f172a',
            }}
          >
            {AI_TONE_OPTIONS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#312e81', marginBottom: '5px' }}>
            Detaje shtesë / Fjalë kyçe (opsionale):
          </label>
          <input
            type="text"
            placeholder="p.sh. çelik inox, 100% pambuk, rezistent..."
            value={keywords}
            onChange={(e) => setKeywords(e.target.value)}
            style={{
              width: '100%',
              padding: '9px 12px',
              borderRadius: '10px',
              border: '1px solid #c7d2fe',
              background: '#fff',
              fontSize: '0.88rem',
              color: '#0f172a',
              boxSizing: 'border-box',
            }}
          />
        </div>
      </div>

      <div style={{ marginBottom: '12px' }}>
        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#312e81', marginBottom: '5px' }}>
          Përshkrimi i Gjeneruar (mund ta modifikoni para ruajtjes):
        </label>
        <textarea
          rows={3}
          value={draftDescription}
          onChange={(e) => setDraftDescription(e.target.value)}
          placeholder="Klikoni 'Gjenero me AI' për të krijuar përshkrimin..."
          style={{
            width: '100%',
            padding: '10px 12px',
            borderRadius: '10px',
            border: '1px solid #c7d2fe',
            background: '#fff',
            fontSize: '0.9rem',
            color: '#0f172a',
            resize: 'vertical',
            boxSizing: 'border-box',
          }}
        />
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={handleGenerate}
          disabled={isGenerating || !selectedProduct}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '7px',
            padding: '9px 18px',
            borderRadius: '10px',
            border: 'none',
            background: isGenerating ? '#94a3b8' : 'linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%)',
            color: '#fff',
            fontWeight: 700,
            fontSize: '0.88rem',
            cursor: isGenerating ? 'wait' : 'pointer',
            boxShadow: '0 4px 12px rgba(79, 70, 229, 0.25)',
          }}
        >
          {isGenerating ? <Loader2 size={16} className="spin" /> : <Sparkles size={16} />}
          <span>{isGenerating ? 'Duke gjeneruar...' : 'Gjenero Përshkrimin me AI'}</span>
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {savedNotice && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', color: '#15803d', fontWeight: 700, fontSize: '0.84rem' }}>
              <CheckCircle2 size={16} /> U ruajt në produkt!
            </span>
          )}
          <button
            type="button"
            onClick={handleSave}
            disabled={!selectedProduct || !draftDescription.trim()}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              padding: '9px 18px',
              borderRadius: '10px',
              border: 'none',
              background: '#16a34a',
              color: '#fff',
              fontWeight: 700,
              fontSize: '0.88rem',
              cursor: !selectedProduct || !draftDescription.trim() ? 'not-allowed' : 'pointer',
              opacity: !selectedProduct || !draftDescription.trim() ? 0.6 : 1,
            }}
          >
            <Save size={16} />
            <span>Ruaj Përshkrimin në Produkt</span>
          </button>
        </div>
      </div>
    </div>
  );
}
