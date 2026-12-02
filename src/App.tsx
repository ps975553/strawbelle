import React, { lazy, Suspense } from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { Header } from './components/common/Header';
import { Footer } from './components/common/Footer';

import { FloatingContact } from './components/common/FloatingContact';
const HomePage = lazy(() => import('./components/home/HomePage').then(m => ({ default: m.HomePage })));
import { ArrowLeft } from 'lucide-react';

const SearchModal = lazy(() => import('./components/common/SearchModal').then(m => ({ default: m.SearchModal })));
const CartDrawer = lazy(() => import('./components/common/CartDrawer').then(m => ({ default: m.CartDrawer })));
const QuickViewModal = lazy(() => import('./components/common/QuickViewModal').then(m => ({ default: m.QuickViewModal })));
const WishlistDrawer = lazy(() => import('./components/customer/WishlistDrawer').then(m => ({ default: m.WishlistDrawer })));
const AccountModal = lazy(() => import('./components/customer/AccountModal').then(m => ({ default: m.AccountModal })));
const ShopPage = lazy(() => import('./components/shop/ShopPage').then(m => ({ default: m.ShopPage })));
const ProductDetail = lazy(() => import('./components/shop/ProductDetail').then(m => ({ default: m.ProductDetail })));
const AboutPage = lazy(() => import('./components/pages/AboutPage').then(m => ({ default: m.AboutPage })));
const ContactPage = lazy(() => import('./components/pages/ContactPage').then(m => ({ default: m.ContactPage })));
const InfoPage = lazy(() => import('./components/pages/InfoPage').then(m => ({ default: m.InfoPage })));
const ToastContainer = lazy(() => import('./components/common/Toast').then(m => ({ default: m.ToastContainer })));

const MainViewRouter: React.FC = () => {
  const { activeView, selectedProductId, goBack } = useStore();

  return (
    <div className="app-shell min-h-screen flex flex-col bg-[#F8F5F2] text-[#1D1D1D] selection:bg-[#C6A56B] selection:text-white">
      <Header />

      {activeView !== 'home' && activeView !== 'shop' && activeView !== 'product-detail' && (
        <button
          onClick={goBack}
          aria-label="Go back to the previous page"
          className="fixed top-[76px] sm:top-[88px] left-3 sm:left-6 z-30 inline-flex items-center gap-1.5 px-3 py-2 sm:px-3.5 sm:py-2 rounded-full bg-white/95 backdrop-blur-md border border-neutral-200 shadow-md text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em] text-[#1D1D1D] hover:text-[#C6A56B] hover:border-[#C6A56B]/50 transition-all"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back</span>
        </button>
      )}

      <main className="flex-1"><Suspense fallback={<div aria-label="Loading" className="min-h-screen" />} >
        {activeView === 'home' && <HomePage />}
        {activeView === 'shop' && <ShopPage />}
        {(activeView === 'product-detail') && (
          <ProductDetail key={selectedProductId || 'default'} />
        )}
        {activeView === 'about' && <AboutPage />}
        {activeView === 'contact' && <ContactPage />}
        {activeView === 'return-policy' && <InfoPage title="Return Policy" />}
        {activeView === 'privacy-policy' && <InfoPage title="Privacy Policy" />}
      </Suspense></main>
      <Footer />
    </div>
  );
};

function Drawers() {
  const { isSearchOpen, isCartOpen, isWishlistOpen, quickViewProduct, isAccountOpen } = useStore();
  return <Suspense fallback={null}>
    {isSearchOpen && <SearchModal />}
    {isCartOpen && <CartDrawer />}
    {isWishlistOpen && <WishlistDrawer />}
    {quickViewProduct && <QuickViewModal />}
    {isAccountOpen && <AccountModal />}
  </Suspense>;
}

function Notifications() {
  const { toasts } = useStore();
  const [started, setStarted] = React.useState(false);
  React.useEffect(() => { if (toasts.length) setStarted(true); }, [toasts.length]);
  return started ? <Suspense fallback={null}><ToastContainer /></Suspense> : null;
}

export default function App() {
  return (
    <StoreProvider>
      <MainViewRouter />
      <Drawers />
      <FloatingContact />
      <Notifications />
    </StoreProvider>
  );
}
