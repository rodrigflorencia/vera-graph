import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { 
  Network, 
  HelpCircle, 
  Play,
  Menu,
  Mail
} from "lucide-react";
import { useState } from "react";
import { Sheet, SheetTrigger } from "@/components/ui/sheet";

interface NavLinksProps {
  className?: string;
  onClick?: () => void;
  navItems: Array<{ href: string; label: string }>;
  currentPath: string;
}

const NavLinks = ({ 
  className = "", 
  onClick = () => {},
  navItems,
  currentPath
}: NavLinksProps) => (
  <nav className={`flex items-center space-x-6 ${className}`}>
    {navItems.map((item) => (
      <Link 
        key={item.href} 
        href={item.href}
        onClick={onClick}
        className={`text-slate-600 hover:text-primary font-medium transition-colors ${
          currentPath === item.href ? 'text-primary' : ''
        }`}
        data-testid={`nav-${item.label.toLowerCase()}`}
      >
        {item.label}
      </Link>
    ))}
  </nav>
);

export default function Navigation() {
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { href: "/algorithms", label: "Algorithms" },
    { href: "/", label: "Home" },
 
  ];


  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          <Link 
            href="/" 
            className="flex items-center space-x-4" 
            data-testid="logo-link"
          >
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <Network className="text-white" size={20} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-800">Graph Lab</h1>
              <p className="text-sm text-slate-500">Interactive Graph Learning</p>
            </div>
          </Link>
          
          {/* Desktop Navigation */}
          <NavLinks 
            className="hidden md:flex" 
            navItems={navItems}
            currentPath={location}
          />
          <div className="flex items-center space-x-2">
 
</div>
          <div className="flex items-center space-x-3">
            <Button variant="ghost" size="sm" data-testid="help-button">
              <HelpCircle size={16} />
            </Button>
            <Button 
              data-testid="contact-button"
              onClick={() => alert('Contact me at: rodrig.florencia@gmail.com')}
            >
              <Mail size={16} className="mr-2" />
              Contacto
            </Button>
            
            {/* Mobile Menu */}
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild className="md:hidden">
                <Button variant="ghost" size="sm" data-testid="mobile-menu-button">
                  <Menu size={16} />
                </Button>
              </SheetTrigger>
              
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
