import { Link, useLocation } from 'react-router-dom';
import { Home, MessageSquare, Settings, BookOpen, Github } from 'lucide-react';
import clsx from 'clsx';

const NavItem = ({ to, icon: Icon, label, active }) => (
    <Link
        to={to}
        className={clsx(
            "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300",
            active
                ? "bg-primary/10 text-primary shadow-[0_0_20px_rgba(59,130,246,0.5)] border border-primary/20"
                : "text-gray-400 hover:text-white hover:bg-white/5"
        )}
    >
        <Icon size={20} />
        <span className="font-medium">{label}</span>
    </Link>
);

export default function Layout({ children }) {
    const location = useLocation();

    return (
        <div className="flex h-screen bg-background text-foreground overflow-hidden">
            {/* Sidebar */}
            <div className="w-64 border-r border-white/10 bg-black/20 backdrop-blur-xl flex flex-col p-6">
                <div className="flex items-center gap-3 mb-10">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/20">
                        <span className="text-xl font-bold text-white">R</span>
                    </div>
                    <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
                        ReelMind
                    </h1>
                </div>

                <nav className="flex-1 space-y-2">
                    <NavItem to="/" icon={Home} label="Dashboard" active={location.pathname === '/'} />
                    <NavItem to="/chat" icon={MessageSquare} label="AI Chat" active={location.pathname === '/chat'} />
                    <NavItem to="/settings" icon={Settings} label="Settings" active={location.pathname === '/settings'} />
                    <NavItem to="/tutorial" icon={BookOpen} label="Tutorial" active={location.pathname === '/tutorial'} />
                </nav>

                <div className="mt-auto pt-6 border-t border-white/10 space-y-4">
                    <a
                        href="https://buymeacoffee.com/kuldipsinht"
                        target="_blank"
                        className="flex items-center gap-3 px-4 py-3 rounded-xl bg-yellow-500/10 text-yellow-500 hover:bg-yellow-500/20 transition-all border border-yellow-500/20"
                    >
                        <span className="text-xl">🍺</span>
                        <span className="font-medium">Buy me a beer</span>
                    </a>

                    <a
                        href="https://github.com/johnwikcke/REELMIND-instagram-reel-knowledge-system"
                        target="_blank"
                        className="flex items-center gap-3 text-sm text-gray-500 hover:text-white transition-colors px-4"
                    >
                        <Github size={16} />
                        <span>Open Source v1.0</span>
                    </a>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 overflow-auto relative">
                {/* Background Glow */}
                <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
                    <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-primary/20 rounded-full blur-[120px]" />
                    <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-accent/20 rounded-full blur-[120px]" />
                </div>

                <div className="relative z-10 p-8 max-w-7xl mx-auto w-full h-full">
                    {children}
                </div>
            </div>
        </div>
    );
}
