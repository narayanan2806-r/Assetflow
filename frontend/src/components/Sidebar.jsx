import { NavLink } from 'react-router-dom';

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: '🏠' },
  { to: '/assets', label: 'Asset Registration', icon: '📦' },
  { to: '/allocations', label: 'Asset Allocation', icon: '🔗' },
  { to: '/bookings', label: 'Resource Booking', icon: '📅' },
  { to: '/organization', label: 'Organization Overview', icon: '🏢' },
  { to: '/organization-tree', label: 'Organization Navigation', icon: '🌳' },
  { to: '/timeline', label: 'Asset Timeline', icon: '⏳' },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">AssetFlow</div>
      <nav>
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            className={({ isActive }) => 'sidebar-link' + (isActive ? ' active' : '')}
          >
            <span className="icon">{l.icon}</span> {l.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
