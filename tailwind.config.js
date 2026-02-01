/** @type {import('tailwindcss').Config} */
export default {
    darkMode: 'class',
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                neon: {
                    green: '#39FF14',
                    hover: '#32e612',
                },
                dark: {
                    bg: '#121212',
                    surface: '#1E1E1E',
                    card: '#2A2A2A',
                }
            },
            fontFamily: {
                sans: ['Inter', 'ui-sans-serif', 'system-ui'],
                sport: ['Oswald', 'ui-sans-serif', 'system-ui'],
            }
        },
    },
    plugins: [],
}
