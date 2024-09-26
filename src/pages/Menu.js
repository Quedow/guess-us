import React, { useState } from 'react';
import '../styles/Game.css';
import { Link } from "react-router-dom";

export default function Menu() {
    const [textInput, setTextInput] = useState('');

    return (
        <>
            <h1>GUESS US</h1>
            <Link to='/play' state={{ classic: true, id: textInput }}><button>Play</button></Link>
            <br />
            <Link to='/play' state={{ classic: false, id: textInput }}><button>Play with friends</button></Link>
            <br />
            <input type="text" placeholder='LOBBY ID (TO JOIN)' value={textInput} onChange={(e) => setTextInput(e.target.value)} />
            <div className='info'>
                <p>Rules:</p>
                <p>The objectif is to find the same word as the second player in as few tries as possible. You can only write one word and use it only once. To match the second player's word, find a word related to your 2 words.</p>
            </div>
        </>
    );
};