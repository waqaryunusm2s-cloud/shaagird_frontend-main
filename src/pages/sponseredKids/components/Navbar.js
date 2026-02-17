import React, { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import decodeToken from "../../../utils/decodeToken";
import { toast } from "react-toastify";
// import NoImg from "../../assets/no-image.png";

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  let { user_id, super_admin_id, full_name, avatar_url } = decodeToken();

  const onLogout = () => {
    localStorage.removeItem("loginToken");
    toast.success("Logout successfully");
  };

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    const handleClickOutside = (e) => {
      if (!e.target.closest(".user-menu") && !e.target.closest(".hamburger")) {
        setIsDropdownOpen(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    window.addEventListener("click", handleClickOutside); // Detect outside clicks

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("click", handleClickOutside); // Clean up
    };
  }, []);

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  return (
    <header style={{backgroundColor: '#FDC513', width: '100%'}} className={`navbar ${isScrolled ? "scrolled" : ""}`}>
      <div className="navbar-container" style={{backgroundColor: '#FDC513', color: 'black'}}>
        <div
          className="navbar-logo"
          onClick={() => (window.location.href = "https://shaagird.org/")}
        >
          <img src="/shaagird-logo.svg" alt="Logo" />
        </div>
        
        {/* Navigation links */}
        <nav className={`navbar-links ${isMenuOpen ? "open" : ""}`} style={{backgroundColor: '#FDC513'}}>
          <NavLink to={"/"} onClick={closeMenu}>
            Home
          </NavLink>
          <NavLink to={"/all-kids"} onClick={closeMenu}>
            Kids
          </NavLink>
          <NavLink to={"/sponsored-kids"} onClick={closeMenu}>
            Sponsored Kids
          </NavLink>
          
          {/* Mobile-only user info section */}
          <div className="mobile-user-section">
            {user_id || super_admin_id ? (
              <>
                <div className="mobile-user-info">
                  <img
                    src={avatar_url ? avatar_url : ''}
                    alt="User Avatar"
                    className="user-avatar"
                  />
                  <span className="user-name">{full_name}</span>
                </div>
                <div className="mobile-user-links">
                  <a href="/mentor-profile-new" onClick={closeMenu}>Profile</a>
                  <a href="/mentor-profile" onClick={closeMenu}>Setting</a>
                  <a href="/logout" onClick={() => {onLogout(); closeMenu();}}>
                    Logout
                  </a>
                </div>
              </>
            ) : (
              <a href="/login" className="btn-2 mobile-login" style={{backgroundColor: '#FDC513'}} onClick={closeMenu}>Login</a>
            )}
            
            <button
              className="donate-btn btn mobile-donate"
              onClick={() => {
                window.location.href = "https://donate.shaagird.org/";
                closeMenu();
              }}
            >
              Donatee
            </button>
          </div>
        </nav>
        
        {/* Desktop user menu */}
        <div className="desktop-user-section">
          {user_id || super_admin_id ? (
            <div
              className="user-menu"
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            >
              <img
                src={avatar_url ? avatar_url : ''}
                alt="User Avatar"
                className="user-avatar"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              />
              <span className="user-name">{full_name}</span>
              {isDropdownOpen && (
                <div className="dropdown-menu">
                  <a href="/mentor-profile-new">Profile</a>
                  <a href="/mentor-profile">Setting</a>
                  <a href="/logout" onClick={onLogout}>
                    Logout
                  </a>
                </div>
              )}
              <button
                className="donate-btn btn"
                onClick={() =>
                  (window.location.href = "https://donate.shaagird.org/")
                }
              >
                Donatee
              </button>
            </div>
          ) : (
            <a href="/login" className="btn-2" style={{backgroundColor: '#FDC513'}}>Login</a>
          )}
        </div>
        
        {/* Hamburger menu button */}
        <div className="hamburger" onClick={() => setIsMenuOpen(!isMenuOpen)}>
          <span className="bar"></span>
          <span className="bar"></span>
          <span className="bar"></span>
        </div>
      </div>
      
      {/* Add CSS for the mobile responsive design */}
      <style jsx>{`
        /* Mobile-specific styles */
        .mobile-user-section {
          display: none;
          flex-direction: column;
          padding-top: 20px;
          border-top: 1px solid rgba(0, 0, 0, 0.2);
          margin-top: 20px;
        }
        
        .mobile-user-info {
          display: flex;
          align-items: center;
          margin-bottom: 15px;
        }
        
        .mobile-user-info .user-avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          margin-right: 10px;
          object-fit: cover;
        }
        
        .mobile-user-links {
          display: flex;
          flex-direction: column;
          gap: 10px;
          margin-bottom: 15px;
        }
        
        .mobile-user-links a {
          padding: 8px 0;
          font-weight: 500;
          color: black;
        }
        
        .mobile-donate {
          width: 100%;
          margin-top: 10px;
          background-color: white;
          color: black;
          border: none;
          border-radius: 5px;
          padding: 8px 15px;
          font-weight: 500;
        }
        
        /* Desktop-specific styles */
        .desktop-user-section {
          display: flex;
          align-items: center;
        }
        
        /* Responsive adjustments */
        @media (max-width: 768px) {
          .desktop-user-section {
            display: none;
          }
          
          .navbar-links.open .mobile-user-section {
            display: flex;
          }
          
          .navbar-links {
            padding-bottom: 20px;
            background-color: #FDC513;
          }
          
          .navbar-links.open {
            background-color: #FDC513;
          }
        }
      `}</style>
    </header>
  );
};

export default Navbar;