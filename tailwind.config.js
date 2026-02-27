/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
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
        // Retro 8-bit color scheme
        retro: {
          bg: "rgb(var(--retro-bg))",
          surface: "rgb(var(--retro-surface))",
          border: "rgb(var(--retro-border))",
          accent: "rgb(var(--retro-accent))",
          text: "rgb(var(--retro-text))",
          muted: "rgb(var(--retro-muted))",
          success: "rgb(var(--retro-success))",
          warning: "rgb(var(--retro-warning))",
          error: "rgb(var(--retro-error))",
          info: "rgb(var(--retro-info))",
        },
        // Game-specific colors
        game: {
          bg: "rgb(var(--game-bg))",
          surface: "rgb(var(--game-surface))",
          accent: "rgb(var(--game-accent))",
          secondary: "rgb(var(--game-secondary))",
          danger: "rgb(var(--game-danger))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        // Retro animations
        "pixel-bounce": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        "retro-pulse": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.7" },
        },
        "screen-static": {
          "0%": { transform: "translateX(0px)" },
          "10%": { transform: "translateX(-2px)" },
          "20%": { transform: "translateX(2px)" },
          "30%": { transform: "translateX(-1px)" },
          "40%": { transform: "translateX(1px)" },
          "50%": { transform: "translateX(0px)" },
          "60%": { transform: "translateX(-1px)" },
          "70%": { transform: "translateX(1px)" },
          "80%": { transform: "translateX(-2px)" },
          "90%": { transform: "translateX(2px)" },
          "100%": { transform: "translateX(0px)" },
        },
        "neon-glow": {
          "0%, 100%": { 
            textShadow: "0 0 5px currentColor, 0 0 10px currentColor, 0 0 15px currentColor",
          },
          "50%": { 
            textShadow: "0 0 10px currentColor, 0 0 20px currentColor, 0 0 30px currentColor, 0 0 40px currentColor",
          },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "pixel-bounce": "pixel-bounce 2s ease-in-out infinite",
        "retro-pulse": "retro-pulse 2s ease-in-out infinite",
        "screen-static": "screen-static 0.1s ease-in-out infinite",
        "neon-glow": "neon-glow 2s ease-in-out infinite",
      },
      boxShadow: {
        retro: "4px 4px 0px 0px rgba(0, 0, 0, 0.3)",
        "retro-hover": "6px 6px 0px 0px rgba(0, 0, 0, 0.4)",
        "retro-pressed": "2px 2px 0px 0px rgba(0, 0, 0, 0.3)",
        neon: "0 0 10px currentColor, 0 0 20px currentColor, 0 0 30px currentColor",
      },
      fontFamily: {
        'retro': ['"Press Start 2P"', 'monospace'],
        'retro-alt': ['Orbitron', 'monospace'],
      },
      fontSize: {
        'retro-xs': ['10px', '12px'],
        'retro-sm': ['12px', '16px'],
        'retro-base': ['14px', '20px'],
        'retro-lg': ['16px', '24px'],
        'retro-xl': ['20px', '28px'],
        'retro-2xl': ['24px', '32px'],
        'retro-3xl': ['30px', '36px'],
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}