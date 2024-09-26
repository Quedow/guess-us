import React from 'react';
import '../styles/Game.css';

export default function Header(props) {
    return (
        <div className='header'>
            <h1>GUESS US {props.id !== '' && `(${props.id})`}</h1>
            {props.gameStart 
                ? props.guesserWord !== '' 
                    ? <p>Word of guessers: <b>{props.guesserWord}</b></p> 
                    : <p>Waiting for all words before revealing <span className='wait-anim'></span></p>
                : <p>Waiting for player <span className='wait-anim'></span></p>
            }
        </div>
    );
};