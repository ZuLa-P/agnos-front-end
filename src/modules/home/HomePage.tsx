import Link from "next/link";

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faHospital, faUserDoctor , faHeadSideMask } from '@fortawesome/free-solid-svg-icons'

export default function HomePage() {
  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="max-w-sm w-full">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
            <FontAwesomeIcon icon={faHospital} className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900">Agnos Health</p>
            <p className="text-xs text-gray-400">Patient intake system</p>
          </div>
        </div>

        <h1 className="text-2xl font-medium text-accent mb-1">Welcome</h1>
        <p className="text-gray-500 mb-8">Choose your role to continue.</p>

        <div className="space-y-3">
          <Link
            href="/patient"
            className="flex items-center gap-4 p-4 bg-white border border-gray-200 rounded-xl hover:border-primary hover:bg-light/30 transition-all group"
          >
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center group-hover:bg-primary/80 transition-colors">
              <FontAwesomeIcon icon={faHeadSideMask} className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className=" font-medium text-accent">I am a patient</p>
              <p className="text-sm text-gray-500">Fill in your personal information</p>
            </div>
          </Link>

          <Link
            href="/staff"
            className="flex items-center gap-4 p-4 bg-white border border-gray-200 rounded-xl hover:border-primary hover:bg-light/30 transition-all group"
          >
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center group-hover:bg-primary/80 transition-colors">
              <FontAwesomeIcon icon={faUserDoctor} className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-medium text-accent">I am staff</p>
              <p className="text-sm text-gray-500">Monitor patient form submissions</p>
            </div>
          </Link>
        </div>
      </div>
    </main>
  );
}
