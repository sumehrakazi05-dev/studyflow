import React, { useState } from 'react';
import { UserProfile } from '../types';
import { BookOpen, Clock, ArrowRight, Loader2, Plus, X } from 'lucide-react';

interface Props {
  onComplete: (profile: UserProfile) => void;
  isLoading: boolean;
}

export const Onboarding: React.FC<Props> = ({ onComplete, isLoading }) => {
  const [name, setName] = useState('');
  const [subjects, setSubjects] = useState<string[]>([]);
  const [currentSubject, setCurrentSubject] = useState('');
  const [hours, setHours] = useState(2);

  const addSubject = () => {
    if (currentSubject.trim()) {
      setSubjects([...subjects, currentSubject.trim()]);
      setCurrentSubject('');
    }
  };

  const handleFinish = () => {
    if (name && subjects.length > 0) {
      onComplete({
        name,
        subjects,
        dailyStudyHours: hours,
        weaknesses: []
      });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-lg border border-slate-100">
        <div className="mb-8 text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-indigo-100 text-indigo-600 mb-4">
            <BookOpen size={24} />
          </div>
          <h1 className="text-2xl font-bold text-slate-800">Welcome to StudyFlow</h1>
          <p className="text-slate-500 mt-2">Let's build your personalized AI study plan.</p>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">What's your name?</label>
            <input
              type="text"
              className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all"
              placeholder="e.g. Alex"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">What subjects are you studying?</label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                className="flex-1 px-4 py-2 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none"
                placeholder="e.g. Linear Algebra"
                value={currentSubject}
                onChange={(e) => setCurrentSubject(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addSubject()}
              />
              <button 
                onClick={addSubject}
                className="bg-slate-100 hover:bg-slate-200 text-slate-600 p-2 rounded-lg transition-colors"
              >
                <Plus size={20} />
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {subjects.map((s, i) => (
                <span key={i} className="inline-flex items-center gap-1 bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-sm">
                  {s}
                  <button onClick={() => setSubjects(subjects.filter((_, idx) => idx !== i))}>
                    <X size={14} className="hover:text-indigo-900" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Daily study goal</label>
            <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-lg border border-slate-200">
              <Clock className="text-slate-400" />
              <input
                type="range"
                min="0.5"
                max="8"
                step="0.5"
                value={hours}
                onChange={(e) => setHours(parseFloat(e.target.value))}
                className="flex-1 accent-indigo-600"
              />
              <span className="font-semibold text-slate-700 w-16 text-right">{hours} hrs</span>
            </div>
          </div>

          <button
            onClick={handleFinish}
            disabled={!name || subjects.length === 0 || isLoading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition-all flex items-center justify-center gap-2 mt-4"
          >
            {isLoading ? <Loader2 className="animate-spin" /> : <>Generate My Plan <ArrowRight size={20} /></>}
          </button>
        </div>
      </div>
    </div>
  );
};