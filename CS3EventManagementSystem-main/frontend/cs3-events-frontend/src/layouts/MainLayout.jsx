import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

/**
 * MainLayout — page shell for all post-auth pages.
 * Renders the sticky Navbar on top, page content in the middle, and Footer at bottom.
 *
 * @param {string}   activePage  - passed to Navbar for active-state highlighting
 * @param {function} onNavigate  - navigation handler
 * @param {boolean}  isAdmin     - controls admin vs guest nav
 * @param {React.ReactNode} children
 */
export default function MainLayout({ activePage, onNavigate, isAdmin, children }) {
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <Navbar activePage={activePage} onNavigate={onNavigate} isAdmin={isAdmin} />
      <main style={{ flex: 1 }}>
        {children}
      </main>
      <Footer />
    </div>
  );
}
