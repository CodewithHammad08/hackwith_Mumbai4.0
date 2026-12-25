import { Zap, Sparkles, Trophy, Clock, Flame, Shield } from "lucide-react";

const Marquee = () => {
  const items = [
    { text: "HACKWITHMUMBAI 4.0", icon: <Zap className="w-4 h-4 text-[#ffd23f]" /> },
    { text: "27–28 FEBRUARY 2027", icon: <Flame className="w-4 h-4 text-[#fff9cb]" /> },
    { text: "OFFLINE – ON CAMPUS", icon: <Sparkles className="w-4 h-4 text-[#ffb0c4]" /> },
    { text: "36 CONTINUOUS HOURS", icon: <Clock className="w-4 h-4 text-[#05d9e8]" /> },
    { text: "₹1,50,000 CASH PRIZE POOL", icon: <Trophy className="w-4 h-4 text-[#ffd23f]" /> },
    { text: "₹2,000 PER TEAM (2–4 MEMBERS)", icon: <Shield className="w-4 h-4 text-[#ffb0c4]" /> },
    { text: "REG OPENS 25 DEC • CLOSES 15 FEB", icon: <Flame className="w-4 h-4 text-[#ffd23f]" /> },
    { text: "EXCLUSIVELY ON UNSTOP", icon: <Sparkles className="w-4 h-4 text-[#ffd23f]" /> },
    { text: "BVUDET, KHARGHAR, NAVI MUMBAI", icon: <Zap className="w-4 h-4 text-[#05d9e8]" /> },
  ];

  return (
    <div className="relative w-full overflow-hidden bg-[#e63946] border-y-3 border-black py-2.5 z-40 select-none shadow-[0_0_20px_rgba(230,57,70,0.4)]">
      <div className="flex w-max will-change-transform animate-[marquee_22s_linear_infinite]">
        {[...items, ...items, ...items].map((item, idx) => (
          <div key={idx} className="flex items-center gap-3 mx-4 text-white font-anton text-sm md:text-base uppercase tracking-[0.08em]">
            {item.icon}
            <span>{item.text}</span>
            <span className="text-black font-black">✦</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Marquee;
