import { createAnalyzer } from './Score.js';

let analysis;
self.onmessage = ({ data }) => {
  analysis ??= createAnalyzer(data);
  analysis.consume(data);
  if (data.end < data.n) {
    self.postMessage({ next: data.end });
    return;
  }
  const score = analysis.finish();
  const transfer = [...score.bands, ...Object.values(score.lanes)].map(a => a.buffer);
  self.postMessage(score, transfer);
};
