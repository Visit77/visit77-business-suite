import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Vendor groups: a few long-lived cacheable chunks instead of one chunk per package.
// Order matters — the first matching group wins.
const VENDOR_GROUPS = [
  [
    "vendor-ui",
    [
      "antd",
      "@ant-design",
      "@rc-component",
      "rc-",
      "react-transition-group",
      "classnames",
      "clsx",
      "scroll-into-view-if-needed",
      "compute-scroll-into-view",
      "shallowequal",
      "throttle-debounce",
      "json2mq",
      "is-mobile",
      "@emotion",
      "stylis",
      "@babel/runtime",
      "dayjs",
    ],
  ],
  ["vendor-icons", ["@hugeicons"]],
  [
    "vendor-react",
    [
      "react",
      "react-dom",
      "react-router",
      "react-redux",
      "@reduxjs",
      "redux",
      "immer",
      "scheduler",
      "use-sync-external-store",
    ],
  ],
  ["vendor-utils", ["lodash", "axios", "crypto-js", "jwt-decode"]],
];

function vendorChunk(id) {
  if (!id.includes("node_modules")) return undefined;

  // scoped package name (@scope/name) or plain package name
  const parts = id.split("node_modules/")[1]?.split("/");
  if (!parts?.length) return undefined;
  const pkg = parts[0].startsWith("@") ? parts.slice(0, 2).join("/") : parts[0];

  // heic2any (1.3 MB) is only needed by the room image upload form, and
  // moment is only used by lazy-loaded pages: keep both in their own chunks
  // so they never end up in the initial payload.
  if (pkg === "heic2any") return "vendor-heic";
  if (pkg === "moment") return "vendor-moment";

  for (const [chunk, prefixes] of VENDOR_GROUPS) {
    if (prefixes.some((p) => pkg === p || pkg.startsWith(p))) return chunk;
  }
  return pkg;
}

export default defineConfig({
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        manualChunks: vendorChunk,
      },
    },
  },
});
