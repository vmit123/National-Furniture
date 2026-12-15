import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { UserAuthProvider } from './context/UserAuthContext';
import { CartProvider } from './context/CartContext';
import Layout from './components/Layout';
import UserAuthModal from './components/UserAuthModal';
import Home from './pages/Home';
import Furniture from './pages/Furniture';
import ProductDetails from './pages/ProductDetails';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Wishlist from './pages/Wishlist';
import DesignServices from './pages/DesignServices';
import Collections from './pages/Collections';
import Journal from './pages/Journal';
import ArticleDetails from './pages/ArticleDetails';
import OurStory from './pages/OurStory';
import Contact from './pages/Contact';
import Privacy from './pages/Privacy';
import PolicyPage from './pages/PolicyPage';
import TrackOrder from './pages/TrackOrder';
import UserDashboard from './pages/UserDashboard';
import NotFound from './pages/NotFound';
import AdminLogin from './pages/admin/AdminLogin';
import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminProducts from './pages/admin/AdminProducts';
import AdminCategories from './pages/admin/AdminCategories';
import AdminEnquiries from './pages/admin/AdminEnquiries';
import AdminNotifications from './pages/admin/AdminNotifications';
import AdminSettings from './pages/admin/AdminSettings';
import AdminCoupons from './pages/admin/AdminCoupons';
import AdminNewsletter from './pages/admin/AdminNewsletter';
import AdminOrders from './pages/admin/AdminOrders';

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.replace('#', ''));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);

  return null;
}

export default function App() {
  return (
    <AuthProvider>
      <UserAuthProvider>
        <CartProvider>
          <UserAuthModal />
          <BrowserRouter basename={import.meta.env.BASE_URL}>
        <ScrollToTop />
        <Routes>
          {/* Admin routes */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="enquiries" element={<AdminEnquiries />} />
            <Route path="notifications" element={<AdminNotifications />} />
            <Route path="settings" element={<AdminSettings />} />
            <Route path="coupons" element={<AdminCoupons />} />
            <Route path="newsletter" element={<AdminNewsletter />} />
            <Route path="orders" element={<AdminOrders />} />
          </Route>

          {/* Public storefront routes */}
          <Route
            path="*"
            element={
              <Layout>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/furniture" element={<Furniture />} />
                  <Route path="/furniture/:slug" element={<ProductDetails />} />
                  <Route path="/products" element={<Furniture />} />
                  <Route path="/products/:slug" element={<ProductDetails />} />
                  <Route path="/cart" element={<Cart />} />
                  <Route path="/checkout" element={<Checkout />} />
                  <Route path="/wishlist" element={<Wishlist />} />
                  <Route path="/design-services" element={<DesignServices />} />
                  <Route path="/collections" element={<Collections />} />
                  <Route path="/journal" element={<Journal />} />
                  <Route path="/journal/:slug" element={<ArticleDetails />} />
                  <Route path="/our-story" element={<OurStory />} />
                  <Route path="/contact" element={<Contact />} />
                  <Route path="/privacy" element={<Privacy />} />
                  <Route path="/terms" element={<PolicyPage type="terms" />} />
                  <Route path="/refund-policy" element={<PolicyPage type="refund" />} />
                  <Route path="/shipping-policy" element={<PolicyPage type="shipping" />} />
                  <Route path="/track-order" element={<TrackOrder />} />
                  <Route path="/account" element={<UserDashboard />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Layout>
            }
          />
        </Routes>
      </BrowserRouter>
        </CartProvider>
      </UserAuthProvider>
    </AuthProvider>
  );
}
