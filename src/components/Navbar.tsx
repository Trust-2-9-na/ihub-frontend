import React, { useState } from "react";
import styles from "../styles/componentStyles/Navbar.module.css";

export default function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);

    return (
        <nav className={styles.navbar}>
            <span className={styles.logo}>Inno</span>

            <div className={styles.icons}>
                <button className={styles.iconButton}>
                    {/* ...SVG... */}
                </button>
                <button className={styles.iconButton}>
                    {/* ...SVG... */}
                </button>
            </div>

            <div className="md:hidden">
                <button
                    className={styles.menuButton}
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label="Open menu"
                >
                    {/* ...SVG... */}
                </button>
            </div>

            {menuOpen && (
                <div className={styles.menu}>
                    <button className={styles.menuItem}>Messages</button>
                    <button className={styles.menuItem}>User</button>
                </div>
            )}
        </nav>
    );
}