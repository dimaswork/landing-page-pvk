import { defineConfig } from "vite";
import { resolve } from "path";
import injectHTML from "vite-plugin-html-inject";

export default defineConfig({
  base: "/landing-page-pvk/",
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
        zrv: resolve(__dirname, "zrv-page.html"),
      },
    },
  },
  plugins: [injectHTML()],
});
