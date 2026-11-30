// Visual version chosen by the user. 'auto' follows prefers-color-scheme (light → ludica, dark → sobria).
export const themes = ['ludica', 'sobria', 'auto'] as const;

export type Theme = (typeof themes)[number];

// Read by the root layout to set <html data-theme> before the first paint.
// For now it is the only source; saving the choice on the account comes with the "Escolha de versão" story.
export const THEME_COOKIE = 'financy-theme';

export function parseTheme(value: string | undefined): Theme {
  return themes.includes(value as Theme) ? (value as Theme) : 'auto';
}
