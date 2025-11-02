import React, { useState, useEffect, useRef } from "react";

import Link from "next/link";
import Image from "next/image";
import { useAuth } from '../../context/AuthContext';
import { useRouter } from "next/router";
import logo from "../../assets/logo.png";
import { NotificationDropdown } from "../notification";
import { useNotifications } from "../../hooks/useNotifications";


import { Buttons } from '../buttons/index';
interface NavbarProps {
  onMenuClick?: () => void;
}

export default function Navbar({ onMenuClick }: NavbarProps) {
    const [userDropdownOpen, setUserDropdownOpen] = useState(false);
    const { user, logout } = useAuth();
    const router = useRouter();
    
    const dropdownRef = useRef<HTMLDivElement>(null);
    const { notifications, unreadCount, markAsRead, markAsUnread, archiveNotification, deleteNotification, markAllAsRead } = useNotifications();

    const handleLogout = () => {
        logout();
        if (typeof window !== 'undefined') {
            window.location.href = "/auth/login";
        }
        setUserDropdownOpen(false);
    };

    const handleSettings = () => {
        if (typeof window !== 'undefined') {
            window.location.href = "/settings";
        }
        setUserDropdownOpen(false);
    };

    const handleProfile = () => {
        if (typeof window !== 'undefined') {
            window.location.href = "/profile";
        }
        setUserDropdownOpen(false);
    };

    const handleMessages = () => {
        if (typeof window !== 'undefined') {
            window.location.href = "/messages";
        }
    };

    const handleViewAllNotifications = () => {
        if (typeof window !== 'undefined') {
            window.location.href = "/notifications";
        }
    };

    const handleNotificationAction = (notification: any) => {
        if (notification.actionUrl && typeof window !== 'undefined') {
            window.location.href = notification.actionUrl;
        }
    };

    const handleMarkAsRead = (notification: any) => {
        markAsRead(notification.id);
    };

    const handleMarkAsUnread = (notification: any) => {
        markAsUnread(notification.id);
    };

    const handleArchive = (notification: any) => {
        archiveNotification(notification.id);
    };

    const handleDelete = (notification: any) => {
        deleteNotification(notification.id);
    };

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setUserDropdownOpen(false);
            }
        };

        if (userDropdownOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [userDropdownOpen]);

    return (
        <nav className="bg-primary-700 px-4 py-2 flex items-center justify-between">
            <Link href="/" className="flex items-center">
                <Image 
                    src={logo} 
                    alt="Inno Logo" 
                    width={60} 
                    height={30}
                    priority
                />
            </Link>


            {/* Show different content based on login status */}
            {user ? (
                // Logged in user content
                <div className="flex items-center space-x-4">
                    <NotificationDropdown
                        notifications={notifications}
                        unreadCount={unreadCount}
                        onMarkAsRead={handleMarkAsRead}
                        onMarkAsUnread={handleMarkAsUnread}
                        onArchive={handleArchive}
                        onDelete={handleDelete}
                        onAction={handleNotificationAction}
                        onMarkAllAsRead={markAllAsRead}
                        onViewAll={handleViewAllNotifications}
                    />
                    
                    <Buttons 
                        variant="text"
                        size="small"
                        onClick={handleMessages}
                        aria-label="Messages"
                        className="p-2 text-white hover:text-primary-100"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="24" height="24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                    </Buttons>

                    <div className="hidden md:flex flex-col text-right">
                        <span className="text-sm font-medium text-white">{user.username}</span>
                        <span className="text-xs text-primary-100 capitalize">{user.role}</span>
                    </div>

                    <div className="relative" ref={dropdownRef}>
                        <Buttons 
                            variant="text"
                            size="small"
                            onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                            aria-label="User menu"
                            className="flex items-center space-x-2 p-2 text-white hover:text-primary-100"
                        >
                            <div className="w-8 h-8 bg-white text-primary-700 rounded-full flex items-center justify-center text-sm font-semibold">
                                {user.username.charAt(0).toUpperCase()}
                            </div>
                            <svg 
                                className={`w-4 h-4 transition-transform ${userDropdownOpen ? 'rotate-180' : ''}`}
                                xmlns="http://www.w3.org/2000/svg" 
                                fill="none" 
                                viewBox="0 0 24 24" 
                                stroke="currentColor" 
                                width="16" 
                                height="16"
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                        </Buttons>

                        {userDropdownOpen && (
                            <div className="absolute right-0 mt-2 w-64 bg-background-primary rounded-lg shadow-lg border border-border-primary py-2 z-50">
                                {/* Mobile Navigation Options */}
                                <div className="md:hidden">
                                    <Buttons 
                                        variant="text"
                                        size="small"
                                        onClick={() => {
                                            if (typeof window !== 'undefined') {
                                                window.location.href = `/dashboard/${user.role.toLowerCase()}`;
                                            }
                                            setUserDropdownOpen(false);
                                        }}
                                        className="w-full flex items-center space-x-3 px-4 py-2 text-left text-text-primary hover:bg-background-secondary"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="16" height="16">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5a2 2 0 012-2h4a2 2 0 012 2v2H8V5z" />
                                        </svg>
                                        Dashboard
                                    </Buttons>
                                    
                                    {/* Role-specific navigation */}
                                    {user.role === 'student' && (
                                        <Buttons 
                                            variant="text"
                                            size="small"
                                            onClick={() => {
                                                if (typeof window !== 'undefined') {
                                                    window.location.href = '/projects';
                                                }
                                                setUserDropdownOpen(false);
                                            }}
                                            className="w-full flex items-center space-x-3 px-4 py-2 text-left text-text-primary hover:bg-background-secondary"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="16" height="16">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                                            </svg>
                                            Projects
                                        </Buttons>
                                    )}
                                    
                                    {user.role === 'mentor' && (
                                        <Buttons 
                                            variant="text"
                                            size="small"
                                            onClick={() => {
                                                if (typeof window !== 'undefined') {
                                                    window.location.href = '/reports';
                                                }
                                                setUserDropdownOpen(false);
                                            }}
                                            className="w-full flex items-center space-x-3 px-4 py-2 text-left text-text-primary hover:bg-background-secondary"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="16" height="16">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                            </svg>
                                            Reports
                                        </Buttons>
                                    )}
                                    
                                    {user.role === 'supervisor' && (
                                        <Buttons 
                                            variant="text"
                                            size="small"
                                            onClick={() => {
                                                if (typeof window !== 'undefined') {
                                                    window.location.href = '/manage-mentors';
                                                }
                                                setUserDropdownOpen(false);
                                            }}
                                            className="w-full flex items-center space-x-3 px-4 py-2 text-left text-text-primary hover:bg-background-secondary"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="16" height="16">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                                            </svg>
                                            Manage Mentors
                                        </Buttons>
                                    )}
                                    
                                    {user.role === 'admin' && (
                                        <Buttons 
                                            variant="text"
                                            size="small"
                                            onClick={() => {
                                                // Redirect to appropriate admin dashboard based on admin type
                                                if (typeof window !== 'undefined') {
                                                    if (user.adminType === 'SystemAdmin') {
                                                        window.location.href = '/dashboard/admin/system';
                                                    } else {
                                                        window.location.href = '/dashboard/admin/operations';
                                                    }
                                                }
                                                setUserDropdownOpen(false);
                                            }}
                                            className="w-full flex items-center space-x-3 px-4 py-2 text-left text-text-primary hover:bg-background-secondary"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="16" height="16">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                            </svg>
                                            Admin Dashboard
                                        </Buttons>
                                    )}
                                    
                                    <div className="border-t border-border-primary my-2"></div>
                                </div>
                                
                                {/* Common Options */}
                                <Buttons 
                                    variant="text"
                                    size="small"
                                    onClick={handleProfile}
                                    className="w-full flex items-center space-x-3 px-4 py-2 text-left text-text-primary hover:bg-background-secondary"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="16" height="16">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                    </svg>
                                    Profile
                                </Buttons>
                                <Buttons 
                                    variant="text"
                                    size="small"
                                    onClick={handleSettings}
                                    className="w-full flex items-center space-x-3 px-4 py-2 text-left text-text-primary hover:bg-background-secondary"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="16" height="16">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                    Settings
                                </Buttons>
                                <Buttons 
                                    variant="text"
                                    size="small"
                                    onClick={handleLogout}
                                    className="w-full flex items-center space-x-3 px-4 py-2 text-left text-error hover:bg-error/10"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="16" height="16">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                    </svg>
                                    Logout
                                </Buttons>
                            </div>
                        )}
                    </div>
                </div>
            ) : (
                // Not logged in content
                <div className="flex items-center space-x-4">
                    <Link href="/auth/login" className="px-4 py-2 text-white hover:text-primary-100 transition-colors-fast">
                        Login
                    </Link>
                    <Link href="/auth/signup" className="px-4 py-2 bg-white text-primary-700 rounded-lg hover:bg-primary-100 transition-colors-fast">
                        Sign Up
                    </Link>
                </div>
            )}
        </nav>

    );
}
