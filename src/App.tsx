/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  BookOpen, 
  Mic2, 
  GraduationCap, 
  LayoutDashboard, 
  MessageSquare, 
  Video, 
  PenTool, 
  Search, 
  Users,
  ChevronRight,
  ExternalLink,
  Linkedin,
  Camera,
  Share2,
  BarChart3,
  Globe,
  Instagram,
  Youtube,
  Type,
  Plus,
  Trash2,
  Settings,
  X,
  Save,
  Menu
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";
import Markdown from 'react-markdown';
import { cn } from './lib/utils';

// --- Types ---
interface Course {
  id: string;
  name: string;
  code: string;
  credits: number;
  grade?: string;
  status: 'ongoing' | 'completed' | 'planned';
}

interface UserProfile {
  name: string;
  gpa: number;
  semester: number;
  avatarSeed: string;
}

interface Message {
  role: 'user' | 'model';
  text: string;
}

// --- Constants ---
const DEFAULT_COURSES: Course[] = [
  { id: '1', name: 'Pengantar Ilmu Komunikasi', code: 'IK101', credits: 3, status: 'completed', grade: 'A' },
  { id: '2', name: 'Teori Komunikasi', code: 'IK202', credits: 3, status: 'ongoing' },
  { id: '3', name: 'Public Relations', code: 'IK303', credits: 3, status: 'ongoing' },
];

const QUICK_LINKS = [
  { name: 'Canva', url: 'https://canva.com', icon: PenTool },
  { name: 'Behance', url: 'https://behance.net', icon: Camera },
  { name: 'LinkedIn', url: 'https://linkedin.com', icon: Linkedin },
  { name: 'PR Newswire', url: 'https://prnewswire.com', icon: Globe },
];

// --- Components ---

const ErrorFallback = ({ error }: { error: Error }) => (
  <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 text-center">
    <div className="bg-white p-8 rounded-3xl shadow-xl max-w-sm border border-rose-100">
      <div className="w-16 h-16 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-4">
        <X size={32} />
      </div>
      <h2 className="text-xl font-bold text-slate-800 mb-2">Waduh, ada masalah!</h2>
      <p className="text-sm text-slate-500 mb-6">{error.message}</p>
      <button 
        onClick={() => window.location.reload()}
        className="w-full bg-rose-600 text-white py-3 rounded-xl font-bold hover:bg-rose-700 transition-all"
      >
        Coba Refresh
      </button>
    </div>
  </div>
);

const SidebarItem = ({ icon: Icon, label, active, onClick }: { icon: any, label: string, active: boolean, onClick: () => void }) => (
  <button
    onClick={onClick}
    className={cn(
      "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
      active 
        ? "bg-rose-600 text-white shadow-lg shadow-rose-200" 
        : "text-slate-500 hover:bg-rose-50 hover:text-rose-600"
    )}
  >
    <Icon size={20} className={cn("transition-transform group-hover:scale-110", active ? "text-white" : "text-slate-400 group-hover:text-rose-600")} />
    <span className="font-medium">{label}</span>
  </button>
);

const MobileNavItem = ({ icon: Icon, label, active, onClick }: { icon: any, label: string, active: boolean, onClick: () => void }) => (
  <button
    onClick={onClick}
    className={cn(
      "flex flex-col items-center justify-center gap-1 flex-1 py-2 transition-colors",
      active ? "text-rose-600" : "text-slate-400"
    )}
  >
    <Icon size={20} />
    <span className="text-[10px] font-bold uppercase tracking-tight">{label}</span>
  </button>
);

const CampaignPlanner = () => {
  const [channels, setChannels] = useState([
    { name: 'Instagram', budget: 40, reach: 5000, icon: Instagram },
    { name: 'YouTube', budget: 30, reach: 3000, icon: Youtube },
    { name: 'TikTok', budget: 20, reach: 8000, icon: Share2 },
    { name: 'Twitter/X', budget: 10, reach: 2000, icon: Type },
  ]);

  const updateBudget = (index: number, val: number) => {
    const newChannels = [...channels];
    newChannels[index].budget = val;
    newChannels[index].reach = val * (index === 2 ? 400 : 125); 
    setChannels(newChannels);
  };

  const totalReach = channels.reduce((acc, curr) => acc + curr.reach, 0);

  return (
    <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-slate-100">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <BarChart3 className="text-rose-600" size={20} />
          Media Campaign Planner
        </h3>
        <div className="text-right">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Est. Total Reach</p>
          <p className="text-xl font-black text-rose-600">{totalReach.toLocaleString()}</p>
        </div>
      </div>
      
      <div className="space-y-6">
        {channels.map((channel, idx) => (
          <div key={channel.name} className="space-y-2">
            <div className="flex justify-between text-sm">
              <div className="flex items-center gap-2 font-bold text-slate-700">
                <channel.icon size={16} className="text-slate-400" />
                {channel.name}
              </div>
              <span className="text-slate-500 font-medium">{channel.budget}% Budget</span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="100" 
              value={channel.budget}
              onChange={(e) => updateBudget(idx, parseInt(e.target.value))}
              className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-rose-600"
            />
          </div>
        ))}
      </div>
    </div>
  );
};

const AITutor = () => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: 'Halo! Saya AI Tutor Ilmu Komunikasi. Ada teori atau strategi komunikasi yang mau dibahas? Misal: Agenda Setting, Krisis PR, atau Teknik Copywriting.' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);

    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
        throw new Error("API Key belum dikonfigurasi. Silakan cek pengaturan.");
      }
      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: userMsg,
        config: {
          systemInstruction: "You are a helpful Communication Science expert. Explain theories, PR strategies, and media concepts clearly. Use Indonesian as the primary language but keep technical terms in English where appropriate. Use Markdown for formatting and bold text.",
        }
      });

      setMessages(prev => [...prev, { role: 'model', text: response.text || "Maaf, saya tidak bisa menjawab itu." }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'model', text: "Terjadi kesalahan koneksi. Coba lagi nanti." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 flex flex-col h-[400px] sm:h-[500px]">
      <div className="p-4 border-b border-slate-100 flex items-center gap-2">
        <div className="w-8 h-8 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center">
          <Mic2 size={18} />
        </div>
        <div>
          <h3 className="font-bold text-slate-800">Comm AI Expert</h3>
          <p className="text-xs text-slate-500">Powered by Gemini</p>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-slate-200">
        {messages.map((msg, idx) => (
          <div key={idx} className={cn("flex", msg.role === 'user' ? "justify-end" : "justify-start")}>
            <div className={cn(
              "max-w-[85%] p-3 rounded-2xl text-sm",
              msg.role === 'user' 
                ? "bg-rose-600 text-white rounded-tr-none" 
                : "bg-slate-100 text-slate-800 rounded-tl-none"
            )}>
              <div className="prose prose-sm prose-slate max-w-none prose-p:leading-relaxed prose-pre:bg-slate-800 prose-pre:text-rose-300">
                <Markdown>{msg.text}</Markdown>
              </div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-slate-100 p-3 rounded-2xl rounded-tl-none flex gap-1">
              <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" />
              <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]" />
              <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]" />
            </div>
          </div>
        )}
      </div>

      <div className="p-4 border-t border-slate-100">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Tanya soal PR, Jurnalistik..."
            className="flex-1 bg-slate-50 border-none rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-rose-500 outline-none"
          />
          <button 
            onClick={handleSend}
            disabled={loading}
            className="bg-rose-600 text-white p-2 rounded-xl hover:bg-rose-700 transition-colors disabled:opacity-50"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const [error, setError] = useState<Error | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [courses, setCourses] = useState<Course[]>([]);
  const [profile, setProfile] = useState<UserProfile>({
    name: 'Mahasiswa Ikom',
    gpa: 3.5,
    semester: 1,
    avatarSeed: 'Sarah'
  });
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [newCourse, setNewCourse] = useState({ name: '', code: '', credits: 3, status: 'ongoing' as const });

  // Error Boundary Effect
  useEffect(() => {
    const handleError = (e: ErrorEvent) => {
      console.error("App Error:", e.error);
      setError(e.error);
    };
    window.addEventListener('error', handleError);
    return () => window.removeEventListener('error', handleError);
  }, []);

  // Load data from localStorage
  useEffect(() => {
    try {
      const savedCourses = localStorage.getItem('ikom_courses');
      const savedProfile = localStorage.getItem('ikom_profile');
      
      if (savedCourses) setCourses(JSON.parse(savedCourses));
      else setCourses(DEFAULT_COURSES);

      if (savedProfile) setProfile(JSON.parse(savedProfile));
    } catch (e) {
      console.error("Storage Error:", e);
    }
  }, []);

  if (error) return <ErrorFallback error={error} />;

  // Save data to localStorage
  useEffect(() => {
    if (courses.length > 0) localStorage.setItem('ikom_courses', JSON.stringify(courses));
    localStorage.setItem('ikom_profile', JSON.stringify(profile));
  }, [courses, profile]);

  const addCourse = () => {
    if (!newCourse.name || !newCourse.code) return;
    const course: Course = {
      id: Date.now().toString(),
      ...newCourse
    };
    setCourses([...courses, course]);
    setNewCourse({ name: '', code: '', credits: 3, status: 'ongoing' });
  };

  const deleteCourse = (id: string) => {
    setCourses(courses.filter(c => c.id !== id));
  };

  const totalCredits = courses.filter(c => c.status === 'completed').reduce((acc, curr) => acc + curr.credits, 0);

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 flex flex-col md:flex-row">
      {/* Sidebar (Desktop) */}
      <aside className="w-64 bg-white border-r border-slate-200 p-6 hidden md:flex flex-col gap-8">
        <div className="flex items-center gap-3 px-2">
          <div className="w-10 h-10 bg-rose-600 rounded-xl flex items-center justify-center text-white">
            <Share2 size={24} />
          </div>
          <h1 className="text-xl font-black tracking-tight text-rose-900">IKOM<span className="text-rose-500">HUB</span></h1>
        </div>

        <nav className="flex flex-col gap-2">
          <SidebarItem icon={LayoutDashboard} label="Dashboard" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
          <SidebarItem icon={BookOpen} label="Courses" active={activeTab === 'courses'} onClick={() => setActiveTab('courses')} />
          <SidebarItem icon={Video} label="Media Planner" active={activeTab === 'planner'} onClick={() => setActiveTab('planner')} />
          <SidebarItem icon={MessageSquare} label="Comm Expert" active={activeTab === 'tutor'} onClick={() => setActiveTab('tutor')} />
          <SidebarItem icon={Settings} label="Pengaturan" active={activeTab === 'settings'} onClick={() => setIsSettingsOpen(true)} />
        </nav>

        <div className="mt-auto">
          <div className="bg-rose-50 p-4 rounded-2xl">
            <p className="text-xs font-bold text-rose-600 uppercase tracking-wider mb-2">Quick Links</p>
            <div className="space-y-2">
              {QUICK_LINKS.map((link) => (
                <a key={link.name} href={link.url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between text-sm text-slate-600 hover:text-rose-600 transition-colors group">
                  <div className="flex items-center gap-2">
                    <link.icon size={14} />
                    <span>{link.name}</span>
                  </div>
                  <ExternalLink size={12} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-8 overflow-y-auto pb-24 md:pb-8">
        <header className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="md:hidden w-8 h-8 bg-rose-600 rounded-lg flex items-center justify-center text-white">
              <Share2 size={18} />
            </div>
            <div>
              <h2 className="text-lg sm:text-2xl font-bold text-slate-800">Halo, {profile.name}! 🎙️</h2>
              <p className="text-xs sm:text-sm text-slate-500 hidden sm:block">Siap bikin konten dan strategi komunikasi hari ini?</p>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <button 
              onClick={() => setIsSettingsOpen(true)}
              className="md:hidden p-2 text-slate-500 hover:bg-slate-100 rounded-full transition-colors"
            >
              <Settings size={20} />
            </button>
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-rose-100 border-2 border-white shadow-sm overflow-hidden">
              <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${profile.avatarSeed}`} alt="Avatar" referrerPolicy="no-referrer" />
            </div>
          </div>
        </header>

        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div key="dashboard" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-6 sm:space-y-8">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                {[
                  { label: 'IPK', value: profile.gpa, icon: GraduationCap, color: 'text-rose-600', bg: 'bg-rose-50' },
                  { label: 'SKS', value: totalCredits, icon: BookOpen, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                  { label: 'Sem', value: profile.semester, icon: LayoutDashboard, color: 'text-amber-600', bg: 'bg-amber-50' },
                  { label: 'Rank', value: 'Top 3%', icon: GraduationCap, color: 'text-indigo-600', bg: 'bg-indigo-50' },
                ].map((stat, i) => (
                  <div key={i} className="bg-white p-3 sm:p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-3 sm:gap-4">
                    <div className={cn("w-8 h-8 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center shrink-0", stat.bg)}>
                      <stat.icon className={stat.color} size={18} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] sm:text-sm text-slate-500 font-medium truncate">{stat.label}</p>
                      <p className="text-sm sm:text-xl font-bold text-slate-800">{stat.value}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
                <div className="lg:col-span-2 bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-slate-100">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-bold text-slate-800">Mata Kuliah</h3>
                    <button onClick={() => setActiveTab('courses')} className="text-sm text-rose-600 font-semibold hover:underline">Kelola</button>
                  </div>
                  <div className="space-y-4">
                    {courses.filter(c => c.status === 'ongoing').length > 0 ? (
                      courses.filter(c => c.status === 'ongoing').map((course) => (
                        <div key={course.id} className="flex items-center justify-between p-3 sm:p-4 rounded-xl border border-slate-50 hover:border-rose-100 hover:bg-rose-50/30 transition-all group">
                          <div className="flex items-center gap-3 sm:gap-4">
                            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-slate-100 rounded-lg flex items-center justify-center text-slate-500 group-hover:bg-white group-hover:text-rose-600 transition-colors shrink-0">
                              <Users size={18} />
                            </div>
                            <div className="min-w-0">
                              <h4 className="font-bold text-slate-800 text-sm sm:text-base truncate">{course.name}</h4>
                              <p className="text-[10px] sm:text-xs text-slate-500">{course.code} • {course.credits} SKS</p>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-center py-8 text-slate-400 italic text-sm">Belum ada mata kuliah ongoing.</p>
                    )}
                  </div>
                </div>

                <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-slate-100">
                  <h3 className="text-lg font-bold text-slate-800 mb-6">Creative Tools</h3>
                  <div className="grid grid-cols-3 sm:grid-cols-2 gap-3 sm:gap-4">
                    {[
                      { name: 'Adobe PR', icon: Video, color: 'text-purple-600' },
                      { name: 'Canva', icon: PenTool, color: 'text-sky-500' },
                      { name: 'Photoshop', icon: Camera, color: 'text-blue-600' },
                      { name: 'Audition', icon: Mic2, color: 'text-emerald-500' },
                      { name: 'Analytics', icon: BarChart3, color: 'text-amber-500' },
                      { name: 'Social', icon: Share2, color: 'text-rose-500' },
                    ].map((tech) => (
                      <div key={tech.name} className="flex flex-col items-center gap-1 sm:gap-2 p-2 sm:p-4 rounded-xl bg-slate-50 hover:bg-white hover:shadow-md transition-all border border-transparent hover:border-slate-100">
                        <tech.icon className={tech.color} size={20} />
                        <span className="text-[10px] font-bold text-slate-700">{tech.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
                <CampaignPlanner />
                <AITutor />
              </div>
            </motion.div>
          )}

          {activeTab === 'courses' && (
            <motion.div key="courses" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6 sm:space-y-8">
              <div className="bg-white p-4 sm:p-8 rounded-2xl shadow-sm border border-slate-100">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                  <h3 className="text-xl font-bold text-slate-800">Kelola Mata Kuliah</h3>
                  <div className="flex flex-wrap gap-2">
                    <input type="text" placeholder="Nama" value={newCourse.name} onChange={e => setNewCourse({...newCourse, name: e.target.value})} className="flex-1 sm:flex-none px-3 py-2 bg-slate-50 rounded-xl text-xs outline-none focus:ring-2 focus:ring-rose-500" />
                    <input type="text" placeholder="Kode" value={newCourse.code} onChange={e => setNewCourse({...newCourse, code: e.target.value})} className="w-20 px-3 py-2 bg-slate-50 rounded-xl text-xs outline-none focus:ring-2 focus:ring-rose-500" />
                    <select value={newCourse.status} onChange={e => setNewCourse({...newCourse, status: e.target.value as any})} className="px-3 py-2 bg-slate-50 rounded-xl text-xs outline-none focus:ring-2 focus:ring-rose-500">
                      <option value="ongoing">Ongoing</option>
                      <option value="completed">Completed</option>
                      <option value="planned">Planned</option>
                    </select>
                    <button onClick={addCourse} className="bg-rose-600 text-white p-2 rounded-xl hover:bg-rose-700"><Plus size={18} /></button>
                  </div>
                </div>

                <div className="overflow-x-auto -mx-4 sm:mx-0">
                  <table className="w-full text-left min-w-[500px]">
                    <thead>
                      <tr className="text-slate-400 text-[10px] sm:text-sm border-b border-slate-100">
                        <th className="px-4 pb-4 font-medium">Kode</th>
                        <th className="px-4 pb-4 font-medium">Mata Kuliah</th>
                        <th className="px-4 pb-4 font-medium">SKS</th>
                        <th className="px-4 pb-4 font-medium">Status</th>
                        <th className="px-4 pb-4 font-medium">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {courses.map((course) => (
                        <tr key={course.id} className="group hover:bg-slate-50/50 transition-colors">
                          <td className="px-4 py-4 text-xs font-mono text-slate-500">{course.code}</td>
                          <td className="px-4 py-4 font-bold text-slate-800 text-sm">{course.name}</td>
                          <td className="px-4 py-4 text-xs text-slate-600">{course.credits}</td>
                          <td className="px-4 py-4">
                            <span className={cn(
                              "px-2 py-1 rounded-full text-[8px] sm:text-[10px] font-black uppercase tracking-wider",
                              course.status === 'completed' ? "bg-emerald-100 text-emerald-700" :
                              course.status === 'ongoing' ? "bg-rose-100 text-rose-700" :
                              "bg-slate-100 text-slate-600"
                            )}>
                              {course.status}
                            </span>
                          </td>
                          <td className="px-4 py-4">
                            <button onClick={() => deleteCourse(course.id)} className="text-slate-300 hover:text-rose-600 transition-colors"><Trash2 size={16} /></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'planner' && (
            <motion.div key="planner" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="max-w-3xl mx-auto">
              <CampaignPlanner />
            </motion.div>
          )}

          {activeTab === 'tutor' && (
            <motion.div key="tutor" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="max-w-4xl mx-auto">
              <AITutor />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Navigation (Mobile) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex items-center justify-around z-40 pb-[env(safe-area-inset-bottom,1rem)] pt-2">
        <MobileNavItem icon={LayoutDashboard} label="Dash" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
        <MobileNavItem icon={BookOpen} label="Course" active={activeTab === 'courses'} onClick={() => setActiveTab('courses')} />
        <MobileNavItem icon={Video} label="Plan" active={activeTab === 'planner'} onClick={() => setActiveTab('planner')} />
        <MobileNavItem icon={MessageSquare} label="AI" active={activeTab === 'tutor'} onClick={() => setActiveTab('tutor')} />
      </nav>

      {/* Settings Modal */}
      <AnimatePresence>
        {isSettingsOpen && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <h3 className="text-xl font-bold text-slate-800">Edit Profil</h3>
                <button onClick={() => setIsSettingsOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={24} /></button>
              </div>
              <div className="p-6 space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-500">Nama Lengkap</label>
                  <input type="text" value={profile.name} onChange={e => setProfile({...profile, name: e.target.value})} className="w-full px-4 py-3 bg-slate-50 rounded-2xl outline-none focus:ring-2 focus:ring-rose-500" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-500">IPK Kumulatif</label>
                    <input type="number" step="0.01" value={profile.gpa} onChange={e => setProfile({...profile, gpa: parseFloat(e.target.value)})} className="w-full px-4 py-3 bg-slate-50 rounded-2xl outline-none focus:ring-2 focus:ring-rose-500" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-500">Semester</label>
                    <input type="number" value={profile.semester} onChange={e => setProfile({...profile, semester: parseInt(e.target.value)})} className="w-full px-4 py-3 bg-slate-50 rounded-2xl outline-none focus:ring-2 focus:ring-rose-500" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-500">Avatar Seed</label>
                  <input type="text" value={profile.avatarSeed} onChange={e => setProfile({...profile, avatarSeed: e.target.value})} className="w-full px-4 py-3 bg-slate-50 rounded-2xl outline-none focus:ring-2 focus:ring-rose-500" />
                </div>
                <button onClick={() => setIsSettingsOpen(false)} className="w-full bg-rose-600 text-white py-4 rounded-2xl font-bold hover:bg-rose-700 transition-all flex items-center justify-center gap-2">
                  <Save size={20} />
                  Simpan Perubahan
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
