import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <header className="border-b border-gray-800 px-6 py-4 flex items-center justify-between">
      <div className="flex items-center gap-6">
        <span className="text-green-400 font-bold text-lg">DietTracker</span>
        <nav className="flex gap-1">
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              `text-sm px-3 py-1.5 rounded-lg transition ${
                isActive ? 'bg-gray-800 text-white' : 'text-gray-400 hover:text-white'
              }`
            }
          >
            Dashboard
          </NavLink>
          <NavLink
            to="/calendar"
            className={({ isActive }) =>
              `text-sm px-3 py-1.5 rounded-lg transition ${
                isActive ? 'bg-gray-800 text-white' : 'text-gray-400 hover:text-white'
              }`
            }
          >
            Calendar
          </NavLink>
          <NavLink
            to="/profile"
            className={({ isActive }) =>
              `text-sm px-3 py-1.5 rounded-lg transition ${
                isActive ? 'bg-gray-800 text-white' : 'text-gray-400 hover:text-white'
              }`
            }
          >
            Profile
          </NavLink>
        </nav>
      </div>
      <div className="flex items-center gap-4">
        <span className="text-gray-400 text-sm hidden sm:block">Hey, {user?.name?.split(' ')[0]}</span>
        <button
          onClick={handleLogout}
          className="text-sm text-gray-400 hover:text-white transition"
        >
          Sign out
        </button>
      </div>
    </header>
  );
}
