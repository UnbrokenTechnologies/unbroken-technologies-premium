import type { Config } from 'tailwindcss';
import animate from 'tailwindcss-animate';
import typography from '@tailwindcss/typography';

const config: Config = {
  darkMode: ['class'],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: '1rem',
        sm: '1.5rem',
        lg: '2rem',
      },
      screens: {
        '2xl': '1440px',
      },
    },
    extend: {
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        heading: ['var(--font-manrope)', 'system-ui', 'sans-serif'],
      },
      colors: {
        navy: {
          deep: '#071326',
          dark: '#0B1D36',
          900: '#071326',
          800: '#0B1D36',
          700: '#122A4C',
        },
        brand: {
          cyan: '#08A9DB',
          blue: '#328BCB',
          royal: '#3467C8',
          purple: '#7849B5',
          magenta: '#B51B83',
        },
        surface: {
          light: '#F5F8FC',
          border: '#E4EAF2',
        },
        ink: {
          heading: '#101828',
          body: '#475467',
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
        xl: '1rem',
        '2xl': '1.25rem',
      },
      boxShadow: {
        'enterprise-sm': '0 1px 2px rgba(7, 19, 38, 0.05), 0 1px 3px rgba(7, 19, 38, 0.04)',
        'enterprise-md': '0 4px 16px -2px rgba(7, 19, 38, 0.08), 0 2px 6px -1px rgba(7, 19, 38, 0.04)',
        'enterprise-lg': '0 20px 44px -12px rgba(7, 19, 38, 0.14), 0 4px 14px -4px rgba(8, 169, 219, 0.12)',
        'brand-glow': '0 10px 30px -6px rgba(8, 169, 219, 0.28), 0 6px 16px -4px rgba(120, 73, 181, 0.2)',
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(135deg, #08A9DB 0%, #3467C8 48%, #7849B5 80%, #B51B83 100%)',
        'brand-cta': 'linear-gradient(135deg, #08A9DB 0%, #3467C8 55%, #7849B5 100%)',
        'navy-mesh': 'radial-gradient(circle at 20% 20%, rgba(8, 169, 219, 0.16), transparent 45%), radial-gradient(circle at 80% 80%, rgba(181, 27, 131, 0.14), transparent 45%)',
      },
    },
  },
  plugins: [animate, typography],
};

export default config;
