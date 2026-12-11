import { defineConfig } from "vite";
import { resolve } from "path";
import injectHTML from "vite-plugin-html-inject";

export default defineConfig({
  base: "/landing-page-pvk/",
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
        about: resolve(__dirname, "page2.html"),
        contact: resolve(__dirname, "page3.html"),
      },
    },
  },
  plugins: [injectHTML()],
});
