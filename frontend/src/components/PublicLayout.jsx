import ChatbotWidget from './ChatbotWidget';
import Footer from './Footer';
import Navbar from './Navbar';

export default function PublicLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col relative film-grain">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer withFloatingChat />
      <ChatbotWidget />
    </div>
  );
}
