import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';

// Publishes a copy of src/data/survey.json at <site>/data/survey.json.
// The Apps Script backend reads it to validate survey answers,
// so the survey questions are defined in one place only.
function publishSurveyJson() {
  return {
    name: 'publish-survey-json',
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'data/survey.json',
        source: readFileSync(new URL('./src/data/survey.json', import.meta.url), 'utf8'),
      });
    },
  };
}

export default defineConfig({
  base: '/bigdata2026/',
  plugins: [react(), publishSurveyJson()],
});
