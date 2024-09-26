import React from 'react';
import '../styles/Game.css';
import { Link } from "react-router-dom";

export default function Popup(props) {
  return (
    <>
      <div className="popup">
        <div className="popup-content">
          <h2>You win</h2>
          <p>Number of attempts: <b>{props.guessNb}</b></p>
        </div>
        <Link to="/">
          <button>Back</button>
        </Link>
      </div>
    </>
  );
};