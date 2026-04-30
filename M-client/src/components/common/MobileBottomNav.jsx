"use client";
import { usePathname, useSearchParams } from 'next/navigation';
"use client";

import { useState, useEffect } from "react";
import { usePathname, useSearchParams } from 'next/navigation';

import { motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import {
  Home,
  Users,
  Calendar,
  Clock,
  MoreHorizontal,
  CreditCard,
  Building,
  MessageSquareMore,
} from "lucide-react";

export default function MobileBottomNav() {
  const { currentUser } = useAuth();
  const pathname = usePathname();
  const user = currentUser || {};

  // Define primary quick links grouped by role (Max 4-5 for mobile)
  const navMap = {
    SuperAdmin: [
      { name: "Home", href: "/dashboard", icon: Home },
      { name: "Chat Box", href: "/chat", icon: MessageSquareMore },
      { name: "Trainers", href: "/trainers", icon: Users },
      { name: "Companies", href: "/companies", icon: Building },
      { name: "More", href: "/accounts", icon: MoreHorizontal },
    ],
    SPOCAdmin: [
      { name: "Home", href: "/spoc/dashboard", icon: Home },
      { name: "Chat Box", href: "/chat", icon: MessageSquareMore },
      { name: "Schedule", href: "/spoc/schedule", icon: Calendar },
      { name: "Check-In", href: "/spoc/attendance", icon: Clock },
      { name: "More", href: "/spoc/trainers", icon: MoreHorizontal },
    ],
    CollegeAdmin: [
      { name: "Home", href: "/spoc/dashboard", icon: Home },
      { name: "Chat Box", href: "/chat", icon: MessageSquareMore },
      { name: "Schedule", href: "/spoc/schedule", icon: Calendar },
      { name: "Check-In", href: "/spoc/attendance", icon: Clock },
      { name: "More", href: "/spoc/trainers", icon: MoreHorizontal },
    ],
    AccouNDAnt: [
      { name: "Home", href: "/accouNDAnt/dashboard", icon: Home },
      { name: "Salary", href: "/accouNDAnt/salary", icon: CreditCard },
      { name: "Payments", href: "/accouNDAnt/payments", icon: Clock },
      { name: "More", href: "/accouNDAnt/documents", icon: MoreHorizontal },
    ],
    Trainer: [
      { name: "Home", href: "/trainer/dashboard", icon: Home },
      { name: "Chat Box", href: "/chat", icon: MessageSquareMore },
      { name: "Schedule", href: "/trainer/schedule", icon: Calendar },
    ],
  };
  const links = navMap[user?.role] || navMap["Trainer"];

  // Ensure mobile bottom nav shows for developers as requested
  if (user?.role === "Trainer") {
    // Nav works for both verified and unverified trainers based on latest config
  }

  return (
    <div className="wa-global-bottom-nav md:hidden fixed bottom-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-t border-border pb-safe">
      <nav className="flex justify-around items-center h-16 px-2 relative">
        {links.map((link) => {
          const isActive = pathname.startsWith(link.href) && 
            (link.href !== "/trainer/dashboard" || pathname === "/trainer/dashboard" || pathname === "/trainer/");

          return (
            <NavLink
              key={link.name}
              to={link.href}
              className="relative flex flex-col items-center justify-center w-full h-full space-y-1 text-muted-foreground"
            >
              {isActive && (
                <motion.div
                  layoutId="bubble"
                  className="absolute inset-0 bg-primary/10 rounded-xl"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
              <link.icon
                className={`w-6 h-6 z-10 transition-colors ${
                  isActive ? "text-primary" : "text-muted-foreground"
                }`}
              />
              <span
                className={`text-[10px] font-medium z-10 transition-colors ${
                  isActive ? "text-primary" : "text-muted-foreground"
                }`}
              >
                {link.name}
              </span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
