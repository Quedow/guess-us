import './App.css';
import Game from './pages/Game';
import Menu from "./pages/Menu";
import { Routes, Route } from "react-router-dom";

function App() {
  return (
    <div>
      <Routes> 
        <Route path="/" element={<Menu />}></Route>
        <Route path="/play" element={<Game />}></Route>
      </Routes>
    </div>
  );
}

export default App;