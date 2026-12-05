import React, { useState, useRef } from 'react';
import { X, Plus, Image as ImageIcon, Tag, FileText, Sparkles, Check, DollarSign, Upload, Edit3, Loader2, ArrowRight, ArrowLeft } from 'lucide-react';
import confetti from 'canvas-confetti';
import { AI_TONE_OPTIONS, generateProductDescription } from '../utils/aiDescription';

const SAMPLE_IMAGES = [
  { label: 'Set Porcelani', url: 'https://images.unsplash.com/photo-1614088445129-843c085e6834?auto=format&fit=crop&w=800&q=80' },
  { label: 'Mbulesa Satina', url: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80' },
  { label: 'Vazo Moderne', url: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=800&q=80' },
  { label: 'Tigan Graniti', url: 'https://images.unsplash.com/photo-1584990347449-3995f32a7629?auto=format&fit=crop&w=800&q=80' },
  { label: 'Peshqirë Banjo', url: 'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=800&q=80' }
];

const PRESET_BADGES = ['E Re', 'Top Brend', 'Më e Shitura', 'Koleksion i Ri', 'Ekskluzive'];

export default function AddProductModal({ isOpen = true, onClose, onAddProduct, categories = [] }) {
  const availableCategories = categories.filter(c => c.id !== 'all' && c.id !== 'offers');
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('50');
  const [description, setDescription] = useState('');
  const [photo, setPhoto] = useState('');
  const [category, setCategory] = useState(availableCategories[0]?.id || 'kitchen');
  const [badge, setBadge] = useState('E Re');
  const [error, setError] = useState('');
  const [activeSection, setActiveSection] = useState('details'); // 'details' | 'description'
  const [descMode, setDescMode] = useState(null); // null | 'manual' | 'ai'
  const [aiTone, setAiTone] = useState('professional');
  const [aiKeywords, setAiKeywords] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  React.useEffect(() => {
    if ((!category || !availableCategories.some(c => c.id === category)) && availableCategories.length > 0) {
      setCategory(availableCategories[0].id);
    }
  }, [categories]);

  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) {
      if (file.size > 8 * 1024 * 1024) {
        setError('Madhësia e fotos nuk duhet të kalojë 8MB.');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        setPhoto(event.target.result);
        setError('');
      };
      reader.readAsDataURL(file);
    }
  };

  if (!isOpen) return null;

  const handleGenerateAi = async () => {
    if (!name.trim()) {
      setError('Shkruani fillimisht Emrin e Produktit te skeda "Detajet" që AI të gjenerojë përshkrimin.');
      return;
    }
    setIsGenerating(true);
    setError('');
    try {
      const catObj = categories.find((c) => c.id === category);
      const res = await generateProductDescription({
        name: name.trim(),
        categoryName: catObj?.name || category || '',
        price,
        badge,
        currentDescription: description,
        keywords: aiKeywords,
        tone: aiTone,
      });
      setDescription(res.description);
    } catch (err) {
      setError(err.message || 'Ndodhi një gabim gjatë gjenerimit me AI.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !price) {
      setActiveSection('details');
      setError('Ju lutem plotësoni Emrin dhe Çmimin e produktit!');
      return;
    }

    if (!description.trim()) {
      setActiveSection('description');
      setError('Ju lutem shkruani ose gjeneroni me AI Përshkrimin e produktit!');
      return;
    }

    const parsedPrice = parseFloat(price);
    if (isNaN(parsedPrice) || parsedPrice <= 0) {
      setActiveSection('details');
      setError('Çmimi duhet të jetë një numër pozitiv.');
      return;
    }

    const parsedStock = parseInt(stock);
    const finalStock = isNaN(parsedStock) || parsedStock < 0 ? 0 : parsedStock;

    const finalPhoto = photo.trim() || 'https://images.unsplash.com/photo-1584990347449-3995f32a7629?auto=format&fit=crop&w=800&q=80';

    const newProduct = {
      id: Date.now(),
      name: name.trim(),
      price: parsedPrice,
      stock: finalStock,
      oldPrice: null, // Discounts are managed exclusively in the Discounts section
      description: description.trim(),
      image: finalPhoto,
      category: category,
      badge: badge.trim(),
      rating: 5.0,
      reviews: 1
    };

    if (onAddProduct) {
      onAddProduct(newProduct);
    }

    try {
      confetti({ particleCount: 40, spread: 70, origin: { y: 0.6 } });
    } catch (e) {}

    // Reset and close
    setName('');
    setPrice('');
    setStock('50');
    setDescription('');
    setPhoto('');
    setAiKeywords('');
    setActiveSection('details');
    setDescMode(null);
    setError('');
    onClose();
  };

  return (
    <div className="modern-modal-backdrop" onClick={onClose}>
      <div className="modern-modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="modern-modal-header">
          <div className="modern-modal-badge emerald">
            <Sparkles size={14} /> Shto në Katalog
          </div>
          <h2 className="modern-modal-title">Shto Produkt të Ri</h2>
          <p className="modern-modal-subtitle">
            Plotësoni të dhënat e artikullit për ta shfaqur menjëherë në dyqanin e MixZone.
          </p>
          <button className="modern-modal-close" onClick={onClose} title="Mbyll">
            <X size={18} />
          </button>

          {/* Section Switcher Tabs: Detajet vs Përshkrimi */}
          <div style={{
            display: 'flex',
            gap: '8px',
            marginTop: '14px',
            background: '#f1f5f9',
            padding: '4px',
            borderRadius: '10px',
          }}>
            <button
              type="button"
              onClick={() => { setActiveSection('details'); setError(''); }}
              style={{
                flex: 1,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                padding: '8px 12px',
                borderRadius: '8px',
                border: 'none',
                fontSize: '0.86rem',
                fontWeight: 700,
                cursor: 'pointer',
                background: activeSection === 'details' ? '#ffffff' : 'transparent',
                color: activeSection === 'details' ? '#0f172a' : '#64748b',
                boxShadow: activeSection === 'details' ? '0 1px 4px rgba(15,23,42,0.08)' : 'none',
                transition: 'all 0.15s',
              }}
            >
              <Tag size={15} />
              <span>1. Detajet e Produktit</span>
            </button>
            <button
              type="button"
              onClick={() => { setActiveSection('description'); setError(''); }}
              style={{
                flex: 1,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                padding: '8px 12px',
                borderRadius: '8px',
                border: 'none',
                fontSize: '0.86rem',
                fontWeight: 700,
                cursor: 'pointer',
                background: activeSection === 'description' ? '#ffffff' : 'transparent',
                color: activeSection === 'description' ? '#4f46e5' : '#64748b',
                boxShadow: activeSection === 'description' ? '0 1px 4px rgba(15,23,42,0.08)' : 'none',
                transition: 'all 0.15s',
              }}
            >
              <FileText size={15} />
              <span>2. Përshkrimi</span>
              {description.trim() && (
                <span style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  background: '#16a34a',
                  display: 'inline-block',
                }} title="Përshkrimi është plotësuar" />
              )}
            </button>
          </div>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
          <div className="modern-modal-body">
            {error && (
              <div className="modern-error-box">
                {error}
              </div>
            )}

            {activeSection === 'details' && (
              <>
            {/* Product Name */}
            <div className="modern-form-group">
              <label className="modern-label">
                <Tag size={15} /> Emri i Produktit *
              </label>
              <div className="modern-input-wrap">
                <input
                  type="text"
                  className="modern-input no-icon"
                  placeholder="Emri i plotë i artikullit"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoFocus
                  required
                />
              </div>
            </div>

            {/* Price, Stock & Category */}
            <div className="modern-form-row" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
              <div className="modern-form-group">
                <label className="modern-label">
                  <DollarSign size={15} /> Çmimi (€) *
                </label>
                <div className="modern-input-wrap">
                  <input
                    type="number"
                    step="0.01"
                    min="0.1"
                    className="modern-input no-icon"
                    placeholder="0.00"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="modern-form-group">
                <label className="modern-label">
                  Stoku (Copë) *
                </label>
                <div className="modern-input-wrap">
                  <input
                    type="number"
                    min="0"
                    className="modern-input no-icon"
                    placeholder="50"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="modern-form-group">
                <label className="modern-label">
                  Kategoria *
                </label>
                <select
                  className="modern-select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {categories
                    .filter((c) => c.id !== 'all' && c.id !== 'offers')
                    .map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                </select>
              </div>
            </div>

            {/* Badges / Etiketa */}
            <div className="modern-form-group">
              <label className="modern-label">
                Etiketë / Badge (Opsionale)
              </label>
              <div className="modern-badge-chips">
                {PRESET_BADGES.map((b) => (
                  <button
                    key={b}
                    type="button"
                    className={`modern-badge-chip ${badge === b ? 'is-active' : ''}`}
                    onClick={() => setBadge(badge === b ? '' : b)}
                  >
                    {badge === b && <Check size={13} />}
                    {b}
                  </button>
                ))}
              </div>
            </div>

            {/* Photo Upload from PC (Browse) & Preview */}
            <div className="modern-form-group">
              <label className="modern-label">
                <ImageIcon size={15} /> Foto e Produktit *
              </label>

              {/* Browse from PC Button & Dropzone */}
              <div 
                className="modern-file-dropzone"
                onClick={() => fileInputRef.current && fileInputRef.current.click()}
                title="Kliko për të zgjedhur foto nga kompjuteri"
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={handleFileChange}
                />
                <div className="dropzone-icon-circle">
                  <Upload size={22} color="#ea580c" />
                </div>
                <div className="dropzone-text-group">
                  <span className="dropzone-main-text">
                    <strong>Zgjidh foto nga kompjuteri (Browse PC)</strong>
                  </span>
                  <span className="dropzone-sub-text">
                    Kliko këtu për të ngarkuar foto nga PC (PNG, JPG, WEBP)
                  </span>
                </div>
              </div>

              {/* Optional URL input & Samples fallback */}
              <div style={{ marginTop: '10px' }}>
                <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Ose shkruaj URL / zgjidh nga shembujt:</span>
                <div className="modern-input-wrap" style={{ marginTop: '4px' }}>
                  <input
                    type="url"
                    className="modern-input no-icon"
                    placeholder="https://images.unsplash.com/photo-..."
                    value={photo.startsWith('data:') ? '' : photo}
                    onChange={(e) => setPhoto(e.target.value)}
                  />
                </div>
              </div>

              {/* Sample Images */}
              <div className="sample-images-bar">
                <span className="sample-images-label">Shembuj:</span>
                {SAMPLE_IMAGES.map((sample, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className="sample-image-pill"
                    onClick={() => setPhoto(sample.url)}
                  >
                    {sample.label}
                  </button>
                ))}
              </div>

              {/* Live Preview */}
              {photo && (
                <div className="modern-img-preview-card">
                  <img
                    src={photo}
                    alt="Preview"
                    className="modern-img-thumbnail"
                  />
                  <div className="preview-card-info" style={{ flex: 1 }}>
                    <span className="preview-success-tag">✓ Foto e ngarkuar me sukses</span>
                    <span className="preview-desc-tag">
                      {photo.startsWith('data:') ? 'Ngarkuar nga kompjuteri juaj (PC)' : 'Pamje e përzgjedhur'}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="preview-remove-btn"
                    onClick={() => setPhoto('')}
                    title="Hiq foton"
                  >
                    ✕
                  </button>
                </div>
              )}
            </div>
              </>
            )}

            {/* Description Tab: Manual or AI */}
            {activeSection === 'description' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {/* Product summary chip */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  fontSize: '0.85rem',
                }}>
                  <div>
                    <span style={{ color: '#64748b' }}>Produkti: </span>
                    <strong style={{ color: '#0f172a' }}>{name.trim() || 'Pa emër ende'}</strong>
                  </div>
                  {price && (
                    <span style={{ fontWeight: 700, color: '#ea580c' }}>€{price}</span>
                  )}
                </div>

                {/* Mode Switcher: Write Manually vs Generate with AI */}
                <div>
                  <label className="modern-label" style={{ marginBottom: '10px' }}>
                    Zgjidhni mënyrën e shkrimit të përshkrimit:
                  </label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <button
                      type="button"
                      onClick={() => { setDescMode('manual'); setError(''); }}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        padding: descMode === null ? '22px 14px' : '12px 14px',
                        borderRadius: '12px',
                        border: descMode === 'manual' ? '2px solid #0f172a' : '1px solid #cbd5e1',
                        background: descMode === 'manual' ? '#f8fafc' : '#ffffff',
                        color: descMode === 'manual' ? '#0f172a' : '#334155',
                        fontWeight: 700,
                        fontSize: '0.9rem',
                        cursor: 'pointer',
                        transition: 'all 0.15s',
                      }}
                    >
                      <Edit3 size={descMode === null ? 24 : 18} />
                      <span>Shkruaj Manualisht</span>
                      {descMode === null && (
                        <span style={{ fontSize: '0.76rem', fontWeight: 500, color: '#64748b' }}>
                          Shkruani vetë përshkrimin
                        </span>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => { setDescMode('ai'); setError(''); }}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        padding: descMode === null ? '22px 14px' : '12px 14px',
                        borderRadius: '12px',
                        border: descMode === 'ai' ? '2px solid #4f46e5' : '1px solid #c7d2fe',
                        background: descMode === 'ai' ? 'linear-gradient(135deg, #f5f3ff 0%, #eef2ff 100%)' : '#faf5ff',
                        color: '#4338ca',
                        fontWeight: 700,
                        fontSize: '0.9rem',
                        cursor: 'pointer',
                        transition: 'all 0.15s',
                      }}
                    >
                      <Sparkles size={descMode === null ? 24 : 18} />
                      <span>Shkruaj me AI</span>
                      {descMode === null && (
                        <span style={{ fontSize: '0.76rem', fontWeight: 500, color: '#6366f1' }}>
                          Gjenero automatikisht me AI
                        </span>
                      )}
                    </button>
                  </div>
                </div>

                {/* AI Controls (shown when AI mode is selected) */}
                {descMode === 'ai' && (
                  <div style={{
                    background: 'linear-gradient(135deg, #f5f3ff 0%, #eef2ff 100%)',
                    border: '1px solid #c4b5fd',
                    borderRadius: '12px',
                    padding: '14px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                  }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '10px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#312e81', marginBottom: '4px' }}>
                          Toni:
                        </label>
                        <select
                          value={aiTone}
                          onChange={(e) => setAiTone(e.target.value)}
                          style={{
                            width: '100%',
                            padding: '8px 10px',
                            borderRadius: '8px',
                            border: '1px solid #c7d2fe',
                            background: '#fff',
                            fontSize: '0.84rem',
                            fontWeight: 600,
                            color: '#0f172a',
                          }}
                        >
                          {AI_TONE_OPTIONS.map((t) => (
                            <option key={t.id} value={t.id}>{t.label}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#312e81', marginBottom: '4px' }}>
                          Detaje / Fjalë kyçe (opsionale):
                        </label>
                        <input
                          type="text"
                          placeholder="p.sh. çelik inox, 100% pambuk..."
                          value={aiKeywords}
                          onChange={(e) => setAiKeywords(e.target.value)}
                          style={{
                            width: '100%',
                            padding: '8px 10px',
                            borderRadius: '8px',
                            border: '1px solid #c7d2fe',
                            background: '#fff',
                            fontSize: '0.84rem',
                            color: '#0f172a',
                            boxSizing: 'border-box',
                          }}
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleGenerateAi}
                      disabled={isGenerating}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '7px',
                        padding: '9px 16px',
                        borderRadius: '9px',
                        border: 'none',
                        background: isGenerating ? '#94a3b8' : 'linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%)',
                        color: '#fff',
                        fontWeight: 700,
                        fontSize: '0.86rem',
                        cursor: isGenerating ? 'wait' : 'pointer',
                        boxShadow: '0 3px 10px rgba(79, 70, 229, 0.25)',
                      }}
                    >
                      {isGenerating ? <Loader2 size={15} className="spin" /> : <Sparkles size={15} />}
                      <span>{isGenerating ? 'Duke gjeneruar përshkrimin...' : 'Gjenero Përshkrimin me AI'}</span>
                    </button>
                  </div>
                )}

                {/* Description Textarea (shown after user picks Manual or AI) */}
                {descMode !== null && (
                  <div className="modern-form-group" style={{ marginBottom: 0 }}>
                    <label className="modern-label">
                      <FileText size={15} /> Përshkrimi i Artikullit *
                    </label>
                    <textarea
                      className="modern-textarea"
                      rows="5"
                      placeholder={
                        descMode === 'ai'
                          ? 'Klikoni "Gjenero Përshkrimin me AI" më sipër, pastaj mund ta rishikoni ose modifikoni tekstin këtu...'
                          : 'Shkruani manualisht materialin, veçoritë dhe specifikat e artikullit...'
                      }
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      required
                    />
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="modern-modal-footer">
            {activeSection === 'details' ? (
              <button type="button" className="modern-btn-cancel" onClick={onClose}>
                Anulo
              </button>
            ) : (
              <button
                type="button"
                className="modern-btn-cancel"
                onClick={() => { setActiveSection('details'); setError(''); }}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                <ArrowLeft size={16} />
                <span>Kthehu te Detajet</span>
              </button>
            )}

            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              {activeSection === 'details' ? (
                <button
                  type="button"
                  className="modern-btn-primary"
                  onClick={() => { setActiveSection('description'); setError(''); }}
                >
                  <span>Vazhdo te Përshkrimi</span>
                  <ArrowRight size={17} />
                </button>
              ) : (
                <>
                  <button type="button" className="modern-btn-cancel" onClick={onClose}>
                    Anulo
                  </button>
                  <button type="submit" className="modern-btn-primary">
                    <Plus size={18} />
                    <span>Shto Produktin</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
