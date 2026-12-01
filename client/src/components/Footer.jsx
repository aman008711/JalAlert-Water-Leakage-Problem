import { Link } from 'react-router-dom'
import { Droplets, PhoneCall, Mail, MapPin, ShieldAlert } from 'lucide-react'

const CURRENT_YEAR = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand info */}
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-sky-400 flex items-center justify-center text-white shadow-md">
                <Droplets className="w-5 h-5" />
              </div>
              <span className="text-xl font-black tracking-tight text-white">
                Jal<span className="text-sky-400">Alert</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Every drop saved today is drinking water secured for tomorrow. JalAlert bridges citizens and water municipal departments for immediate water leakage reporting and rapid resolution.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-950/80 border border-blue-800/60 text-sky-400 text-xs font-semibold">
              <ShieldAlert className="w-4 h-4 text-sky-400" />
              <span>Civic Water Protection Network</span>
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4 border-l-2 border-sky-400 pl-2">
              Citizen Services
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/report" className="hover:text-sky-400 transition-colors">
                  Report Water Leakage
                </Link>
              </li>
              <li>
                <Link to="/my-complaints" className="hover:text-sky-400 transition-colors">
                  Track My Complaints
                </Link>
              </li>
              <li>
                <Link to="/citizen/dashboard" className="hover:text-sky-400 transition-colors">
                  Citizen Dashboard
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-sky-400 transition-colors">
                  Register as Citizen
                </Link>
              </li>
            </ul>
          </div>

          {/* Administrative Portal */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4 border-l-2 border-sky-400 pl-2">
              Administrative
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/admin/login" className="hover:text-sky-400 transition-colors">
                  Admin Portal Login
                </Link>
              </li>
              <li>
                <Link to="/admin/dashboard" className="hover:text-sky-400 transition-colors">
                  Admin Dashboard
                </Link>
              </li>
              <li>
                <Link to="/admin/complaints" className="hover:text-sky-400 transition-colors">
                  Complaint Management
                </Link>
              </li>
              <li>
                <Link to="/municipal-admin/login" className="hover:text-sky-400 transition-colors">
                  Municipal Admin Login
                </Link>
              </li>
              <li>
                <Link to="/municipal-admin/dashboard" className="hover:text-sky-400 transition-colors">
                  Municipal Dashboard
                </Link>
              </li>
            </ul>
          </div>

          {/* Emergency Helpline */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4 border-l-2 border-sky-400 pl-2">
              Emergency Contact
            </h4>
            <div className="space-y-3 text-xs">
              <div className="flex items-start gap-2.5">
                <PhoneCall className="w-4 h-4 text-sky-400 mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold text-white">24x7 Water Helpline</p>
                  <p className="text-slate-400">1800-11-JALALERT (Toll Free)</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-sky-400 mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold text-white">Email Support</p>
                  <p className="text-slate-400">helpdesk@jalalert.gov.in</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-sky-400 mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold text-white">Central Operations</p>
                  <p className="text-slate-400">Jal Bhavan, Civic Center, New Delhi</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-800 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {CURRENT_YEAR} JalAlert Water Management System. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span className="hover:text-slate-400 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-slate-400 cursor-pointer">Terms of Service</span>
            <span className="hover:text-slate-400 cursor-pointer">Accessibility</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
