import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Row } from "react-bootstrap";
import Slider from "react-slick";
import { VscChromeClose } from "react-icons/vsc";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

// Arrow components for Swiper
const ArrowLeft = (props) => (
  <button {...props} className="slick-prev" style={{
    position: 'absolute',
    left: -10,
    top: '50%',
    transform: 'translateY(-50%)',
    zIndex: 1,
    background: '#fff',
    border: 'none',
    borderRadius: '50%',
    width: 30,
    height: 30,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    cursor: 'pointer'
  }}>
    &#9654;
  </button>
);

const ArrowRight = (props) => (
  <button {...props} className="slick-next" style={{
    position: 'absolute',
    right: -10,
    top: '50%',
    transform: 'translateY(-50%)',
    zIndex: 1,
    background: '#fff',
    border: 'none',
    borderRadius: '50%',
    width: 30,
    height: 30,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    cursor: 'pointer'
  }}>
    &#9664;
  </button>
);

const categoryImages = {
  orphans: "/child/category/orphans.jpeg",
  aalim_aalima: "/child/category/Alim-alima.jpeg",
  hafiz: "/child/category/Hafiz.jpeg",
  learning_centre: "/child/category/Learning.jpeg",
  communal_violence: "/child/category/communal.jpeg",
};

// Define styles outside the component to keep them consistent
const buttonStyles = {
  active: {
    background: "#299d8e",
    color: "#ffffff",
    border: "2px solid #299d8e",
    padding: "0.2rem 2rem",
    fontWeight: "600",
    transition: "all 0.3s ease",
    boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)"
  },
  inactive: {
    background: "#f5f5f5",
    color: "#000000",
    border: "2px solid #E1E1DF",
    padding: "0.2rem 2rem",
    transition: "all 0.3s ease"
  },
  cardActive: {
    background: "linear-gradient(135deg, #ffde74, #fdc513)",
    transition: "all 0.3s ease"
  },
  cardInactive: {
    background: "#fdca27",
    transition: "all 0.3s ease"
  }
};

const Category = ({
  categoryData,
  kidsData,
  onCategoryHandler,
  activeIndex,
}) => {
  const location = useLocation();
  const [localActiveIndex, setLocalActiveIndex] = useState(-1);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);

  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (activeIndex !== undefined && activeIndex !== null) {
      setLocalActiveIndex(activeIndex);
    } else if (activeIndex === null) {
      setLocalActiveIndex(-1);
    }
  }, [activeIndex]);

  useEffect(() => {
    if (activeIndex === undefined) {
      handleResetClick(null);
    }
  }, []);

  // Function to get count for each category
  const getCategoryCount = (categoryId) => {
    if (!kidsData || !Array.isArray(kidsData)) return 0;
    
    if (categoryId === null) {
      // Return total count for "Priority" button
      return kidsData.length;
    }
    
    // Count kids that belong to this category
    return kidsData.filter(kid => {
      // Handle different possible property names for category ID
      const kidCategoryId = kid.category_id || kid.categoryId || kid.category?.id;
      return kidCategoryId === categoryId;
    }).length;
  };

  const settings = {
    arrows: windowWidth > 768,
    prevArrow: <ArrowLeft />,
    nextArrow: <ArrowRight />,
    slidesToShow: windowWidth < 480 ? 2 : windowWidth < 768 ? 3 : 4,
    slidesToScroll: windowWidth < 480 ? 1 : windowWidth < 768 ? 2 : 4,
    centerMode: windowWidth < 768 ? false : true,
    centerPadding: "0",
    infinite: true,
    adaptiveHeight: true,
    swipeToSlide: true,
    touchThreshold: 10,
    responsive: [
      {
        breakpoint: 768,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 1,
          centerMode: false,
          dots: false,
          arrows: false,
          swipeToSlide: true,
          touchThreshold: 10
        }
      },
      {
        breakpoint: 480,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 1,
          centerMode: false,
          dots: false,
          arrows: false,
          swipeToSlide: true,
          touchThreshold: 10
        }
      }
    ]
  };

  const handleCategoryClick = (e, categoryId, index) => {
    setLocalActiveIndex(index);
    onCategoryHandler(e, categoryId, index);
  };

  const handleResetClick = (e) => {
    setLocalActiveIndex(-1);
    onCategoryHandler(e, null, -1);
  };

  const currentActiveIndex = localActiveIndex;

  return (
    <div className="category-container" style={{
      width: '100%',
      padding: windowWidth < 768 ? '0 10px' : '0',
      margin: '0 auto'
    }}>
      {location.pathname === "/" ? (
        <div className="category-slider-container" style={{
          position: 'relative',
          padding: windowWidth < 768 ? '0 10px' : '0 30px'
        }}>
          <Row className="category-slider-wrapper">
            <Slider {...settings}>
              <div
                className={`card ${currentActiveIndex === -1 ? "active" : ""}`}
                onClick={handleResetClick}
                style={{
                  padding: windowWidth < 768 ? '5px' : '10px',
                  margin: windowWidth < 768 ? '0 5px' : '0 10px'
                }}
              >
                <img
                  src="/assets/allCategories.png"
                  alt="All Categories"
                  className="profile-pic"
                  style={{
                    width: '100%',
                    height: windowWidth < 768 ? '80px' : '100px',
                    objectFit: 'cover',
                    borderRadius: '16px'
                  }}
                />
                <button
                  className="btn"
                  style={{
                    ...(currentActiveIndex === -1 ? buttonStyles.cardActive : buttonStyles.cardInactive),
                    fontSize: windowWidth < 480 ? '0.7rem' : windowWidth < 768 ? '0.8rem' : '1rem',
                    padding: windowWidth < 480 ? '0.1rem 0.5rem' : windowWidth < 768 ? '0.1rem 1rem' : '0.2rem 2rem',
                    width: '100%',
                    marginTop: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '4px'
                  }}
                >
                  <span>All kids</span>
                  <span style={{
                    background: 'rgba(255,255,255,0.3)',
                    borderRadius: '10px',
                    padding: '2px 6px',
                    fontSize: windowWidth < 480 ? '0.6rem' : windowWidth < 768 ? '0.7rem' : '0.8rem',
                    fontWeight: 'bold',
                    minWidth: '20px',
                    textAlign: 'center'
                  }}>
                    {getCategoryCount(null)}
                  </span>
                </button>
              </div>
              {categoryData.length > 0 &&
                categoryData.map((category, index) => {
                  const normalizedCategory = category.category_name
                    ? category.category_name.toLowerCase().replace(/\s+/g, "_").replace(/\//g, "_")
                    : category.name 
                      ? category.name.toLowerCase().replace(/\s+/g, "_").replace(/\//g, "_")
                      : "";
                  
                  return (
                    <div
                      key={category.id}
                      className={`card ${
                        index === currentActiveIndex ? "active" : ""
                      }`}
                      onClick={(e) => handleCategoryClick(e, category.id, index)}
                      style={{
                        padding: windowWidth < 768 ? '5px' : '10px',
                        margin: windowWidth < 768 ? '0 5px' : '0 10px'
                      }}
                    >
                      <img
                        src={categoryImages[normalizedCategory] || "/assets/noImg.png"}
                        alt={category.category_name || category.name}
                        className="profile-pic"
                        style={{
                          width: '100%',
                          height: windowWidth < 768 ? '80px' : '100px',
                          objectFit: 'cover',
                          borderRadius: '20px'
                        }}
                      />
                      <button
                        className="btn"
                        style={{
                          ...(index === currentActiveIndex 
                            ? buttonStyles.cardActive
                            : { background: category?.category_color || category?.color || "#fdca27" }),
                          fontSize: windowWidth < 480 ? '0.7rem' : windowWidth < 768 ? '0.8rem' : '1rem',
                          padding: windowWidth < 480 ? '0.1rem 0.5rem' : windowWidth < 768 ? '0.1rem 1rem' : '0.2rem 2rem',
                          width: '100%',
                          marginTop: '8px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '4px'
                        }}
                      >
                        <span>{category.category_name || category.name}</span>
                        <span style={{
                          background: 'rgba(255,255,255,0.3)',
                          borderRadius: '10px',
                          padding: '2px 6px',
                          fontSize: windowWidth < 480 ? '0.6rem' : windowWidth < 768 ? '0.7rem' : '0.8rem',
                          fontWeight: 'bold',
                          minWidth: '20px',
                          textAlign: 'center'
                        }}>
                          {getCategoryCount(category.id)}
                        </span>
                      </button>
                    </div>
                  );
                })}
            </Slider>
          </Row>
        </div>
      ) : (
        <div className="categories-list text-center">
          <div 
            className="categories" 
            style={{ 
              display: "flex", 
              flexDirection: "row",
              flexWrap: "nowrap", 
              justifyContent: "flex-start", 
              alignItems: "center",
              gap: windowWidth < 480 ? "8px" : "10px",
              overflowX: "auto",
              WebkitOverflowScrolling: "touch",
              scrollSnapType: "x mandatory",
              padding: windowWidth < 768 ? "0 10px" : "0",
              width: "100%",
              msOverflowStyle: "none",
              scrollbarWidth: "none",
              "&::-webkit-scrollbar": {
                display: "none"
              }
            }}
          >
            <button
              className={`btn category-btn ${
                currentActiveIndex === -1 ? "active" : ""
              }`}
              onClick={handleResetClick}
              style={{
                ...(currentActiveIndex === -1 ? buttonStyles.active : buttonStyles.inactive),
                fontSize: windowWidth < 480 ? '0.8rem' : windowWidth < 768 ? '0.9rem' : '1rem',
                padding: windowWidth < 480 ? '0.3rem 0.8rem' : windowWidth < 768 ? '0.4rem 1rem' : '0.5rem 1.5rem',
                flexShrink: 0,
                width: "auto",
                textAlign: "center",
                whiteSpace: "nowrap",
                borderRadius: "24px",
                scrollSnapAlign: "start",
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <span>All kids</span>
              <span style={{
                background: currentActiveIndex === -1 ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)',
                borderRadius: '12px',
                padding: '2px 8px',
                fontSize: windowWidth < 480 ? '0.7rem' : windowWidth < 768 ? '0.8rem' : '0.9rem',
                fontWeight: 'bold',
                minWidth: '24px',
                textAlign: 'center',
                lineHeight: '1.2'
              }}>
                {getCategoryCount(null)}
              </span>
            </button>
            {categoryData && categoryData.map((category, index) => (
              <button
                key={category.id}
                className={`btn category-btn ${
                  index === currentActiveIndex ? "active" : ""
                }`}
                onClick={(e) => handleCategoryClick(e, category.id, index)}
                style={{
                  ...(index === currentActiveIndex ? buttonStyles.active : buttonStyles.inactive),
                  fontSize: windowWidth < 480 ? '0.8rem' : windowWidth < 768 ? '0.9rem' : '1rem',
                  padding: windowWidth < 480 ? '0.3rem 0.8rem' : windowWidth < 768 ? '0.4rem 1rem' : '0.5rem 1.5rem',
                  flexShrink: 0,
                  width: "auto",
                  textAlign: "center",
                  whiteSpace: "nowrap",
                  borderRadius: "24px",
                  scrollSnapAlign: "start",
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <span>{category.category_name || category.name}</span>
                <span style={{
                  background: index === currentActiveIndex ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)',
                  borderRadius: '12px',
                  padding: '2px 8px',
                  fontSize: windowWidth < 480 ? '0.7rem' : windowWidth < 768 ? '0.8rem' : '0.9rem',
                  fontWeight: 'bold',
                  minWidth: '24px',
                  textAlign: 'center',
                  lineHeight: '1.2'
                }}>
                  {getCategoryCount(category.id)}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Category;