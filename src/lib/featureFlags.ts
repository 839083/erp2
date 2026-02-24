export const devBypassAuth =
  import.meta.env.DEV && String(import.meta.env.VITE_BYPASS_AUTH).toLowerCase() === 'true'

