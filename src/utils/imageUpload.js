export function prepareImageUpload(file) {
  if (!file.type.startsWith('image/')) {
    return Promise.reject(new Error('Zgjidhni një skedar fotografie.'));
  }
  if (file.size > 8 * 1024 * 1024) {
    return Promise.reject(new Error('Madhësia e fotos nuk duhet të kalojë 8MB.'));
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Fotografia nuk mund të lexohej.'));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error('Skedari nuk është fotografi e vlefshme.'));
      image.onload = () => {
        const canvas = document.createElement('canvas');
        let scale = Math.min(1, 640 / Math.max(image.width, image.height));
        for (let attempt = 0; attempt < 8; attempt += 1) {
          canvas.width = Math.max(1, Math.round(image.width * scale));
          canvas.height = Math.max(1, Math.round(image.height * scale));
          const context = canvas.getContext('2d');
          if (!context) {
            reject(new Error('Fotografia nuk mund të përpunohej.'));
            return;
          }
          context.drawImage(image, 0, 0, canvas.width, canvas.height);
          const result = canvas.toDataURL('image/webp', Math.max(0.35, 0.82 - attempt * 0.08));
          if (result.length <= 90_000) {
            resolve(result);
            return;
          }
          scale *= 0.8;
        }
        reject(new Error('Fotografia është shumë e madhe për t’u ruajtur.'));
      };
      image.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
