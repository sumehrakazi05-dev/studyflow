import React, { useState, useEffect } from 'react';
import { Onboarding } from './components/Onboarding';
import { Dashboard } from './components/Dashboard';
import { StudySession } from './components/StudySession';
import { UserProfile, DayPlan, StudyTask, ViewState } from './types';
import { generateInitialPlan, adaptPlan, analyzeWeaknesses } from './services/geminiService';
import { Loader2 } from 'lucide-react';

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('onboarding');
  const [user, setUser] = useState<UserProfile | null>(null);
  const [currentPlan, setCurrentPlan] = useState<DayPlan | null>(null);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [history, setHistory] = useState<DayPlan[]>([]);

  // Initialize plan after onboarding
  const handleOnboardingComplete = async (profile: UserProfile) => {
    setIsLoading(true);
    setUser(profile);
    try {
      const plan = await generateInitialPlan(profile);
      setCurrentPlan(plan);
      setView('dashboard');
    } catch (error) {
      console.error("Failed to generate plan", error);
      alert("Failed to generate plan. Please check your API Key.");
    } finally {
      setIsLoading(false);
    }
  };

  // Start a specific task
  const handleStartTask = (taskId: string) => {
    setActiveTaskId(taskId);
    setView('session');
  };

  // Handle completion of a session
  const handleSessionComplete = async (rating: 'easy' | 'medium' | 'hard') => {
    if (!currentPlan || !activeTaskId || !user) return;

    // 1. Mark current task as completed in UI immediately
    const updatedTasks = currentPlan.tasks.map(t => 
      t.id === activeTaskId 
        ? { ...t, isCompleted: true, difficultyRating: rating } 
        : t
    );
    
    const completedTask = currentPlan.tasks.find(t => t.id === activeTaskId);
    const tempPlan = { ...currentPlan, tasks: updatedTasks };
    setCurrentPlan(tempPlan);
    setView('dashboard');
    setActiveTaskId(null);

    // 2. Trigger AI Adaptation in background
    if (completedTask) {
        setIsLoading(true);
        try {
            // Adapt the rest of the day
            const adaptedPlan = await adaptPlan(tempPlan, { ...completedTask, difficultyRating: rating }, user);
            setCurrentPlan(adaptedPlan);

            // Update user weaknesses if hard
            if (rating === 'hard') {
                // Add current plan to history for context
                const newHistory = [...history, tempPlan];
                setHistory(newHistory);
                
                // Periodic check for weaknesses (simulated here on every hard task for prototype)
                const newWeaknesses = await analyzeWeaknesses(newHistory);
                if (newWeaknesses.length > 0) {
                   setUser(prev => prev ? { ...prev, weaknesses: [...new Set([...prev.weaknesses, ...newWeaknesses])] } : null);
                }
            }
        } catch (e) {
            console.error("Adaptation failed", e);
        } finally {
            setIsLoading(false);
        }
    }
  };
  
  const handleExitSession = () => {
      setActiveTaskId(null);
      setView('dashboard');
  };

  const handleRegenerate = async () => {
      if(!user) return;
      setIsLoading(true);
      try {
          const plan = await generateInitialPlan(user);
          setCurrentPlan(plan);
      } catch(e) {
          console.error(e);
      } finally {
          setIsLoading(false);
      }
  }

  // Loading Overlay
  if (isLoading && view === 'dashboard') {
     // Show a non-blocking loader or toast in real app, but for prototype:
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {view === 'onboarding' && (
        <Onboarding onComplete={handleOnboardingComplete} isLoading={isLoading} />
      )}

      {view === 'dashboard' && user && currentPlan && (
        <div className="relative">
             {isLoading && (
                 <div className="absolute top-4 right-4 z-50 bg-white px-4 py-2 rounded-full shadow-md flex items-center gap-2 text-sm font-medium text-indigo-600 animate-in fade-in">
                     <Loader2 className="animate-spin" size={16} /> Adapting Plan...
                 </div>
             )}
            <Dashboard 
                user={user} 
                plan={currentPlan} 
                onStartTask={handleStartTask} 
                onRegenerate={handleRegenerate}
            />
        </div>
      )}

      {view === 'session' && activeTaskId && currentPlan && (
        <StudySession 
          task={currentPlan.tasks.find(t => t.id === activeTaskId)!}
          onComplete={handleSessionComplete}
          onExit={handleExitSession}
        />
      )}
    </div>
  );
};

export default App;