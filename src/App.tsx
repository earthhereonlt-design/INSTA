import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, useNavigate, useParams } from "react-router-dom";
import { Search, Trophy, Plane as PlaneIcon, Share2, Map as MapIcon, Loader2 } from "lucide-react";
import axios from "axios";
import confetti from "canvas-confetti";
import { City } from "./components/City";
import { BuildingPopup } from "./components/BuildingPopup";
import { LoadingScreen } from "./components/LoadingScreen";
import { InstagramUser, CityBuilding } from "./types";
import { getBuildingType, getBuildingHeight, getRandomColor, INITIAL_BUILDINGS, RANDOM_USERNAMES } from "./constants";
import { fetchInstagramDataWithGemini } from "./services/geminiService";

const MainApp = ({ buildings, setBuildings }: { buildings: CityBuilding[], setBuildings: React.Dispatch<React.SetStateAction<CityBuilding[]>> }) => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedBuilding, setSelectedBuilding] = useState<CityBuilding | null>(null);
  const [focusedBuilding, setFocusedBuilding] = useState<CityBuilding | null>(null);
  const [flightMode, setFlightMode] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery) return;

    setIsLoading(true);
    try {
      // Use the Python backend API
      const response = await axios.get(`/api/instagram/${searchQuery.trim().toLowerCase()}`);
      const userData: InstagramUser = response.data;
      
      const newBuilding: CityBuilding = {
        ...userData,
        type: getBuildingType(userData.followers),
        height: getBuildingHeight(userData.followers),
        gridX: Math.floor(Math.random() * 30) - 15,
        gridZ: Math.floor(Math.random() * 30) - 15,
        color: getRandomColor(),
      };

      const existing = buildings.find(b => b.username === newBuilding.username);
      if (existing) {
        setFocusedBuilding(existing);
        setSelectedBuilding(existing);
      } else {
        setBuildings(prev => [...prev, newBuilding]);
        setFocusedBuilding(newBuilding);
        setSelectedBuilding(newBuilding);
      }

      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (error) {
      alert("Could not find user. Try another username.");
    } finally {
      setIsLoading(false);
      setSearchQuery("");
    }
  };

  const copyLink = (username: string) => {
    const url = `${window.location.origin}/u/${username}`;
    navigator.clipboard.writeText(url);
    alert("Link copied to clipboard!");
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-bg text-warm font-pixel uppercase">
      {/* 3D City Background */}
      {buildings.length > 0 ? (
        <City 
          buildings={buildings} 
          onBuildingClick={setSelectedBuilding}
          flightMode={flightMode}
          focusedBuilding={focusedBuilding}
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black z-50">
          <Loader2 className="animate-spin text-accent mb-4" size={48} />
          <p className="text-accent text-xs tracking-widest animate-pulse">INITIALIZING INSTACITY...</p>
          <p className="text-muted text-[8px] mt-2">FETCHING REAL-TIME DATA VIA INSTALOADER-NODE</p>
        </div>
      )}

      {/* Top Navigation - Fixed and Interactive */}
      <div className="fixed top-4 right-4 z-[100] flex gap-2 pointer-events-auto">
        <div className="flex items-center gap-1.5 border-[3px] border-border bg-bg/70 px-2.5 py-1 text-[10px] backdrop-blur-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
          <span className="text-cream">{buildings.length}</span>
          <span className="text-muted">LIVE</span>
        </div>
      </div>

      {/* City Stats Panel - Left Side */}
      <div className="fixed left-6 top-1/2 -translate-y-1/2 z-[100] hidden lg:flex flex-col gap-4 pointer-events-none">
        <div className="border-[3px] border-border bg-bg/80 p-4 backdrop-blur-sm pointer-events-auto">
          <p className="text-[10px] text-accent mb-3 tracking-widest">CITY STATISTICS</p>
          <div className="space-y-3">
            <div>
              <p className="text-[8px] text-muted">TOTAL BUILDINGS</p>
              <p className="text-lg text-cream">{buildings.length}</p>
            </div>
            <div>
              <p className="text-[8px] text-muted">POPULATION</p>
              <p className="text-lg text-cream">{(buildings.reduce((acc, b) => acc + b.followers, 0) / 1000000).toFixed(1)}M</p>
            </div>
            <div>
              <p className="text-[8px] text-muted">SKYLINE HEIGHT</p>
              <p className="text-lg text-cream">{Math.max(...buildings.map(b => b.height)).toFixed(0)}m</p>
            </div>
          </div>
        </div>
      </div>

      {/* Header & Search Section - Fixed at top center */}
      <div className="fixed top-12 left-1/2 -translate-x-1/2 z-[100] w-full max-w-2xl px-4 flex flex-col items-center gap-5 pointer-events-none">
        <div className="text-center pointer-events-auto">
          <h1 className="text-3xl text-cream sm:text-5xl tracking-tighter italic drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">
            INSTA <span className="text-accent">CITY</span>
          </h1>
          <p className="mt-2 text-[10px] leading-relaxed text-cream/80 normal-case drop-shadow-[0_1px_1px_rgba(0,0,0,0.8)]">
            A city of {buildings.length.toLocaleString()} Instagram accounts. Find yours.
          </p>
        </div>

        {/* Search Panel - Explicitly interactive */}
        <div className="w-full max-w-md flex flex-col items-center gap-3 border-[3px] border-accent bg-bg-raised/95 px-6 py-5 backdrop-blur-sm shadow-2xl animate-in fade-in slide-in-from-top-4 pointer-events-auto">
          <p className="text-[11px] text-cream normal-case leading-relaxed">Find your building in the city</p>
          <form onSubmit={handleSearch} className="w-full relative">
            <input 
              type="text"
              placeholder="Type your username..."
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-bg border-2 border-border px-4 py-3 text-[12px] text-cream focus:outline-none focus:border-accent transition-all normal-case cursor-text"
            />
            <button 
              type="submit"
              disabled={isLoading}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted hover:text-cream transition-colors p-2"
            >
              {isLoading ? (
                <div className="flex items-center gap-1">
                  <Loader2 className="animate-spin" size={12} />
                  <span className="text-[7px] animate-pulse">SEARCHING WEB...</span>
                </div>
              ) : <Search size={16} />}
            </button>
          </form>
          <div className="flex gap-4 mt-1">
            <button 
              onClick={() => navigate("/leaderboard")}
              className="text-[9px] text-dim transition-colors hover:text-muted normal-case"
            >
              view leaderboard
            </button>
            <button 
              onClick={() => {
                setFocusedBuilding(null);
                setSelectedBuilding(null);
              }}
              className="text-[9px] text-dim transition-colors hover:text-muted normal-case"
            >
              reset camera
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Controls - Fixed at bottom center */}
      <div className="fixed bottom-16 left-1/2 -translate-x-1/2 z-[100] flex flex-col items-center gap-4 pointer-events-auto">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setFlightMode(!flightMode)}
            className="btn-press px-8 py-3.5 text-[10px] text-bg font-bold"
            style={{ backgroundColor: 'var(--color-accent)', boxShadow: '4px 4px 0px 0px var(--color-accent-dark)' }}
          >
            {flightMode ? "✈ EXIT FLIGHT" : "✈ FLY CITY"}
          </button>
          <button 
            onClick={() => navigate("/leaderboard")}
            className="btn-press border-[3px] border-border bg-bg/80 px-6 py-3 text-[10px] backdrop-blur-sm hover:border-border-light"
            style={{ color: 'var(--color-accent)' }}
          >
            ♛ LEADERBOARD
          </button>
        </div>
      </div>

      {/* Ticker */}
      <div className="fixed bottom-0 left-0 right-0 z-30 flex h-8 items-center border-t border-border/30 bg-bg/90 backdrop-blur-sm overflow-hidden">
        <div className="ticker-scroll flex whitespace-nowrap">
          {buildings.map((b, i) => (
            <span key={i} className="mx-8 text-[9px] text-muted hover:text-cream transition-colors cursor-pointer normal-case">
              🏗 @{b.username} joined the city as a {b.type}
            </span>
          ))}
          {/* Duplicate for seamless loop */}
          {buildings.map((b, i) => (
            <span key={`dup-${i}`} className="mx-8 text-[9px] text-muted hover:text-cream transition-colors cursor-pointer normal-case">
              🏗 @{b.username} joined the city as a {b.type}
            </span>
          ))}
        </div>
      </div>

      {/* Building Popup */}
      {selectedBuilding && (
        <BuildingPopup 
          building={selectedBuilding} 
          onClose={() => setSelectedBuilding(null)}
          onShare={() => copyLink(selectedBuilding.username)}
        />
      )}
    </div>
  );
};

const UserPage = () => {
  const { username } = useParams();
  const [user, setUser] = useState<InstagramUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await axios.get(`/api/instagram/${username}`);
        setUser(response.data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [username]);

  if (loading) return (
    <div className="h-screen bg-bg flex items-center justify-center text-warm font-pixel text-xs">
      <Loader2 className="animate-spin mr-2" /> Loading City Data...
    </div>
  );

  if (!user) return <div className="h-screen bg-bg flex items-center justify-center text-warm font-pixel text-xs uppercase">User Not Found</div>;

  const type = getBuildingType(user.followers);

  return (
    <div className="min-h-screen bg-bg text-warm font-pixel p-6 flex flex-col items-center justify-center uppercase">
      <div className="w-full max-w-xl bg-bg-raised border-[3px] border-border p-8 sm:p-12 relative overflow-hidden">
        {/* Background Accent */}
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-accent/5 blur-[100px] rounded-full" />
        
        <div className="flex flex-col items-center text-center relative z-10">
          <img 
            src={user.profile_pic_url || `https://picsum.photos/seed/${user.username}/200/200`} 
            alt={user.username}
            className="w-24 h-24 border-[3px] border-border mb-6"
            referrerPolicy="no-referrer"
          />
          <h1 className="text-3xl sm:text-4xl font-black mb-2 tracking-tighter italic text-cream">@{user.username}</h1>
          <p className="text-accent text-sm mb-8 tracking-widest">{type}</p>

          <div className="grid grid-cols-3 gap-4 w-full mb-10">
            <div className="p-4 bg-bg border border-border">
              <p className="text-muted text-[8px] mb-1">Followers</p>
              <p className="text-lg text-cream">{(user.followers / 1000000).toFixed(1)}M</p>
            </div>
            <div className="p-4 bg-bg border border-border">
              <p className="text-muted text-[8px] mb-1">Following</p>
              <p className="text-lg text-cream">{user.following}</p>
            </div>
            <div className="p-4 bg-bg border border-border">
              <p className="text-muted text-[8px] mb-1">Posts</p>
              <p className="text-lg text-cream">{user.posts}</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full">
            <button 
              onClick={() => {
                navigator.clipboard.writeText(window.location.href);
                alert("Link copied!");
              }}
              className="btn-press flex-1 flex items-center justify-center gap-2 bg-accent text-bg font-bold py-4 text-[10px]"
              style={{ boxShadow: '4px 4px 0px 0px var(--color-accent-dark)' }}
            >
              <Share2 size={18} />
              Copy InstaCity Link
            </button>
            <button 
              onClick={() => window.location.href = "/"}
              className="btn-press px-8 py-4 border-[3px] border-border bg-bg/50 text-warm font-bold hover:border-border-light text-[10px]"
            >
              Back to City
            </button>
          </div>
        </div>
      </div>
      
      <p className="mt-12 text-dim text-[8px] tracking-widest">
        InstaCity • Visualizing the Digital Skyline
      </p>
    </div>
  );
};

const Leaderboard = ({ buildings }: { buildings: CityBuilding[] }) => {
  const [leaders, setLeaders] = useState<CityBuilding[]>([]);

  useEffect(() => {
    setLeaders([...buildings].sort((a, b) => b.followers - a.followers));
  }, [buildings]);

  return (
    <div className="min-h-screen bg-bg text-warm font-pixel p-6 md:p-16 uppercase">
      <div className="max-w-3xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6 mb-12">
          <div>
            <h1 className="text-4xl sm:text-5xl font-black tracking-tighter italic mb-2 text-cream">SKYLINE <span className="text-accent">LEADERS</span></h1>
            <p className="text-muted text-[10px] tracking-widest">The Largest Buildings in InstaCity</p>
          </div>
          <button 
            onClick={() => window.location.href = "/"}
            className="btn-press px-6 py-3 border-[3px] border-border bg-bg/50 hover:border-border-light transition-all text-[10px] font-bold"
          >
            Back to City
          </button>
        </div>

        <div className="space-y-3">
          {leaders.map((user, i) => {
            const type = getBuildingType(user.followers);
            return (
              <div 
                key={user.username}
                className="flex items-center gap-4 p-4 bg-bg-raised border-[3px] border-border hover:border-accent/50 transition-all group"
              >
                <div className="text-2xl font-black text-dim group-hover:text-accent/30 transition-colors w-10 italic">
                  #{i + 1}
                </div>
                <img 
                  src={`https://picsum.photos/seed/${user.username}/100/100`} 
                  alt={user.username}
                  className="w-12 h-12 border-2 border-border"
                  referrerPolicy="no-referrer"
                />
                <div className="flex-1 overflow-hidden">
                  <h3 className="text-xs font-bold text-cream truncate">@{user.username}</h3>
                  <p className="text-accent text-[8px] tracking-widest">{type}</p>
                </div>
                <div className="text-right">
                  <p className="text-lg text-cream">{(user.followers / 1000000).toFixed(1)}M</p>
                  <p className="text-muted text-[7px] font-bold">Followers</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const [buildings, setBuildings] = useState<CityBuilding[]>([]);
  const [showLoading, setShowLoading] = useState(true);

  // Initialize city with some famous accounts and random users
  useEffect(() => {
    const fetchInitialCity = async () => {
      const famousUsernames = [
        ...INITIAL_BUILDINGS.map(b => b.username),
        "instagram", "natgeo", "nasa", "spacex", "google", 
        "apple", "microsoft", "tesla", "nike", "adidas"
      ];

      // Fetch ONLY 1 real account to speed up initial load, mock the rest
      const famousAccounts = await Promise.all(famousUsernames.slice(0, 1).map(async (username) => {
        try {
          // Use AI source for fast landing page data
          const res = await axios.get(`/api/instagram/${username}?source=ai`);
          return res.data;
        } catch (e) {
          return {
            username,
            followers: Math.floor(Math.random() * 100000000),
            following: Math.floor(Math.random() * 1000),
            posts: Math.floor(Math.random() * 5000),
            full_name: username,
            profile_pic_url: `https://picsum.photos/seed/${username}/200/200`
          };
        }
      }));

      // Add the rest as mock famous accounts
      const otherFamous = famousUsernames.slice(1).map(username => ({
        username,
        followers: Math.floor(Math.random() * 100000000),
        following: Math.floor(Math.random() * 1000),
        posts: Math.floor(Math.random() * 5000),
        full_name: username,
        profile_pic_url: `https://picsum.photos/seed/${username}/200/200`
      }));

      // Generate random users to fill the city
      const randomAccounts = RANDOM_USERNAMES.map(name => ({
        username: name,
        followers: Math.floor(Math.random() * 500000),
        following: Math.floor(Math.random() * 1000),
        posts: Math.floor(Math.random() * 200),
        full_name: name,
        profile_pic_url: `https://picsum.photos/seed/${name}/200/200`
      }));

      const allAccounts = [...famousAccounts, ...otherFamous, ...randomAccounts];
      
      const initial = allAccounts.map((b, i) => {
        const gridSize = Math.ceil(Math.sqrt(allAccounts.length));
        return {
          ...b,
          type: getBuildingType(b.followers),
          height: getBuildingHeight(b.followers),
          gridX: (i % gridSize) * 4 - (gridSize * 2),
          gridZ: Math.floor(i / gridSize) * 4 - (gridSize * 2),
          color: getRandomColor(),
        };
      });
      setBuildings(initial);
    };

    fetchInitialCity();
  }, []);

  return (
    <>
      {showLoading && <LoadingScreen onComplete={() => setShowLoading(false)} />}
      <Router>
        <Routes>
          <Route path="/" element={<MainApp buildings={buildings} setBuildings={setBuildings} />} />
          <Route path="/u/:username" element={<UserPage />} />
          <Route path="/leaderboard" element={<Leaderboard buildings={buildings} />} />
        </Routes>
      </Router>
    </>
  );
}
