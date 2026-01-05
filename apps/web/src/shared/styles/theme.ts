export const theme = {
  colors: {
    background: "#f8fafc",
    text: "#0f172a",
    primary: "#2563eb",
    muted: "#64748b",
    surface: "#ffffff"
  }
};

export type AppTheme = typeof theme;

declare module "@emotion/react" {
  // eslint-disable-next-line @typescript-eslint/no-empty-interface
  export interface Theme extends AppTheme {}
}
