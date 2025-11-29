import { useState, useEffect, useRef } from 'react'
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom'
import {
  Heart,
  LayoutDashboard,
  ClipboardList,
  Activity,
  BookOpen,
  Brain,
  AlertTriangle,
  TrendingUp,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  User,
  FileBarChart,
  Lightbulb,
  GraduationCap,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { useAuthStore } from '@/stores/auth'
import { cn } from '@/lib/utils'
import { SkipLink } from '@/components/accessibility'
import { VisuallyHidden } from '@/components/accessibility'

// Sample notifications data
const sampleNotifications = [
  {
    id: '1',
    title: 'Assessment Reminder',
    message: 'It\'s been 2 weeks since your last GAD-7 assessment. Consider taking it again to track your progress.',
    time: '2 hours ago',
    read: false,
    type: 'reminder'
  },
  {
    id: '2',
    title: 'New Resource Available',
    message: 'Check out our new guided meditation for anxiety relief.',
    time: '1 day ago',
    read: true,
    type: 'info'
  },
  {
    id: '3',
    title: 'Weekly Progress',
    message: 'Great job! You completed 5 intervention activities this week.',
    time: '3 days ago',
    read: true,
    type: 'success'
  }
]

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Assessments', href: '/assessments', icon: ClipboardList },
  { name: 'My Results', href: '/assessments/results', icon: FileBarChart },
  { name: 'Knowledge', href: '/knowledge', icon: GraduationCap },
  { name: 'Insights', href: '/insights/cognitive-bias', icon: Lightbulb },
  { name: 'Tracking', href: '/tracking', icon: Activity },
  { name: 'Journal', href: '/journal', icon: BookOpen },
  { name: 'Interventions', href: '/interventions', icon: Brain },
  { name: 'Progress', href: '/progress', icon: TrendingUp },
  { name: 'Crisis Support', href: '/crisis', icon: AlertTriangle },
]

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const location = useLocation()
  const mainContentRef = useRef<HTMLElement>(null)

  // Focus main content on route change for screen readers
  useEffect(() => {
    mainContentRef.current?.focus()
  }, [location.pathname])

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  // Close sidebar on Escape key
  const handleSidebarKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setSidebarOpen(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Skip Link for keyboard users */}
      <SkipLink targetId="main-content">
        Skip to main content
      </SkipLink>

      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-64 bg-card border-r transform transition-transform duration-200 ease-in-out lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
        role="navigation"
        aria-label="Main navigation"
        onKeyDown={handleSidebarKeyDown}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-between h-16 px-4 border-b">
            <div className="flex items-center gap-2 text-primary">
              <Heart className="h-6 w-6" aria-hidden="true" />
              <span className="font-bold">MindCare Pro</span>
            </div>
            <button
              className="lg:hidden p-2 rounded-md hover:bg-accent focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close navigation menu"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto" aria-label="Primary">
            {navigation.map((item) => (
              <NavLink
                key={item.name}
                to={item.href}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
                    isActive
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                  )
                }
                onClick={() => setSidebarOpen(false)}
              >
                {({ isActive }) => (
                  <>
                    <item.icon className="h-5 w-5" aria-hidden="true" />
                    <span aria-current={isActive ? 'page' : undefined}>{item.name}</span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* User section */}
          <div className="border-t p-4">
            <NavLink
              to="/settings"
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors mb-2 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                )
              }
              onClick={() => setSidebarOpen(false)}
            >
              <Settings className="h-5 w-5" aria-hidden="true" />
              Settings
            </NavLink>
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground w-full transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
              aria-label="Log out of your account"
            >
              <LogOut className="h-5 w-5" aria-hidden="true" />
              Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="lg:pl-64">
        {/* Top header */}
        <header 
          className="sticky top-0 z-30 h-16 bg-card border-b flex items-center justify-between px-4 lg:px-6"
          role="banner"
        >
          <button
            className="lg:hidden p-2 rounded-md hover:bg-accent focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={sidebarOpen}
            aria-controls="sidebar-navigation"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          <div className="flex-1" />

          <div className="flex items-center gap-2">
            <Popover>
              <PopoverTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="relative"
                  aria-label={`Notifications (${sampleNotifications.filter(n => !n.read).length} unread)`}
                >
                  <Bell className="h-5 w-5" aria-hidden="true" />
                  {sampleNotifications.filter(n => !n.read).length > 0 && (
                    <span 
                      className="absolute top-1 right-1 h-2 w-2 bg-destructive rounded-full" 
                      aria-hidden="true"
                    />
                  )}
                  <VisuallyHidden>{sampleNotifications.filter(n => !n.read).length} unread notifications</VisuallyHidden>
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80 p-0" align="end">
                <div className="p-3 border-b">
                  <h3 className="font-semibold">Notifications</h3>
                  <p className="text-xs text-muted-foreground">
                    {sampleNotifications.filter(n => !n.read).length} unread
                  </p>
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {sampleNotifications.length === 0 ? (
                    <div className="p-4 text-center text-muted-foreground">
                      No notifications
                    </div>
                  ) : (
                    sampleNotifications.map((notification) => (
                      <div 
                        key={notification.id}
                        className={cn(
                          "p-3 border-b last:border-b-0 hover:bg-muted/50 cursor-pointer transition-colors",
                          !notification.read && "bg-blue-50/50"
                        )}
                      >
                        <div className="flex items-start gap-2">
                          <div className={cn(
                            "mt-1 h-2 w-2 rounded-full flex-shrink-0",
                            notification.type === 'reminder' && "bg-orange-500",
                            notification.type === 'info' && "bg-blue-500",
                            notification.type === 'success' && "bg-green-500"
                          )} />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium">{notification.title}</p>
                            <p className="text-xs text-muted-foreground line-clamp-2">{notification.message}</p>
                            <p className="text-xs text-muted-foreground mt-1">{notification.time}</p>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
                <div className="p-2 border-t">
                  <Button variant="ghost" size="sm" className="w-full text-xs">
                    Mark all as read
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
            
            <div className="flex items-center gap-2 pl-2 border-l">
              <div 
                className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center"
                aria-hidden="true"
              >
                <User className="h-4 w-4 text-primary" />
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-medium">
                  {user?.first_name} {user?.last_name}
                </p>
                <p className="text-xs text-muted-foreground">{user?.email}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main 
          id="main-content"
          ref={mainContentRef}
          className="p-4 lg:p-6"
          role="main"
          tabIndex={-1}
          aria-label="Main content"
        >
          <Outlet />
        </main>
      </div>
    </div>
  )
}
