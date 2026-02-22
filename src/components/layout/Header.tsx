import { Link } from "react-router-dom";

const Header = () => {
    return (
        <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
            <div className="container mx-auto px-6 h-20 flex items-center justify-between">
                <Link to="/" className="text-2xl font-bold font-display tracking-tight text-white hover:text-primary transition-colors">
                    NEWS<span className="text-primary">HUB</span>
                </Link>
                <nav className="flex items-center gap-8">
                    <Link to="/news" className="text-sm font-medium hover:text-primary transition-colors text-white">Aktuelles</Link>
                </nav>
            </div>
        </header>
    );
};

export default Header;
