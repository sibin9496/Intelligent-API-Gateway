import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';

/**
 * PublicLayout - wraps every page with Navbar (top) + Footer (bottom).
 * Use this as the parent route element in App.jsx so all pages share the layout.
 */
const PublicLayout = () => {
  return (
    <div className="app-container bg-[#f8fafc]">
      <Navbar />
      <main className="main-content">
        <Outlet />
      </main>
      <div className="footer">
        <Footer />
      </div>
    </div>
  );
};

export default PublicLayout;
