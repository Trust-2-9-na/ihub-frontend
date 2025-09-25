import React, { useState, useEffect, useRef } from "react";
import styles from "../../styles/componentStyles/Navbar.module.css";
import Link from "next/link";
import { useAuth } from "../../context/AuthContext";
import { useRouter } from "next/router";


export default function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);
    const [userDropdownOpen, setUserDropdownOpen] = useState(false);
    const { user, logout } = useAuth();
    const router = useRouter();
    const dropdownRef = useRef<HTMLDivElement>(null);

    const handleLogout = () => {
        logout();
        router.push("/");
        setUserDropdownOpen(false);
    };

    const handleSettings = () => {
        router.push("/settings");
        setUserDropdownOpen(false);
    };

    const handleMessages = () => {
        router.push("/messages");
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
        <nav className={styles.navbar}>
            <Link href="/" className={styles.logo}>
                Inno
            </Link>

            {/* Show different content based on login status */}
            {user ? (
                // Logged in user content
                <>
                    <div className={styles.icons}>
                        <button className={styles.iconButton} aria-label="Notifications">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="24" height="24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                            </svg>
                        </button>
                        
                        <button 
                            className={styles.iconButton} 
                            onClick={handleMessages}
                            aria-label="Messages"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="24" height="24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                            </svg>
                        </button>

                        <div className={styles.userInfo}>
                            <span className={styles.username}>{user.username}</span>
                            <span className={styles.userRole}>{user.role}</span>
                        </div>

                        <div className={styles.userAvatarContainer} ref={dropdownRef}>
                            <button 
                                className={styles.userAvatar}
                                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                                aria-label="User menu"
                            >
                                <div className={styles.avatar}>
                                    {user.username.charAt(0).toUpperCase()}
                                </div>
                                <svg 
                                    className={`${styles.dropdownArrow} ${userDropdownOpen ? styles.dropdownArrowOpen : ''}`}
                                    xmlns="http://www.w3.org/2000/svg" 
                                    fill="none" 
                                    viewBox="0 0 24 24" 
                                    stroke="currentColor" 
                                    width="16" 
                                    height="16"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                            </button>

                            {userDropdownOpen && (
                                <div className={styles.userDropdown}>
                                    <button 
                                        className={styles.userDropdownItem}
                                        onClick={handleSettings}
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="16" height="16">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                        </svg>
                                        Settings
                                    </button>
                                    <button 
                                        className={styles.userDropdownItem}
                                        onClick={handleLogout}
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="16" height="16">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                        </svg>
                                        Logout
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="md:hidden">
                        <button
                            className={styles.menuButton}
                            onClick={() => setMenuOpen(!menuOpen)}
                            aria-label="Open menu"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="24" height="24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                            </svg>
                        </button>
                    </div>

                    {menuOpen && (
                        <div className={styles.menu}>
                            <div className={styles.menuUserInfo}>
                                <span className={styles.menuUsername}>{user.username}</span>
                                <span className={styles.menuUserRole}>{user.role}</span>
                            </div>
                            <Link href={`/dashboard/${user.role.toLowerCase()}`} className={styles.menuItem}>
                                Dashboard
                            </Link>
                            <button className={styles.menuItem} onClick={handleSettings}>
                                Settings
                            </button>
                            <button className={styles.menuItem} onClick={handleLogout}>
                                Logout
                            </button>
                        </div>
                    )}
                </>
            ) : (
                // Not logged in content
                <div className={styles.authButtons}>
                    <Link href="/login" className={styles.authButton}>
                        Login
                    </Link>
                    <Link href="/signup/StudentSignup" className={styles.authButton}>
                        Sign Up
                    </Link>
                </div>
            )}
        </nav>

    );
}