import React from 'react';
import { DayPlan, StudyTask, TaskType, UserProfile } from '../types';
import { PlayCircle, CheckCircle2, Clock, BrainCircuit, Battery, BarChart3, RefreshCw } from 'lucide-react';

interface Props {
  plan: DayPlan;
  user: UserProfile;
  onStartTask: (taskId: string) => void;
  onRegenerate?: () => void;
}

export const Dashboard: React.FC<Props> = ({ plan, user, onStartTask, onRegenerate }) => {
  const completedCount = plan.tasks.filter(t => t.isCompleted).length;
  const progress = Math.round((completedCount / plan.tasks.length) * 100) || 0;

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-8 space-y-8">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Hello, {user.name}</h1>
          <p className="text-slate-500">Today's Focus: <span className="font-semibold text-indigo-600">{plan.focusArea}</span></p>
        </div>
        <div className="flex gap-3">
            {onRegenerate && (
                <button 
                    onClick={onRegenerate}
                    className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors text-sm font-medium shadow-sm"
                >
                    <RefreshCw size={16} /> Update Plan
                </button>
            )}
        </div>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <BrainCircuit size={24} />
          </div>
          <div>
            <div className="text-sm text-slate-500 font-medium">Weaknesses Identified</div>
            <div className="text-xl font-bold text-slate-800">{user.weaknesses.length} Topics</div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
          <div className={`p-3 rounded-xl ${plan.burnoutScore > 70 ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'}`}>
            <Battery size={24} />
          </div>
          <div>
            <div className="text-sm text-slate-500 font-medium">Burnout Risk</div>
            <div className="text-xl font-bold text-slate-800">{plan.burnoutScore > 70 ? 'High' : 'Low'}</div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 relative flex items-center justify-center">
                 <svg className="transform -rotate-90 w-12 h-12">
                    <circle cx="24" cy="24" r="20" stroke="currentColor" strokeWidth="4" fill="transparent" className="text-slate-100" />
                    <circle cx="24" cy="24" r="20" stroke="currentColor" strokeWidth="4" fill="transparent" strokeDasharray={125.6} strokeDashoffset={125.6 - (125.6 * progress) / 100} className="text-indigo-600 transition-all duration-1000" />
                </svg>
                <span className="absolute text-xs font-bold text-slate-700">{progress}%</span>
            </div>
            <div>
                 <div className="text-sm text-slate-500 font-medium">Daily Progress</div>
                 <div className="text-xl font-bold text-slate-800">{completedCount}/{plan.tasks.length} Tasks</div>
            </div>
        </div>
      </div>

      {/* Timeline/Task List */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
          <h2 className="text-xl font-bold text-slate-800">Your Schedule</h2>
          <span className="text-xs font-medium px-2 py-1 bg-slate-100 text-slate-600 rounded-md">Adaptive Mode On</span>
        </div>
        
        <div className="divide-y divide-slate-100">
          {plan.tasks.map((task, index) => {
            const isBreak = task.type === TaskType.BREAK;
            const isNext = !task.isCompleted && !plan.tasks.slice(0, index).some(t => !t.isCompleted);
            
            return (
              <div 
                key={task.id} 
                className={`p-6 flex flex-col md:flex-row md:items-center gap-4 transition-colors ${
                  task.isCompleted ? 'bg-slate-50/50' : 'hover:bg-slate-50'
                } ${isBreak ? 'bg-emerald-50/30' : ''}`}
              >
                {/* Status Icon */}
                <div className="flex-shrink-0">
                  {task.isCompleted ? (
                    <CheckCircle2 className="text-green-500" size={28} />
                  ) : isBreak ? (
                     <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                        <Battery size={16} />
                     </div>
                  ) : (
                    <div className="w-7 h-7 rounded-full border-2 border-slate-200 flex items-center justify-center text-slate-300 font-medium text-xs">
                      {index + 1}
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                        <span className={`text-xs font-bold px-2 py-0.5 rounded uppercase tracking-wide ${
                            isBreak ? 'bg-emerald-100 text-emerald-700' : 
                            task.type === TaskType.REVIEW ? 'bg-amber-100 text-amber-700' :
                            task.type === TaskType.PRACTICE ? 'bg-purple-100 text-purple-700' :
                            'bg-blue-100 text-blue-700'
                        }`}>
                            {task.type}
                        </span>
                        <span className="text-xs text-slate-400 font-medium flex items-center gap-1">
                            <Clock size={12} /> {task.durationMinutes} min
                        </span>
                    </div>
                    <h3 className={`font-semibold ${task.isCompleted ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                        {task.subject}: {task.topic}
                    </h3>
                    <p className="text-sm text-slate-500 mt-1">{task.description}</p>
                </div>

                {/* Action */}
                <div className="mt-4 md:mt-0 flex-shrink-0">
                  {!task.isCompleted && (
                    <button
                      onClick={() => onStartTask(task.id)}
                      className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold transition-all ${
                        isNext 
                            ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700 hover:-translate-y-0.5' 
                            : 'bg-white border border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-600'
                      }`}
                    >
                      <PlayCircle size={18} /> {isNext ? 'Start Now' : 'Start'}
                    </button>
                  )}
                  {task.isCompleted && task.difficultyRating && (
                      <span className={`text-xs font-medium px-3 py-1 rounded-full border ${
                          task.difficultyRating === 'hard' ? 'border-red-200 text-red-600 bg-red-50' :
                          task.difficultyRating === 'medium' ? 'border-yellow-200 text-yellow-600 bg-yellow-50' :
                          'border-green-200 text-green-600 bg-green-50'
                      }`}>
                          Rated: {task.difficultyRating}
                      </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};