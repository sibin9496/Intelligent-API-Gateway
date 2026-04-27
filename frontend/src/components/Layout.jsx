import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import Footer from './Footer';

const Layout = () => {
  return (
    <div className="app-container bg-slate-50">
      {/* Header */}
      <Navbar />
      
      {/* Main Content (flex-grow) */}
      <main className="main-content">
        <div className="flex w-full flex-grow">
          <Sidebar />
          <div className="flex-grow p-6 flex flex-col min-w-0">
            <Outlet />
          </div>
        </div>
      </main>

      {/* Footer (bottom) */}
      <div className="footer">
        <Footer />
      </div>
    </div>
  );
};

export default Layout;