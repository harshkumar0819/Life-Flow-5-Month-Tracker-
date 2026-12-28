import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    open: false,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/src/data/curriculum/')) {
            if (id.includes('questionsPart') || id.includes('practiceQuestions')) {
              return 'curriculum-questions';
            }
            if (id.includes('blender')) {
              return 'curriculum-blender';
            }
            if (id.includes('walkthroughsPart')) {
              return 'curriculum-walkthroughs';
            }
            if (id.includes('english')) {
              return 'curriculum-english';
            }
            return 'curriculum-core';
          }
          if (id.includes('node_modules')) {
            if (id.includes('@supabase')) return 'vendor-supabase';
            if (id.includes('recharts') || id.includes('d3-')) return 'vendor-charts';
            if (id.includes('lucide-react')) return 'vendor-icons';
            if (id.includes('/react/') || id.includes('/react-dom/') || id.includes('/scheduler/')) {
              return 'vendor-react';
            }
          }
          return undefined;
        },
      },
    },
  },
});
