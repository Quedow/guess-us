import React from 'react';
import '../styles/Game.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faTriangleExclamation } from '@fortawesome/free-solid-svg-icons'

export default function PlayerInput(props) {
  return (
    <>
      <input
        className='playerInput'
        type='text'
        placeholder='Write one word...'
        value={props.word}
        disabled={!props.disabled}
        onChange={props.onChange}
        onKeyDown={props.onKeyDown}
      ></input>
      {!props.validWord && <p className='error'><FontAwesomeIcon icon={faTriangleExclamation} /> Invalid word (not a word or already written)</p>}
    </>
  );
}
