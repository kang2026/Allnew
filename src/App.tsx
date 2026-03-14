import { useState, useEffect, Dispatch, SetStateAction, FormEvent, useRef, ChangeEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Instagram, 
  Youtube, 
  Twitter, 
  Linkedin, 
  ChevronRight, 
  Settings, 
  Camera, 
  Plus, 
  Trash2, 
  ExternalLink
} from "lucide-react";
import { ProfileData, SocialLink, UpdateItem } from "./types";
import { INITIAL_DATA } from "./constants";

export default function App() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [data, setData] = useState<ProfileData>(INITIAL_DATA);
  const [tempData, setTempData] = useState<ProfileData>(INITIAL_DATA);

  // Load data from localStorage on mount
  useEffect(() => {
    const savedData = localStorage.getItem("profile_data");
    if (savedData) {
      try {
        setData(JSON.parse(savedData));
      } catch (e) {
        console.error("Failed to parse saved data", e);
      }
    }
  }, []);

  // Sync temp data when entering admin mode
  useEffect(() => {
    if (isAdmin) {
      setTempData(data);
    }
  }, [isAdmin, data]);

  const handleSave = async () => {
    setData(tempData);
    localStorage.setItem("profile_data", JSON.stringify(tempData));
    try {
      if (import.meta.env.DEV) {
        await fetch('/api/save', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(tempData),
        });
      }
    } catch (e) {
      console.error("Failed to save to configuration file", e);
    }
    setIsAdmin(false);
  };

  const handleLoginSuccess = () => {
    setIsLoggingIn(false);
    setIsAdmin(true);
  };

  return (
    <div className="min-h-screen bg-[#F8F9FB] font-sans text-[#1A1A1A]">
      <AnimatePresence mode="wait">
        {!isAdmin ? (
          <PublicProfile 
            key="public"
            data={data} 
            onEnterAdmin={() => setIsLoggingIn(true)} 
          />
        ) : (
          <AdminDashboard 
            key="admin"
            data={tempData} 
            setData={setTempData} 
            onExit={() => setIsAdmin(false)} 
            onSave={handleSave}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isLoggingIn && (
          <LoginModal 
            onClose={() => setIsLoggingIn(false)} 
            onSuccess={handleLoginSuccess} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// --- Login Modal ---

function LoginModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (password === "0930") {
      onSuccess();
    } else {
      setError(true);
      setPassword("");
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm"
    >
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="w-full max-w-xs bg-white rounded-3xl p-8 shadow-2xl"
      >
        <h2 className="text-xl font-bold text-center mb-6">관리자 로그인</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <input 
              type="password" 
              placeholder="비밀번호"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError(false);
              }}
              autoFocus
              className={`w-full px-4 py-3 bg-gray-50 border ${error ? 'border-red-500' : 'border-gray-100'} rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FFD600] text-center text-lg tracking-widest`}
            />
            {error && <p className="text-xs text-red-500 text-center mt-2">비밀번호가 올바르지 않습니다.</p>}
          </div>
          <div className="flex gap-3">
            <button 
              type="button"
              onClick={onClose}
              className="flex-1 py-3 bg-gray-100 text-gray-600 font-bold rounded-xl hover:bg-gray-200 transition-colors"
            >
              취소
            </button>
            <button 
              type="submit"
              className="flex-1 py-3 bg-[#FFD600] text-black font-bold rounded-xl hover:bg-[#F0C800] transition-colors"
            >
              확인
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

// --- Public Profile View ---

interface PublicProfileProps {
  key?: string | number;
  data: ProfileData;
  onEnterAdmin: () => void;
}

function PublicProfile({ data, onEnterAdmin }: PublicProfileProps) {
  return (
    <motion.main 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-md mx-auto px-6 py-12 flex flex-col items-center relative"
    >
      {/* Admin Button */}
      <button 
        onClick={onEnterAdmin}
        className="absolute top-6 right-6 flex items-center gap-2 px-4 py-2 bg-white border border-gray-100 rounded-full shadow-sm text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
      >
        <Settings size={16} />
        관리자 모드
      </button>

      {/* Profile Header */}
      <div className="flex flex-col items-center text-center mt-8 mb-10">
        <div className="relative mb-6">
          <div className="w-32 h-32 rounded-full border-4 border-white shadow-lg overflow-hidden">
            <img 
              src={data.profileImageUrl} 
              alt={data.name} 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
              onError={(e) => {
                (e.target as HTMLImageElement).src = "https://i.ibb.co/4w9yFkxC/image.jpg";
              }}
            />
          </div>
          <div className="absolute top-2 right-2 w-4 h-4 bg-[#4ADE80] border-2 border-white rounded-full" />
        </div>
        
        <h1 className="text-2xl font-bold mb-1">{data.name}</h1>
        <p className="text-xs font-bold tracking-[0.2em] text-gray-400 mb-4 uppercase">{data.title}</p>
        <p className="text-sm text-gray-600 leading-relaxed max-w-[280px]">
          {data.bio}
        </p>
      </div>

      {/* Social Links */}
      <div className="w-full space-y-3 mb-12">
        {data.socialLinks.map((link) => (
          <a 
            key={link.id}
            href={link.url.startsWith('http') ? link.url : `https://${link.url}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between p-4 bg-white rounded-2xl border border-gray-50 shadow-sm hover:shadow-md transition-all group"
          >
            <div className="flex items-center gap-4">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${getPlatformColor(link.platform)}`}>
                {getPlatformIcon(link.platform)}
              </div>
              <span className="font-semibold text-gray-700">{link.platform}</span>
            </div>
            <ChevronRight size={20} className="text-gray-300 group-hover:text-gray-400 transition-colors" />
          </a>
        ))}
      </div>

      {/* Latest Updates */}
      <div className="w-full">
        <div className="flex items-center justify-between mb-4 px-1">
          <h2 className="text-lg font-bold">최근 소식</h2>
        </div>
        
        <div className="space-y-4">
          {data.updates.map((update) => (
            <a 
              key={update.id} 
              href={update.url.startsWith('http') ? update.url : `https://${update.url}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex gap-4 p-3 bg-white rounded-[24px] border border-gray-50 shadow-sm hover:shadow-md transition-all"
            >
              <div className="w-24 h-24 rounded-2xl overflow-hidden flex-shrink-0">
                <img 
                  src={update.imageUrl} 
                  alt={update.title} 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1497215728101-856f4ea42174?q=80&w=256&h=256&auto=format&fit=crop";
                  }}
                />
              </div>
              <div className="flex flex-col justify-center">
                <span className={`text-[10px] font-bold mb-1 uppercase ${getCategoryColor(update.category)}`}>
                  {update.category}
                </span>
                <h3 className="font-bold text-gray-900 leading-tight mb-1">{update.title}</h3>
                <p className="text-[11px] text-gray-400">{update.date} • {update.readTime}</p>
              </div>
            </a>
          ))}
        </div>
      </div>

      <footer className="mt-16 pb-8 text-center">
        <p className="text-[10px] text-gray-400 uppercase tracking-widest">
          © 2024 {data.name}. All rights reserved.
        </p>
      </footer>
    </motion.main>
  );
}

// --- Admin Dashboard View ---

interface AdminDashboardProps {
  key?: string | number;
  data: ProfileData;
  setData: Dispatch<SetStateAction<ProfileData>>;
  onExit: () => void;
  onSave: () => void;
}

function AdminDashboard({ 
  data, 
  setData, 
  onExit, 
  onSave 
}: AdminDashboardProps) {
  const updateFileInputRef = useRef<HTMLInputElement>(null);
  const [activeUpdateId, setActiveUpdateId] = useState<string | null>(null);

  const addLink = () => {
    const newLink: SocialLink = { id: Date.now().toString(), platform: "새 사이트", url: "" };
    setData(prev => ({ ...prev, socialLinks: [...prev.socialLinks, newLink] }));
  };

  const removeLink = (id: string) => {
    setData(prev => ({ ...prev, socialLinks: prev.socialLinks.filter(l => l.id !== id) }));
  };

  const updateLink = (id: string, field: keyof SocialLink, value: string) => {
    setData(prev => ({
      ...prev,
      socialLinks: prev.socialLinks.map(l => l.id === id ? { ...l, [field]: value } : l)
    }));
  };

  const addUpdate = () => {
    const newUpdate: UpdateItem = {
      id: Date.now().toString(),
      category: "NEW",
      title: "새로운 소식",
      date: "방금 전",
      readTime: "1분 읽기",
      imageUrl: "https://images.unsplash.com/photo-1497215728101-856f4ea42174?q=80&w=256&h=256&auto=format&fit=crop",
      url: ""
    };
    setData(prev => ({ ...prev, updates: [newUpdate, ...prev.updates] }));
  };

  const removeUpdate = (id: string) => {
    setData(prev => ({ ...prev, updates: prev.updates.filter(u => u.id !== id) }));
  };

  const updateUpdateItem = (id: string, field: keyof UpdateItem, value: string) => {
    setData(prev => ({
      ...prev,
      updates: prev.updates.map(u => u.id === id ? { ...u, [field]: value } : u)
    }));
  };

  const handleUpdateImageClick = (id: string) => {
    setActiveUpdateId(id);
    updateFileInputRef.current?.click();
  };

  const handleUpdateFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && activeUpdateId) {
      const reader = new FileReader();
      reader.onloadend = () => {
        updateUpdateItem(activeUpdateId, "imageUrl", reader.result as string);
        setActiveUpdateId(null);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="max-w-md mx-auto min-h-screen flex flex-col"
    >
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-[#FFD600] rounded-lg flex items-center justify-center font-bold text-xs">
            NB
          </div>
          <h1 className="font-bold text-lg">관리자 대시보드</h1>
        </div>
        <button onClick={onExit} className="text-sm font-medium text-gray-400 hover:text-gray-600">
          미리보기
        </button>
      </header>

      <div className="flex-1 px-4 py-8 space-y-8 pb-32">
        {/* Profile Management */}
        <section className="bg-white rounded-[32px] p-6 shadow-sm border border-gray-50">
          <h2 className="text-xl font-bold mb-6">프로필 관리</h2>
          <div className="flex flex-col items-center mb-8">
            <div className="relative group">
              <div className="w-24 h-24 rounded-full border-4 border-gray-50 overflow-hidden">
                <img 
                  src={data.profileImageUrl} 
                  alt="Profile" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "https://i.ibb.co/4w9yFkxC/image.jpg";
                  }}
                />
              </div>
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">프로필 이미지 URL</label>
              <div className="relative">
                <input 
                  type="text" 
                  value={data.profileImageUrl}
                  onChange={(e) => setData(prev => ({ ...prev, profileImageUrl: e.target.value }))}
                  placeholder="이미지 URL을 입력하세요"
                  className="w-full px-4 py-3 bg-white border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FFD600] transition-all text-sm"
                />
              </div>
              <p className="text-[10px] text-gray-400 mt-2 px-1">
                * 반드시 이미지의 <span className="text-blue-500 font-bold">직접 링크</span>(예: .jpg, .png로 끝나는 주소)를 입력해야 사진이 정상적으로 표시됩니다.
              </p>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">이름</label>
              <input 
                type="text" 
                value={data.name}
                onChange={(e) => setData(prev => ({ ...prev, name: e.target.value }))}
                className="w-full px-4 py-3 bg-white border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FFD600] transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">자기소개</label>
              <textarea 
                rows={3}
                value={data.bio}
                onChange={(e) => setData(prev => ({ ...prev, bio: e.target.value }))}
                className="w-full px-4 py-3 bg-white border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FFD600] transition-all resize-none"
              />
            </div>
          </div>
        </section>

        {/* SNS Links Management */}
        <section className="bg-white rounded-[32px] p-6 shadow-sm border border-gray-50">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold">SNS 링크 관리</h2>
            <button 
              onClick={addLink}
              className="text-sm font-bold text-blue-600 hover:text-blue-700"
            >
              + 추가
            </button>
          </div>

          <div className="space-y-4">
            {data.socialLinks.map((link, index) => (
              <div key={link.id} className="p-4 bg-gray-50 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">사이트 {index + 1}</span>
                  <button 
                    onClick={() => removeLink(link.id)}
                    className="text-[10px] font-bold text-red-500 hover:text-red-600"
                  >
                    삭제
                  </button>
                </div>
                <input 
                  type="text" 
                  placeholder="사이트 이름"
                  value={link.platform}
                  onChange={(e) => updateLink(link.id, "platform", e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-gray-100 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-[#FFD600]"
                />
                <input 
                  type="text" 
                  placeholder="사이트 주소"
                  value={link.url}
                  onChange={(e) => updateLink(link.id, "url", e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-gray-100 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-[#FFD600]"
                />
              </div>
            ))}
          </div>
        </section>

        {/* Updates Management */}
        <section className="bg-white rounded-[32px] p-6 shadow-sm border border-gray-50">
          <h2 className="text-xl font-bold mb-6">최신 소식 관리</h2>
          
          <button 
            onClick={addUpdate}
            className="w-full border-2 border-dashed border-gray-100 rounded-2xl p-8 flex flex-col items-center justify-center gap-3 hover:bg-gray-50 transition-colors mb-6"
          >
            <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center text-gray-400">
              <Plus size={24} />
            </div>
            <div className="text-center">
              <p className="text-sm font-bold text-gray-600">새 소식 추가하기</p>
              <p className="text-xs text-gray-400">이미지 업로드 또는 외부 링크 입력</p>
            </div>
          </button>

          <div className="space-y-4">
            {data.updates.map((update) => (
              <div key={update.id} className="p-4 border border-gray-50 rounded-2xl space-y-3">
                <div className="flex items-center gap-4">
                  <div 
                    onClick={() => handleUpdateImageClick(update.id)}
                    className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 cursor-pointer relative group"
                  >
                    <img 
                      src={update.imageUrl} 
                      alt="" 
                      className="w-full h-full object-cover" 
                      referrerPolicy="no-referrer" 
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1497215728101-856f4ea42174?q=80&w=256&h=256&auto=format&fit=crop";
                      }}
                    />
                    <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                      <Camera size={12} className="text-white" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <input 
                      type="text" 
                      value={update.category}
                      onChange={(e) => updateUpdateItem(update.id, "category", e.target.value)}
                      className="text-[10px] font-bold uppercase text-blue-600 bg-transparent border-none p-0 focus:ring-0 w-full"
                    />
                    <input 
                      type="text" 
                      value={update.title}
                      onChange={(e) => updateUpdateItem(update.id, "title", e.target.value)}
                      className="text-sm font-bold text-gray-800 bg-transparent border-none p-0 focus:ring-0 w-full"
                    />
                  </div>
                  <button 
                    onClick={() => removeUpdate(update.id)}
                    className="p-2 text-gray-300 hover:text-red-500 transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
                <div className="space-y-2">
                  <input 
                    type="text" 
                    placeholder="이미지 URL (사이트의 사진 주소)"
                    value={update.imageUrl}
                    onChange={(e) => updateUpdateItem(update.id, "imageUrl", e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-100 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-[#FFD600]"
                  />
                  <input 
                    type="text" 
                    placeholder="연결 링크 URL"
                    value={update.url}
                    onChange={(e) => updateUpdateItem(update.id, "url", e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-100 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-[#FFD600]"
                  />
                </div>
              </div>
            ))}
          </div>
          <input 
            type="file" 
            ref={updateFileInputRef}
            onChange={handleUpdateFileChange}
            accept="image/*"
            className="hidden"
          />
        </section>
      </div>

      {/* Save Button */}
      <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto p-4 bg-white/80 backdrop-blur-md border-t border-gray-50">
        <button 
          onClick={onSave}
          className="w-full py-4 bg-[#FFD600] hover:bg-[#F0C800] text-black font-bold rounded-2xl shadow-lg shadow-yellow-200 transition-all active:scale-[0.98]"
        >
          저장하기
        </button>
      </div>
    </motion.div>
  );
}

// --- Helper Functions ---

function getPlatformIcon(platform: string) {
  const p = platform.toLowerCase();
  if (p.includes("instagram")) return <Instagram size={20} />;
  if (p.includes("youtube")) return <Youtube size={20} />;
  if (p.includes("twitter") || p.includes(" x")) return <Twitter size={18} />;
  if (p.includes("linkedin")) return <Linkedin size={20} />;
  return <ExternalLink size={20} />;
}

function getPlatformColor(platform: string) {
  const p = platform.toLowerCase();
  if (p.includes("instagram")) return "bg-pink-50 text-pink-500";
  if (p.includes("youtube")) return "bg-red-50 text-red-500";
  if (p.includes("twitter") || p.includes(" x")) return "bg-gray-50 text-gray-900";
  if (p.includes("linkedin")) return "bg-blue-50 text-blue-600";
  return "bg-gray-50 text-gray-600";
}

function getCategoryColor(category: string) {
  const c = category.toUpperCase();
  if (c === "DESIGN") return "text-indigo-500";
  if (c === "LIFESTYLE") return "text-emerald-500";
  return "text-gray-500";
}
