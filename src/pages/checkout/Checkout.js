import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import KidService from "../../services/kids";
import { useNavigate } from "react-router-dom";
import decodeToken from "../../utils/decodeToken";
import onRazorpay from "./RazorPay";
import NoImg from "../../assets/no-image.png";
import moment from "moment";
import "./Checkout.css";
import { toast } from "react-toastify";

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


const Toggle = ({ initialState = false, onChange }) => {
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
    backgroundColor: isActive ? '#FDC513' : '#FFFFFF',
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
    backgroundColor: isActive ? '#FFFFFF' : '#FDC513',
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

const Checkout = () => {
  const navigate = useNavigate();
  const [kid, setKid] = useState({});
  const [months, setMonths] = useState(0);
  const { user_id, full_name, email } = decodeToken();
  const [becomeMentor, setBecomeMentor] = useState(false);
  let { kid_id } = useParams();

  useEffect(() => {
    getKid();
  }, []);

  let getKid = async () => {
    try {
      const { data } = await KidService.fetchKidById(kid_id);
      setKid(data.data[0]);
    } catch (err) {}
  };

  const handleMentorToggle = (state) => {
    setBecomeMentor(state);
  };

  let totalAmt = months * kid.total_expenses;


  let sponsorData = {
    kid_id: kid_id,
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

  const handlePayment = async () => {
    if (!user_id) {
      navigate({
        pathname: `/anonymous/${sponsorData.kid_id}`,
        search: `?for_months=${months}`,
      });
    } else {
      onRazorpay(sponsorData);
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
  }
  
  return (
    <div className="sponsorModalContainer">
      <div className="headerBackground">
        <img src="/modalimages/sponsorModalBg.png" alt="profile-bg" />
      </div>
      <div className="sponsorModalSubContainer">
        <h3 className="sponsorHeading">
          Sponsor {kid.name}
        </h3>
        <div className="sponsorModalContent">
          <div className="sponsorModalContentLeft" style={boxShadowStyle}>
            <div className="leftContentHeader">
              <img src={kid.avatar_url || NoImg} className="kidImage"/>
              <div className="kidInfo">
                <p className="kidNameLeft">{kid.name}</p>
                <p className="kidInfoText"><AgeCalculator birthyear={kid.date_of_birth}/> /{kid.gender}</p>
              </div> 
            </div>
            <div className="leftContentBody">
              <p className="leftBioHeading">Bio</p>
              <p className="leftBioText">{kid.bio}</p>
            </div>
            <div className="leftContentEducation">
              <div className="educationHeader">
                <p className="leftEducationHeading">Education Completed</p>
                <p className="leftEducationText"> <ClassCalculator birthyear={kid.date_of_birth}/>%</p>
              </div>
              <div className="educationBar" style={{ 
                height: '10px',
                width: '100%',
                backgroundColor: '#E0E0E0',
                borderRadius: '10px',
                position: 'relative',
                marginTop: '8px',
              }}>
                <div 
                  className="educationBarFill" 
                  style={{ 
                    height: '100%',
                    width: `${ClassCalculator({birthyear: kid.date_of_birth})}%`, 
                    backgroundColor: '#F8CB36', 
                    borderRadius: '10px',
                    position: 'relative'
                  }}
                >
                  <div style={{
                    width: '20px',
                    height: '20px',
                    borderRadius: '50%',
                    backgroundColor: '#F8CB36',
                    position: 'absolute',
                    top: '-5px',  
                    right: '-10px',
                    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)'
                  }}></div>
                </div>
              </div>
            </div>
            <div className="leftContentBottom">
              <p className="leftEndComp">Aaalim</p>
              <p className="leftEndComp">Aaalim</p>
              <p className="leftEndComp">Aaalim</p>
            </div>
          </div>
          <div className="sponsorModalContentRight">
            <p className="contentRightHeading">Time Period</p>
            <p className="contentRightText">Select the time period for which you want to sponsor</p>
            <div className="timePeriodContainer" style={{width: "100%"}}>
              <select
                className="form-control mb-3"
                style={{ width: "80%", color:"#757575" }}
                value={months}
                onChange={(e) => setMonths(e.target.value)}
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
            </div>
            <div className="becomeMentor">
              <div className="toggleButton">
                <Toggle initialState={becomeMentor} onChange={handleMentorToggle} />
              </div>
              <p className="mentorText">Become a Mentor</p>
            </div>
            { becomeMentor && (
              <div className="mentoringDesc">
                <p className="mentoringDescTitle">You are sponsoring:</p>
                <p className="mentoringDescInfo">{kid.name} for {months} months</p>
              </div>
            )}
            <div className="contentRightBottom">
              <button 
                className="NextButton" 
                onClick={() => handlePayment()}
                disabled={months === 0}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="modalBottom">
        <div className="stepItem">
          <div className="stepNumber">1</div>
          <p className="stepLabel">Select Duration</p>
        </div>
        
        <div className="horizontalLine"></div>
        
        <div className="stepItem">
          <div className="stepNumber">2</div>
          <p className="stepLabel">Payment</p>
        </div>
        
        <div className="horizontalLine"></div>
        
        <div className="stepItem">
          <div className="stepNumber">3</div>
          <p className="stepLabel">Confirmation</p>
        </div>
      </div>
    </div>
  );
};

export default Checkout;