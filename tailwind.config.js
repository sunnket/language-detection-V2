/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                gold: {
                    50: '#FBF7E6',
                    100: '#F5ECBF',
                    200: '#EFDfa0',
                    300: '#E8D280',
                    400: '#E0C155',
                    500: '#D4AF37', // Classic Royal Gold
                    600: '#AA8C2C',
                    700: '#806921',
                    800: '#554616',
                    900: '#2B230B',
                },
                royal: {
                    dark: '#1a1a1a',
                    card: 'rgba(255, 255, 255, 0.05)',
                }
            },
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
            },
            backgroundImage: {
                'royal-gradient': 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)',
            }
        },
    },
    plugins: [],
}
