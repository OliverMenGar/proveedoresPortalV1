import React, { useState } from 'react';
import { User, LogOut, Settings, Shield, Menu } from 'lucide-react';

interface HeaderProps {
  darkMode: boolean;
  setDarkMode: (value: boolean) => void;
  userName: string;
  userRole: 'admin' | 'proveedor' | 'super_usuario';
  setUserRole: (role: 'admin' | 'proveedor' | 'super_usuario') => void;
  onToggleSidebar?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ darkMode: _darkMode, setDarkMode: _setDarkMode, userName, userRole, setUserRole, onToggleSidebar }) => {
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  return (
    <>
      <header className="main-header">
        <div className="header-left">
          {onToggleSidebar && (
            <button
              className="mobile-menu-toggle"
              onClick={onToggleSidebar}
              aria-label="Abrir menú"
            >
              <Menu size={22} />
            </button>
          )}
          <div className="logo-container">
            <img src="/imgs/LogoBlanco.webp" alt="Logo Alba" className="logo-image" style={{ height: '32px', width: 'auto', objectFit: 'contain' }} />
            <div className="logo-text">
              <span className="logo-sub">Albaportal de proveedores</span>
            </div>
          </div>
        </div>

        <div className="header-right">
          {/* User Profile */}
          <div className="relative-container header-user-profile">
            <button
              className="user-profile-trigger"
              onClick={() => {
                setShowProfileMenu(!showProfileMenu);
              }}
            >
              <div className="avatar">
                <User size={18} />
              </div>
              <span className="username-text">{userName}</span>
            </button>

            {showProfileMenu && (
              <div className="header-dropdown profile-dropdown">
                <div className="dropdown-user-info">
                  <p className="user-name">{userName}</p>
                  <p className="user-role">
                    {userRole === 'admin'
                      ? 'Administrador'
                      : userRole === 'proveedor'
                        ? 'Proveedor Autorizado'
                        : 'Super Usuario'}
                  </p>
                </div>
                <div className="dropdown-divider"></div>
                <button className="dropdown-menu-item">
                  <Settings size={16} />
                  <span>Configuración</span>
                </button>
                <button className="dropdown-menu-item">
                  <Shield size={16} />
                  <span>Seguridad</span>
                </button>
                <div className="dropdown-divider"></div>
                <button className="dropdown-menu-item logout">
                  <LogOut size={16} />
                  <span>Cerrar Sesión</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Provisional View Switcher Bar (Moved down to prevent header wrapping & facilitate clean viewing across all screens) */}
      <div className="provisional-view-switcher-bar">
        <div className="view-switcher-container">
          <div className="header-role-switcher">
            {[
              { id: 'proveedor', label: 'Proveedor' },
              { id: 'admin', label: 'Administración' },
              { id: 'super_usuario', label: 'Super User' }
            ].map(role => (
              <button
                key={role.id}
                onClick={() => setUserRole(role.id as any)}
                className={`role-switch-btn ${userRole === role.id ? 'active' : ''}`}
              >
                {role.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  );
};
