import React, { useState, useEffect } from 'react';
import { StudyTask, TaskType } from '../types';
import { Play, Pause, Square, CheckCircle, ThumbsUp, ThumbsDown, Minus } from 'lucide-react';

interface Props {
  task: StudyTask;
  onComplete: (rating: 'easy' | 'medium' | 'hard') => void;
  onExit: () => void;
}

export const StudySession: React.FC<Props> = ({ task, onComplete, onExit }) => {
  const [timeLeft, setTimeLeft] = useState(task.durationMinutes * 60);
  const [isActive, setIsActive] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);

  useEffect(() => {
    let interval: number;
    if (isActive && timeLeft > 0) {
      interval = window.setInterval(() => {
        setTimeLeft((time) => time - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
      setShowFeedback(true);
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const progress = ((task.durationMinutes * 60 - timeLeft) / (task.durationMinutes * 60)) * 100;

  if (showFeedback) {
    return (
      <div className="fixed inset-0 bg-slate-900/95 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
        <div className="bg-white rounded-2xl p-8 max-w-md w-full text-center animate-in zoom-in duration-300">
          <div className="mb-6 inline-flex p-4 rounded-full bg-green-100 text-green-600">
            <CheckCircle size={48} />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Task Complete!</h2>
          <p className="text-slate-500 mb-8">How did this session feel? We'll adapt your future plan based on this.</p>
          
          <div className="grid grid-cols-3 gap-4">
            <button
              onClick={() => onComplete('easy')}
              className="flex flex-col items-center gap-2 p-4 rounded-xl border border-slate-200 hover:border-green-500 hover:bg-green-50 transition-all group"
            >
              <ThumbsUp className="text-slate-400 group-hover:text-green-600" />
              <span className="font-medium text-slate-700">Easy</span>
            </button>
            
            <button
              onClick={() => onComplete('medium')}
              className="flex flex-col items-center gap-2 p-4 rounded-xl border border-slate-200 hover:border-yellow-500 hover:bg-yellow-50 transition-all group"
            >
              <Minus className="text-slate-400 group-hover:text-yellow-600" />
              <span className="font-medium text-slate-700">Just Right</span>
            </button>

            <button
              onClick={() => onComplete('hard')}
              className="flex flex-col items-center gap-2 p-4 rounded-xl border border-slate-200 hover:border-red-500 hover:bg-red-50 transition-all group"
            >
              <ThumbsDown className="text-slate-400 group-hover:text-red-600" />
              <span className="font-medium text-slate-700">Hard</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isBreak = task.type === TaskType.BREAK;

  return (
    <div className={`fixed inset-0 ${isBreak ? 'bg-emerald-50' : 'bg-indigo-50'} z-40 flex flex-col`}>
      {/* Header */}
      <div className="p-6 flex justify-between items-center">
        <button onClick={onExit} className="text-slate-500 hover:text-slate-800 font-medium">
          Close Session
        </button>
        <div className="text-sm font-semibold text-slate-400 tracking-wider uppercase">Focus Mode</div>
      </div>

      {/* Main Timer */}
      <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
        <div className={`text-sm font-bold tracking-widest uppercase mb-4 px-3 py-1 rounded-full ${
            isBreak ? 'bg-emerald-200 text-emerald-800' : 'bg-indigo-200 text-indigo-800'
        }`}>
          {task.type}
        </div>
        
        <h1 className="text-3xl md:text-5xl font-bold text-slate-800 mb-4 max-w-2xl">
          {task.subject}: {task.topic}
        </h1>
        <p className="text-slate-500 text-lg max-w-lg mb-12">{task.description}</p>

        <div className="relative mb-12">
          {/* Circular Progress (Visual approximation) */}
          <div className="text-8xl md:text-9xl font-mono font-semibold text-slate-800 tabular-nums tracking-tighter">
            {formatTime(timeLeft)}
          </div>
        </div>

        <div className="flex items-center gap-6">
          {!isActive ? (
            <button
              onClick={() => setIsActive(true)}
              className="flex items-center gap-2 bg-slate-900 text-white px-8 py-4 rounded-full text-lg font-semibold hover:bg-slate-800 transition-transform active:scale-95 shadow-lg"
            >
              <Play fill="currentColor" size={20} /> Start Timer
            </button>
          ) : (
             <button
              onClick={() => setIsActive(false)}
              className="flex items-center gap-2 bg-white text-slate-900 px-8 py-4 rounded-full text-lg font-semibold hover:bg-slate-50 transition-transform active:scale-95 border border-slate-200 shadow-sm"
            >
              <Pause fill="currentColor" size={20} /> Pause
            </button>
          )}
          
          <button 
             onClick={() => setShowFeedback(true)}
             className="p-4 rounded-full text-slate-400 hover:bg-slate-200 hover:text-slate-600 transition-colors"
             title="End Early"
          >
             <Square fill="currentColor" size={20} />
          </button>
        </div>
      </div>

       {/* Progress Bar Bottom */}
       <div className="h-2 bg-slate-200 w-full">
         <div 
            className={`h-full transition-all duration-1000 ${isBreak ? 'bg-emerald-500' : 'bg-indigo-600'}`} 
            style={{ width: `${progress}%` }} 
         />
       </div>
    </div>
  );
};