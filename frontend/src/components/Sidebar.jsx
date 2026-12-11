import { NavLink } from 'react-router-dom'
import {
    LayoutDashboard,
    Lightbulb,
    ClipboardCheck,
    BarChart3,
    Zap
} from 'lucide-react'
import { cn } from 'cn'

const links = [
    { name: 'Dashboard',    path: '/dashboard',    icon: LayoutDashboard },
    { name: 'Ideas',        path: '/ideas',         icon: Lightbulb },
    { name: 'Assessments',  path: '/assessments',   icon: ClipboardCheck },
    { name: 'Reports',      path: '/reports',       icon: BarChart3 },
]

function Sidebar({ open, onClose }) {
    return (
        <>
            {/* Mobile overlay */}
            {open && (
                <div
                    className="fixed inset-0 z-20 bg-black/40 lg:hidden"
                    onClick={onClose}
                    aria-hidden="true"
                />
            )}

            <aside className={cn(
                'fixed inset-y-0 left-0 z-30 flex w-60 flex-col bg-sidebar text-sidebar-foreground transition-transform duration-200 lg:static lg:translate-x-0 lg:z-auto',
                open ? 'translate-x-0' : '-translate-x-full'
            )}>
                {/* Brand */}
                <div className="flex h-14 items-center gap-2.5 border-b border-sidebar-border px-5">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary">
                        <Zap className="size-4 text-primary-foreground" />
                    </span>
                    <span className="text-sm font-semibold tracking-tight text-sidebar-foreground">
                        InnovateCheck
                    </span>
                </div>

                {/* Nav */}
                <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
                    {links.map(({ name, path, icon: Icon }) => (
                        <NavLink
                            key={path}
                            to={path}
                            onClick={onClose}
                            className={({ isActive }) => cn(
                                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                                isActive
                                    ? 'bg-[rgba(14,116,144,0.35)] text-white border-l-[3px] border-[#22D3EE] pl-[9px]'
                                    : 'text-[#D1D5DB] hover:bg-[#374151] hover:text-white'
                            )}
                        >
                            <Icon className="size-4 shrink-0" />
                            {name}
                        </NavLink>
                    ))}
                </nav>

                {/* Footer hint */}
                <div className="border-t border-sidebar-border px-5 py-3">
                    <p className="text-xs text-sidebar-foreground/40">
                        Idea Similarity Platform
                    </p>
                </div>
            </aside>
        </>
    )
}

export default Sidebar
