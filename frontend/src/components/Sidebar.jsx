
import { NavLink } from 'react-router-dom'

function Sidebar() {
    const links = [
        { name: 'Dashboard', path: '/dashboard' },
        { name: 'Ideas', path: '/ideas' },
        { name: 'Assessments', path: '/assessments' },
        { name: 'Reports', path: '/reports' }
    ]

    return (
        <aside className="w-60 min-h-screen bg-slate-900 text-white p-5">

            <h2 className="text-lg font-bold mb-8">
                Menu
            </h2>

            <div className="space-y-3">

                {links.map((link) => (
                    <NavLink
                        key={link.path}
                        to={link.path}
                        className={({ isActive }) =>
                            `block p-3 rounded-md transition ${
                                isActive
                                    ? 'bg-blue-600 text-white'
                                    : 'hover:bg-slate-700'
                            }`
                        }
                    >
                        {link.name}
                    </NavLink>
                ))}

            </div>

        </aside>
    )
}

export default Sidebar
