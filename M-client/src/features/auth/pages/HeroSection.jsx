"use client";

import React from 'react';
import dynamic from 'next/dynamic';
import '@/features/auth/pages/hero.css';

const Orb = dynamic(() => import('@/components/common/Orb'), {
    ssr: false,
    loading: () => <div className="rb-hero-orb-fallback" aria-hidden="true" />,
});

const HeroSection = ({ onGetStarted, onLearnMore }) => (
    <section id="hero-section" className="rb-hero-shell" aria-label="Hero Section">
        <div className="rb-hero-canvas" aria-hidden="true">
            <Orb
                hoverIntensity={2.35}
                rotateOnHover={true}
                hue={210}
                forceHoverState={false}
                backgroundColor="#0F3656"
            />
        </div>

        <div className="rb-hero-content">
            <h1>MBK CARRIERz will create the future for you!</h1>
            <div className="rb-hero-cta-row">
                <button type="button" className="rb-hero-cta rb-hero-cta-primary" onClick={onGetStarted}>
                    Get Started
                </button>
                <button type="button" className="rb-hero-cta rb-hero-cta-secondary" onClick={onLearnMore}>
                    Learn More
                </button>
            </div>
        </div>
    </section>
);

export default HeroSection;
