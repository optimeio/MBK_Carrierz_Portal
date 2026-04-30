import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const RoleBasedRedirect = () => {
    const { currentUser, loading } = useAuth();

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    if (!currentUser) {
        return <Navigate to="/login" replace />;
    }

    // Redirect based on role
    // Redirect based on role (normalize to lowercase for comparison)
    const role = currentUser.role ? currentUser.role.toLowerCase() : '';
    const status = currentUser.accountStatus || 'active'; // Default to active if missing

    // Check for pending status
    if (status === 'pending') {
        return <Navigate to="/pending-approval" replace />;
    }

    // Check for role mismatch warning

    // Check for role mismatch warning
    const searchParams = new URLSearchParams(window.location.search);
    const expectedType = searchParams.get('type');

    React.useEffect(() => {
        if (expectedType && role) {
            let expectedRole = '';
            if (expectedType === 'admin') expectedRole = 'superadmin';
            else if (expectedType === 'spoc') expectedRole = 'spocadmin';
            else if (expectedType === 'trainer') expectedRole = 'trainer';

            // Check if role matches (handling super_admin vs superadmin)
            const normalizedRole = role.replace('_', '');
            const normalizedExpected = expectedRole.replace('_', '');

            if (expectedRole && normalizedRole !== normalizedExpected) {
                // Show warning
                alert(`Redirected to your correct dashboard. You logged in as ${currentUser.role} but tried to access ${expectedType.toUpperCase()} login.`);
            }
        }
    }, [expectedType, role, currentUser.role]);

    switch (role) {
        case 'superadmin':
        case 'super_admin':
            return <Navigate to="/dashboard" replace />;
        case 'trainer':
            return <Navigate to="/trainer/dashboard" replace />;
        case 'accountant':
            return <Navigate to="/accountant/dashboard" replace />;
        case 'spocadmin':
        case 'collegeadmin':
            return <Navigate to="/spoc/dashboard" replace />;
        default:
            return <Navigate to="/unauthorized" replace />;
    }
};

export default RoleBasedRedirect;
