import { Link } from 'react-router-dom'
import {
  Droplets,
  Camera,
  MapPin,
  Clock,
  CheckCircle,
  ShieldCheck,
  AlertOctagon,
  ArrowRight,
  Activity,
  Layers,
  Users,
  User,
  Building2
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { getDashboardPathByRole } from '../utils/constants'

export default function Home() {
  const { isAuthenticated, user } = useAuth()

  const dashboardTarget = getDashboardPathByRole(user?.role)

  return (
    <div className="space-y-16 sm:space-y-24 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-8 sm:pt-14 pb-12 sm:pb-20 bg-gradient-to-b from-blue-900 via-blue-800 to-sky-900 text-white rounded-b-[2.5rem] shadow-xl">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 rounded-full bg-sky-500/10 blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-blue-400/10 blur-2xl pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-500/20 border border-sky-400/30 text-sky-200 text-xs font-semibold backdrop-blur-xs">
                <Droplets className="w-4 h-4 text-sky-300 animate-bounce" />
                <span>Save Every Drop • Protect Urban Water</span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight sm:leading-tight">
                Report Water Leakages.{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-300 to-cyan-200">
                  Save Millions of Liters.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-blue-100/90 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                Millions of liters of treated potable water are wasted daily due to unreported pipeline bursts and overflowing municipal taps. JalAlert bridges active citizens directly with city water engineers for swift reportage, rapid dispatch, and transparent resolution.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 sm:gap-4 pt-2">
                <Link
                  to="/report"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-2xl bg-sky-400 hover:bg-sky-300 text-blue-950 font-bold text-sm shadow-lg shadow-sky-500/30 hover:shadow-sky-500/50 hover:scale-[1.02] transition-all"
                >
                  <Droplets className="w-5 h-5 text-blue-900" />
                  Report Leakage Now
                </Link>
                <Link
                  to={isAuthenticated ? dashboardTarget : '/my-complaints'}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-sm backdrop-blur-xs transition"
                >
                  {isAuthenticated ? 'Go to Dashboard' : 'Track Existing Complaint'}
                  <ArrowRight className="w-4 h-4 text-sky-300" />
                </Link>
              </div>

              {/* Platform Commitments */}
              <div className="pt-6 grid grid-cols-3 gap-3 border-t border-blue-700/50 max-w-lg mx-auto lg:mx-0 text-center sm:text-left">
                <div>
                  <p className="text-2xl sm:text-3xl font-extrabold text-white">24x7</p>
                  <p className="text-xs text-sky-200">Citizen Reporting</p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-extrabold text-sky-300">100%</p>
                  <p className="text-xs text-sky-200">Status Visibility</p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-extrabold text-cyan-200">Rapid</p>
                  <p className="text-xs text-sky-200">Squad Dispatch</p>
                </div>
              </div>
            </div>

            {/* Right Visual Summary */}
            <div className="lg:col-span-5">
              <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20 shadow-2xl text-slate-800 space-y-4">
                <div className="bg-white rounded-2xl p-5 shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full">
                      Standard Workflow
                    </span>
                    <span className="text-[11px] text-slate-400 font-mono">JAL-YYYY-XXXX</span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm">
                    Direct Citizen-to-Engineer Escalation
                  </h3>
                  <p className="text-xs text-slate-600">
                    Every submitted complaint generates a unique tracking reference and routes directly to municipal water administrators for worker assignment and resolution verification.
                  </p>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                    <span className="flex items-center gap-1 text-slate-500">
                      <MapPin className="w-3.5 h-3.5 text-blue-600" /> Photo + Address Proof
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                      Live Tracking
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-white">
                  <div className="bg-blue-950/60 rounded-2xl p-4 border border-blue-400/20">
                    <AlertOctagon className="w-5 h-5 text-amber-400 mb-1" />
                    <p className="text-xs font-semibold text-slate-300">Fast Triage</p>
                    <p className="text-sm font-bold text-white">Pending &rarr; Assigned</p>
                  </div>
                  <div className="bg-blue-950/60 rounded-2xl p-4 border border-blue-400/20">
                    <CheckCircle className="w-5 h-5 text-emerald-400 mb-1" />
                    <p className="text-xs font-semibold text-slate-300">Verified Closure</p>
                    <p className="text-sm font-bold text-white">Photo Confirmation</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* The Water Leakage Problem Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-blue-50 to-sky-50 rounded-3xl p-8 sm:p-12 border border-blue-100">
          <div className="max-w-3xl mx-auto text-center space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-blue-700">The Problem We Are Solving</h2>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Up to 40% of Municipal Treated Water is Lost Before Reaching Citizens
            </h3>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Aging pipelines, accidental excavation damages, and unmonitored valve chambers frequently cause silent leaks that continue unchecked for days. Without an accessible citizen reporting channel, repair squads only discover leaks after thousands of liters have been lost and contamination risks arise.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10">
            <div className="bg-white p-6 rounded-2xl shadow-xs border border-slate-100">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center mb-3">
                <AlertOctagon className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-slate-900 text-sm mb-1">Delayed Notice</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Traditional phone helplines often result in long hold times, inaccurate verbal locations, and misclassified priorities.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-xs border border-slate-100">
              <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center mb-3">
                <Layers className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-slate-900 text-sm mb-1">Water Quality Risks</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Cracked distribution lines create suction when pressure drops, pulling contaminated surface run-off into drinking water networks.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-xs border border-slate-100">
              <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center mb-3">
                <Activity className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-slate-900 text-sm mb-1">Lack of Transparency</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Citizens rarely know whether their previous complaints were received, assigned to an on-ground crew, or successfully repaired.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-3 mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-700">Simple & Rapid Workflow</span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900">How JalAlert Works</h2>
          <p className="text-sm text-slate-500 max-w-xl mx-auto">
            From spotting a leaking pipe to full verification in 4 streamlined steps.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="relative bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs hover:shadow-md transition">
            <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center mb-4 font-black text-lg shadow-sm shadow-blue-500/30">
              1
            </div>
            <div className="flex items-center gap-2 mb-2">
              <Camera className="w-4 h-4 text-blue-600" />
              <h3 className="font-bold text-slate-900 text-base">Spot & Photograph</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Encounter a water leak on the road or in your colony? Take a quick photograph showing the water flow and ground condition.
            </p>
          </div>

          <div className="relative bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs hover:shadow-md transition">
            <div className="w-12 h-12 rounded-2xl bg-sky-500 text-white flex items-center justify-center mb-4 font-black text-lg shadow-sm shadow-sky-500/30">
              2
            </div>
            <div className="flex items-center gap-2 mb-2">
              <MapPin className="w-4 h-4 text-sky-600" />
              <h3 className="font-bold text-slate-900 text-base">Pin Location</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Enter the exact address, city, and select the leakage category (pipe burst, tap overflow, chamber leak).
            </p>
          </div>

          <div className="relative bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs hover:shadow-md transition">
            <div className="w-12 h-12 rounded-2xl bg-blue-800 text-white flex items-center justify-center mb-4 font-black text-lg shadow-sm shadow-blue-800/30">
              3
            </div>
            <div className="flex items-center gap-2 mb-2">
              <ShieldCheck className="w-4 h-4 text-blue-700" />
              <h3 className="font-bold text-slate-900 text-base">Crew Dispatched</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Municipal water administrators receive the incident immediately, assign a maintenance worker, and schedule repair work.
            </p>
          </div>

          <div className="relative bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs hover:shadow-md transition">
            <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center mb-4 font-black text-lg shadow-sm shadow-emerald-500/30">
              4
            </div>
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle className="w-4 h-4 text-emerald-600" />
              <h3 className="font-bold text-slate-900 text-base">Track & Verify</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Receive live status progression: Pending &rarr; Assigned &rarr; In Progress &rarr; Resolved directly on your dashboard.
            </p>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-3 mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-700">Platform Capabilities</span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900">Features Engineered for Fast Action</h2>
          <p className="text-sm text-slate-500 max-w-xl mx-auto">
            Everything citizens and water administrators need in one unified ecosystem.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-xs hover:border-blue-300 transition-all">
            <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center mb-4">
              <Camera className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-base mb-2">Visual Proof & Image Upload</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Photo evidence helps engineers identify pipe size and required repair fixtures before leaving the depot.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-xs hover:border-blue-300 transition-all">
            <div className="w-11 h-11 rounded-2xl bg-sky-50 text-sky-700 flex items-center justify-center mb-4">
              <Clock className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-base mb-2">Real-Time Status Tracking</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Track step-by-step resolution lifecycle updates on your dedicated dashboard with your unique reference ID.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-xs hover:border-blue-300 transition-all">
            <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center mb-4">
              <AlertOctagon className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-base mb-2">Structured Categorization</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Categorized leak types ensure municipal maintenance squads carry the right tools for bursts, valves, and taps.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-xs hover:border-blue-300 transition-all">
            <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-4">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-base mb-2">Administrative Control Hub</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Water board officers can filter complaints by city or status, assign workers, and upload resolution proof.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-xs hover:border-blue-300 transition-all">
            <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-700 flex items-center justify-center mb-4">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-base mb-2">Citizen Participation</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Empowers community members to act as vigilant custodians of public infrastructure and urban drinking water supplies.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-xs hover:border-blue-300 transition-all">
            <div className="w-11 h-11 rounded-2xl bg-cyan-50 text-cyan-700 flex items-center justify-center mb-4">
              <Activity className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-base mb-2">Live Operational Metrics</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Real-time MongoDB-backed statistics keep administrators informed on pending, active, and resolved reports.
            </p>
          </div>
        </div>
      </section>

      {/* Role Portals Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-3 mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-700">Dedicated Role Portals</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Access Your JalAlert Portal</h2>
          <p className="text-sm text-slate-500 max-w-xl mx-auto">
            Separate workspaces for Citizens and Municipal Water Administrators.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center">
                <User className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-base">Citizen Portal</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Register an account, submit water leakage complaints with photos, and track real-time repair status.
              </p>
            </div>
            <Link
              to={isAuthenticated && user?.role === 'citizen' ? '/citizen/dashboard' : '/login'}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold transition"
            >
              {isAuthenticated && user?.role === 'citizen' ? 'Open Citizen Dashboard' : 'Citizen Login'}
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="w-11 h-11 rounded-2xl bg-slate-100 text-slate-900 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-base">Admin Portal</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Review all complaints, approve or reject submissions, update repair progress, and mark resolved.
              </p>
            </div>
            <Link
              to={isAuthenticated && user?.role === 'admin' ? '/admin/dashboard' : '/admin/login'}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-blue-950 text-white text-xs font-bold transition"
            >
              {isAuthenticated && user?.role === 'admin' ? 'Open Admin Dashboard' : 'Admin Login'}
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-800 flex items-center justify-center">
                <Building2 className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-base">Municipal Admin Portal</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Executive water directorate oversight: provision administrators, manage admin access, and audit complaints.
              </p>
            </div>
            <Link
              to={
                isAuthenticated && user?.role === 'municipal_admin'
                  ? '/municipal-admin/dashboard'
                  : '/municipal-admin/login'
              }
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-800 hover:bg-indigo-900 text-white text-xs font-bold transition"
            >
              {isAuthenticated && user?.role === 'municipal_admin'
                ? 'Open Municipal Dashboard'
                : 'Municipal Admin Login'}
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Call to Action Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-blue-900 to-sky-900 rounded-3xl p-8 sm:p-12 text-white text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="space-y-2 max-w-xl">
            <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
              Notice a water leak in your neighbourhood right now?
            </h3>
            <p className="text-sm text-sky-200">
              Submit a quick report with photo and location to dispatch the nearest repair squad.
            </p>
          </div>
          <Link
            to="/report"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-sky-400 hover:bg-sky-300 text-blue-950 font-bold text-sm shadow-md hover:scale-105 transition-all shrink-0"
          >
            <Droplets className="w-4 h-4 text-blue-900" />
            File Complaint Now
          </Link>
        </div>
      </section>
    </div>
  )
}
