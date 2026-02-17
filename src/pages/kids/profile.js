import React, { useEffect, useState } from "react";
import Card from "./components/Card";
import { NavLink, useNavigate, useParams } from "react-router-dom";
import { Tab, Tabs, TabList, TabPanel } from "react-tabs";
import "react-tabs/style/react-tabs.css";
import KidService from "../../services/kids";
import ExpencesService from "../../services/expences";
import Loader from "../../components/Loader";
import ErrorMessage from "../../components/ErrorMessage";
import { toast } from "react-toastify";

import "./Profile.css";

import moment from "moment";
import decodeToken from "../../utils/decodeToken";

const KidProfile = () => {
  const [profile, setProfile] = useState({});
  const [expences, setExpences] = useState([]);
  const [kidPhotos, setKidPhotos] = useState([]);
  const [kidDocuments, setKidDocuments] = useState([]);
  const [isImgFull, setIsImgFull] = useState("");
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('profile');


  const { user_id, super_admin_id } = decodeToken();
  let params = new URLSearchParams(window?.location?.search);
  const isSponsoredKid = params?.get("isSponsored");

  let { kid_id } = useParams();
  const navigate = useNavigate();

  const handleTabClick = (tabName) => {
    console.log('Tab clicked:', tabName);
    setActiveTab(tabName);
  }

  useEffect(() => {
    getKid();
    getKidExpences();
  }, []);

  useEffect(() => {
    if ((user_id || super_admin_id) && profile.enrollment_id) {
      getKidPhotos();
      getKidDocuments();
    }
  }, [profile.enrollment_id]);

  let getKid = async () => {
    try {
      const { data } = await KidService.fetchKidById(kid_id);
      setProfile(data.data[0]);
      setLoading(false);
    } catch (err) {}
  };

  let getKidExpences = async () => {
    try {
      const { data } = await ExpencesService.fetchExpencesKid(kid_id);
      setExpences(data.data);
    } catch (err) {}
  };

  let getKidPhotos = async () => {
    try {
      const { data } = await KidService.fetchPhotosByKidId({
        enrollment_id: profile?.enrollment_id,
      });
      setKidPhotos(data.data);
    } catch (err) {
      console.log(err);
    }
  };

  let getKidDocuments = async () => {
    try {
      const { data } = await KidService.fetchDocumentsByKidId({
        enrollment_id: profile?.enrollment_id,
      });
      setKidDocuments(data.data);
    } catch (err) {
      console.log(err);
    }
  };
  if (profile.is_sponsored) {
    toast.success(`${profile.name} is already sponsored!`);
  }

  const ProfileContent = () => {
    return (
      <div className="tab-content">
        <p className="TabTitle">Profile Info</p>
        <p className="TabBio">{profile.bio}</p>
        <div className="profile-info-btns"> 
          <div className="profile-info-btns-left">
            <button className="info-btn-age">
              <p className="ageTitle">AGE:</p>
              <p className="ageVal">{moment(profile.date_of_birth).format("YYYY")}</p>
            </button>
            <button className="info-btn-age">
              <p className="ageTitle">LOCATION:</p>
              <p className="ageVal">{profile.address}</p>
            </button>
          </div>
          <button className="info-btn-Expense">
            <p className="expTitle">Monthly Expense</p>
            <p className="expVal">₹ {calculateTotalExpense()}/month</p>
          </button>
        </div>
      </div>
    );
  };
  
  const ExpenseContent = () => {
    const [activeExpense, setActiveExpense] = useState('basic');
    
    const handleExpenseClick = (expenseType) => {
      setActiveExpense(expenseType);
    };
  
    const renderExpenses = () => {
      switch(activeExpense){
        case 'basic':
          return <BasicExpense />;
        case 'education':
          return <EducationalExpense />;
        case 'Co-curriculum':
          return <CoCurrExpense />;
        case 'Activity':
          return <ActivityExpense />;
        default:
          return <BasicExpense />;
      }
    };  
    
    const BasicExpense = () => {
      return (
        <div className="expense-item" style={{paddingTop: '10px'}}>
          <p className="expense-value" style={{fontSize: '14px', color: "#757575"}}>The basic expense of this kid is only <span style={{color:'#fdc513'}}>₹ {profile?.basic_amount || 0}</span> per month. {!isSponsoredKid && profile.total_expenses > 0 && (
                <button style={{
                  backgroundColor:'transparent', 
                  border:'none', 
                  color: '#fdc513', 
                  fontSize: '14px', 
                  fontWeight: 600,
                  marginLeft: '5px'
                }}
                  onClick={() =>
                    user_id
                      ? navigate(`/checkout/${kid_id}`)
                      : navigate(`/login`)
                  }
                >
                  Sponsor Here.
                </button>
              )}</p>
        </div>
      );  
    }
    
    const EducationalExpense = () => {
      // Get the total education expense
      const totalEducationExpense = expences?.education?.length > 0 
        ? expences.education.reduce((sum, item) => sum + Number(item.amount), 0) 
        : 0;
        
      return (
        <div className="expense-item" style={{paddingTop: '10px'}}>
          <div className="expense-details">
            <p className="expense-value" style={{fontSize: '14px', color: "#757575"}}>
              The educational expense of this kid is only 
              <span style={{color:'#fdc513', marginLeft: '5px', marginRight: '5px'}}>
                ₹ {totalEducationExpense}
              </span> 
              per month.
              {!isSponsoredKid && profile.total_expenses > 0 && (
                <button style={{
                  backgroundColor:'transparent', 
                  border:'none', 
                  color: '#fdc513', 
                  fontSize: '14px', 
                  fontWeight: 600,
                  marginLeft: '5px'
                }}
                  onClick={() =>
                    user_id
                      ? navigate(`/checkout/${kid_id}`)
                      : navigate(`/login`)
                  }
                >
                  Sponsor Here.
                </button>
              )}
            </p>
            
            {/* Display the expense breakdown separately if needed */}
            {expences?.education?.length > 0 && (
              <div className="expense-breakdown" style={{marginTop: '10px'}}>
                {expences.education.map((item, index) => (
                  <div key={index} style={{fontSize: '13px', color: '#757575'}}>
                    {item.education_name}: <span style={{color:'#fdc513'}}>₹ {item.amount}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      );
    };
    
    // CoCurrExpense Component
    const CoCurrExpense = () => {
      // Get the total co-curriculum expense
      const totalCurriculumExpense = expences?.curriculum?.length > 0 
        ? expences.curriculum.reduce((sum, item) => sum + Number(item.amount), 0) 
        : 0;
        
      return (
        <div className="expense-item" style={{paddingTop: '10px'}}>
          <div className="expense-details">
            <p className="expense-value" style={{fontSize: '14px', color: "#757575"}}>
              The co-curriculum expense of this kid is only 
              <span style={{color:'#fdc513', marginLeft: '5px', marginRight: '5px'}}>
                ₹ {totalCurriculumExpense}
              </span> 
              per month.
              {!isSponsoredKid && profile.total_expenses > 0 && (
                <button style={{
                  backgroundColor:'transparent', 
                  border:'none', 
                  color: '#fdc513', 
                  fontSize: '14px', 
                  fontWeight: 600,
                  marginLeft: '5px'
                }}
                  onClick={() =>
                    user_id
                      ? navigate(`/checkout/${kid_id}`)
                      : navigate(`/login`)
                  }
                >
                  Sponsor Here.
                </button>
              )}
            </p>
            
            {/* Display the expense breakdown separately if needed */}
            {expences?.curriculum?.length > 0 && (
              <div className="expense-breakdown" style={{marginTop: '10px'}}>
                {expences.curriculum.map((item, index) => (
                  <div key={index} style={{fontSize: '13px', color: '#757575'}}>
                    {item.curriculum_name}: <span style={{color:'#fdc513'}}>₹ {item.amount}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      );
    };
    
    // ActivityExpense Component
    const ActivityExpense = () => {
      // Get the total activity expense
      const totalActivityExpense = expences?.extra_curriculum?.length > 0 
        ? expences.extra_curriculum.reduce((sum, item) => sum + Number(item.amount), 0) 
        : 0;
        
      return (
        <div className="expense-item" style={{paddingTop: '10px'}}>
          <div className="expense-details">
            <p className="expense-value" style={{fontSize: '14px', color: "#757575"}}>
              The activity expense of this kid is only 
              <span style={{color:'#fdc513', marginLeft: '5px', marginRight: '5px'}}>
                ₹ {totalActivityExpense}
              </span> 
              per month.
              {!isSponsoredKid && profile.total_expenses > 0 && (
                <button style={{
                  backgroundColor:'transparent', 
                  border:'none', 
                  color: '#fdc513', 
                  fontSize: '14px', 
                  fontWeight: 600,
                  marginLeft: '5px'
                }}
                  onClick={() =>
                    user_id
                      ? navigate(`/checkout/${kid_id}`)
                      : navigate(`/login`)
                  }
                >
                  Sponsor Here.
                </button>
              )}
            </p>
            
            {/* Display the expense breakdown separately if needed */}
            {expences?.extra_curriculum?.length > 0 && (
              <div className="expense-breakdown" style={{marginTop: '10px'}}>
                {expences.extra_curriculum.map((item, index) => (
                  <div key={index} style={{fontSize: '13px', color: '#757575'}}>
                    {item.extra_curriculum_name}: <span style={{color:'#fdc513'}}>₹ {item.amount}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      );
    };
    
    return (
      <div className="tab-content">
        <p className="TabTitle">Kids Expenditure</p>
        <p className="TabBio">This is the breakdown of expenses by category</p>
        <div className="dashboardContainerExpense" >
          <div className="tab-navigation">
            <button 
              className={`expense-button ${activeExpense === 'basic' ? 'active' : ''}`}
              onClick={() => handleExpenseClick('basic')}
              style={{
                borderBottom: activeExpense === 'basic' ? '1px solid #fdc513' : '1px solid #f6f6f6'
              }}
            >
              Basic
            </button>
            <button 
              className={`expense-button ${activeExpense === 'education' ? 'active' : ''}`}
              onClick={() => handleExpenseClick('education')}
              style={{
                borderBottom: activeExpense === 'education' ? '1px solid #fdc513' : '1px solid #f6f6f6'
              }}
            >
              Educational
            </button>
            <button 
              className={`expense-button ${activeExpense === 'Co-curriculum' ? 'active' : ''}`}
              onClick={() => handleExpenseClick('Co-curriculum')}
              style={{
                borderBottom: activeExpense === 'Co-curriculum' ? '1px solid #fdc513' : '1px solid #f6f6f6'
              }}
            >
              Co-curriculum
            </button>
            <button 
              className={`expense-button ${activeExpense === 'Activity' ? 'active' : ''}`}
              onClick={() => handleExpenseClick('Activity')}
              style={{
                borderBottom: activeExpense === 'Activity' ? '1px solid #fdc513' : '1px solid #f6f6f6'
              }}
            >
              Activity
            </button>
          </div>
          <div className="tab-content-container">
            {renderExpenses()}
          </div> 
        </div>
      </div>
    );
  };
  
  const PhotosContent = () => {
    if ((user_id && isSponsoredKid) || super_admin_id) {
      return (
        <div className="row">
          {kidPhotos.length > 0 ? (
            kidPhotos.map((k, index) => (
              <div className="photo-item" key={index}>
                <img
                  src={k.photo_url}
                  className="photo-img"
                  alt="kidimage"
                  style={{ cursor: "pointer" }}
                  onClick={() => setIsImgFull(k.photo_url)}
                />
              </div>
            ))
          ) : (
            <h5>No Photos Available</h5>
          )}
        </div>
      );
    } else {
      // If user is not logged in or does not sponsor the kid
      return (
        <div className="locked-content">
          <div className="locked-content-inner">
            <img src="/mentorLock.png" className="lockImage"alt="Locked Content" />
            <div className="locked-content-text">
              <p style={{fontSize: '18px', fontWeight:'bold',color:"#231f20"}}>Please Login as mentor to view photos</p>
              <p style={{fontSize: '14px', fontWeight:400,color:"#757575"}}>You can access photos only if you mentor the kid. 
                <button style={{backgroundColor:'transparent', border: 'none', borderBottom: '1px solid #000000', color:"#000000", fontWeight: 600}} onClick={() => navigate('/login')}>Login</button>
              </p>
            </div>
          </div>
        </div>
      );
    }
  };
  
  const DocumentsContent = () => {
    if ((user_id && isSponsoredKid) || super_admin_id) {
      return (
        <div className="document-gallery">
          {kidDocuments.length > 0 ? (
            kidDocuments.map((document, index) => (
              <div key={index} className="document-item">
                <a href={document.document_url} download>
                  <i className="fa fa-file-o"></i>&nbsp;
                  {document.title}
                </a>
              </div>
            ))
          ) : (
            <h5>No Documents</h5>
          )}
        </div>
      );
    } else {
      // If user is not logged in or does not sponsor the kid
      return (
        <div className="locked-content">
          <div className="locked-content-inner">
            <img src="/mentorLock.png" className="lockImage"alt="Locked Content" />
            <div className="locked-content-text">
              <p style={{fontSize: '18px', fontWeight:'bold',color:"#231f20"}}>Please Login as mentor to view documents</p>
              <p style={{fontSize: '14px', fontWeight:400,color:"#757575"}}>You can access documents only if you mentor the kid. 
                <button style={{backgroundColor:'transparent', border: 'none', borderBottom: '1px solid #000000', color:"#000000", fontWeight: 600}} onClick={() => navigate('/login')}>Login</button>
              </p>
            </div>
          </div>
        </div>
      );
    }
  };


  const calculateTotalExpense = () => {
    let total = profile?.basic_amount || 0;
    
    // Add education expenses if they exist
    if (expences?.education?.length > 0) {
      expences.education.forEach(item => {
        total += Number(item.amount) || 0;
      });
    }
    
    // Add curriculum expenses if they exist
    if (expences?.curriculum?.length > 0) {
      expences.curriculum.forEach(item => {
        total += Number(item.amount) || 0;
      });
    }
    
    // Add extra curriculum expenses if they exist
    if (expences?.extra_curriculum?.length > 0) {
      expences.extra_curriculum.forEach(item => {
        total += Number(item.amount) || 0;
      });
    }
    
    return total;
  };

  const renderTabContent = () => {
    console.log('Rendering tab:', activeTab);
    switch (activeTab) {
      case 'profile':
        return <ProfileContent />;
      case 'expenses':
        return <ExpenseContent />;
      case 'photo':
        return <PhotosContent />;
      case 'document':
        return <DocumentsContent />;
      default:
        console.log('Default case triggered - no matching tab');
        return <ProfileContent />;
    }
  };
  return (
    <>
      {loading ? (
        <Loader />
      ) : (
        <div className="profile-container">
          <div className="profile-header">
            <img
              src="/modalImages/modalheaderbackground.png"
              alt="Background"
              className="profile-bg"
            />
            <div className="profile-details">
              <div className="kid-profile-avatar">
                <img
                  src={profile.avatar_url || "../child/noImg.png"}
                  alt="profile-avatar"
                  className="rounded-circle"
                />
              </div>
              <div className="profile-meta flex" style={{marginTop: '30px'}}>
                <span >
                  {profile.enrollment_id}
                </span>
              </div>

              <div className="profile-actions">
                {profile.is_sponsored ? (
                  <button className="btn btn-primary mb-3" >
                    {profile.name} is Already Sponsored
                  </button>
                ) : (
                  <>
                    {!isSponsoredKid && profile.total_expenses > 0 && (
                      <button
                        onClick={() =>
                          user_id
                            ? navigate(`/checkout/${kid_id}`)
                            : navigate(`/login`)
                        }
                        className="sponsorRegister"
                        
                      >
                        {user_id ? "Sponsor" : "Sponsor by Registering"}
                      </button>
                    )}

                    {!user_id &&
                      !isSponsoredKid &&
                      profile.total_expenses > 0 && (
                        <button
                          onClick={() => navigate(`/checkout/${kid_id}`)}
                          className="sponsorAnonymous"
                          
                        >
                          Sponsor Anonymously
                        </button>
                      )}
                  </>
                )}
              </div>
            </div>
          </div>
          <div className="dashboard-Container" style={{marginTop: '100px'}}>
            {/* Tab Navigation */}
            <div className="tab-navigation">
              <button 
                className={`tab-button ${activeTab === 'profile' ? 'active' : ''}`}
                onClick={() => handleTabClick('profile')}
                style={{
                  borderBottom: activeTab === 'profile' ? '1px solid #fdc513' : '1px solid #f6f6f6'
                }}
              >
                Profile
              </button>
              <button 
                className={`tab-button ${activeTab === 'expenses' ? 'active' : ''}`}
                onClick={() => handleTabClick('expenses')}
                style={{
                  borderBottom: activeTab === 'expenses' ? '1px solid #fdc513' : '1px solid #f6f6f6'
                }}
              >
                Expenses
              </button>
              <button 
                className={`tab-button ${activeTab === 'photo' ? 'active' : ''}`}
                onClick={() => handleTabClick('photo')}
                style={{
                  borderBottom: activeTab === 'photo' ? '1px solid #fdc513' : '1px solid #f6f6f6'
                }}
              >
                Photo
              </button>
              <button 
                className={`tab-button ${activeTab === 'document' ? 'active' : ''}`}
                onClick={() => handleTabClick('document')}
                style={{
                  borderBottom: activeTab === 'document' ? '1px solid #fdc513' : '1px solid #f6f6f6'
                }}
              >
                Document
              </button>
            </div>

            {/* Tab Content Area */}
            <div className="tab-content-container">
              {renderTabContent()}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default KidProfile;