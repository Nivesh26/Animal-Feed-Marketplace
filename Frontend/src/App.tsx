import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import ScrollToTop from './UserComponents/ScrollToTop'
import Home from './UserPages/Home'
import UserLogin from './Logins/UserLogin'
import UserSignup from './Logins/UserSignup'
import Products from './UserPages/Products'
import Categories from './UserPages/Categories'
import Aboutus from './UserPages/Aboutus'
import Contact from './UserPages/Contact'
import ProductDetail from './UserPages/ProductDetail'
import Cart from './UserPages/Cart'
import AdminDashboard from './AdminPages/AdminDashboard'
import AdminProduct from './AdminPages/AdminProduct'
import AdminCategories from './AdminPages/AdminCategories'
import AdminOrders from './AdminPages/AdminOrders'
import AdminCustomers from './AdminPages/AdminCustomers'
import AdminReview from './AdminPages/AdminReview'
import AdminSettings from './AdminPages/AdminSettings'

const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <div key={location.pathname} className="animate-page-enter">
      <Routes location={location}>
        {/* User Pages */}
        <Route path='/' element={<Home />} />
        <Route path='/products' element={<Products />} />
        <Route path='/categories' element={<Categories />} />
        <Route path='/aboutus' element={<Aboutus />} />
        <Route path='/contact' element={<Contact />} />
        <Route path='/productdetail' element={<ProductDetail />} />
        <Route path='/cart' element={<Cart />} />

        {/* Login and Signup Pages */}
        <Route path='/login' element={<UserLogin />} />
        <Route path='/signup' element={<UserSignup />} />

        {/* Admin Pages */}
        <Route path='/AdminDashboard' element={<AdminDashboard />} />
        <Route path='/AdminProduct' element={<AdminProduct />} />
        <Route path='/AdminCategories' element={<AdminCategories />} />
        <Route path='/AdminOrders' element={<AdminOrders />} />
        <Route path='/AdminCustomers' element={<AdminCustomers />} />
        <Route path='/AdminReview' element={<AdminReview />} />
        <Route path='/AdminSettings' element={<AdminSettings />} />
      </Routes>
    </div>
  );
};

const App = () => {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <AnimatedRoutes />
    </BrowserRouter>
  );
};

export default App 