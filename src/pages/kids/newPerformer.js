import React from "react";
import { FaRegBookmark } from "react-icons/fa";
import { FiShare2 } from "react-icons/fi";

const performerJsonData = [
  {
    id: 1,
    avatar: "public/child/performer/Kareema.jpeg",
    name: "Kareema",
    story:
      "Kareema, a girl who lost her father to the Delhi pogrom in 2020, became a part of our school after the tragedy. Devastated she was when she entered, but today, she is one of the toppers of the class. She exudes confidence and determination. Kareema secured the highest marks in 6th grade and showed exemplary performance in extracurricular activities. Shaagird Foundation is proud of her.",
  },
  {
    id: 2,
    avatar: "public/child/performer/Madiha.jpeg",
    name: "Madiha",
    story:
      "Financial constraints compelled Madiha to drop out from school, but it could not take away the determination and passion to study from her. Seeing her love for studies, we enrolled her in Sunrise Public School. We are pleased to announce that in the previous academic year, Madiha secured the highest marks. Shaagird Foundation is proud of her.",
  },
  {
    id: 3,
    avatar: "public/child/performer/Mushfiqur.jpeg",
    name: "Mushfiqur",
    story:
      "Mushfiqur, a dedicated student of our madrassa, is showing outstanding performance in his Hifz journey. Starting his journey from scratch, Mushfiqur is now learning the Quran with full dedication and love. Shaagird Foundation is proud to have Mushfiqur.",
  },
  {
    id: 4,
    avatar: "public/child/performer/Babar.jpeg",
    name: "Babar",
    story:
      "Babar, a dedicated student at our learning center, excels in both spiritual and academic fields. His remarkable performance in all subjects sets him apart each year, consistently securing top marks. Shaagird Foundation takes great pride in having him as part of our educational journey, showcasing his commitment to excellence and hard work.",
  },
];

const PerformerKids = () => {
  return (
    <div className="performer-container">
      {performerJsonData.map((data) => (
        <div className="performer-card" key={data.id}>
          <div className="performer-image">
            <img src={data.avatar} alt={data.name} className="profile-pic" />
          </div>
          <div className="performer-info">
            <h2 className="performer-name">{data.name}</h2>
            <p className="performer-description">{data.story}</p>
            <button className="sponsor-button">Sponsor</button>
            
          </div>
          <div className="icons">
            <FiShare2 className="icon" />
            <FaRegBookmark className="icon" />
          </div>
        </div>
      ))}
    </div>
  );
};

export default PerformerKids;


import React from "react";
import { FaRegBookmark } from "react-icons/fa";
import { FiShare2 } from "react-icons/fi";
import NoImg from "../../assets/no-image.png";

const PerformerKids = () => {
  return (
    <div className="performer-card">
      <div className="performer-image">
        <img src={NoImg} alt="Performer" className="profile-pic" />
      </div>
      <div className="performer-info">
        <h2 className="performer-name">Faisal</h2>
        <p className="performer-description">
          Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do
          eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad
          minim veniam, quis nostrud exercitation.
        </p>
        <button className="sponsor-button">Sponsor</button>
      </div>
      <div className="icons">
        <FiShare2 className="icon" />
        <FaRegBookmark className="icon" />
      </div>
    </div>
  );
};

export default PerformerKids;
