/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SITE_ORIGIN?: string;
  readonly VITE_ISFD_INDEX_POLICY?: "preview" | "public";
}
