import React from "react";
import NavBar from "./Navbar";
import Footer from "./Footer";

const Layout = ({ children }) => {
  return (
    <div>
      <NavBar />
      <div style={{ maxWidth: "1440px", margin: "0 auto", width: "100%" }}>
        {children}
      </div>
      <Footer />
    </div>
  );
};

export default Layout;
