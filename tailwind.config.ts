import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        // Design Tokens - Text Colors
        text: {
          primary: "hsl(var(--text-primary))",
          secondary: "hsl(var(--text-secondary))",
          tertiary: "hsl(var(--text-tertiary))",
          inverse: "hsl(var(--text-inverse))",
        },
        // Design Tokens - Table Colors
        table: {
          header: {
            bg: "hsl(var(--table-header-bg))",
            text: "hsl(var(--table-header-text))",
          },
          row: {
            hover: "hsl(var(--table-row-hover))",
          },
          border: "hsl(var(--table-border))",
          text: "hsl(var(--table-text))",
        },
        // Design Tokens - Role Badge Colors
        badge: {
          admin: {
            bg: "hsl(var(--badge-admin-bg))",
            text: "hsl(var(--badge-admin-text))",
            border: "hsl(var(--badge-admin-border))",
          },
          manager: {
            bg: "hsl(var(--badge-manager-bg))",
            text: "hsl(var(--badge-manager-text))",
            border: "hsl(var(--badge-manager-border))",
          },
          pic: {
            bg: "hsl(var(--badge-pic-bg))",
            text: "hsl(var(--badge-pic-text))",
            border: "hsl(var(--badge-pic-border))",
          },
          user: {
            bg: "hsl(var(--badge-user-bg))",
            text: "hsl(var(--badge-user-text))",
            border: "hsl(var(--badge-user-border))",
          },
          active: {
            bg: "hsl(var(--badge-active-bg))",
            text: "hsl(var(--badge-active-text))",
            border: "hsl(var(--badge-active-border))",
          },
          inactive: {
            bg: "hsl(var(--badge-inactive-bg))",
            text: "hsl(var(--badge-inactive-text))",
            border: "hsl(var(--badge-inactive-border))",
          },
        },
        // Design Tokens - Icon Colors
        icon: {
          edit: "hsl(var(--icon-edit))",
          delete: "hsl(var(--icon-delete))",
          active: "hsl(var(--icon-active))",
          inactive: "hsl(var(--icon-inactive))",
        },
        // Design Tokens - Status Colors
        success: {
          DEFAULT: "hsl(var(--success))",
          foreground: "hsl(var(--success-foreground))",
        },
        warning: {
          DEFAULT: "hsl(var(--warning))",
          foreground: "hsl(var(--warning-foreground))",
        },
        error: {
          DEFAULT: "hsl(var(--error))",
          foreground: "hsl(var(--error-foreground))",
        },
        info: {
          DEFAULT: "hsl(var(--info))",
          foreground: "hsl(var(--info-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
    },
  },
  plugins: [],
};
export default config;
