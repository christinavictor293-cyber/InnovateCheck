import { useNavigate } from 'react-router-dom'
import { Menu, LogOut } from 'lucide-react'
import api from '@/services/api'
import { Button } from '@/components/ui/button'

function Navbar({ onMenuClick }) {
    const navigate = useNavigate()

    const handleLogout = async () => {
        try {
            await api.post('/auth/logout')
            navigate('/')
        }
        catch (error) {
            alert(
                error.response?.data?.message ||
                'Unable to logout'
            )
        }
    }

    return (
        <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b bg-card/80 backdrop-blur-sm px-4 lg:px-6">
            <div className="flex items-center gap-3">
                {/* Mobile hamburger */}
                <Button
                    variant="ghost"
                    size="icon-sm"
                    className="lg:hidden"
                    onClick={onMenuClick}
                    aria-label="Open menu"
                >
                    <Menu className="size-4" />
                </Button>

                <span className="text-sm font-semibold text-foreground lg:hidden">
                    InnovateCheck
                </span>
            </div>

            <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                className="gap-1.5 text-muted-foreground hover:text-destructive"
            >
                <LogOut className="size-3.5" />
                Logout
            </Button>
        </header>
    )
}

export default Navbar
