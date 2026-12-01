/// <reference types="vite/client" />

// Public client configuration, read from environment variables (see .env.example). Never commit real values.
interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_ANON_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
