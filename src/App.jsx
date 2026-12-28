import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useParams,
} from "react-router-dom";
import "./App.css";
import AgencyHomePage from "./components/AgencyHomePage/AgencyHomePage";
import Navigation from "./components/Navigation/Navigation";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import SoftwareDevelopment from "./pages/SoftwareDevelopment";
import MobileAppDevelopment from "./components/MobileAppDevelopment/MobileAppDevelopment";
import WebDevelopment from "./components/WebDevelopment/WebDevelopment";
import UIUXDesign from "./components/UIUXDesign/UIUXDesign";
import SocialMediaManagement from "./components/SocialMediaManagement/SocialMediaManagement";
import DigitalMarketing from "./components/DigitalMarketing/DigitalMarketing";
import Portfolio from "./components/Portfolio/Portfolio";
import Contact from "./components/Contact/Contact";
import About from "./components/About/About";
import Blog from "./components/Blog/Blog";
import Cart from "./components/Cart/Cart";
import Checkout from "./components/Checkout/Checkout";
import OrderConfirmation from "./components/OrderConfirmation/OrderConfirmation";
import Orders from "./components/Orders/Orders";
import OrderDetails from "./components/Orders/Orderdetails";
import { ToastProvider } from "./components/Toast/Toastcontainer";
import PaymentVerify from "./pages/PaymentVerify/PaymentVerify";
import Register from "./pages/Register";
import ProjectDetail from "./components/Portfolio/ProjectDetail";

// Reads auth state from localStorage
const getAuth = () => {
  try {
    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    return { token, user };
  } catch {
    return { token: null, user: {} };
  }
};

// Protects /admin — only admin or editor roles allowed
const AdminRoute = ({ children }) => {
  const { token, user } = getAuth();
  console.log("[AdminRoute] token:", !!token, "| role:", user?.role);
  if (!token) return <Navigate to="/login" replace />;
  if (!["admin", "editor"].includes(user?.role))
    return <Navigate to="/login" replace />;
  return children;
};

// Redirects already-logged-in users away from login/register
const GuestRoute = ({ children }) => {
  const { token, user } = getAuth();
  if (token && ["admin", "editor"].includes(user?.role))
    return <Navigate to="/admin" replace />;
  if (token) return <Navigate to="/" replace />;
  return children;
};

// Resolves /services/:slug to the correct service page
const ServiceSlugRoute = () => {
  const { slug } = useParams();

  switch (slug) {
    case "custom-software-development":
    case "software-development":
      return <SoftwareDevelopment />;
    case "mobile-app-development":
      return <MobileAppDevelopment />;
    case "web-development":
      return <WebDevelopment />;
    case "ui-ux-design":
      return <UIUXDesign />;
    case "social-media-management":
      return <SocialMediaManagement />;
    case "digital-marketing":
      return <DigitalMarketing />;
    default:
      return <Navigate to="/" replace />;
  }
};

function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Navigation />
        <Routes>
          <Route path="/" element={<AgencyHomePage />} />

          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminDashboard />
              </AdminRoute>
            }
          />

          <Route
            path="/login"
            element={
              <GuestRoute>
                <AdminLogin />
              </GuestRoute>
            }
          />
          <Route
            path="/register"
            element={
              <GuestRoute>
                <Register />
              </GuestRoute>
            }
          />

          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/payment/verify" element={<PaymentVerify />} />
          <Route path="/order-confirmation" element={<OrderConfirmation />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/orders/:id" element={<OrderDetails />} />

          {/* Dynamic service route — handles software-development and all others */}
          <Route path="/services/:slug" element={<ServiceSlugRoute />} />

          <Route path="/portfolio" element={<Portfolio />} />
          <Route path="/portfolio/:slug" element={<ProjectDetail />} />
          <Route path="/about" element={<About />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/contact" element={<Contact />} />

          {/* Catch-all: redirect unknown paths home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
}

export default App;
