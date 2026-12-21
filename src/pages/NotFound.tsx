import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { ArrowLeft, Footprints } from "lucide-react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f5f5f4] p-8"
      style={{ backgroundImage: `linear-gradient(to right, rgba(0,0,0,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.04) 1px, transparent 1px)`, backgroundSize: "40px 40px" }}>
      <div className="max-w-md w-full bg-white border-2 border-black rounded-2xl p-10 text-center shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
        <div className="flex justify-center mb-6">
          <div className="h-16 w-16 bg-primary/10 border-2 border-black rounded-xl flex items-center justify-center">
            <Footprints size={30} className="text-primary" />
          </div>
        </div>
        <p className="text-xs font-bold uppercase tracking-[0.3em] text-primary mb-3">404</p>
        <h1 className="text-3xl font-black text-gray-900 tracking-tight mb-3">This page walked off.</h1>
        <p className="text-sm text-gray-500 mb-8">
          We couldn't find <span className="font-mono text-gray-700">{location.pathname}</span>. Let's get you back on track.
        </p>
        <div className="flex gap-3 justify-center">
          <Link to="/" className="px-5 py-2.5 bg-gray-900 text-white border-2 border-black rounded-xl inline-flex items-center gap-2 text-sm font-semibold shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all">
            <ArrowLeft className="w-4 h-4" /> Go home
          </Link>
          <Link to="/shop" className="px-5 py-2.5 bg-white text-gray-800 border-2 border-black rounded-xl inline-flex items-center gap-2 text-sm font-semibold shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all">
            Shop shoes
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
