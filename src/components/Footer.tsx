import { navigate } from "../lib/router";
import { GraduationCap, Mail, Phone, MapPin, Facebook, Linkedin, Instagram } from "lucide-react";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const handleNav = (path: string) => {
    navigate(path);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="bg-gray-900 border-t border-gray-800 text-gray-400 dark:bg-black py-16 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Brand & Introduction */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => handleNav("/")} id="footer-logo">
              <div className="w-9 h-9 rounded-lg bg-emerald-500 flex items-center justify-center text-white font-bold">
                <GraduationCap className="w-5 h-5" />
              </div>
              <span className="text-xl font-extrabold text-white tracking-tight">StudyNook</span>
            </div>
            <p className="text-sm leading-relaxed text-gray-400">
              Your gateway to quiet study spaces, custom designed group suites, and academic breakthrough rooms. Easily reserve, host, and collaborate.
            </p>
          </div>

          {/* Useful Quick Links */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-gray-200 uppercase tracking-widest font-mono">Useful Links</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button onClick={() => handleNav("/")} className="hover:text-emerald-450 transition-colors cursor-pointer block text-left">
                  Home Page
                </button>
              </li>
              <li>
                <button onClick={() => handleNav("/rooms")} className="hover:text-emerald-450 transition-colors cursor-pointer block text-left">
                  View Study Rooms
                </button>
              </li>
              <li>
                <button onClick={() => handleNav("/rooms")} className="hover:text-emerald-450 transition-colors cursor-pointer block text-left">
                  Explore Amenities
                </button>
              </li>
            </ul>
          </div>

          {/* Contacts Information */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-gray-200 uppercase tracking-widest font-mono">Contact Info</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-emerald-500 shrink-0" />
                <a href="mailto:Infosumon77@gmail.com" className="hover:text-white transition-colors">
                  Infosumon77@gmail.com
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-emerald-500 shrink-0" />
                <a href="tel:+8801887041612" className="hover:text-white transition-colors">
                  +880 1887041612
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Sector 11 Library, Academic Campus Block</span>
              </li>
            </ul>
          </div>

          {/* Social Platforms & X Media */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-gray-200 uppercase tracking-widest font-mono">Connect With Us</h3>
            <p className="text-xs text-gray-500">Stay up to date with library reservations, student discounts, and exclusive nooks.</p>
            <div className="flex items-center gap-4 pt-1" id="social-icons-row">
              <a
                href="https://www.facebook.com/sumon6122"
                target="_blank"
                rel="noreferrer"
                className="p-2 rounded-lg bg-gray-800 hover:bg-emerald-600 hover:text-white text-gray-400 transition"
                title="Facebook"
              >
                <Facebook className="w-4 h-4" />
              </a>

              {/* X Platform (New Twitter Logo) replacement - using requested custom X path logo */}
              <a
                href="https://x.com/MRsumon21"
                target="_blank"
                rel="noreferrer"
                className="p-2 rounded-lg bg-gray-800 hover:bg-emerald-600 hover:text-white text-gray-400 transition flex items-center justify-center"
                title="X (Twitter)"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"></path>
                </svg>
              </a>

              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                className="p-2 rounded-lg bg-gray-800 hover:bg-emerald-600 hover:text-white text-gray-400 transition"
                title="LinkedIn"
              >
                <Linkedin className="w-4 h-4" />
              </a>

              <a
                href="https://www.instagram.com/itzsumon109/"
                target="_blank"
                rel="noreferrer"
                className="p-2 rounded-lg bg-gray-800 hover:bg-emerald-600 hover:text-white text-gray-400 transition"
                title="Instagram"
              >
                <Instagram className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        {/* Divider and Copyright */}
        <div className="mt-12 pt-8 border-t border-gray-800/85 flex flex-col md:flex-row justify-between items-center gap-4 text-xs">
          <p>&copy; {currentYear} StudyNook Study Space Management Solutions. All Rights Reserved.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:underline">Privacy Charter</a>
            <span>&bull;</span>
            <a href="#" className="hover:underline">Terms of Booking</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
