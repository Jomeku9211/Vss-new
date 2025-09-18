import './index.css';
import { createRoot } from 'react-dom/client';
import { AppRouter } from './AppRouter';
// Initialize Firebase on app startup
import './lib/firebase';
// Add Google Fonts
const fontLinks = document.createElement('link');
fontLinks.rel = 'stylesheet';
fontLinks.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Poppins:wght@500;600;700&display=swap';
document.head.appendChild(fontLinks);
const container = document.getElementById('root');
if (container) {
	createRoot(container).render(<AppRouter />);
}