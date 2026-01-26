import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Header from './components/Header';
import Home from './pages/Home';
import Search from './pages/Search';
import Category from './pages/Category';
import PartnerDetail from './pages/PartnerDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import PartnerRegister from './pages/PartnerRegister';
import Dashboard from './pages/Dashboard';
import UserBookings from './pages/UserBookings';
import './styles/components.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="app">
          <Header />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/search" element={<Search />} />
              <Route path="/category/:id" element={<Category />} />
              <Route path="/partner/:id" element={<PartnerDetail />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/partner/register" element={<PartnerRegister />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/bookings" element={<UserBookings />} />
            </Routes>
          </main>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
