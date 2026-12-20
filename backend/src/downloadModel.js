// Runs while the host builds the backend, so the model is already there when it starts.
import { embed } from './services/embeddingService.js';

await embed('warm up');
console.log('Semantic model downloaded');
