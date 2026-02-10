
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
    const msg = await getFitnessAdvice(user.role, "Give me a daily motivational tip.");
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
              <NavButton active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} icon="grid_view" label="Dashboard" />
              <NavButton active={activeTab === 'training'} onClick={() => setActiveTab('training')} icon="fitness_center" label="Workout Log" />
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
  
  // Default Overview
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
    <div className="flex h-full animate-in slide-in-from-right-4 duration-500">
      {/* Side Schedule */}
      <aside className="w-72 hidden lg:flex flex-col border-r border-[#28392e] bg-[#1c271f]/50 p-6 gap-6 sticky top-0 h-screen overflow-y-auto">
        <div>
          <h1 className="text-lg font-bold">Weekly Schedule</h1>
          <p className="text-xs text-[#9db9a6] uppercase font-bold tracking-widest">6-day rotation cycle</p>
        </div>
        <nav className="flex flex-col gap-2">
            <ScheduleItem day="Mon" label="Upper Body" icon="fitness_center" />
            <ScheduleItem day="Tue" label="Lower Body" icon="fitness_center" />
            <ScheduleItem day="Wed" label="Rest" icon="coffee" />
            <ScheduleItem day="Thu" label="Pull Day" icon="fitness_center" active />
            <ScheduleItem day="Fri" label="Push Day" icon="fitness_center" />
            <ScheduleItem day="Sat" label="Cardio" icon="directions_run" />
        </nav>
      </aside>

      {/* Main Table Content */}
      <div className="flex-1 p-4 md:p-10 overflow-y-auto space-y-8">
        <div className="bg-[#1c271f] p-8 rounded-2xl border border-[#28392e]">
          <div className="flex flex-wrap justify-between items-start gap-4 mb-8">
            <div className="flex flex-col gap-1">
              <h2 className="text-3xl font-black">Thursday Workout: Pull Day</h2>
              <p className="text-[#9db9a6]">Targeting back, biceps, and rear delts. 6 exercises scheduled.</p>
            </div>
            <div className="flex gap-3">
              <button className="flex items-center justify-center rounded-lg h-10 px-4 bg-[#28392e] text-white text-sm font-bold border border-[#3b5443] hover:bg-[#344b3d] transition-all"><span className="material-symbols-outlined mr-2">history</span>History</button>
              <button className="flex items-center justify-center rounded-lg h-10 px-4 bg-primary text-background-dark text-sm font-bold shadow-lg shadow-primary/20"><span className="material-symbols-outlined mr-2">save</span>Finish Workout</button>
            </div>
          </div>

          <div className="flex flex-col gap-4">
             <div className="flex justify-between items-center mb-2">
               <div className="flex items-center gap-2"><span className="material-symbols-outlined text-primary">check_circle</span><p className="font-bold text-sm">Daily Completion</p></div>
               <span className="text-primary text-xs font-black bg-primary/10 px-3 py-1 rounded">2 / 6 Exercises</span>
             </div>
             <div className="h-2 w-full bg-[#28392e] rounded-full overflow-hidden"><div className="h-full bg-primary w-[33%]"></div></div>
             <p className="text-[#9db9a6] text-xs italic">Great start! You're 33% through today's session.</p>
          </div>
        </div>

        <div className="bg-[#1c271f] rounded-2xl border border-[#28392e] overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-[#102216]/50 border-b border-[#28392e]">
                <tr className="text-[10px] font-black uppercase tracking-widest text-[#9db9a6]">
                  <th className="px-6 py-4">Exercise</th>
                  <th className="px-6 py-4 text-center">Weight (kg)</th>
                  <th className="px-6 py-4">Comments</th>
                  <th className="px-6 py-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#28392e]">
                <WorkoutTableRow name="Pull-ups" detail="3 sets x Max Reps" weight="BW" notes="Focused on slow eccentrics today." completed />
                <WorkoutTableRow name="Lat Pulldowns" detail="4 sets x 10-12 reps" weight="65" notes="Slightly heavier than last week." completed />
                <WorkoutTableRow name="Seated Cable Rows" detail="3 sets x 12 reps" weight="50" />
                <WorkoutTableRow name="Face Pulls" detail="4 sets x 15 reps" weight="20" />
                <WorkoutTableRow name="Incline DB Curls" detail="3 sets x 10 reps" weight="15" />
                <WorkoutTableRow name="Hammer Curls" detail="3 sets x 12 reps" weight="12" />
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

const ScheduleItem: React.FC<{day: string; label: string; icon: string; active?: boolean}> = ({day, label, icon, active}) => (
    <div className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all border ${active ? 'bg-primary/10 border-primary/40 text-primary' : 'hover:bg-[#28392e] border-transparent text-[#9db9a6]'}`}>
        <span className="material-symbols-outlined">{icon}</span>
        <div className="flex-1"><p className="text-xs font-black uppercase tracking-tighter">{day}: {label}</p></div>
        {active && <span className="size-2 rounded-full bg-primary animate-pulse"></span>}
    </div>
);

const WorkoutTableRow: React.FC<{name: string; detail: string; weight: string; notes?: string; completed?: boolean}> = ({name, detail, weight, notes, completed}) => (
    <tr className={`transition-colors ${completed ? 'bg-primary/5' : 'hover:bg-white/5'}`}>
        <td className="px-6 py-6"><p className="font-bold text-base">{name}</p><p className="text-xs text-[#9db9a6]">{detail}</p></td>
        <td className="px-6 py-6 text-center"><input className="w-24 bg-[#102216] border-none rounded-lg text-center text-sm font-bold text-white py-2" defaultValue={weight} /></td>
        <td className="px-6 py-6"><textarea className="w-full bg-transparent border-b border-[#28392e] text-sm text-[#9db9a6] resize-none focus:border-primary transition-all outline-none" placeholder="Add note..." rows={1} defaultValue={notes} /></td>
        <td className="px-6 py-6 text-center">
            <div className={`size-8 mx-auto rounded-lg flex items-center justify-center border-2 transition-all cursor-pointer ${completed ? 'bg-primary border-primary text-[#102216]' : 'border-[#28392e] text-[#9db9a6] hover:border-primary'}`}>
                <span className="material-symbols-outlined text-xl">{completed ? 'check_circle' : 'circle'}</span>
            </div>
        </td>
    </tr>
);

const MemberNutritionView: React.FC = () => {
    return (
        <div className="p-4 md:p-10 space-y-8 animate-in fade-in duration-500 max-w-5xl mx-auto">
            <div className="flex flex-wrap justify-between items-end gap-4 mb-4">
                <div className="flex flex-col gap-1">
                    <h2 className="text-4xl font-black">Daily Nutrition Plan</h2>
                    <p className="text-[#9db9a6] text-lg">Personalized macronutrient targets: 2,800 kcal</p>
                </div>
            </div>

            <div className="flex gap-4 border-b border-[#28392e] pb-4 overflow-x-auto">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => (
                    <button key={d} className={`px-4 py-2 font-black uppercase text-sm tracking-widest border-b-2 transition-all ${d === 'Mon' ? 'border-primary text-primary' : 'border-transparent text-[#9db9a6]'}`}>{d}</button>
                ))}
            </div>

            <div className="grid grid-cols-1 gap-6">
                <MealCard name="Breakfast" time="07:00 AM - 08:30 AM" kcals={550} macros="P: 35g | C: 60g | F: 15g" options={["Greek Yogurt Protein Bowl", "Egg White & Spinach Omelet"]} />
                <MealCard name="Lunch" time="01:00 PM - 02:30 PM" kcals={750} macros="P: 45g | C: 85g | F: 20g" options={["Grilled Chicken & Sweet Potato", "Lean Beef Rice Bowl"]} />
            </div>
        </div>
    );
};

// --- TRAINER VIEWS ---
const TrainerMain: React.FC<{activeTab: string}> = ({activeTab}) => {
  if (activeTab === 'training_mgmt') return <TrainerTrainingSplit />;
  if (activeTab === 'nutrition_editor') return <TrainerNutritionEditor />;
  
  // Default Clients List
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

            <div className="p-6 rounded-2xl bg-gradient-to-r from-primary/10 to-transparent border border-primary/20 flex flex-wrap items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                    <div className="size-12 rounded-full bg-primary/20 flex items-center justify-center text-primary"><span className="material-symbols-outlined">trending_up</span></div>
                    <div><p className="font-bold">Current Volume Status</p><p className="text-xs text-[#9db9a6]">Alex is currently at 110% of last week's volume</p></div>
                </div>
                <div className="flex gap-8">
                    <Metric label="Est. Duration" value="75 min" />
                    <Metric label="Calories" value="420 kcal" />
                    <Metric label="Difficulty" value="3/4" dots />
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

const Metric: React.FC<{label: string; value: string; dots?: boolean}> = ({label, value, dots}) => (
    <div className="text-center">
        <p className="text-[10px] font-black text-[#9db9a6] uppercase tracking-widest mb-1">{label}</p>
        {dots ? (
            <div className="flex gap-1 justify-center mt-2">
                {[1,2,3,4].map(i => <div key={i} className={`h-1.5 w-4 rounded-full ${i <= 3 ? 'bg-primary' : 'bg-primary/20'}`}></div>)}
            </div>
        ) : <p className="text-xl font-black">{value}</p>}
    </div>
);

const TrainerNutritionEditor: React.FC = () => {
    return (
        <div className="p-4 md:p-10 space-y-12 animate-in slide-in-from-right-4 duration-500 max-w-5xl mx-auto">
            <div className="flex flex-col gap-1">
                <h2 className="text-4xl font-black">Nutrition Plan Editor</h2>
                <p className="text-[#9db9a6]">Building custom daily structure for <span className="text-primary font-bold">John Doe</span></p>
            </div>

            <section className="border-l-4 border-primary pl-6 space-y-6">
                <h2 className="text-2xl font-black uppercase tracking-widest flex items-center gap-3"><span className="material-symbols-outlined text-primary">wb_sunny</span>Breakfast</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <EditorMealOption number="01" />
                    <EditorMealOption number="02" />
                </div>
            </section>

            <section className="border-l-4 border-primary pl-6 space-y-6">
                <h2 className="text-2xl font-black uppercase tracking-widest flex items-center gap-3"><span className="material-symbols-outlined text-primary">restaurant</span>Lunch</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <EditorMealOption number="01" />
                    <EditorMealOption number="02" />
                </div>
            </section>

            <div className="p-8 bg-[#1c271f] rounded-2xl border border-[#28392e] space-y-8">
                <h3 className="text-xl font-black flex items-center gap-3"><span className="material-symbols-outlined text-primary">assignment</span>Plan Summary & Recommendations</h3>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <EditorTextArea label="General Recommendations" placeholder="e.g. Focus on slow-digesting carbs..." />
                    <EditorTextArea label="Hydration Goals" placeholder="e.g. 3-4 liters daily..." />
                    <EditorTextArea label="Supplementation Details" placeholder="e.g. Whey isolate post-workout..." />
                </div>
            </div>

            <div className="flex justify-end gap-4 pb-20">
                <button className="px-8 py-3 border border-[#28392e] rounded-xl font-bold hover:bg-white/5 transition-colors">Discard Draft</button>
                <button className="px-10 py-3 bg-primary text-[#102216] font-black rounded-xl shadow-xl shadow-primary/20 flex items-center gap-2"><span className="material-symbols-outlined">save</span>Finalize & Send to Client</button>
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

// --- ADMIN VIEWS (Keep minimal for brevity unless asked) ---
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

const MealCard: React.FC<{name: string; time: string; kcals: number; macros: string; options: string[]}> = ({name, time, kcals, macros, options}) => (
  <div className="bg-[#1c271f] rounded-2xl border border-[#28392e] overflow-hidden shadow-lg">
    <div className="p-5 bg-[#28392e] flex justify-between items-center border-b border-[#3b5443]"><h4 className="font-black text-sm uppercase tracking-widest">{name}</h4><span className="text-[10px] text-[#9db9a6] font-black uppercase tracking-widest">{time}</span></div>
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center"><span className="text-primary font-black text-lg">{kcals} kcal</span><span className="text-[10px] text-[#9db9a6] font-bold uppercase tracking-widest">{macros}</span></div>
      <div className="space-y-3">
        {options.map((opt, i) => <div key={i} className="text-xs text-[#9db9a6] bg-[#102216] p-4 rounded-xl border-l-4 border-primary shadow-inner font-bold">Option {i+1}: {opt}</div>)}
      </div>
    </div>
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
