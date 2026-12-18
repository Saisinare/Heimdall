import { pipeline } from '@huggingface/transformers';

const MODEL = 'Xenova/all-MiniLM-L6-v2';

let modelPromise = null;

// Load the model once and reuse it. The first run downloads it from
// Hugging Face; after that it is read from this computer.
function loadModel() {
  if (!modelPromise) {
    modelPromise = pipeline('feature-extraction', MODEL, { dtype: 'q8' }).catch((error) => {
      modelPromise = null; // forget the failure, so the next call can try again
      throw error;
    });
  }
  return modelPromise;
}

// Turn text into a list of 384 numbers that represents its meaning.
// This list is called an embedding.
export async function embed(text) {
  const model = await loadModel();
  const output = await model(text, { pooling: 'mean', normalize: true });
  return Array.from(output.data);
}

// Full stops, question marks, exclamation marks and new lines end a sentence.
export function splitSentences(text) {
  return text
    .split(/[.!?\n]+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence !== '');
}

// Embed each sentence of a team description separately. One embedding for the
// whole text would blur its topics together and match bugs less well.
// Tests pass a fake "embedText" instead of the real model.
export async function embedDescription(description, embedText = embed) {
  const embeddings = [];
  for (const sentence of splitSentences(description)) embeddings.push(await embedText(sentence));
  return embeddings;
}
