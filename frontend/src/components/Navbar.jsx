
import { useNavigate } from 'react-router-dom'
import api from '@/services/api'
import { Button } from '@/components/ui/button'

function Navbar() {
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
        <nav className="bg-white border-b px-6 py-4 flex items-center justify-between">
            <h1 className="text-xl font-bold text-blue-600">
                InnovateCheck
            </h1>

            <Button
                variant="destructive"
                onClick={handleLogout}
            >
                Logout
            </Button>
        </nav>
    )
}

export default Navbar
