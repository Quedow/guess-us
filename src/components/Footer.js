import React from 'react';
import '../styles/Game.css';

export default function Header(props) {
    return (
        <div className='info'>
            {props.prevWord !== '' ? <p>Your word: {props.prevWord}</p> : <p>Waiting for your word... (ENTER to validate)</p>}
            <p>Number of attempts: {props.guessNb}</p>
            <p>Number of players: {props.playerNb}</p>
        </div>
    );
};