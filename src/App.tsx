import React, { useEffect, useState, useRef } from 'react';
import './App.css';

import playimg from './assets/play-button.png';
import resetimg from './assets/reset-button.png';
import workbtnclicked from './assets/work-clicked.png';
import breakbtnclicked from './assets/break-clicked.png';
import workbtn from './assets/work-button.png';
import breakbtn from './assets/break-button.png';
import defaultgif from './assets/default-sanpo.gif';
import workgif from './assets/working-sanpo.gif';
import breakgif from './assets/relaxing-sanpo.gif';
import closebtn from './assets/close-button.png';
import alarmSound from './assets/alarmbychaeyo.mp3';

const cheermsgs = [
  'Time to focus!',
  'Keep it up!',
  'Keep going!',
  'Great job!',
];

const breakmsgs = [
  'Time to relax!',
  'Stay hydrated!',
  'Stretch your legs!',
  'Go eat a snack!',
];

function App() {
  const WORK_TIME = 25 * 60;
  const BREAK_TIME = 5 * 60;

  const [timeLeft, setTimeLeft] = useState(WORK_TIME);
  const [isRunning, setIsRunning] = useState(false);
  const [isBreak, setIsBreak] = useState(false);

  const [breakButtonImage, setBreakButtonImage] = useState(breakbtn);
  const [workButtonImage, setWorkButtonImage] = useState(workbtnclicked);
  const [gifImage, setGifImage] = useState(defaultgif);
  const [encouragement, setEncouragement] = useState('Stay focused!');
  const [mainButtonImage, setMainButtonImage] = useState(resetimg);

  const alarmRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const msgs = isBreak ? breakmsgs : cheermsgs;
    setEncouragement(msgs[0]); // Set initial message immediately on mode change

    if (!isRunning) return;

    let index = 1;
    const msgInterval = setInterval(() => {
      setEncouragement(msgs[index]);
      index = (index + 1) % msgs.length;
    }, 300000); // Change message every 5 minutes

    return () => clearInterval(msgInterval); // Clear interval on mode change or when timer stops
  }, [isRunning, isBreak]);

  useEffect(() => {
    if (!isRunning) return;

    const timer = setInterval(() => { // Timer tick every second
      setTimeLeft((prev) => {
        if (prev <= 1) {
          const nextIsBreak = !isBreak;
          switchMode(nextIsBreak);
          return nextIsBreak ? BREAK_TIME : WORK_TIME;
        }
        return prev - 1;
      });
    }, 1000);
    
    return () => {
      if (timer) clearInterval(timer); // Clear timer on mode change or when timer stops
    };
  }, [isRunning, isBreak]); // `isBreak` added to dependencies to reset timer when mode changes

  useEffect(() => {
    switchMode(false);
  }, []); // Initialize to work mode on first render

  // Play alarm sound when timer reaches zero for both work and break modes
  useEffect(() => {
    if (timeLeft === 0 && isRunning) {
      alarmRef.current = new Audio(alarmSound); // Create new audio instance

      setIsRunning(false); // Stop the timer when it reaches zero
      setGifImage(defaultgif); // Reset to default gif when timer ends
      setTimeLeft(isBreak ? BREAK_TIME : WORK_TIME); // Reset timer to full duration

    }
  }, [timeLeft]);

   const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60); // Get minutes
    const seconds = time % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds
      .toString()
      .padStart(2, '0')}`; // Format time as MM:SS
  };

  const switchMode = (breakTime: boolean) => {
    setIsBreak(breakTime);
    setIsRunning(false);
    setBreakButtonImage(breakTime ? breakbtnclicked : breakbtn);
    setWorkButtonImage(breakTime ? workbtn : workbtnclicked);
    setGifImage(defaultgif);
    setMainButtonImage(resetimg);
    setTimeLeft(breakTime ? BREAK_TIME : WORK_TIME);
    setEncouragement(breakTime ? breakmsgs[0] : cheermsgs[0]);
  };

  const handleRunningClick = () => {
    if (!isRunning) {
      setIsRunning(true);
      setGifImage(isBreak ? breakgif : workgif);
      setMainButtonImage(playimg);
    } else {
      setIsRunning(false);
      setGifImage(defaultgif);
      setMainButtonImage(resetimg);
      setTimeLeft(isBreak ? BREAK_TIME : WORK_TIME);
    } // Reset timer to full duration when stopping
  };

  const handleCloseClick = () => {
  if (window.electronAPI?.closeApp) {
    window.electronAPI.closeApp();
  } else {
    console.warn("Electron API not available"); // Fallback for non-Electron environments
  }
}

  const containerClass = `home-container${isRunning ? ' background-green' : ''}`;

  return (
  <div className="app-shell">
    <div className={containerClass}>
      <button className="close-button" onClick={handleCloseClick} aria-label="Close">
        <img src={closebtn} alt="Close" />
      </button>

      <div className="panel">
        <div className="main-controls">
          <button className="image-button" onClick={() => switchMode(false)}>
            <img src={workButtonImage} alt="Work Mode" />
          </button>

          <button className="image-button" onClick={() => switchMode(true)}>
            <img src={breakButtonImage} alt="Break Mode" />
          </button>
        </div>

        <p className="encouragement-text">{encouragement}</p>

        <div className="gif-wrapper">
          <img
            src={gifImage}
            alt="Timer Status"
            className={`gif-image ${gifImage === defaultgif ? 'gif-default' : ''}`} // centering default gif 
          />
        </div>

        <div className="bottom-row">
          <h2 className="timer-text">{formatTime(timeLeft)}</h2>

          <button className="play-button" onClick={handleRunningClick}> 
            <img src={mainButtonImage} alt="Start or Reset Timer" />
          </button>
        </div>
      </div>
    </div>
  </div>
);
}

export default App;