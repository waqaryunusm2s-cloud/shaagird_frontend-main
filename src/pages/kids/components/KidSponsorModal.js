import React, { useEffect, useState } from "react";
import KidService from "../../../services/kids";
import { useNavigate } from "react-router-dom";
import decodeToken from "../../../utils/decodeToken";
import onRazorpay from "../../../pages/checkout/RazorPay";
import NoImg from "../../../assets/no-image.png";
import moment from "moment";
import "./KidSponsorModal.css";
import { toast } from "react-toastify";
import { VscChromeClose } from "react-icons/vsc";
import { IoChevronDown } from "react-icons/io5"; // Add this import for the dropdown icon
// Import tick icon (using Font Awesome or your own icon library)
// You may need to adjust this import based on your project setup
// import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
// import { faCheck } from "@fortawesome/free-solid-svg-icons";

// Helper function to extract year from any date format
function getYearOfBirth(dateString) {
  if (!dateString) return null;
  
  // If it's already a 4-digit year
  if (/^\d{4}$/.test(dateString)) {
    return parseInt(dateString);
  }
  
  // Try parsing as date object
  const date = new Date(dateString);
  if (!isNaN(date.getTime())) {
    return date.getFullYear();
  }
  
  // Try regex for common formats like DD-MM-YYYY or DD/MM/YYYY
  let matches;
  
  // Check for format DD-MM-YYYY or YYYY-MM-DD
  matches = dateString.match(/(\d{4})-\d{1,2}-\d{1,2}/) || dateString.match(/\d{1,2}-\d{1,2}-(\d{4})/);
  if (matches && matches[1]) {
    return parseInt(matches[1]);
  }
  
  // Check for format DD/MM/YYYY or YYYY/MM/DD
  matches = dateString.match(/(\d{4})\/\d{1,2}\/\d{1,2}/) || dateString.match(/\d{1,2}\/\d{1,2}\/(\d{4})/);
  if (matches && matches[1]) {
    return parseInt(matches[1]);
  }
  
  // Check for any 4-digit number that could be a year
  matches = dateString.match(/\b(19|20)\d{2}\b/);
  if (matches) {
    return parseInt(matches[0]);
  }
  
  return null;
}

const KsmToggle = ({ initialState = false, onChange }) => {
  const [isActive, setIsActive] = useState(initialState);

  const handleToggle = () => {
    const newState = !isActive;
    setIsActive(newState);
    if (onChange) {
      onChange(newState);
    }
  };

  const toggleStyle = {
    position: 'relative',
    display: 'inline-block',
    width: '50px',
    height: '26px',
    backgroundColor: isActive ? '#293E4F' : '#FFFFFF',
    borderRadius: '26px',
    cursor: 'pointer',
    transition: 'background-color 0.3s ease',
    border: '1px solid #E0E0E0',
    boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
  };

  const circleStyle = {
    position: 'absolute',
    top: '2px',
    left: isActive ? '26px' : '2px',
    width: '20px',
    height: '20px',
    backgroundColor: isActive ? '#FFFFFF' : '#293E4F',
    borderRadius: '50%',
    transition: 'left 0.3s ease, background-color 0.3s ease',
    boxShadow: '0px 1px 3px rgba(0, 0, 0, 0.2)',
  };

  return (
    <div style={toggleStyle} onClick={handleToggle} role="switch" aria-checked={isActive}>
      <div style={circleStyle}></div>
    </div>
  );
};

const KidSponsorModal = ({ isOpen, onClose, kidId, onBackToProfile }) => {
  const navigate = useNavigate();
  const [kid, setKid] = useState({});
  const [months, setMonths] = useState(0);
  const { user_id, full_name, email } = decodeToken();
  const [becomeMentor, setBecomeMentor] = useState(false);
  const [loading, setLoading] = useState(true);
  const [currentStep, setCurrentStep] = useState(1); // Track which step we're on: 1=Duration, 2=Payment
  const [dropDown, setDropDown] = useState(false);
  // Add new state variables for form validation
  const [formData, setFormData] = useState({
    name: full_name || '',
    email: email || ''
  });
  const [formErrors, setFormErrors] = useState({
    name: '',
    email: ''
  });

  // Add validation functions
  const validateName = (name) => {
    if (!name.trim()) {
      return 'Name is required';
    }
    if (name.trim().length < 2) {
      return 'Name must be at least 2 characters long';
    }
    return '';
  };

  const validateEmail = (email) => {
    if (!email.trim()) {
      return 'Email is required';
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return 'Please enter a valid email address';
    }
    return '';
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user starts typing
    setFormErrors(prev => ({
      ...prev,
      [name]: ''
    }));
  };

  const handleDropDown=()=>{
    setDropDown(!dropDown)
  }
  useEffect(() => {
    if (isOpen && kidId) {
      setLoading(true);
      KidService.fetchKidById(kidId)
        .then(({ data }) => {
          setKid(data.data[0]);
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [isOpen, kidId]);

  const handleMentorToggle = (state) => {
    setBecomeMentor(state);
  };

  let totalAmt = months * kid.total_expenses;

  let sponsorData = {
    kid_id: kidId,
    kid_date_of_birth: getYearOfBirth(kid.date_of_birth)?.toString() || "",
    kid_name: kid.name,
    kid_bio: kid.bio,
    kid_gender: kid.gender,
    amount: totalAmt,
    mentor_id: parseInt(user_id),
    for_months: months,
    is_active: true,
    category_name: kid.category_name,
    state: kid.state,
    category_id: kid.category_id,
    mentor_name: full_name,
    email: email,
    is_anonymous: user_id ? false : true,
  };

  // Modify the handlePayment function
  const handlePayment = () => {
    // Validate form fields
    const nameError = validateName(formData.name);
    const emailError = validateEmail(formData.email);

    setFormErrors({
      name: nameError,
      email: emailError
    });

    if (nameError || emailError) {
      toast.error("Please fill in all required fields correctly");
      return;
    }

    if (months === 0) {
      toast.error("Please select the number of months");
      return;
    }

    // Calculate the total amount
    let amount = months * kid.total_expenses;
    
    // Ensure amount is valid
    if (amount <= 0) {
      toast.error("Invalid amount. Please try again.");
      return;
    }
    
    // Update the sponsorData with the correct amount and validated form data
    sponsorData = {
      ...sponsorData,
      amount: amount,
      mentor_name: formData.name,
      email: formData.email
    };
    
    console.log("Sending payment request with amount:", amount);
    
    // Call the existing Razorpay integration
    onRazorpay(sponsorData).then((response) => {
      if (response && becomeMentor) {
        // If payment is successful and becomeMentor is true, navigate to mentor registration
        navigate('/register', { 
          state: { 
            prefillData: {
              full_name: formData.name,
              email: formData.email,
              role: "Mentor"
            }
          }
        });
      }
    });
  };

  // Function to save sponsorship data after successful payment
  const saveSponsorship = async (data) => {
    try {
      const response = await KidService.createSponsorship(data);
      if (response.status === 200 || response.status === 201) {
        console.log("Sponsorship created successfully!");
      }
    } catch (error) {
      toast.error("Error creating sponsorship. Please contact support.");
      console.error("Error creating sponsorship:", error);
    }
  };

  // Handler for Next button
  const handleNext = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  // Handler for Back button
  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  function AgeCalculator({birthyear}) {
    const currentDate = new Date().getFullYear();
    const yearOfBirth = getYearOfBirth(kid.date_of_birth);
    
    if (!yearOfBirth) return 0;
    
    const age = currentDate - yearOfBirth;
    return age;
  }
  
  function ClassCalculator({birthyear}) {
    const currentDate = new Date().getFullYear();
    const yearOfBirth = getYearOfBirth(kid.date_of_birth);
    if (!yearOfBirth) return 0;
    
    const age = currentDate - yearOfBirth;
    if (age <= 5) {
      return 0;
    }
    
    const studyingClass = age - 5;
    const cappedStudyingClass = Math.min(12, studyingClass);
    
    const studyCompletion = Math.round((cappedStudyingClass / 12) * 100);
    
    return studyCompletion;
  }

  // Render content based on current step
  const renderStepContent = () => {
    switch(currentStep) {
      case 1:
        // Duration Selection step
        return (
          <div className="ksm__sponsorModalStep1Container">
            <p className="ksm__contentRightHeading">Time Period</p>
            <p className="ksm__contentRightText">Select the time period for which you want to sponsor</p>
            <div className="ksm__timePeriodContainer" style={{width: "100%", position: "relative"}}>
              <select
                className="form-control mb-3"
                style={{ 
                  color: "#757575",
                  paddingRight: "40px", // Add padding to make room for the icon
                  appearance: "none", // Remove default arrow
                  WebkitAppearance: "none", // Remove default arrow in Safari
                  MozAppearance: "none" // Remove default arrow in Firefox
                }}
                value={months}
                onChange={(e) => setMonths(parseInt(e.target.value))}
              >
                <option value={0}>Select Time Period</option>
                <option value={1}>1 Month</option>
                <option value={2}>2 Months</option>
                <option value={3}>3 Months</option>
                <option value={4}>4 Months</option>
                <option value={5}>5 Months</option>
                <option value={6}>6 Months</option>
                <option value={7}>7 Months</option>
                <option value={8}>8 Months</option>
                <option value={9}>9 Months</option>
                <option value={10}>10 Months</option>
                <option value={11}>11 Months</option>
                <option value={12}>12 Months</option>
              </select>
              {/* Custom dropdown icon */}
              <div 
                style={{
                  position: "absolute",
                  right: "12px",
                  top: window.innerWidth <= 1200 ? "38%" : "50%",
                  transform: "translateY(-50%)",
                  pointerEvents: "none", // Prevents icon from blocking dropdown clicks
                  color: "#757575"
                }}
              >
                <IoChevronDown size={20} />
              </div>
            </div>
            <div className="ksm__becomeMentor">
              <div className="ksm__toggleButton">
                <KsmToggle initialState={becomeMentor} onChange={handleMentorToggle} />
              </div>
              <p className="ksm__mentorText">Become a Mentor</p>
            </div>
            {becomeMentor && (
              <div className="ksm__mentoringDesc">
                <p className="ksm__mentoringDescTitle">You are sponsoring:</p>
                <p className="ksm__mentoringDescInfo">{kid.name} for {months} months</p>
              </div>
            )}
            <div className="ksm__contentRightBottom">
              <button 
                className="ksm__NextButton" 
                onClick={handleNext}
                disabled={months === 0}
              >
                Next
              </button>
            </div>
          </div>
        );
      
      case 2:
        // Payment step
        return (
          <div className="ksm__sponsorModalStep2Container">
            <div className="ksm__backHeader">
              <img src='/modalImages/modalBack.png' className="ksm__backButton" alt="Back" onClick={handleBack} />
            </div>
            <p className="ksm__step2Title">Enter Your Information</p>
            <div className="ksm__inputForm">
              <div className="ksm__inputFieldContainer">
                <p className="ksm__inputField">Full Name</p>
                <input 
                  className={`ksm__inputArea ${formErrors.name ? 'ksm__inputError' : ''}`}
                  type="text" 
                  name="name"
                  placeholder="Enter your name" 
                  value={formData.name}
                  onChange={handleInputChange}
                />
                {formErrors.name && <p className="ksm__errorText">{formErrors.name}</p>}
              </div>
              <div className="ksm__inputFieldContainer">
                <p className="ksm__inputField">Email</p>
                <input 
                  className={`ksm__inputArea ${formErrors.email ? 'ksm__inputError' : ''}`}
                  type="email" 
                  name="email"
                  placeholder="Enter your email" 
                  value={formData.email}
                  onChange={handleInputChange}
                />
                {formErrors.email && <p className="ksm__errorText">{formErrors.email}</p>}
              </div>
            </div>
            <button 
              className="ksm__paymentButton" 
              onClick={handlePayment}
            >
              Proceed to Pay
            </button>
          </div>
        );

      case 3:
        // Confirmation step
        return (
          <div className="ksm__sponsorModalStep3Container">
            <p className="ksm__step3Title">Thank You!</p>
            <p className="ksm__step3Subtitle">Your sponsorship has been confirmed</p>
            <div className="ksm__confirmationDetails">
              <p>You are now sponsoring {kid.name} for {months} months.</p>
              <p>Total amount: ₹{totalAmt}</p>
              {becomeMentor && <p>You have also chosen to become a mentor.</p>}
            </div>
            <button 
                className="ksm__closeButton" 
                onClick={onClose}
              >
                Close
            </button>
          </div>
        );
      
      default:
        return null;
    }
  };

  // Helper function to determine the step status
  const getStepStatus = (stepNumber) => {
    if (stepNumber < currentStep) return "completed";
    if (stepNumber === currentStep) return "active";
    return "inactive";
  };

  const boxShadowStyle = {
    boxShadow: `
      0px 0px 8px 0px #50505080,
      0px 4px 6px 0px #75757580,
      0px 8px 12px 0px #E8E8E880,
      0px 0px 2px 0px #FDC51380,
      inset 0px 2px 4px 0px #00000065,
      inset 0px 0px 2px 0px #00000080,
      0px 1px 0px 0px #E1E1E180,
      0px -1px 0px 0px #FFFFFF80
    `,
  };
  
  // Prevent background scroll when modal is open (like KidProfileModal)
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      if (window.innerWidth <= 768) {
        document.body.classList.add('kpm__modal-page-open');
      }
    } else {
      document.body.style.overflow = 'auto';
      document.body.classList.remove('kpm__modal-page-open');
    }
    return () => {
      document.body.style.overflow = 'auto';
      document.body.classList.remove('kpm__modal-page-open');
    };
  }, [isOpen]);

  if (!isOpen) return null;
  if (loading) return (
    <div className="ksm__sponsor-modal-overlay">
      <div className="ksm__sponsor-modal-container">
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
          <div className="ksm__loader">Loading...</div>
        </div>
      </div>
    </div>
  );
  
  return (
    <div className="ksm__sponsor-modal-overlay">
      <div className="ksm__sponsor-modal-container">
        {/* Back button in the top left corner */}
        <div style={{ position: 'absolute', top: 16, left: 16, zIndex: 100 }}>
          <button
            className="ksm__backToProfileBtn"
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
            onClick={() => {
              if (typeof onBackToProfile === 'function') {
                onBackToProfile(kidId);
              } else {
                onClose();
              }
            }}
            aria-label="Back to Profile"
          >
            {/* You can use an icon here, e.g. a left arrow */}
            <span style={{ fontSize: 24, color: '#293E4F' }}>&larr;</span>
          </button>
        </div>
        {/* Existing close button */}
        <div className="ksm__sponsor-modal-close-btn" onClick={onClose}>
          <VscChromeClose size={24} color="#fff" />
        </div>
        
        <div className="ksm__sponsorModalContainer">
          <div className="ksm__headerBackground">
            <div className="ksm__desktopBg" ></div>
            <img src="/modalImages/mobileProfileBg.png" alt="profile-bg" className="ksm__mobileViewSponsorBg"/>
          </div>
          <div className="ksm__sponsorModalSubContainer" style={{display :'flex', alignItems :'center'}}>
            <h3 className="ksm__sponsorHeading">
              Sponsor {kid.name}
            </h3>
            <div className="ksm__sponsorModalContent">
              <div className="ksm__sponsorModalContentLeft" style={{border :'0.1px solid gray'}} >
                <div className="ksm__leftContentHeader">
                  <div className="ksm__leftContentHeaderLeft">
                    <img src={kid.avatar_url || NoImg} className="ksm__kidImage" alt="Kid" />
                    <div className="ksm__kidInfo">
                      <p className="ksm__kidNameLeft">{kid.name}</p>
                      <p className="ksm__kidInfoText"><AgeCalculator birthyear={kid.date_of_birth}/> /{kid.gender}</p>
                    </div>
                  </div>
                  <button className="ksm__dropDownButton" onClick={handleDropDown}><img src="/modalImages/dropDownVector.png" className="ksm__dropDownImage"/></button> 
                </div>
                <div className={`ksm__leftContentBody ${dropDown ? 'ksm__visible-content' : 'ksm__hidden-content'}`}>
                  <p className="ksm__leftBioHeading">Bio</p>
                  <p className="ksm__leftBioText">{kid.bio}</p>
                </div>
                {/* <div className={`ksm__leftContentEducation ${dropDown ? 'ksm__visible-content' : 'ksm__hidden-content'}`}>
                  <div className="ksm__educationHeader">
                    <p className="ksm__leftEducationHeading">Education Completed</p>
                    <p className="ksm__leftEducationText"> <ClassCalculator birthyear={kid.date_of_birth}/>%</p>
                  </div>
                  <div className="ksm__educationBar" style={{ 
                    height: '10px',
                    width: '100%',
                    backgroundColor: '#E0E0E0',
                    borderRadius: '10px',
                    position: 'relative',
                    marginTop: '8px',
                  }}>
                    <div 
                      className="ksm__educationBarFill" 
                      style={{ 
                        height: '100%',
                        width: `${ClassCalculator({birthyear: kid.date_of_birth})}%`, 
                        backgroundColor: '#299d8e', 
                        borderRadius: '10px',
                        position: 'relative'
                      }}
                    >
                      <div style={{
                        width: '20px',
                        height: '20px',
                        borderRadius: '50%',
                        backgroundColor: '#299d8e',
                        position: 'absolute',
                        top: '-5px',  
                        right: '-10px',
                        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)'
                      }}></div>
                    </div>
                  </div>
                </div> */}
                <div className={`ksm__leftContentBottom ${dropDown ? 'ksm__visible-content' : 'ksm__hidden-content'}`}>
                  <p className="ksm__leftEndComp">{kid.category_name}</p>
                </div>
              </div>
              <div className="ksm__sponsorModalContentRight">
                {renderStepContent()}
              </div>
            </div>
          </div>
          <div className="ksm__mobileViewModalBottom">
            {currentStep==1 &&(
              <button 
                className="ksm__mobileViewNextButton" 
                onClick={handleNext}
                disabled={months === 0}
              >
                Next
              </button>
            )}
            {currentStep==2 &&(
              <button 
                  className="ksm__mobileViewpaymentButton" 
                  onClick={handlePayment}
                >
                  Proceed to Pay
              </button>
            )}
          </div>
          <div className="ksm__modalBottom">
            {[1, 2, 3].map((step, index) => (
              <React.Fragment key={step}>
                <div className="ksm__stepItem">
                  <div className={`ksm__stepNumber ${getStepStatus(step)}`}>
                    {getStepStatus(step) === "completed" ? (
                      <span className="ksm__tickIcon">✓</span>
                    ) : (
                      step
                    )}
                  </div>
                  <p className={`ksm__stepLabel ${getStepStatus(step)}`}>
                    {step === 1 && "Select Duration"}
                    {step === 2 && "Payment"}
                    {step === 3 && "Confirmation"}
                  </p>
                </div>
                
                {index < 2 && (
                  <div className={`ksm__horizontalLine ${getStepStatus(step + 1) === "completed" || getStepStatus(step) === "completed" ? "completed" : getStepStatus(step) === "active" ? "active" : "inactive"}`}></div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default KidSponsorModal;