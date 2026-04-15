import React, { useState, useEffect, useRef } from 'react';

// --- Dummy AI Music Tracks ---
const TRACKS = [
  {
    id: 1,
    title: "DATA.STREAM_01",
    artist: "SYS.CORE",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
  },
  {
    id: 2,
    title: "DATA.STREAM_02",
    artist: "NULL.POINTER",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
  },
  {
    id: 3,
    title: "DATA.STREAM_03",
    artist: "MEM.LEAK",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
  }
];

// --- Snake Game Constants ---
const GRID_SIZE = 20;
const CELL_SIZE = 24; // visual size
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const GAME_SPEED = 70;

export default function App() {
  // --- Music Player State ---
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play().catch(e => console.log("Audio play failed:", e));
      }
      setIsPlaying(!isPlaying);
    }
  };

  const skipTrack = (direction: 1 | -1) => {
    let newIndex = currentTrackIndex + direction;
    if (newIndex >= TRACKS.length) newIndex = 0;
    if (newIndex < 0) newIndex = TRACKS.length - 1;
    setCurrentTrackIndex(newIndex);
    setIsPlaying(true);
  };

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(e => console.log("Audio play failed:", e));
      } else {
        audioRef.current.pause();
      }
    }
  }, [currentTrackIndex, isPlaying]);

  // --- Snake Game State ---
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [food, setFood] = useState({ x: 15, y: 15 });
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isGameActive, setIsGameActive] = useState(false);

  // Handle keyboard input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent default scrolling for arrow keys
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
        e.preventDefault();
      }

      if (!isGameActive && e.key === " ") {
        startGame();
        return;
      }

      setDirection(prev => {
        switch (e.key) {
          case 'ArrowUp':
          case 'w':
            return prev.y === 1 ? prev : { x: 0, y: -1 };
          case 'ArrowDown':
          case 's':
            return prev.y === -1 ? prev : { x: 0, y: 1 };
          case 'ArrowLeft':
          case 'a':
            return prev.x === 1 ? prev : { x: -1, y: 0 };
          case 'ArrowRight':
          case 'd':
            return prev.x === -1 ? prev : { x: 1, y: 0 };
          default:
            return prev;
        }
      });
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isGameActive]);

  // Game Loop
  useEffect(() => {
    if (!isGameActive || gameOver) return;

    const moveSnake = () => {
      setSnake(prevSnake => {
        const head = prevSnake[0];
        const newHead = {
          x: head.x + direction.x,
          y: head.y + direction.y
        };

        // Check wall collision
        if (
          newHead.x < 0 ||
          newHead.x >= GRID_SIZE ||
          newHead.y < 0 ||
          newHead.y >= GRID_SIZE
        ) {
          setGameOver(true);
          return prevSnake;
        }

        // Check self collision
        if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Check food collision
        if (newHead.x === food.x && newHead.y === food.y) {
          setScore(s => s + 10);
          // Generate new food
          let newFood;
          while (true) {
            newFood = {
              x: Math.floor(Math.random() * GRID_SIZE),
              y: Math.floor(Math.random() * GRID_SIZE)
            };
            // Ensure food doesn't spawn on snake
            if (!newSnake.some(s => s.x === newFood.x && s.y === newFood.y)) {
              break;
            }
          }
          setFood(newFood);
        } else {
          newSnake.pop(); // Remove tail if no food eaten
        }

        return newSnake;
      });
    };

    const gameInterval = setInterval(moveSnake, GAME_SPEED);
    return () => clearInterval(gameInterval);
  }, [direction, food, gameOver, isGameActive]);

  const startGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    setGameOver(false);
    setIsGameActive(true);
    setFood({
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE)
    });
  };

  return (
    <div className="h-screen w-full bg-black text-cyan-400 font-sans overflow-hidden relative scanlines">
      <div className="static-bg"></div>

      <div className="relative z-10 flex flex-col h-full p-6 screen-tear">
        {/* HEADER */}
        <header className="border-b-4 border-fuchsia-500 pb-4 mb-6 flex justify-between items-end">
          <h1 className="text-5xl font-bold text-white glitch" data-text="SYS.CORE // V.ERR">SYS.CORE // V.ERR</h1>
          <div className="text-right text-xl">
            <div className="text-fuchsia-500">MEM.ALLOC: {score.toString().padStart(4, '0')} BYTES</div>
            <div className="text-cyan-400">STATUS: {isGameActive ? 'EXECUTING' : 'IDLE'}</div>
          </div>
        </header>

        <main className="flex-1 flex gap-8 min-h-0">
          {/* SIDEBAR */}
          <aside className="w-80 border-r-4 border-cyan-400 pr-6 flex flex-col gap-6">
            <div className="border-4 border-fuchsia-500 p-4 bg-black/80">
              <h2 className="text-white text-2xl mb-4 border-b-2 border-fuchsia-500 pb-2">AUDIO.NODES</h2>
              {TRACKS.map((track, i) => (
                <div
                  key={track.id}
                  onClick={() => { setCurrentTrackIndex(i); setIsPlaying(true); }}
                  className={`cursor-pointer p-2 mb-2 text-xl transition-colors ${currentTrackIndex === i ? 'bg-cyan-400 text-black font-bold' : 'text-fuchsia-500 hover:bg-fuchsia-900 hover:text-white'}`}
                >
                  &gt; {track.title}
                </div>
              ))}
            </div>

            <div className="border-4 border-cyan-400 p-4 mt-auto bg-black/80">
              <h2 className="text-white text-2xl mb-4 border-b-2 border-cyan-400 pb-2">INPUT.VECTORS</h2>
              <p className="text-xl leading-relaxed text-fuchsia-500">
                [W,A,S,D] : OVERRIDE_DIR<br/>
                [SPACE]   : INIT_SEQUENCE
              </p>
            </div>
          </aside>

          {/* GAME AREA */}
          <section className="flex-1 flex items-center justify-center relative">
            <div
              className="border-8 border-fuchsia-500 bg-black relative shadow-[0_0_30px_#f0f]"
              style={{ width: GRID_SIZE * CELL_SIZE, height: GRID_SIZE * CELL_SIZE }}
            >
              {/* Snake */}
              {snake.map((segment, i) => (
                <div
                  key={i}
                  className="absolute bg-cyan-400"
                  style={{
                    left: segment.x * CELL_SIZE,
                    top: segment.y * CELL_SIZE,
                    width: CELL_SIZE,
                    height: CELL_SIZE,
                    boxShadow: i === 0 ? '0 0 15px #0ff' : 'none',
                    mixBlendMode: 'screen',
                    opacity: Math.max(0.4, 1 - (i / snake.length)),
                    transform: `scale(${1 - (i / snake.length) * 0.3})`
                  }}
                />
              ))}
              {/* Food */}
              <div
                className="absolute bg-fuchsia-500 animate-pulse"
                style={{
                  left: food.x * CELL_SIZE,
                  top: food.y * CELL_SIZE,
                  width: CELL_SIZE,
                  height: CELL_SIZE,
                  boxShadow: '0 0 20px #f0f'
                }}
              />

              {!isGameActive && !gameOver && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/80 backdrop-blur-sm">
                  <span className="text-4xl text-white glitch" data-text="AWAITING.INPUT">AWAITING.INPUT</span>
                </div>
              )}
              {gameOver && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/90 backdrop-blur-md">
                  <span className="text-6xl text-fuchsia-500 glitch mb-8" data-text="FATAL.EXCEPTION">FATAL.EXCEPTION</span>
                  <button onClick={startGame} className="border-4 border-cyan-400 px-6 py-3 text-2xl text-cyan-400 hover:bg-cyan-400 hover:text-black transition-colors shadow-[0_0_15px_#0ff]">
                    REBOOT.SEQ
                  </button>
                </div>
              )}
            </div>
          </section>
        </main>

        {/* FOOTER */}
        <footer className="border-t-4 border-cyan-400 pt-6 mt-6 flex justify-between items-center bg-black/80 p-4">
          <div className="flex items-center gap-6">
            <div className={`w-16 h-16 border-4 border-fuchsia-500 flex items-center justify-center text-2xl font-bold ${isPlaying ? 'bg-fuchsia-500 text-black shadow-[0_0_20px_#f0f]' : 'text-fuchsia-500'}`}>
              {isPlaying ? 'ON' : 'OFF'}
            </div>
            <div>
              <div className="text-white font-bold text-2xl">{currentTrack.title}</div>
              <div className="text-cyan-400 text-xl">{currentTrack.artist}</div>
            </div>
          </div>

          <div className="flex gap-6">
            <button onClick={() => skipTrack(-1)} className="border-4 border-fuchsia-500 px-4 py-2 text-2xl text-fuchsia-500 hover:bg-fuchsia-500 hover:text-black transition-colors">
              [ &lt;&lt; ]
            </button>
            <button onClick={togglePlay} className="border-4 border-cyan-400 px-8 py-2 text-2xl text-cyan-400 hover:bg-cyan-400 hover:text-black transition-colors shadow-[0_0_10px_#0ff]">
              {isPlaying ? '[ HALT ]' : '[ EXEC ]'}
            </button>
            <button onClick={() => skipTrack(1)} className="border-4 border-fuchsia-500 px-4 py-2 text-2xl text-fuchsia-500 hover:bg-fuchsia-500 hover:text-black transition-colors">
              [ &gt;&gt; ]
            </button>
          </div>
        </footer>
      </div>

      {/* Audio Element */}
      <audio 
        ref={audioRef} 
        src={currentTrack.url} 
        onEnded={() => skipTrack(1)}
      />
    </div>
  );
}
