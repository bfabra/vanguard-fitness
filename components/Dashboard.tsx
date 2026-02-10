
import React, { useState, useEffect } from 'react';
import { User, WorkoutSession, Achievement, Exercise, Meal, Permission } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { getFitnessAdvice } from '../geminiService';

interface DashboardProps {
  user: User;
  onLogout: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState<string>('');
  const [advice, setAdvice] = useState<string>('');
  const [loadingAdvice, setLoadingAdvice] = useState(false);

  useEffect(() => {
    if (user.role === 'Admin') setActiveTab('users');
    else if (user.role === 'Trainer') setActiveTab('clients');
    else setActiveTab('overview');
    
    if (user.role === 'Member') fetchAdvice();
  }, [user.role]);

  const fetchAdvice = async () => {
    setLoadingAdvice(true);
    const msg = await getFitnessAdvice(user.role, "Give me a motivational fitness tip for today.");
    setAdvice(msg || '');
    setLoadingAdvice(false);
  };

  return (
    <div className="min-h-screen bg-[#102216] font-display flex flex-col md:flex-row text-white overflow-hidden">
      {/* Global Navigation */}
      <aside className="w-full md:w-64 bg-[#1c271f] border-r border-[#28392e] flex flex-col p-6 sticky top-0 h-auto md:h-screen z-40">
        <div className="flex items-center gap-3 mb-10">
          <div className="bg-primary/20 p-2 rounded-lg">
            <span className="material-symbols-outlined text-primary text-3xl font-bold">bolt</span>
          </div>
          <span className="text-xl font-black tracking-tighter">VANGUARD</span>
        </div>

        <nav className="flex flex-col gap-2 flex-grow">
          {user.role === 'Member' && (
            <>
              <NavButton active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} icon="grid_view" label="Home" />
              <NavButton active={activeTab === 'training'} onClick={() => setActiveTab('training')} icon="fitness_center" label="Routine" />
              <NavButton active={activeTab === 'nutrition'} onClick={() => setActiveTab('nutrition')} icon="restaurant" label="Nutrition" />
            </>
          )}
          {user.role === 'Trainer' && (
            <>
              <NavButton active={activeTab === 'clients'} onClick={() => setActiveTab('clients')} icon="group" label="My Clients" />
              <NavButton active={activeTab === 'training_mgmt'} onClick={() => setActiveTab('training_mgmt')} icon="edit_note" label="Training Split" />
              <NavButton active={activeTab === 'nutrition_editor'} onClick={() => setActiveTab('nutrition_editor')} icon="restaurant" label="Diet Editor" />
            </>
          )}
          {user.role === 'Admin' && (
            <>
              <NavButton active={activeTab === 'users'} onClick={() => setActiveTab('users')} icon="manage_accounts" label="User Lifecycle" />
              <NavButton active={activeTab === 'permissions'} onClick={() => setActiveTab('permissions')} icon="shield_person" label="Role Config" />
            </>
          )}
        </nav>

        <div className="mt-auto pt-6 border-t border-[#28392e]">
          <div className="flex items-center gap-3 mb-6 px-2">
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold border border-primary/30">
              {user.name[0]}
            </div>
            <div className="flex flex-col overflow-hidden">
              <span className="text-sm font-bold truncate">{user.name}</span>
              <span className="text-xs text-[#9db9a6] font-semibold uppercase tracking-widest">{user.role}</span>
            </div>
          </div>
          <button onClick={onLogout} className="w-full flex items-center gap-3 px-3 py-2 text-[#9db9a6] hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors group">
            <span className="material-symbols-outlined text-lg group-hover:rotate-180 transition-transform">logout</span>
            <span className="text-sm font-semibold">Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Viewport */}
      <main className="flex-1 overflow-y-auto">
        {user.role === 'Member' && <MemberMain activeTab={activeTab} advice={advice} loadingAdvice={loadingAdvice} />}
        {user.role === 'Trainer' && <TrainerMain activeTab={activeTab} />}
        {user.role === 'Admin' && <AdminViews activeTab={activeTab} />}
      </main>
    </div>
  );
};

// --- MEMBER VIEWS ---
const MemberMain: React.FC<{activeTab: string; advice: string; loadingAdvice: boolean}> = ({activeTab, advice, loadingAdvice}) => {
  if (activeTab === 'training') return <MemberWorkoutLog />;
  if (activeTab === 'nutrition') return <MemberNutritionView />;
  
  const stats = [
    { day: 'Mon', val: 45 }, { day: 'Tue', val: 60 }, { day: 'Wed', val: 30 },
    { day: 'Thu', val: 90 }, { day: 'Fri', val: 45 }, { day: 'Sat', val: 120 }, { day: 'Sun', val: 0 }
  ];
  return (
    <div className="p-4 md:p-10 space-y-6 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard icon="schedule" value="12.5" unit="hrs" label="Training" color="text-blue-400" />
        <StatCard icon="local_fire_department" value="4.2k" unit="kcal" label="Calories" color="text-orange-400" />
        <StatCard icon="verified" value="92" unit="%" label="Compliance" color="text-primary" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#1c271f] p-6 rounded-xl border border-[#28392e]">
          <h3 className="font-bold mb-6">Weekly Progress</h3>
          <div className="h-64"><ResponsiveContainer width="100%" height="100%"><BarChart data={stats}><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: '#9db9a6', fontSize: 12}} /><Tooltip contentStyle={{backgroundColor:'#1c271f', border:'none'}} /><Bar dataKey="val" fill="#13ec5b" radius={[4,4,0,0]} /></BarChart></ResponsiveContainer></div>
        </div>
        <div className="bg-[#1c271f] p-6 rounded-xl border border-[#28392e] flex flex-col justify-center">
          <div className="flex items-center gap-2 mb-4 text-primary"><span className="material-symbols-outlined">auto_awesome</span><h3 className="font-bold">AI Insight</h3></div>
          {loadingAdvice ? <div className="animate-pulse space-y-2"><div className="h-4 bg-white/5 w-full rounded"></div><div className="h-4 bg-white/5 w-3/4 rounded"></div></div> : <p className="text-sm text-[#9db9a6] leading-relaxed italic">"{advice}"</p>}
        </div>
      </div>
    </div>
  );
};

const MemberWorkoutLog: React.FC = () => {
  return (
    <div className="p-4 md:p-10 max-w-[480px] mx-auto w-full space-y-6 animate-in slide-in-from-bottom-4 duration-500 pb-24">
      {/* Calendar Strip */}
      <div className="bg-white/5 rounded-xl p-2 flex justify-between items-center overflow-x-auto no-scrollbar">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d, i) => (
            <div key={d} className={`flex flex-col items-center justify-center p-3 rounded-lg flex-1 cursor-pointer transition-all ${i === 1 ? 'bg-primary text-background-dark shadow-lg' : 'text-[#9db9a6] hover:text-white'}`}>
               <p className="text-[10px] font-bold uppercase mb-1">{d}</p>
               <div className={`size-2 rounded-full ${i === 1 ? 'bg-background-dark' : 'bg-transparent'}`}></div>
            </div>
          ))}
      </div>

      {/* Progress Circle Card */}
      <div className="bg-[#1c271f] p-8 rounded-2xl border border-[#28392e] flex flex-col items-center text-center shadow-xl">
          <div className="relative size-32 mb-4">
              <svg className="size-full transform -rotate-90">
                  <circle className="text-white/5" cx="64" cy="64" r="58" stroke="currentColor" strokeWidth="8" fill="transparent" />
                  <circle className="text-primary" cx="64" cy="64" r="58" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray="364.4" strokeDashoffset="127.5" strokeLinecap="round" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-black">65%</span>
                  <span className="text-[10px] font-bold text-[#9db9a6] uppercase tracking-widest">Done</span>
              </div>
          </div>
          <h3 className="text-xl font-black">Chest & Triceps Day</h3>
          <p className="text-sm text-[#9db9a6]">4 of 6 exercises completed</p>
      </div>

      {/* Exercise List */}
      <div className="flex items-center justify-between pt-2">
          <h2 className="text-xl font-black uppercase tracking-tight">Today's Exercises</h2>
          <span className="text-[10px] bg-primary/20 text-primary px-3 py-1 rounded font-black tracking-widest">LEGACY PLAN</span>
      </div>

      <div className="space-y-4">
          <ExerciseMobileCard 
            name="Incline Bench Press" 
            sets="4 Sets x 10 Reps" 
            weight="80" 
            image="https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&q=80&w=400" 
            completed 
          />
          <ExerciseMobileCard 
            name="Dumbbell Flyes" 
            sets="3 Sets x 12 Reps" 
            weight="20" 
            image="https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?auto=format&fit=crop&q=80&w=400" 
            active
          />
          <ExerciseMobileCard 
            name="Triceps Pushdown" 
            sets="4 Sets x 15 Reps" 
            weight="--" 
            image="https://images.unsplash.com/photo-1598971639058-fab3c023bf3c?auto=format&fit=crop&q=80&w=400" 
          />
      </div>

      {/* FAB */}
      <div className="fixed bottom-8 left-0 right-0 flex justify-center px-4 pointer-events-none z-50">
          <div className="w-full max-w-[480px] flex justify-end">
              <button className="pointer-events-auto flex items-center gap-3 bg-primary hover:scale-105 text-background-dark font-black px-8 py-4 rounded-2xl shadow-2xl shadow-primary/40 transition-all active:scale-95 group">
                  <span className="uppercase tracking-widest text-sm">Finish Workout</span>
                  <span className="material-symbols-outlined transition-transform group-hover:translate-x-1">rocket_launch</span>
              </button>
          </div>
      </div>
    </div>
  );
};

const ExerciseMobileCard: React.FC<{name: string; sets: string; weight: string; image: string; completed?: boolean; active?: boolean}> = ({name, sets, weight, image, completed, active}) => (
    <div className={`flex flex-col bg-[#1c271f] rounded-2xl border transition-all overflow-hidden ${active ? 'border-primary shadow-lg shadow-primary/10' : 'border-[#28392e]'} ${completed ? 'opacity-60' : ''}`}>
        <div className="flex p-4 gap-4 items-center">
            <div className="size-16 shrink-0 rounded-xl overflow-hidden border border-white/10">
                <img src={image} className="size-full object-cover" />
            </div>
            <div className="flex-1">
                <div className="flex justify-between items-start">
                    <p className="font-black text-base">{name}</p>
                    {completed && <span className="material-symbols-outlined text-primary text-xl">check_circle</span>}
                </div>
                <p className="text-xs text-[#9db9a6] font-bold">{sets}</p>
            </div>
        </div>
        <div className="flex items-center justify-between px-4 pb-4 gap-3">
            <div className="flex-1 flex items-center bg-[#102216] rounded-xl px-3 py-2 border border-white/5">
                <span className={`text-[10px] font-black uppercase mr-2 ${active ? 'text-primary' : 'text-[#9db9a6]'}`}>Weight</span>
                <input className="bg-transparent border-none p-0 text-sm w-full focus:ring-0 font-black text-white" defaultValue={weight === '--' ? '' : weight} placeholder="--" type="number" />
                <span className="text-[10px] font-bold text-[#9db9a6]">KG</span>
            </div>
            <button className="flex items-center justify-center rounded-xl h-9 w-9 bg-white/5 text-[#9db9a6] hover:text-white border border-white/10">
                <span className="material-symbols-outlined text-xl">notes</span>
            </button>
            <button className={`flex items-center gap-2 px-4 py-2 rounded-xl border transition-all ${completed ? 'bg-primary/20 border-primary/40 text-primary' : 'bg-white/10 border-white/10 hover:bg-primary/20 hover:border-primary/40 hover:text-primary group'}`}>
                {!completed && <div className="size-4 rounded-sm border-2 border-[#9db9a6] group-hover:border-primary"></div>}
                <span className="text-[10px] font-black uppercase tracking-widest">{completed ? 'DONE' : 'MARK DONE'}</span>
            </button>
        </div>
    </div>
);

const MemberNutritionView: React.FC = () => {
    const [selectedTab, setSelectedTab] = useState('Lunch');

    return (
        <div className="p-4 md:p-10 max-w-[480px] mx-auto w-full space-y-8 animate-in fade-in duration-500 pb-24">
            <div>
                <h1 className="text-3xl font-black">Daily Nutrition</h1>
                <p className="text-[#9db9a6] text-sm font-bold uppercase tracking-widest">Fuel your body for peak performance</p>
            </div>

            {/* Swipeable Meal Selector */}
            <div className="sticky top-0 bg-[#102216] z-40 -mx-4 px-4 overflow-x-auto no-scrollbar py-2 border-b border-[#28392e]">
                <div className="flex gap-6 whitespace-nowrap">
                    {['Breakfast', 'Snack 1', 'Lunch', 'Snack 2', 'Dinner'].map(tab => (
                        <button 
                          key={tab} 
                          onClick={() => setSelectedTab(tab)}
                          className={`flex flex-col items-center justify-center border-b-[3px] pb-2 transition-all uppercase text-[10px] font-black tracking-widest ${selectedTab === tab ? 'border-primary text-primary' : 'border-transparent text-[#9db9a6] hover:text-white'}`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>
            </div>

            <div className="space-y-6">
                <h2 className="text-xl font-black uppercase tracking-tight">{selectedTab} Options</h2>
                
                <NutritionOptionCard 
                   option="A" 
                   title="Grilled Chicken Salad" 
                   desc="Lean protein and fiber-rich greens with lemon vinaigrette."
                   macros={{kcal: 450, p: 40, c: 15}}
                   recommended
                   image="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=600"
                />

                <NutritionOptionCard 
                   option="B" 
                   title="Quinoa Power Bowl" 
                   desc="Plant-based energy for your afternoon with roasted chickpeas."
                   macros={{kcal: 420, p: 15, c: 55}}
                   image="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&q=80&w=600"
                   accentColor="text-blue-400"
                />

                {/* Trackers */}
                <h3 className="text-lg font-black uppercase tracking-tight pt-4">Daily Trackers</h3>
                
                <div className="flex items-center gap-4 p-4 rounded-2xl bg-blue-400/10 border border-blue-400/20">
                    <div className="size-12 rounded-full bg-blue-400 flex items-center justify-center text-[#102216]">
                        <span className="material-symbols-outlined font-black">water_drop</span>
                    </div>
                    <div className="flex-1">
                        <div className="flex justify-between mb-1">
                            <p className="font-black text-xs uppercase tracking-widest">Hydration</p>
                            <p className="text-[10px] text-blue-400 font-black">1.5L / 2.5L</p>
                        </div>
                        <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                            <div className="bg-blue-400 h-full w-[60%] shadow-[0_0_8px_rgba(96,165,250,0.5)]"></div>
                        </div>
                    </div>
                    <button className="size-8 rounded-full bg-[#1c271f] flex items-center justify-center text-blue-400 shadow-lg border border-blue-400/30 hover:scale-110 transition-transform">
                        <span className="material-symbols-outlined font-black">add</span>
                    </button>
                </div>

                <div className="flex items-center gap-4 p-4 rounded-2xl bg-primary/10 border border-primary/20 cursor-pointer hover:bg-primary/15 transition-all">
                    <div className="size-12 rounded-full bg-primary flex items-center justify-center text-background-dark">
                        <span className="material-symbols-outlined font-black">pill</span>
                    </div>
                    <div className="flex-1">
                        <p className="font-black text-xs uppercase tracking-widest">Supplements</p>
                        <p className="text-[10px] text-[#9db9a6] font-bold">2 pending for today</p>
                    </div>
                    <span className="material-symbols-outlined text-primary">chevron_right</span>
                </div>

                {/* Coach Advice */}
                <div className="p-6 rounded-2xl bg-[#1c271f] border border-[#28392e] shadow-lg relative overflow-hidden group">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="size-10 rounded-full bg-amber-400 flex items-center justify-center text-[#102216]">
                            <span className="material-symbols-outlined font-black">lightbulb</span>
                        </div>
                        <h4 className="font-black text-sm uppercase tracking-widest">Coach's Advice</h4>
                    </div>
                    <p className="text-sm italic text-[#9db9a6] leading-relaxed relative z-10 group-hover:text-white transition-colors">
                        "Focus on high protein intake for lunch today as you have a heavy leg session this evening. Don't forget to hydrate at least 500ml of water with this meal!"
                    </p>
                    <div className="absolute top-0 right-0 w-24 h-24 bg-amber-400/5 blur-3xl rounded-full"></div>
                </div>
            </div>
        </div>
    );
};

const NutritionOptionCard: React.FC<{option: string; title: string; desc: string; macros: any; recommended?: boolean; image: string; accentColor?: string}> = ({option, title, desc, macros, recommended, image, accentColor = 'text-primary'}) => (
    <div className="bg-[#1c271f] rounded-2xl border border-[#28392e] overflow-hidden shadow-2xl transition-all hover:border-primary/30">
        <div className="relative aspect-video overflow-hidden">
            <img src={image} className="size-full object-cover group-hover:scale-105 transition-transform" />
            {recommended && <div className="absolute top-4 right-4 bg-primary text-background-dark px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest shadow-xl">Recommended</div>}
        </div>
        <div className="p-5 flex flex-col gap-4">
            <div className="flex justify-between items-start">
                <div>
                    <p className={`${accentColor} text-[10px] font-black uppercase tracking-widest mb-1`}>Option {option}</p>
                    <h3 className="text-lg font-black">{title}</h3>
                </div>
            </div>
            <p className="text-xs text-[#9db9a6] font-medium leading-relaxed">{desc}</p>
            <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest text-[#9db9a6]">
                <span className="flex items-center gap-1"><span className="material-symbols-outlined text-[16px] text-amber-400">local_fire_department</span> {macros.kcal} kcal</span>
                <span className="flex items-center gap-1"><span className="material-symbols-outlined text-[16px] text-blue-400">fitness_center</span> {macros.p}g Protein</span>
                <span className="flex items-center gap-1"><span className="material-symbols-outlined text-[16px] text-green-400">eco</span> {macros.c}g Carbs</span>
            </div>
            <button className={`w-full py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${recommended ? 'bg-primary text-background-dark shadow-lg shadow-primary/20 hover:brightness-110' : 'border-2 border-primary/20 text-primary hover:bg-primary/10'}`}>
                Select this option
            </button>
        </div>
    </div>
);

// --- TRAINER VIEWS ---
const TrainerMain: React.FC<{activeTab: string}> = ({activeTab}) => {
  if (activeTab === 'training_mgmt') return <TrainerTrainingSplit />;
  if (activeTab === 'nutrition_editor') return <TrainerNutritionEditor />;
  
  const clients = [
    { name: 'Alex Rivera', goal: 'Hypertrophy', status: 'Active', compliance: 92 },
    { name: 'Sarah Chen', goal: 'Fat Loss', status: 'Active', compliance: 85 },
    { name: 'David Miller', goal: 'Powerlifting', status: 'Inactive', compliance: 40 },
  ];
  return (
    <div className="p-4 md:p-10 space-y-8 animate-in fade-in duration-500">
      <div className="bg-[#1c271f] rounded-xl border border-[#28392e] overflow-hidden">
        <div className="p-6 border-b border-[#28392e] flex justify-between items-center">
          <h3 className="font-bold">Active Client Directory</h3>
          <button className="bg-primary text-[#102216] text-xs font-bold px-4 py-2 rounded-lg">+ New Client</button>
        </div>
        <table className="w-full text-left">
          <thead className="bg-[#102216] text-[10px] font-bold text-[#9db9a6] uppercase">
            <tr><th className="p-4">Name</th><th className="p-4">Goal</th><th className="p-4">Compliance</th><th className="p-4 text-right">Actions</th></tr>
          </thead>
          <tbody className="divide-y divide-[#28392e]">
            {clients.map(c => <ClientRow key={c.name} name={c.name} goal={c.goal} compliance={c.compliance} />)}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const TrainerTrainingSplit: React.FC = () => {
    return (
        <div className="p-4 md:p-10 space-y-8 animate-in slide-in-from-right-4 duration-500 max-w-7xl mx-auto">
            <div className="flex flex-wrap justify-between items-end gap-4">
                <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2 text-primary uppercase font-black text-[10px] tracking-widest"><span className="material-symbols-outlined text-sm">arrow_back</span>Back to Clients</div>
                    <h2 className="text-4xl font-black">Weekly Training Management</h2>
                    <p className="text-[#9db9a6]">Editing 6-day hypertrophy split for <span className="text-primary font-bold">Alex Rivera</span></p>
                </div>
                <div className="flex gap-3">
                    <button className="px-6 py-2 bg-[#28392e] border border-[#3b5443] rounded-lg text-sm font-bold">Download PDF</button>
                    <button className="px-6 py-2 bg-primary text-[#102216] rounded-lg text-sm font-black shadow-lg shadow-primary/20 flex items-center gap-2"><span className="material-symbols-outlined">add</span>Add Exercise</button>
                </div>
            </div>

            <div className="flex border-b border-[#28392e] overflow-x-auto min-w-max pb-4">
                {['Day 1: Chest', 'Day 2: Back', 'Day 3: Legs', 'Day 4: Shoulders', 'Day 5: Arms', 'Day 6: Cardio'].map((d, i) => (
                    <button key={d} className={`px-6 py-3 font-black text-sm tracking-widest border-b-2 transition-all ${i === 0 ? 'border-primary text-primary' : 'border-transparent text-[#9db9a6] hover:text-white'}`}>{d}</button>
                ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <TrainerExerciseCard name="Barbell Bench Press" type="Primary" sets="4" reps="10-12" rest="90s" image="https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&q=80&w=400" />
                <TrainerExerciseCard name="Incline DB Fly" type="Accessory" sets="3" reps="15" rest="60s" image="https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?auto=format&fit=crop&q=80&w=400" />
                <TrainerExerciseCard name="Cable Crossover" type="Finisher" sets="3" reps="20" rest="45s" image="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&q=80&w=400" />
                
                <div className="flex flex-col items-center justify-center gap-4 p-8 rounded-2xl border-2 border-dashed border-[#28392e] hover:border-primary/50 hover:bg-primary/5 transition-all group min-h-[300px] cursor-pointer">
                    <div className="size-12 rounded-full bg-[#28392e] flex items-center justify-center group-hover:bg-primary/20 group-hover:scale-110 transition-all text-white group-hover:text-primary"><span className="material-symbols-outlined">add</span></div>
                    <div className="text-center"><p className="font-black">Add New Exercise</p><p className="text-xs text-[#9db9a6]">Include another movement to this day</p></div>
                </div>
            </div>
        </div>
    );
};

const TrainerExerciseCard: React.FC<{name: string; type: string; sets: string; reps: string; rest: string; image: string}> = ({name, type, sets, reps, rest, image}) => (
    <div className="bg-[#1c271f] p-4 rounded-2xl border border-[#28392e] group hover:border-primary/50 transition-all flex flex-col gap-4">
        <div className="relative rounded-xl overflow-hidden aspect-video">
            <img src={image} className="size-full object-cover group-hover:scale-110 transition-transform duration-500" />
            <div className="absolute top-3 right-3 bg-black/80 backdrop-blur px-3 py-1 rounded text-[10px] font-black uppercase text-primary border border-primary/20">{type}</div>
        </div>
        <div className="flex justify-between items-start">
            <h4 className="text-lg font-black">{name}</h4>
            <span className="material-symbols-outlined text-[#9db9a6] hover:text-white cursor-pointer">more_vert</span>
        </div>
        <div className="flex gap-6">
            <div><p className="text-[10px] font-black text-[#9db9a6] uppercase tracking-tighter">Sets</p><p className="text-xl font-black text-primary">{sets}</p></div>
            <div><p className="text-[10px] font-black text-[#9db9a6] uppercase tracking-tighter">Reps</p><p className="text-xl font-black">{reps}</p></div>
            <div><p className="text-[10px] font-black text-[#9db9a6] uppercase tracking-tighter">Rest</p><p className="text-xl font-black">{rest}</p></div>
        </div>
        <button className="w-full py-2 bg-[#28392e] text-white font-bold rounded-lg hover:bg-primary hover:text-[#102216] transition-all text-sm">View Details</button>
    </div>
);

const TrainerNutritionEditor: React.FC = () => {
    return (
        <div className="p-4 md:p-10 space-y-12 animate-in slide-in-from-right-4 duration-500 max-w-5xl mx-auto">
            <div className="flex flex-wrap gap-2 mb-4">
                <span className="text-primary text-xs font-bold uppercase tracking-widest cursor-pointer hover:underline">Clients</span>
                <span className="text-[#9db9a6] text-xs">/</span>
                <span className="text-primary text-xs font-bold uppercase tracking-widest cursor-pointer hover:underline">John Doe</span>
                <span className="text-[#9db9a6] text-xs">/</span>
                <span className="text-white text-xs font-black uppercase tracking-widest">Edit Nutrition Plan</span>
            </div>

            <div className="flex flex-col gap-1">
                <h2 className="text-4xl font-black">Nutrition Plan Editor</h2>
                <p className="text-[#9db9a6] text-sm uppercase tracking-widest font-black">Building custom daily structure for <span className="text-primary">John Doe</span></p>
            </div>

            {['Breakfast', 'Lunch', 'Afternoon Snack', 'Dinner', 'Evening Snack'].map(meal => (
                <section key={meal} className="border-l-4 border-primary pl-6 space-y-6">
                    <h2 className="text-2xl font-black uppercase tracking-widest flex items-center gap-3">
                        <span className="material-symbols-outlined text-primary">{meal.includes('Breakfast') ? 'wb_sunny' : meal.includes('Lunch') ? 'restaurant' : meal.includes('Dinner') ? 'dinner_dining' : 'nights_stay'}</span>
                        {meal}
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <EditorMealOption number="01" />
                        <EditorMealOption number="02" />
                    </div>
                </section>
            ))}

            <div className="p-8 bg-[#1c271f] rounded-2xl border border-[#28392e] space-y-8">
                <h3 className="text-xl font-black flex items-center gap-3"><span className="material-symbols-outlined text-primary">assignment</span>Plan Summary & Recommendations</h3>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <EditorTextArea label="General Recommendations" placeholder="e.g. Focus on slow-digesting carbs..." />
                    <EditorTextArea label="Hydration Goals" placeholder="e.g. 3-4 liters daily..." />
                    <EditorTextArea label="Supplementation Details" placeholder="e.g. Whey isolate post-workout..." />
                </div>
            </div>

            <div className="flex justify-end gap-4 pb-20">
                <button className="px-8 py-3 border border-[#28392e] rounded-xl font-bold hover:bg-white/5 transition-colors uppercase text-[10px] tracking-widest">Discard Draft</button>
                <button className="px-10 py-3 bg-primary text-background-dark font-black rounded-xl shadow-xl shadow-primary/20 flex items-center gap-2 uppercase text-[10px] tracking-widest">
                    <span className="material-symbols-outlined">save</span>
                    Finalize & Send to Client
                </button>
            </div>
        </div>
    );
};

const EditorMealOption: React.FC<{number: string}> = ({number}) => (
    <div className="bg-[#1c271f] p-6 rounded-2xl border border-[#28392e] space-y-4">
        <p className="text-[10px] font-black text-primary uppercase flex items-center gap-2"><span className="size-2 rounded-full bg-primary"></span>Option {number}</p>
        <input className="w-full bg-[#102216] border-none rounded-xl p-4 text-sm focus:ring-1 focus:ring-primary" placeholder="Food item (e.g. Scrambled Eggs)" />
        <div className="grid grid-cols-2 gap-4">
            <input className="bg-[#102216] border-none rounded-xl p-4 text-sm focus:ring-1 focus:ring-primary" placeholder="Quantity (g/oz)" />
            <input className="bg-[#102216] border-none rounded-xl p-4 text-sm focus:ring-1 focus:ring-primary" placeholder="Calories" />
        </div>
        <textarea className="w-full bg-[#102216] border-none rounded-xl p-4 text-sm resize-none focus:ring-1 focus:ring-primary" placeholder="Nutritional notes..." rows={2}></textarea>
    </div>
);

const EditorTextArea: React.FC<{label: string; placeholder: string}> = ({label, placeholder}) => (
    <div className="space-y-2">
        <label className="text-[10px] font-black uppercase text-primary tracking-widest">{label}</label>
        <textarea className="w-full bg-[#102216] border-none rounded-xl p-4 text-sm resize-none focus:ring-1 focus:ring-primary" placeholder={placeholder} rows={5}></textarea>
    </div>
);

// --- ADMIN VIEWS ---
const AdminViews: React.FC<{activeTab: string}> = ({activeTab}) => {
  if (activeTab === 'users') return (
    <div className="p-4 md:p-10 space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#1c271f] p-8 rounded-2xl border border-[#28392e]"><p className="text-xs text-[#9db9a6] font-black mb-2 uppercase tracking-widest">TOTAL REGISTERED</p><h3 className="text-5xl font-black">1,240</h3></div>
        <div className="bg-[#1c271f] p-8 rounded-2xl border border-[#28392e]"><p className="text-xs text-[#9db9a6] font-black mb-2 uppercase tracking-widest">TRAINER:MEMBER</p><h3 className="text-5xl font-black">1:25</h3></div>
        <div className="bg-[#1c271f] p-8 rounded-2xl border border-[#28392e]"><p className="text-xs text-[#9db9a6] font-black mb-2 uppercase tracking-widest">ACTIVE SESSIONS</p><h3 className="text-5xl font-black text-primary">184</h3></div>
      </div>
      <div className="bg-[#1c271f] rounded-2xl border border-[#28392e] overflow-hidden shadow-2xl">
        <table className="w-full text-left">
          <thead className="bg-[#102216] text-[10px] font-black text-[#9db9a6] uppercase tracking-widest">
            <tr><th className="p-6">User Details</th><th className="p-6">Role</th><th className="p-6">Status</th><th className="p-6 text-right">Actions</th></tr>
          </thead>
          <tbody className="divide-y divide-[#28392e]">
            <UserRow name="Marcus Johnson" email="marcus@vanguard.com" role="Admin" status="Active" />
            <UserRow name="Elena Rodriguez" email="elena@vanguard.com" role="Member" status="Active" />
            <UserRow name="David Miller" email="david@vanguard.com" role="Member" status="Inactive" />
          </tbody>
        </table>
      </div>
    </div>
  );

  if (activeTab === 'permissions') return (
    <div className="p-4 md:p-10 max-w-3xl space-y-6 animate-in slide-in-from-right-4 duration-500">
      <div className="bg-[#1c271f] p-8 rounded-2xl border border-[#28392e]">
        <h3 className="text-xl font-black uppercase text-primary mb-8 tracking-widest">Global Role Permissions</h3>
        <PermissionToggle label="Create Users" desc="Allow role to register new profile accounts." enabled />
        <PermissionToggle label="Delete Members" desc="Permit permanent deletion of user data records." />
        <PermissionToggle label="Edit Workouts" desc="Modify master exercise definitions and sets." enabled />
        <PermissionToggle label="Export Financials" desc="Generate revenue reports and PDF invoices." />
      </div>
    </div>
  );
  return null;
};

// --- GLOBAL REUSABLE COMPONENTS ---

const NavButton: React.FC<{active: boolean; onClick: () => void; icon: string; label: string}> = ({active, onClick, icon, label}) => (
  <button onClick={onClick} className={`flex items-center gap-3 px-3 py-3 rounded-xl transition-all group ${active ? 'bg-primary text-[#102216] font-bold shadow-lg shadow-primary/20' : 'text-[#9db9a6] hover:bg-[#28392e] hover:text-white'}`}>
    <span className={`material-symbols-outlined text-xl ${active ? 'fill-1' : ''}`}>{icon}</span>
    <span className="text-sm font-semibold">{label}</span>
  </button>
);

const StatCard: React.FC<{icon: string; value: string; unit: string; label: string; color: string}> = ({icon, value, unit, label, color}) => (
  <div className="bg-[#1c271f] p-6 rounded-2xl border border-[#28392e] hover:border-primary/50 transition-all cursor-default group">
    <span className={`material-symbols-outlined text-4xl mb-6 ${color} group-hover:scale-110 transition-transform`}>{icon}</span>
    <div className="flex items-baseline gap-1"><span className="text-3xl font-black">{value}</span><span className="text-xs text-[#9db9a6] font-bold">{unit}</span></div>
    <p className="text-xs text-[#9db9a6] mt-1 font-bold">{label}</p>
  </div>
);

const ClientRow: React.FC<{name: string; goal: string; compliance: number}> = ({name, goal, compliance}) => (
  <tr className="hover:bg-white/5 transition-colors">
    <td className="p-6 font-bold text-base">{name}</td>
    <td className="p-6 text-sm text-[#9db9a6]">{goal}</td>
    <td className="p-6"><div className="w-32 bg-[#28392e] h-2 rounded-full overflow-hidden shadow-inner"><div className="bg-primary h-full" style={{width: `${compliance}%`}}></div></div><p className="text-[10px] font-black mt-1 text-primary">{compliance}% COMPLIANCE</p></td>
    <td className="p-6 text-right"><button className="text-primary text-xs font-black uppercase tracking-widest hover:underline px-4 py-2 bg-primary/10 rounded-lg">Manage Split</button></td>
  </tr>
);

const UserRow: React.FC<{name: string; email: string; role: string; status: string}> = ({name, email, role, status}) => (
  <tr className="hover:bg-white/5 transition-colors">
    <td className="p-6"><div><p className="font-bold text-base">{name}</p><p className="text-xs text-[#9db9a6] font-medium">{email}</p></div></td>
    <td className="p-6"><span className="px-3 py-1 bg-[#28392e] rounded-lg text-[10px] font-black uppercase tracking-widest">{role}</span></td>
    <td className="p-6"><div className="flex items-center gap-2"><div className={`size-2.5 rounded-full ${status === 'Active' ? 'bg-primary' : 'bg-red-500'} shadow-[0_0_8px] ${status === 'Active' ? 'shadow-primary' : 'shadow-red-500'}`}></div><span className="text-sm font-bold">{status}</span></div></td>
    <td className="p-6 text-right"><button className="material-symbols-outlined text-[#9db9a6] hover:text-white transition-colors">more_vert</button></td>
  </tr>
);

const PermissionToggle: React.FC<{label: string; desc: string; enabled?: boolean}> = ({label, desc, enabled}) => (
  <div className="flex items-center justify-between p-6 bg-[#102216] rounded-2xl border border-[#28392e] mb-4 hover:border-primary/30 transition-all cursor-pointer">
    <div><p className="font-black text-base uppercase tracking-tight">{label}</p><p className="text-xs text-[#9db9a6] mt-1">{desc}</p></div>
    <div className={`w-14 h-7 rounded-full p-1 transition-all ${enabled ? 'bg-primary shadow-[0_0_12px_rgba(19,236,91,0.3)]' : 'bg-[#28392e]'}`}><div className={`size-5 bg-white rounded-full transition-transform duration-300 ${enabled ? 'translate-x-7' : ''} shadow-lg`}></div></div>
  </div>
);

export default Dashboard;
