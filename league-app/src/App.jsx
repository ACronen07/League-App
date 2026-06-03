import { useState, useEffect } from 'react';

// Keeping your original Web App deployment structure
const SHEET_URL = "https://script.google.com/macros/s/AKfycbz0eyh7I8E1-PZsjs9rhAZjy32Z8GTMoeYYfYab5Pt86lY89REBZXzbmc4r1oaxx7TV/exec";

function App() {
  const [champions, setChampions] = useState([]);
  const [selectedChampId, setSelectedChampId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(SHEET_URL)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP error: ${res.status}`);
        return res.json();
      })
      .then((data) => {
        console.log("API response:", data);
        
        if (!data.success || !data.champions) {
          throw new Error("Invalid response format or success flag missing");
        }
        
        const formatted = data.champions.map((row, index) => {
          const parseRoleData = (val) => {
            if (!val || val === "-" || String(val).trim() === "") {
              return { rate: "Not Enough Data", lowSample: false };
            }

            const stringVal = String(val).trim();
            const isLowSample = stringVal.includes("%%");
            const cleanRate = isLowSample ? stringVal.replace("%%", "%") : stringVal;

            return {
              rate: cleanRate,
              lowSample: isLowSample
            };
          };

          return {
            id: row["ID"] || `champ-${index}`,
            name: row["Champion"] || "Unknown Champion",
            description: `${row["Champion"] || 'This champion'} metrics sourced from live patch evaluation tracking files.`,
            imageUrl: `https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${String(row["Champion"]).replace(/[^a-zA-Z0-9]/g, "")}_0.jpg`,
            roles: {
              top: parseRoleData(row["Top Win Rate"]),
              jungle: parseRoleData(row["Jungle Win Rate"]),
              mid: parseRoleData(row["Mid Win Rate"]),
              bot: parseRoleData(row["Bot Win Rate"]),
              support: parseRoleData(row["Support Win Rate"])
            }
          };
        });

        setChampions(formatted);
        if (formatted.length > 0) {
          setSelectedChampId(formatted[0].id);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching champion data:", err);
        setError("Failed to load win rate data. Check your deployment link configuration.");
        setLoading(false);
      });
  }, []);

  const currentChampion = champions.find(c => c.id === selectedChampId);

  return (
    <div className="min-h-screen bg-[#010a13] flex flex-col items-center justify-center p-4 md:p-8 font-sans antialiased text-zinc-200 selection:bg-amber-500/30 selection:text-amber-200">
      <div className="w-full max-w-2xl bg-[#091420] border border-amber-500/20 shadow-[0_0_40px_rgba(0,0,0,0.7)] rounded-xl p-6 md:p-8 space-y-6 relative overflow-hidden before:absolute before:top-0 before:left-0 before:w-full before:h-1 before:bg-gradient-to-r before:from-amber-600 before:via-amber-400 before:to-amber-600">
        
        {/* Header Section */}
        <div className="text-center md:text-left border-b border-amber-500/10 pb-5">
          <h1 className="text-3xl font-black text-amber-400 tracking-wider uppercase font-serif">
            LoL Legend Role Grades
          </h1>
          <p className="text-xs text-slate-400 font-medium tracking-wide mt-1.5 uppercase">
            Live statistical win rates compiled across all 5 primary positions.
          </p>
        </div>

        {/* Global Status Monitors */}
        {loading && (
          <div className="min-h-[220px] flex flex-col items-center justify-center space-y-3">
            <div className="w-10 h-10 border-2 border-amber-500/20 border-t-amber-400 rounded-full animate-spin"></div>
            <p className="text-amber-400/80 animate-pulse font-semibold tracking-widest text-xs uppercase">Loading Database...</p>
          </div>
        )}

        {error && (
          <div className="p-4 bg-red-950/30 border border-red-900/50 text-red-400 rounded-lg text-center text-xs font-semibold uppercase tracking-wider">
            {error}
          </div>
        )}

        {/* Interface Container */}
        {!loading && !error && (
          <div className="space-y-6">
            
            {/* Dropdown Selector List */}
            <div className="space-y-2">
              <label htmlFor="champ-select" className="block text-[11px] font-bold uppercase tracking-widest text-amber-500/80">
                Choose a Champion
              </label>
              <div className="relative">
                <select
                  id="champ-select"
                  value={selectedChampId}
                  onChange={(e) => setSelectedChampId(e.target.value)}
                  className="w-full px-4 py-3 bg-[#0a1421] border border-slate-800 rounded-lg text-zinc-100 font-semibold tracking-wide focus:outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/30 transition duration-200 cursor-pointer appearance-none shadow-inner"
                >
                  {champions.map((champ) => (
                    <option key={champ.id} value={champ.id} className="bg-[#091420] text-zinc-300">
                      {champ.name}
                    </option>
                  ))}
                </select>
                <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-amber-500/60">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" /></svg>
                </div>
              </div>
            </div>

            {/* Profile Grid Layout */}
            {currentChampion && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                
                {/* Left Panel: Portrait */}
                <div className="flex flex-col items-center justify-center bg-[#050c14] p-5 border border-slate-900 rounded-lg shadow-inner group">
                  <div className="relative mb-4">
                    <div className="absolute -inset-1 bg-gradient-to-b from-amber-500/20 to-transparent rounded-full opacity-70 blur-sm group-hover:opacity-100 transition duration-300"></div>
                    <img 
                      src={currentChampion.imageUrl} 
                      alt={currentChampion.name}
                      className="w-32 h-32 md:w-36 md:h-36 rounded-full object-cover border-2 border-amber-500/30 shadow-2xl relative"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = "https://placehold.co/150?text=LoL+Champ";
                      }}
                    />
                  </div>
                  <h2 className="text-xl font-bold text-amber-100 tracking-wide font-serif uppercase">{currentChampion.name}</h2>
                </div>

                {/* Right Panel: Data Display */}
                <div className="md:col-span-2 space-y-4 flex flex-col justify-between">
                  
                  {/* Text Description Box */}
                  <div className="p-4 bg-[#050c14] border border-slate-900 rounded-lg">
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-500/70 block mb-1.5">
                      Data Profile Insights
                    </span>
                    <p className="text-xs text-slate-300 leading-relaxed font-medium">
                      {currentChampion.description}
                    </p>
                  </div>

                  {/* Spreadsheet Matrix Table */}
                  <div className="overflow-hidden border border-slate-900 rounded-lg bg-[#050c14] shadow-md">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#091420] text-amber-500/80 uppercase tracking-widest text-[10px] border-b border-slate-900">
                        <tr>
                          <th className="px-4 py-3 font-bold">Role Tracked</th>
                          <th className="px-4 py-3 font-bold text-center">Win Rate Metric</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-900 font-semibold tracking-wide">
                        {Object.entries(currentChampion.roles).map(([role, roleObj]) => {
                          const { rate, lowSample } = roleObj;
                          const isNoData = rate === "Not Enough Data";
                          const numericRate = parseFloat(rate);
                          
                          const isHighWinrate = !isNoData && !isNaN(numericRate) && numericRate >= 51.0;
                          const isLowWinrate = !isNoData && !isNaN(numericRate) && numericRate < 49.0;

                          return (
                            <tr key={role} className="hover:bg-[#091420]/40 transition-colors">
                              <td className="px-4 py-3 text-slate-300 uppercase text-[11px] tracking-wider font-serif">
                                {role}
                              </td>
                              <td className="px-4 py-3 text-center">
                                <div className="inline-flex items-center justify-center space-x-2">
                                  <span className={`inline-block px-3 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${
                                    isNoData
                                      ? 'bg-zinc-900/40 text-slate-500 border border-slate-800/40'
                                      : isHighWinrate
                                      ? 'bg-emerald-950/50 text-emerald-400 border border-emerald-800/40' 
                                      : isLowWinrate
                                      ? 'bg-rose-950/50 text-rose-400 border border-rose-800/40'
                                      : 'bg-amber-950/30 text-amber-300 border border-amber-500/20'
                                  }`}>
                                    {rate}
                                  </span>

                                  {/* Hazard Symbol with CSS Tooltip Overlay */}
                                  {lowSample && (
                                    <div className="relative flex items-center group/tooltip">
                                      <svg 
                                        className="w-4 h-4 text-amber-500 cursor-help animate-pulse drop-shadow-[0_0_3px_rgba(245,158,11,0.4)]" 
                                        fill="none" 
                                        viewBox="0 0 24 24" 
                                        stroke="currentColor" 
                                        strokeWidth="2.5"
                                      >
                                        <path 
                                          strokeLinecap="round" 
                                          strokeLinejoin="round" 
                                          d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" 
                                        />
                                      </svg>
                                      
                                      {/* Custom CSS Hover Tooltip Container */}
                                      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 hidden group-hover/tooltip:block bg-zinc-950 border border-amber-500/40 text-amber-400 text-[10px] font-extrabold tracking-wider uppercase px-2 py-1 rounded shadow-xl whitespace-nowrap z-50 transition-opacity duration-150">
                                        Low Sample Size
                                        {/* Little arrow at the bottom of tooltip */}
                                        <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-zinc-950"></div>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                </div>

              </div>
            )}

          </div>
        )}

      </div>
    </div>
  );
}

export default App;