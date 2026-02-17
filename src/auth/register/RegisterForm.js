import React, { useState, useEffect } from "react";
import UserService from "../../services/user";
import { useFormik } from "formik";
import * as yup from "yup";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";
import VerifyOtp from "../otp/otp";
import Backdrop from "../../components/Backdrop";

const Register = ({ setShowRegister, onRegisterSuccess }) => {
  const navigate = useNavigate();
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const validationSchema = yup.object({
    full_name: yup.string("Enter fullname").required("Fullname is required"),
    mobile_no: yup
      .string("Enter Mobile number")
      .required("Mobile number is required"),
    email: yup.string("Enter email").email().required("Email is required"),
    password: yup.string("Enter Password").required("Password is required"),
  });

  const [modalIsOpen, setIsOpen] = useState(false);
  const [backdrop, setBackdrop] = useState(false);

  const formik = useFormik({
    initialValues: {
      full_name: "",
      password: "",
      mobile_no: "",
      email: "",
    },
    validationSchema: validationSchema,
    onSubmit: async (values) => {
      setBackdrop(true);
      try {
        let { status } = await UserService.register(values);
        if (status) {
          toast.success("OTP sent to your email, kindly check and verify");
          onRegisterSuccess(values.email);
          setIsOpen(true);
        }
      } catch (err) {
        toast.error(err?.response?.data?.message || "Something went wrong!");
      }
      setBackdrop(false);
    },
  });

  const handleBackToLogin = () => {
    setShowRegister(false);
  };

  const styles = {
    mainContainer: {
      display: 'flex',
      minHeight: '100vh',
      fontFamily: 'Arial, sans-serif',
      flexDirection: isMobile ? 'column' : 'row'
    },
    leftPanel: {
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: 'white',
      padding: '2rem',
      textAlign: 'center',
    },
    leftPanelLogo: {
      width: '12rem',
      height: 'auto',
      margin: '0 auto',
      display: 'block',
    },
    leftPanelText: {
      display: isMobile ? 'none' : 'flex',
      color: '#6b7280',
      paddingTop: '2rem',
      fontSize: '1rem',
      lineHeight: '1.6',
      width: '70%',
      marginBottom: '0.5rem'
    },
    rightPanel: {
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      textAlign: 'center',
      background: 'linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%)',
      padding: '2rem',
    },
    formCard: {
      background: 'linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%)',
      borderRadius: '12px',
   
      width: '100%',
      maxWidth: '400px',
      padding: '2rem',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center'
    },
    headerText: {
      fontSize: '2.4rem',
      color: '#333',
      marginBottom: '0.5rem',
      fontWeight: 'bold',
      fontFamily: 'Poppins',
    },
    subHeaderText: {
      color: '#6b7280',
      fontsize: '1rem',
      marginbottom: '2rem',
      fontWeight: '500',
      fontFamily: 'Poppins',
    },
    formGroup: {
      marginBottom: '1.5rem',
      width: '100%',
    },
    inputWrapper: {
      position: 'relative',
      display: 'flex',
      alignItems: 'center',
      border: '1px solid #ddd',
      backgroundColor: 'white',
      borderRadius: '30px',
      padding: '0.9rem 1.2rem',
    },
    inputIcon: {
      marginRight: '0.8rem',
      color: '#888',
      fontSize: '1.2rem',
    },
    formControl: {
      flexGrow: 1,
      border: 'none',
      outline: 'none',
      fontSize: '1.1rem',
      padding: '0',
      backgroundColor: 'transparent',
    },
    errorText: {
      display: 'block',
      marginTop: '0.5rem',
      color: '#dc3545',
      fontSize: '0.875rem',
    },
    registerButton: {
      width: '100%',
      padding: '1.1rem',
      backgroundColor: '#264653',
      color: 'white',
      border: 'none',
      borderRadius: '30px',
      fontSize: '1.1rem',
      fontWeight: '600',
      cursor: 'pointer',
      marginTop: '2.5rem',
      transition: 'background-color 0.3s ease',
      fontFamily: 'Poppins',
    },
    registerButtonHover: {
      backgroundColor:' #374151'
    },
    loginLink: {
      textAlign: 'center',
      marginTop: '1.8rem',
      color: '#666',
      fontFamily: 'Poppins',
      
    },
    loginLinkA: {
      color: '#1f2937',
      textDecoration: 'none',
      fontWeight: '600',
      fontFamily: 'Poppins',
      fontSize: isMobile ? '0.85rem' : '1rem'
    },
    loginLinkAHover: {
      textDecoration: 'underline',
    },
  };

  return (
    <div style={styles.mainContainer}>
      {/* Left Panel */}
      <div style={styles.leftPanel}>
        <img src="/shaagird-logo.svg" alt="Logo" style={styles.leftPanelLogo} />
        <p style={styles.leftPanelText}>
        Create your account to help empower young dreamers through education—and become a part of shaping brighter futures today.
        </p>
      </div>

      {/* Right Panel - Form */}
      <div style={styles.rightPanel}>
        <div style={styles.formCard}>
          <h1 style={styles.headerText}>Create Account</h1>
          <p style={styles.subHeaderText}>Welcome to Shaagird</p>
          
          <form onSubmit={formik.handleSubmit} style={{ width: '100%' }}>
            <div style={styles.formGroup}>
              <div style={styles.inputWrapper}>
                <span style={styles.inputIcon}><i className="fa fa-user"></i></span>
                <input
                  placeholder="Full Name"
                  name="full_name"
                  value={formik.values.full_name}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  style={styles.formControl}
                />
              </div>
              {formik.touched.full_name && formik.errors.full_name && (
                <small style={styles.errorText}>{formik.errors.full_name}</small>
              )}
            </div>

            <div style={styles.formGroup}>
              <div style={styles.inputWrapper}>
                <span style={styles.inputIcon}><i className="fa fa-envelope"></i></span>
                <input
                  placeholder="Email Address"
                  name="email"
                  value={formik.values.email}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  style={styles.formControl}
                />
              </div>
              {formik.touched.email && formik.errors.email && (
                <small style={styles.errorText}>{formik.errors.email}</small>
              )}
            </div>

            <div style={styles.formGroup}>
              <div style={styles.inputWrapper}>
                <span style={styles.inputIcon}><i className="fa fa-mobile"></i></span>
                <input
                  placeholder="Mobile"
                  name="mobile_no"
                  value={formik.values.mobile_no}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  style={styles.formControl}
                />
              </div>
              {formik.touched.mobile_no && formik.errors.mobile_no && (
                <small style={styles.errorText}>{formik.errors.mobile_no}</small>
              )}
            </div>

            <div style={styles.formGroup}>
              <div style={styles.inputWrapper}>
                <span style={styles.inputIcon}><i className="fa fa-lock"></i></span>
                <input
                  placeholder="Password"
                  type="password"
                  name="password"
                  value={formik.values.password}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  style={styles.formControl}
                />
              </div>
              {formik.touched.password && formik.errors.password && (
                <small style={styles.errorText}>{formik.errors.password}</small>
              )}
            </div>

            <button type="submit" style={styles.registerButton}>
              Register
            </button>
            
            <p style={styles.loginLink}>
              Already have an account?{" "}
              <Link onClick={handleBackToLogin} style={styles.loginLinkA}>Sign In</Link>
            </p>
          </form>
        </div>
      </div>
      {modalIsOpen && (
        <VerifyOtp
          email={formik.values.email}
          setIsOpen={setIsOpen}
          modalIsOpen={modalIsOpen}
        />
      )}
      {backdrop && <Backdrop />}
    </div>
  );
};

export default Register;
