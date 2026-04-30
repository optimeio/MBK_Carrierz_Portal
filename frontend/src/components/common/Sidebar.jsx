import { NavLink } from 'react-router-dom';
import {
    HomeIcon,
    BuildingOfficeIcon,
    UsersIcon,
    CreditCardIcon,
    ClipboardDocumentListIcon,
    DocumentCheckIcon,
    CurrencyRupeeIcon,
    BanknotesIcon,
    ChartBarIcon,
    ClockIcon,
    BuildingLibraryIcon,
    UserGroupIcon,
    ClipboardDocumentCheckIcon,
    UserCircleIcon,
    CalendarIcon as Calendar,
    MapPinIcon,
    UserPlusIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '../../context/AuthContext';

const Sidebar = () => {
    const { currentUser } = useAuth();
    // Temporary fallback or assuming currentUser has role merged
    const user = currentUser || {};

    const navigation = [
        { name: 'Dashboard', href: '/dashboard', icon: HomeIcon, roles: ['SuperAdmin', 'CollegeAdmin'] },
        { name: 'Companies', href: '/companies', icon: BuildingOfficeIcon, roles: ['SuperAdmin'] },
        { name: 'Trainers', href: '/trainers', icon: UsersIcon, roles: ['SuperAdmin'] },
        { name: 'Trainer Attendance', href: '/trainers/attendance', icon: ClipboardDocumentCheckIcon, roles: ['SuperAdmin'] },
        { name: 'Attendance', href: '/attendance', icon: ClockIcon, roles: ['SuperAdmin'] },
        { name: 'Salary', href: '/salary', icon: CurrencyRupeeIcon, roles: ['SuperAdmin'] },
        { name: 'Payments', href: '/payments', icon: BanknotesIcon, roles: ['SuperAdmin'] },
        { name: 'Financials', href: '/financial-reports', icon: ChartBarIcon, roles: ['SuperAdmin'] },
        { name: 'User Management', href: '/accounts', icon: UsersIcon, roles: ['SuperAdmin', 'CollegeAdmin'] },
        { name: 'Activity Logs', href: '/logs', icon: ClipboardDocumentListIcon, roles: ['SuperAdmin'] },
        { name: 'Documents', href: '/documents', icon: DocumentCheckIcon, roles: ['SuperAdmin'] },
        { name: 'Pending Approvals', href: '/approvals', icon: UserPlusIcon, roles: ['SuperAdmin'] },
        { name: 'City Management', href: '/cities', icon: MapPinIcon, roles: ['SuperAdmin'] },

        // SPOC Admin Links
        { name: 'Dashboard', href: '/spoc/dashboard', icon: HomeIcon, roles: ['SPOCAdmin'] },
        { name: 'Trainers', href: '/spoc/trainers', icon: UserGroupIcon, roles: ['SPOCAdmin'] },
        { name: 'Attendance Verification', href: '/spoc/attendance', icon: ClipboardDocumentCheckIcon, roles: ['SPOCAdmin'] },
        { name: 'Geo Tag Verification', href: '/spoc/geo-verification', icon: MapPinIcon, roles: ['SPOCAdmin'] },

        // Accountant Links
        { name: 'Dashboard', href: '/accountant/dashboard', icon: HomeIcon, roles: ['Accountant'] },
        { name: 'Salary', href: '/accountant/salary', icon: CurrencyRupeeIcon, roles: ['Accountant'] },
        { name: 'Payments', href: '/accountant/payments', icon: BanknotesIcon, roles: ['Accountant'] },
        { name: 'Financials', href: '/accountant/financial-reports', icon: ChartBarIcon, roles: ['Accountant'] },
        { name: 'Documents', href: '/accountant/documents', icon: DocumentCheckIcon, roles: ['Accountant'] },

        // Trainer Links
        { name: 'Dashboard', href: '/trainer/dashboard', icon: HomeIcon, roles: ['Trainer'] },
        { name: 'Schedule', href: '/trainer/schedule', icon: ClockIcon, roles: ['Trainer'] },
        { name: 'Pay Slips', href: '/trainer/pay-slips', icon: CurrencyRupeeIcon, roles: ['Trainer'] },
        { name: 'My Profile', href: '/trainer/profile', icon: UserCircleIcon, roles: ['Trainer'] },
    ];

    // Filter navigation based on user role
    const filteredNavigation = navigation.filter(item => item.roles.includes(user?.role));

    return (
        <div className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0">
            <div className="flex-1 flex flex-col min-h-0 bg-gray-800">
                <div className="flex items-center h-16 flex-shrink-0 px-4 bg-gray-900">
                    <h1 className="text-xl font-bold text-white">Admin Portal</h1>
                </div>
                <div className="flex-1 flex flex-col overflow-y-auto">
                    <nav className="flex-1 px-2 py-4 space-y-1">
                        {filteredNavigation.map((item) => (
                            <NavLink
                                key={item.name}
                                to={item.href}
                                className={({ isActive }) =>
                                    `group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors duration-150 ease-in-out ${isActive
                                        ? 'bg-gray-900 text-white'
                                        : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                                    }`
                                }
                            >
                                <item.icon
                                    className="mr-3 flex-shrink-0 h-6 w-6 text-gray-400 group-hover:text-gray-300"
                                    aria-hidden="true"
                                />
                                {item.name}
                            </NavLink>
                        ))}
                    </nav>
                </div>
                <div className="flex-shrink-0 flex bg-gray-700 p-4">
                    <div className="flex items-center">
                        <div>
                            <div className="h-9 w-9 rounded-full bg-indigo-500 flex items-center justify-center text-white font-bold">
                                {(user?.displayName || user?.email || '?').charAt(0).toUpperCase()}
                            </div>
                        </div>
                        <div className="ml-3">
                            <p className="text-sm font-medium text-white">{user?.displayName || user?.email}</p>
                            <p className="text-xs font-medium text-gray-300 group-hover:text-gray-200">
                                {user?.role || 'User'}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Sidebar;
