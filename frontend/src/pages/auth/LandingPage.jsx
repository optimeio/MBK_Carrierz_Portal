import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
    ShieldCheckIcon,
    BriefcaseIcon,
    AcademicCapIcon,
    UserGroupIcon,
    Cog6ToothIcon,
    ComputerDesktopIcon,
    UserPlusIcon,
    CheckBadgeIcon,
    LockClosedIcon
} from '@heroicons/react/24/outline';

const LandingPage = () => {
    const navigate = useNavigate();

    const handleRoleSelect = (roleType) => {
        if (roleType === 'admin') navigate('/login/super-admin');
        else if (roleType === 'spoc') navigate('/login/spoc-admin');
        else if (roleType === 'trainer') navigate('/login/trainer');
        else navigate(`/login?type=${roleType}`);
    };

    const styles = {
        container: {
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            minHeight: '100vh',
            padding: '20px',
            fontFamily: "'Inter', sans-serif",
            color: '#ffffff',
            overflowX: 'hidden'
        },
        logo: {
            width: '150px',
            marginBottom: '30px',
            marginTop: '40px',
            filter: 'drop-shadow(0 0 10px rgba(255, 255, 255, 0.3))',
            backgroundColor: 'white',
            padding: '10px',
            borderRadius: '20px',
            border: '5px solid #00ffff'
        },
        heroSection: {
            textAlign: 'center',
            marginBottom: '60px',
            maxWidth: '900px',
            zIndex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center'
        },
        mainTitle: {
            fontSize: '48px',
            fontWeight: '900',
            textTransform: 'uppercase',
            marginBottom: '20px',
            lineHeight: '1.1',
            letterSpacing: '1px',
            textShadow: '0 0 20px rgba(0, 255, 255, 0.5)'
        },
        subtitle: {
            fontSize: '20px',
            color: '#e0e0e0',
            fontWeight: '300',
            maxWidth: '700px',
            margin: '0 auto',
            lineHeight: '1.5'
        },
        cardContainer: {
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '40px',
            marginBottom: '60px',
            zIndex: 1
        },
        card: {
            background: 'rgba(255, 255, 255, 0.05)', // Glassmorphism
            backdropFilter: 'blur(10px)',
            border: '2px solid rgba(0, 255, 255, 0.3)', // Neon border
            borderRadius: '20px',
            padding: '40px 30px',
            width: '280px',
            textAlign: 'center',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            boxShadow: '0 0 15px rgba(0, 255, 255, 0.1)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center'
        },
        cardHover: {
            transform: 'translateY(-10px)',
            boxShadow: '0 0 30px rgba(0, 255, 255, 0.4), inset 0 0 20px rgba(0, 255, 255, 0.2)',
            borderColor: '#00ffff'
        },
        icon: {
            width: '50px',
            height: '50px',
            marginBottom: '20px',
            color: '#ffffff',
            filter: 'drop-shadow(0 0 5px rgba(255, 255, 255, 0.8))'
        },
        cardTitle: {
            fontSize: '18px',
            fontWeight: '700',
            textTransform: 'uppercase',
            letterSpacing: '1px',
            color: '#ffffff'
        },
        exploreButton: {
            marginBottom: '100px',
            padding: '15px 40px',
            fontSize: '16px',
            fontWeight: 'bold',
            textTransform: 'uppercase',
            color: '#ffffff',
            background: 'transparent',
            border: '2px solid #ff9900', // Orange/Gold neon
            borderRadius: '30px',
            cursor: 'pointer',
            boxShadow: '0 0 15px rgba(255, 153, 0, 0.3), inset 0 0 10px rgba(255, 153, 0, 0.1)',
            transition: 'all 0.3s ease',
            letterSpacing: '1px'
        },
        sectionTitle: {
            fontSize: '36px',
            fontWeight: '800',
            textTransform: 'uppercase',
            marginBottom: '60px',
            textAlign: 'center',
            color: '#ffffff',
            textShadow: '0 0 15px rgba(255, 255, 255, 0.3)',
            width: '100%'
        },
        featuresGrid: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '30px',
            maxWidth: '1200px',
            width: '100%',
            marginBottom: '100px',
            padding: '0 20px'
        },
        featureCard: {
            background: 'rgba(255, 255, 255, 0.03)',
            backdropFilter: 'blur(5px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '15px',
            padding: '30px',
            textAlign: 'center',
            transition: 'all 0.3s ease',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center'
        },
        featureIcon: {
            width: '40px',
            height: '40px',
            marginBottom: '15px',
            color: '#00ffff'
        },
        stepsContainer: {
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '40px',
            maxWidth: '1200px',
            width: '100%',
            marginBottom: '100px'
        },
        stepCard: {
            background: 'rgba(0, 0, 0, 0.3)',
            border: '1px solid rgba(0, 255, 255, 0.2)',
            borderRadius: '15px',
            padding: '40px 30px',
            width: '300px',
            textAlign: 'center',
            position: 'relative',
            marginTop: '20px'
        },
        stepNumber: {
            position: 'absolute',
            top: '-25px',
            left: '50%',
            transform: 'translateX(-50%)',
            background: '#00ffff',
            color: '#000',
            width: '50px',
            height: '50px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 'bold',
            fontSize: '24px',
            boxShadow: '0 0 15px rgba(0, 255, 255, 0.6)'
        },
        footer: {
            width: '100%',
            padding: '40px 20px',
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            textAlign: 'center',
            background: 'rgba(0, 0, 0, 0.5)',
            backdropFilter: 'blur(10px)',
            color: '#aaaaaa',
            fontSize: '14px'
        }
    };

    // Helper for hover state
    const handleMouseEnter = (e) => {
        Object.assign(e.currentTarget.style, styles.cardHover);
    };
    const handleMouseLeave = (e) => {
        Object.assign(e.currentTarget.style, styles.card);
    };

    const handleButtonEnter = (e) => {
        e.currentTarget.style.background = 'rgba(255, 153, 0, 0.2)';
        e.currentTarget.style.boxShadow = '0 0 30px rgba(255, 153, 0, 0.6), inset 0 0 20px rgba(255, 153, 0, 0.3)';
    };
    const handleButtonLeave = (e) => {
        e.currentTarget.style.background = 'transparent';
        e.currentTarget.style.boxShadow = '0 0 15px rgba(255, 153, 0, 0.3), inset 0 0 10px rgba(255, 153, 0, 0.1)';
    };

    return (
        <div style={styles.container}>

            {/* Logo */}
            <img
                src="/mbk_tech_cyan.png"
                alt="MBK Technology"
                style={styles.logo}
            />

            {/* Hero Content */}
            <div style={styles.heroSection}>
                <h1 style={styles.mainTitle}>
                    Empowering Your Future Through<br />
                    <span style={{ color: '#00ffff', textShadow: '0 0 20px rgba(0, 255, 255, 0.8)' }}>Knowledge & Innovation.</span>
                </h1>

                <p style={styles.subtitle}>
                    Your gateway to advanced skills, tailored learning,<br />
                    and professional success in the digital age.
                </p>
            </div>

            {/* Portal Cards */}
            <div style={styles.cardContainer}>
                {/* Super Admin Card */}
                <div
                    style={styles.card}
                    onClick={() => handleRoleSelect('admin')}
                    onMouseEnter={handleMouseEnter}
                    onMouseLeave={handleMouseLeave}
                >
                    <ShieldCheckIcon style={styles.icon} />
                    <h3 style={styles.cardTitle}>Super Admin<br />Portal</h3>
                </div>

                {/* SPOC Admin Card */}
                <div
                    style={styles.card}
                    onClick={() => handleRoleSelect('spoc')}
                    onMouseEnter={handleMouseEnter}
                    onMouseLeave={handleMouseLeave}
                >
                    <BriefcaseIcon style={styles.icon} />
                    <h3 style={styles.cardTitle}>SPOC Admin<br />Portal</h3>
                </div>

                {/* Trainer Card */}
                <div
                    style={styles.card}
                    onClick={() => handleRoleSelect('trainer')}
                    onMouseEnter={handleMouseEnter}
                    onMouseLeave={handleMouseLeave}
                >
                    <AcademicCapIcon style={styles.icon} />
                    <h3 style={styles.cardTitle}>Trainer<br />Portal</h3>
                </div>
            </div>

            {/* Explore Button */}
            <button
                style={styles.exploreButton}
                onMouseEnter={handleButtonEnter}
                onMouseLeave={handleButtonLeave}
                onClick={() => window.open('https://thesmgroups.com/', '_blank')}
            >
                Explore Our Services
            </button>

            {/* --- KEY FEATURES SECTION --- */}
            {/* <h2 style={styles.sectionTitle}>Key Features</h2>
            <div style={styles.featuresGrid}>
                <div style={styles.featureCard}>
                    <ShieldCheckIcon style={styles.featureIcon} />
                    <h3 style={{ fontWeight: 'bold', marginBottom: '10px' }}>Super Admin Portal</h3>
                    <p style={{ fontSize: '14px', color: '#ccc' }}>Complete control over the entire system ecosystem.</p>
                </div>
                <div style={styles.featureCard}>
                    <BriefcaseIcon style={styles.featureIcon} />
                    <h3 style={{ fontWeight: 'bold', marginBottom: '10px' }}>SPOC Admin Portal</h3>
                    <p style={{ fontSize: '14px', color: '#ccc' }}>Manage college resources and coordinate effectively.</p>
                </div>
                <div style={styles.featureCard}>
                    <AcademicCapIcon style={styles.featureIcon} />
                    <h3 style={{ fontWeight: 'bold', marginBottom: '10px' }}>Trainer Portal</h3>
                    <p style={{ fontSize: '14px', color: '#ccc' }}>Deliver content and track student progress seamlessly.</p>
                </div>
                <div style={styles.featureCard}>
                    <UserGroupIcon style={styles.featureIcon} />
                    <h3 style={{ fontWeight: 'bold', marginBottom: '10px' }}>Centralized Management</h3>
                    <p style={{ fontSize: '14px', color: '#ccc' }}>Holistic management, communications, and centralized control.</p>
                </div>
                <div style={styles.featureCard}>
                    <Cog6ToothIcon style={styles.featureIcon} />
                    <h3 style={{ fontWeight: 'bold', marginBottom: '10px' }}>Streamlined Operations</h3>
                    <p style={{ fontSize: '14px', color: '#ccc' }}>Streamlined processes and efficient communication operations.</p>
                </div>
                <div style={styles.featureCard}>
                    <ComputerDesktopIcon style={styles.featureIcon} />
                    <h3 style={{ fontWeight: 'bold', marginBottom: '10px' }}>Empowered Teaching</h3>
                    <p style={{ fontSize: '14px', color: '#ccc' }}>Empowering teaching skills and maximizing student outcomes.</p>
                </div>
            </div> */}

            {/* --- HOW IT WORKS SECTION --- */}
            {/* <h2 style={styles.sectionTitle}>How It Works</h2>
            <div style={styles.stepsContainer}>
                <div style={styles.stepCard}>
                    <div style={styles.stepNumber}>1</div>
                    <UserPlusIcon style={{ width: '60px', height: '60px', color: '#fff', marginBottom: '20px' }} />
                    <h3 style={{ fontWeight: 'bold', marginBottom: '10px', fontSize: '20px' }}>Register Account</h3>
                    <p style={{ fontSize: '14px', color: '#ccc' }}>Sign up with your details to get started.</p>
                </div>
                <div style={styles.stepCard}>
                    <div style={styles.stepNumber}>2</div>
                    <CheckBadgeIcon style={{ width: '60px', height: '60px', color: '#fff', marginBottom: '20px' }} />
                    <h3 style={{ fontWeight: 'bold', marginBottom: '10px', fontSize: '20px' }}>Admin Approval</h3>
                    <p style={{ fontSize: '14px', color: '#ccc' }}>Wait for Super Admin to verify and approve your role.</p>
                </div>
                <div style={styles.stepCard}>
                    <div style={styles.stepNumber}>3</div>
                    <LockClosedIcon style={{ width: '60px', height: '60px', color: '#fff', marginBottom: '20px' }} />
                    <h3 style={{ fontWeight: 'bold', marginBottom: '10px', fontSize: '20px' }}>Secure Login</h3>
                    <p style={{ fontSize: '14px', color: '#ccc' }}>Access your dashboard securely with role-based permissions.</p>
                </div>
            </div> */}

            {/* --- FOOTER --- */}
            <footer style={styles.footer}>
                <div style={{ marginBottom: '15px' }}>
                    <span style={{ margin: '0 15px', cursor: 'pointer', color: '#fff' }}>About Us</span> |
                    <span style={{ margin: '0 15px', cursor: 'pointer', color: '#fff' }}>Services</span> |
                    <span style={{ margin: '0 15px', cursor: 'pointer', color: '#fff' }}>Contact</span> |
                    <span style={{ margin: '0 15px', cursor: 'pointer', color: '#fff' }}>Privacy Policy</span>
                </div>
                <div>
                    &copy; {new Date().getFullYear()} MBK Technology. All rights reserved.
                </div>
            </footer>

        </div>
    );
};

export default LandingPage;
