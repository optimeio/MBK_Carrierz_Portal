"use client";

import React, { useCallback, useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
    AcademicCapIcon,
    ArrowRightIcon,
    ArrowTopRightOnSquareIcon,
    Bars3Icon,
    BriefcaseIcon,
    BuildingOffice2Icon,
    CameraIcon,
    CalendarDaysIcon,
    ChatBubbleLeftRightIcon,
    GlobeAltIcon,
    MapPinIcon,
    MegaphoneIcon,
    PhoneIcon,
    PlayCircleIcon,
    SparklesIcon,
    UserGroupIcon,
    XMarkIcon
} from '@heroicons/react/24/outline';
import HeroSection from '@/features/auth/pages/HeroSection';
import { useAuth } from '@/context/AuthContext';
import { getDashboardRouteByRole } from '@/utils/authRoles';
import { prefetchPortalRoutes } from '@/utils/portalPrefetch';
import { warmPortalDataBundle } from '@/utils/portalDataPrefetch';
import '@/features/auth/pages/LandingPage.css';

const LoginModal = dynamic(() => import('@/features/auth/components/LoginModal'), {
    ssr: false,
    loading: () => null,
});

const navItems = [
    { id: 'home', label: 'Home', target: 'hero-section' },
    { id: 'courses', label: 'Courses', route: '/courses' },
    { id: 'announcement', label: 'Announcement', target: 'announcement-section' },
    { id: 'contact', label: 'Contact', route: '/contact' },
    { id: 'about', label: 'About', route: '/about' }
];

const promoteCards = [
    {
        id: 'p1',
        title: 'Training + Placement Master Portal',
        description: 'Single digital backbone to connect training flow, trainer management, and placement operations.',
        icon: SparklesIcon
    },
    {
        id: 'p2',
        title: 'Operational Visibility',
        description: 'Track onboarding, role workflows, and progress clearly with a modern professional interface.',
        icon: BuildingOffice2Icon
    },
    {
        id: 'p3',
        title: 'Multi-Role Access',
        description: 'Students, trainers, and job seekers are managed securely under one connected portal.',
        icon: UserGroupIcon
    }
];

const announcements = [
    {
        id: 'a1',
        title: 'Master Portal Live for Registrations',
        detail: 'Student Register, Trainer Register, and Job Register are active now in MBK Carrierz.',
        date: 'February 14, 2026'
    },
    {
        id: 'a3',
        title: 'Unified Business Footer Published',
        detail: 'Official business data and social links are integrated with structured schema.',
        date: 'February 14, 2026'
    }
];

const registerCards = [
    {
        id: 'student',
        title: 'Student Register',
        description: 'Create your student profile for training batches, certification flow, and placement pipeline.',
        cta: 'Student Register',
        icon: UserGroupIcon,
        route: '/signup'
    },
    {
        id: 'trainer',
        title: 'Trainer Register',
        description: 'Join as a trainer and manage sessions, attendance, and skill development delivery.',
        cta: 'Trainer Register',
        icon: AcademicCapIcon,
        route: '/trainer-signup'
    },
    {
        id: 'job',
        title: 'Job Register',
        description: 'Register for job opportunities and connect with placement-driven company requirements.',
        cta: 'Job Register',
        icon: BriefcaseIcon,
        route: '/signup?type=job'
    }
];

const socialLinks = [
    { id: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/mbk-technology-ab40113b0/', icon: BriefcaseIcon },
    { id: 'facebook', label: 'Facebook', href: 'https://www.facebook.com/mbktechnologysalem8/', icon: UserGroupIcon },
    { id: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/mbk_tech_digital/', icon: CameraIcon },
    { id: 'youtube', label: 'YouTube', href: 'https://www.youtube.com/@MbkTechnology8', icon: PlayCircleIcon },
    {
        id: 'justdial',
        label: 'Justdial',
        href: 'https://www.justdial.com/Salem/The-Mbk-Technologies-Fairlands-Police-Station-Opposite-Suramangalam/0427PX427-X427-241028223556-X2F9_BZDET',
        icon: MapPinIcon
    },
    { id: 'whatsapp', label: 'WhatsApp', href: 'https://wa.me/918807653965', icon: ChatBubbleLeftRightIcon }
];

const localBusinessSchema = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: 'MBK Technology',
    url: 'https://www.mbktechnologies.info/',
    logo: 'https://www.mbktechnologies.info/img/mbk.png',
    telephone: '+918807653965',
    address: {
        '@type': 'PostalAddress',
        streetAddress: '259-B, III Floor, OM Shiva Towers',
        addressLocality: 'Salem',
        addressRegion: 'Tamil Nadu',
        postalCode: '636004',
        addressCountry: 'IN'
    },
    sameAs: socialLinks.map((item) => item.href)
};

const LandingPageContent = ({ initialLoginOpen = false }) => {
    const router = useRouter();
    const { currentUser, loading, setAuthUser } = useAuth();
    const [menuOpen, setMenuOpen] = useState(false);
    const [loginModalOpen, setLoginModalOpen] = useState(Boolean(initialLoginOpen));

    useEffect(() => {
        // If prop was set to open login initially, clean up the URL query param without causing cascading renders
        if (initialLoginOpen) {
            const url = new URL(window.location.href);
            url.searchParams.delete('login');
            const nextSearch = url.searchParams.toString();
            const nextUrl = `${url.pathname}${nextSearch ? `?${nextSearch}` : ''}${url.hash}`;
            window.history.replaceState(null, '', nextUrl);
        }
    }, [initialLoginOpen]);

    useEffect(() => {
        if (loading || !currentUser) return;
        const accessToken = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
        if (!accessToken) {
            setAuthUser?.(null);
            return;
        }

        const targetRoute = getDashboardRouteByRole(currentUser.role, currentUser.email);
        prefetchPortalRoutes(router, currentUser.role, currentUser.email);

        void (async () => {
            try {
                await warmPortalDataBundle();
            } catch (error) {
                console.warn('Portal data warmup failed before navigation:', error);
            }
            router.replace(targetRoute);
        })();
    }, [loading, currentUser, router, setAuthUser]);

    const scrollTo = useCallback((targetId) => {
        const section = document.getElementById(targetId);
        if (section) {
            section.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        setMenuOpen(false);
    }, []);

    return (
        <div className="landing-shell">
            <div className="landing-grid-overlay" aria-hidden="true" />
            <div className="landing-glow landing-glow-a" aria-hidden="true" />
            <div className="landing-glow landing-glow-b" aria-hidden="true" />

            <main className="landing-content" id="home-section">
                <nav className="top-nav" aria-label="Main Navigation">
                    <button type="button" className="brand" onClick={() => scrollTo('hero-section')}>
                        <Image
                            src="/mbk_tech_cyan.png"
                            alt="MBK Carrierz"
                            className="brand-logo"
                            width={48}
                            height={48}
                            priority
                            fetchPriority="high"
                            sizes="(max-width: 900px) 40px, 48px"
                        />
                        <span className="brand-text">MBK Carrierz</span>
                    </button>

                    <div className="nav-links" role="menubar">
                        {navItems.map((item) =>
                            item.route ? (
                                <Link
                                    key={item.id}
                                    href={item.route}
                                    className="nav-link"
                                    role="menuitem"
                                    aria-label={`Go to ${item.label} page`}
                                >
                                    {item.label}
                                </Link>
                            ) : (
                                <button
                                    key={item.id}
                                    type="button"
                                    className="nav-link"
                                    onClick={() => scrollTo(item.target)}
                                    role="menuitem"
                                    aria-label={`Scroll to ${item.label} section`}
                                >
                                    {item.label}
                                </button>
                            )
                        )}
                    </div>

                    <div className="nav-actions">
                        <button 
                            type="button" 
                            className="nav-btn nav-btn-login" 
                            onClick={() => setLoginModalOpen(true)}
                            aria-label="Open login modal"
                        >
                            Login
                        </button>
                    </div>

                    <button
                        type="button"
                        className="nav-menu-btn"
                        aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                        onClick={() => setMenuOpen((open) => !open)}
                    >
                        {menuOpen ? <XMarkIcon /> : <Bars3Icon />}
                    </button>
                </nav>

                {menuOpen && (
                    <div className="mobile-menu">
                        {navItems.map((item) =>
                            item.route ? (
                                <button
                                    key={`m-${item.id}`}
                                    type="button"
                                    className="mobile-link"
                                    onClick={() => { setMenuOpen(false); router.push(item.route); }}
                                >
                                    {item.label}
                                </button>
                            ) : (
                                <button
                                    key={`m-${item.id}`}
                                    type="button"
                                    className="mobile-link"
                                    onClick={() => scrollTo(item.target)}
                                >
                                    {item.label}
                                </button>
                            )
                        )}
                        <button
                            type="button"
                            className="mobile-link"
                            onClick={() => {
                                setMenuOpen(false);
                                setLoginModalOpen(true);
                            }}
                        >
                            Login
                        </button>
                    </div>
                )}

                <HeroSection
                    onGetStarted={() => scrollTo('register-section')}
                    onLearnMore={() => scrollTo('promote-section')}
                />

                <section id="promote-section" className="section-block promote-section" aria-label="Promote Add Section">
                    <div className="section-head">
                        <h2>
                            <SparklesIcon className="section-head-icon" />
                            Promote Add Section
                        </h2>
                        <p>Modern view to present training strength, placement connectivity, and platform value.</p>
                    </div>

                    <div className="promote-grid">
                        {promoteCards.map((card) => {
                            const Icon = card.icon;
                            return (
                                <article key={card.id} className="promote-card">
                                    <div className="promote-icon-wrap">
                                        <Icon className="promote-icon" />
                                    </div>
                                    <h3>{card.title}</h3>
                                    <p>{card.description}</p>
                                </article>
                            );
                        })}
                    </div>
                </section>

                <section id="announcement-section" className="section-block announcement-section" aria-label="Announcement Section">
                    <div className="section-head">
                        <h2>
                            <MegaphoneIcon className="section-head-icon" />
                            Announcement Section
                        </h2>
                        <p>Current updates and official portal notices.</p>
                    </div>

                    <div className="announcement-grid">
                        {announcements.map((item) => (
                            <article key={item.id} className="announcement-card">
                                <div className="announcement-date">
                                    <CalendarDaysIcon />
                                    <span>{item.date}</span>
                                </div>
                                <h3>{item.title}</h3>
                                <p>{item.detail}</p>
                            </article>
                        ))}
                    </div>
                </section>

                <section id="register-section" className="section-block register-section" aria-label="Register Section">
                    <div className="section-head">
                        <h2>
                            <UserGroupIcon className="section-head-icon" />
                            Register Section
                        </h2>
                        <p>Choose your registration type: Student Register, Trainer Register, or Job Register.</p>
                    </div>

                    <div className="register-grid">
                        {registerCards.map((card) => {
                            const Icon = card.icon;
                            return (
                                <article key={card.id} className="register-card">
                                    <div className="register-icon-wrap">
                                        <Icon className="register-icon" />
                                    </div>
                                    <h3>{card.title}</h3>
                                    <p>{card.description}</p>
                                    <Link href={card.route} className="register-btn" style={{ textDecoration: 'none' }}>
                                        {card.cta}
                                        <ArrowTopRightOnSquareIcon className="register-btn-icon" />
                                    </Link>
                                </article>
                            );
                        })}
                    </div>
                </section>

                <footer id="footer-section" className="footer-section" aria-label="Footer Section">
                    <div className="footer-grid">
                        <section>
                            <h3>MBK Technology</h3>
                            <p className="footer-item">
                                <MapPinIcon className="footer-item-icon" aria-hidden="true" />
                                <span>259-B, III Floor, OM Shiva Towers</span>
                            </p>
                            <p className="footer-item">
                                <MapPinIcon className="footer-item-icon" aria-hidden="true" />
                                <span>Salem, Tamil Nadu - 636004, India</span>
                            </p>
                            <p className="footer-item">
                                <PhoneIcon className="footer-item-icon" aria-hidden="true" />
                                <a href="tel:+918807653965">+91 88076 53965</a>
                            </p>
                            <p className="footer-item">
                                <GlobeAltIcon className="footer-item-icon" aria-hidden="true" />
                                <a href="https://www.mbktechnologies.info/" target="_blank" rel="noreferrer">
                                    www.mbktechnologies.info
                                </a>
                            </p>
                        </section>

                        <section>
                            <h4>Quick Register</h4>
                            <p>
                                <Link href="/signup" className="footer-register-link" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <ArrowRightIcon className="footer-link-icon" aria-hidden="true" />
                                    Student Register
                                </Link>
                            </p>
                            <p>
                                <Link href="/trainer-signup" className="footer-register-link" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <ArrowRightIcon className="footer-link-icon" aria-hidden="true" />
                                    Trainer Register
                                </Link>
                            </p>
                            <p>
                                <Link href="/signup?type=job" className="footer-register-link" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <ArrowRightIcon className="footer-link-icon" aria-hidden="true" />
                                    Job Register
                                </Link>
                            </p>
                        </section>

                        <section>
                            <h4>Support</h4>
                            <p className="footer-item">
                                <ChatBubbleLeftRightIcon className="footer-item-icon" aria-hidden="true" />
                                <a href="https://wa.me/918807653965" target="_blank" rel="noreferrer">WhatsApp Support</a>
                            </p>
                            <p className="footer-item">
                                <PlayCircleIcon className="footer-item-icon" aria-hidden="true" />
                                <a href="https://www.youtube.com/@MbkTechnology8" target="_blank" rel="noreferrer">Official YouTube</a>
                            </p>
                        </section>
                    </div>

                    <div className="footer-social-row" aria-label="Social links">
                        {socialLinks.map((item) => {
                            const Icon = item.icon;
                            return (
                            <a key={item.id} href={item.href} target="_blank" rel="noreferrer" aria-label={`Open ${item.label}`}>
                                <Icon className="footer-social-icon" aria-hidden="true" />
                                {item.label}
                            </a>
                            );
                        })}
                    </div>

                    <p className="footer-copy">Copyright {new Date().getFullYear()} MBK Technology. All rights reserved.</p>
                </footer>

                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
                />
            </main>
            {loginModalOpen && (
                <LoginModal isOpen={loginModalOpen} onClose={() => setLoginModalOpen(false)} />
            )}
        </div>
    );
};

const LandingPage = ({ initialLoginOpen = false }) => {
  return <LandingPageContent initialLoginOpen={initialLoginOpen} />;
};

export default LandingPage;
