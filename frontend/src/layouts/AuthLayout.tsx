import { Outlet } from 'react-router-dom'
import { Heart } from 'lucide-react'

export default function AuthLayout() {
  return (
    <div className="min-h-screen flex">
      {/* Left side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-calm-500 to-calm-700 p-12 flex-col justify-between">
        <div className="flex items-center gap-2 text-white">
          <Heart className="h-8 w-8" />
          <span className="text-2xl font-bold">MindCare Pro</span>
        </div>
        
        <div className="text-white">
          <h1 className="text-4xl font-bold mb-4">
            Your Mental Health Companion
          </h1>
          <p className="text-lg text-white/80">
            Track your mood, manage anxiety, and build healthy habits with 
            evidence-based tools and personalized insights.
          </p>
        </div>

        <div className="text-white/60 text-sm">
          <p>Trusted by thousands of users worldwide</p>
          <p>HIPAA Compliant • Secure • Private</p>
        </div>
      </div>

      {/* Right side - Auth forms */}
      <div className="flex-1 flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center justify-center gap-2 mb-8 text-primary">
            <Heart className="h-8 w-8" />
            <span className="text-2xl font-bold">MindCare Pro</span>
          </div>
          
          <Outlet />
        </div>
      </div>
    </div>
  )
}
