/* Copyright (c) 2026 Karthick Balakrishnan

Unauthorized copying, modification, distribution, or commercial use is prohibited. */

import { AnalysisError } from './validate.js';

/** Claude Vision downsizes anything larger than ~1568 px on the long edge, so we do it first. */
const MAX_EDGE = 1568;
const THUMB_WIDTH = 720;
const MAX_INPUT_BYTES = 25 * 1024 * 1024;
const MAX_API_BYTES = 4.8 * 1024 * 1024; // the API limit is 5 MB per image
export const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];

const pastedName = (name) => {
  const base = name?.replace(/\.[a-z0-9]+$/i, '') ?? '';
  return !base || /^image$/i.test(base) ? 'Pasted screenshot' : base;
};

function decode(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new AnalysisError('bad_image', 'That file could not be read as an image.'));
    };
    img.src = url;
  });
}

function drawScaled(img, maxEdge) {
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  const scale = Math.min(1, maxEdge / Math.max(w, h));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(w * scale));
  canvas.height = Math.max(1, Math.round(h * scale));
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = '#FFFFFF'; // flatten transparency onto white, as a browser would show it
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return { canvas, ctx };
}

/**
 * Validate and prepare a screenshot: scale it down, flatten it to JPEG for the API, keep the raw
 * pixels for contrast sampling, and make a small thumbnail for history.
 */
export async function prepareImage(file) {
  if (!ACCEPTED_TYPES.includes(file.type)) {
    throw new AnalysisError('bad_type', 'Please choose a PNG, JPEG, WebP or GIF screenshot.');
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new AnalysisError('too_big', 'That image is larger than 25 MB. Try a smaller screenshot.');
  }

  const img = await decode(file);
  let edge = MAX_EDGE;
  let attempt = null;
  for (const quality of [0.92, 0.8, 0.65]) {
    const { canvas, ctx } = drawScaled(img, edge);
    const dataUrl = canvas.toDataURL('image/jpeg', quality);
    attempt = { canvas, ctx, dataUrl };
    if (dataUrl.length * 0.75 <= MAX_API_BYTES) break;
    edge = Math.round(edge * 0.8);
  }
  if (!attempt || attempt.dataUrl.length * 0.75 > MAX_API_BYTES) {
    throw new AnalysisError('too_big', 'That screenshot is too detailed to send. Try cropping it.');
  }

  const { canvas, ctx, dataUrl } = attempt;
  const thumb = document.createElement('canvas');
  const ratio = Math.min(1, THUMB_WIDTH / canvas.width);
  thumb.width = Math.round(canvas.width * ratio);
  thumb.height = Math.round(canvas.height * ratio);
  thumb.getContext('2d').drawImage(canvas, 0, 0, thumb.width, thumb.height);

  return {
    name: pastedName(file.name),
    dataUrl,
    base64: dataUrl.slice(dataUrl.indexOf(',') + 1),
    mediaType: 'image/jpeg',
    width: canvas.width,
    height: canvas.height,
    pixels: ctx.getImageData(0, 0, canvas.width, canvas.height),
    thumbnail: thumb.toDataURL('image/jpeg', 0.72),
  };
}
