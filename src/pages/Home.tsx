
// import React from "react";
import "../components/Home.css";
import { useNavigate } from "react-router-dom";


const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="home-container">
      <h1 className="home-title">📚 Welcome to the Hypertext Reader</h1>
      <div className="button-group">
        <button className="nav-button" onClick={() => navigate("/linear")}>
          📖 Linear View
        </button>
        <button className="nav-button" onClick={() => navigate("/context")}>
          🎯 Context View
        </button>
      </div>
    </div>
  );
};

export default Home;