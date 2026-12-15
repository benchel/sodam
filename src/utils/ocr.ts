// lib/ocr.ts
export async function extractFromImage(file: File) {
  const { createWorker } = await import('tesseract.js'); // SSR에서 실행되지 않도록 동적 import
  const worker = await createWorker(['kor', 'eng']);
  const { data: { text } } = await worker.recognize(file);
  await worker.terminate();

  return { name: '', ingredients: parseIngredients(text) };
}

function parseIngredients(raw: string) {

  console.log(raw);
  const body = raw;

  return body;
}