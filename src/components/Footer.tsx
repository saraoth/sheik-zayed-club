import { Link } from 'react-router-dom';
import { Trophy, Instagram, Twitter, Facebook, Mail, Phone, MapPin } from 'lucide-react';
import { useFirebase } from '@/src/context/FirebaseContext';

export const Footer = () => {
  const { club } = useFirebase();

  return (
    <footer className="bg-slate-900 text-slate-300 pt-20 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          <div className="space-y-6">
            <Link to="/" className="flex items-center gap-3">
              <div className="relative h-12 w-12 overflow-hidden rounded-lg shadow-sm">
                <img 
                  src={club?.logo_url || "https://res.cloudinary.com/dsc0lzmdt/image/upload/v1775458567/club_logo_lcpgzj.jpg"} 
                  alt={`${club?.name || 'Sheikh Zayed Sports Club'} Logo`} 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-black tracking-tight text-white leading-tight uppercase">
                  {club?.name || 'SHEIKH ZAYED'}
                </span>
                {!club && (
                  <span className="text-[10px] font-bold text-secondary uppercase tracking-widest leading-none">
                    نادي الشيخ زايد الرياضي
                  </span>
                )}
              </div>
            </Link>
            <p className="text-slate-400 leading-relaxed">
              {club?.name || 'Sheikh Zayed Sports Club'} is dedicated to fostering athletic excellence and community spirit through world-class facilities and expert coaching.
            </p>
            <div className="flex gap-4">
              {[
                { Icon: Instagram, label: 'Instagram' },
                { Icon: Twitter, label: 'Twitter' },
                { Icon: Facebook, label: 'Facebook' }
              ].map(({ Icon, label }, i) => (
                <a 
                  key={i} 
                  href="#" 
                  className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center hover:bg-secondary hover:text-white transition-all"
                  aria-label={`Follow us on ${label}`}
                >
                  <Icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-white font-bold mb-6">Quick Links</h4>
            <ul className="space-y-4">
              {['About Us', 'Activities', 'Coaches', 'News', 'Booking'].map((item) => (
                <li key={item}>
                  <Link to={`/${item.toLowerCase().replace(' ', '-')}`} className="hover:text-secondary transition-colors">
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold mb-6">Support</h4>
            <ul className="space-y-4">
              {['Help Center', 'Privacy Policy', 'Terms of Service', 'Membership', 'Contact'].map((item) => (
                <li key={item}>
                  <a href="#" className="hover:text-secondary transition-colors">{item}</a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold mb-6">Contact Us</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-secondary shrink-0" />
                <span>Sheikh Zayed City, Giza, Egypt</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-secondary shrink-0" />
                <span>+20 (123) 456-7890</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-secondary shrink-0" />
                <span>info@sheikhzayedsports.com</span>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="pt-8 border-t border-slate-800 text-center text-sm text-slate-500">
          <p>© {new Date().getFullYear()} {club?.name || 'Sheikh Zayed Sports Club'}. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};
