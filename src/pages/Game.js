import React, { useEffect , useState, useCallback } from 'react';
import { useLocation } from "react-router-dom";
import Header from "../components/Header";
import PlayerInput from "../components/PlayerInput";
import Footer from "../components/Footer";
import Popup from "../components/Popup";
import io from 'socket.io-client';

const ENDPOINT = "https://guess-us-39pb.onrender.com";
// const ENDPOINT = "http://localhost:5000";
const socket = io(ENDPOINT, { autoConnect: false });

function Game() {
  const config = { classic: useLocation().state.classic, id: useLocation().state.id };
  const [id, setId] = useState('');
  const [gameStart, setGameStart] = useState(false);
  const [gameInfo, setGameInfo] = useState({ gameStart: false, playerNb: 0 });
  const [word, setWord] = useState('');
  const [prevWord, setPrevWord] = useState('');
  const [gameState, setGameState] = useState({
    guessNb: 0,
    guesserWord: '',
    validWord: true,
    gameOver: false
  });

  const sendMessage = useCallback((e) => {    
    if (e.key === 'Enter') {
      socket.emit('word', word);
      setPrevWord(e.target.value);
      setWord('');
    }
  }, [word]);
  
  const updateState = useCallback((stateFunction, updates) => {
    stateFunction((prevState) => ({
      ...prevState,
      ...updates,
    }));
  }, []);

  useEffect(() => {
    socket.connect();
    socket.emit('play', config.classic, config.id);

    socket.on('id', (id) => {
      setId(id);
    });

    socket.on('gameStart', (gameStart) => {
      setGameStart(gameStart);
    });

    socket.on('playerNb', (playerNb) => {
      updateState(setGameInfo, { playerNb: playerNb });
    });

    socket.on('error', () => {
      updateState(setGameState, { validWord: false });
    });

    return () => {
      socket.disconnect();
    };
  }, [config.id, config.classic, updateState]);

  useEffect(() => {
    socket.on('guessResult', (guesserWord, match) => {
      updateState(setGameState, {
        guessNb: gameState.guessNb + 1,
        guesserWord: guesserWord,
        validWord: true,
        gameOver: match
      });
    });
  }, [gameState.guessNb, updateState]);

  return (
    <>
      <Header gameStart={gameStart} guesserWord={gameState.guesserWord} id={id} />
      <PlayerInput word={word}  disabled={gameStart} onChange={(e) => setWord(e.target.value)} onKeyDown={sendMessage} validWord={gameState.validWord} />
      <Footer prevWord={prevWord} guessNb={gameState.guessNb} playerNb={gameInfo.playerNb} />
      {gameState.gameOver && <Popup guessNb={gameState.guessNb} />}
    </>
  )
};

export default Game;