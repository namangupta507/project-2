"use client"

import { useEffect, useState } from "react";
import { PuffLoader } from "react-spinners";

export const UnderDevelopment = () => {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) return null;
    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            height: 'calc(100vh - 89px)',
            // background: 'radial-gradient(circle, #fffaf0 0%, #fdf2e9 100%)', // Subtle warm background
            fontFamily: 'system-ui, -apple-system, sans-serif'
        }}>
            <div style={{
                padding: '40px',
                borderRadius: '24px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
            }}>
                <PuffLoader color="#ff7427" size={120} />

                <h1 style={{
                    marginTop: '30px',
                    color: '#2d3436', // Darker for better contrast
                    fontWeight: '800',
                    fontSize: '3rem',
                    letterSpacing: '-1px',
                    marginBlockEnd: '10px'
                }}>
                    Coming Soon
                </h1>

                <p style={{
                    color: '#ff7427',
                    fontWeight: '600',
                    fontSize: '1.2rem',
                    textTransform: 'uppercase',
                    letterSpacing: '2px',
                    margin: '0'
                }}>
                    Under Development
                </p>

                <p style={{
                    marginTop: '20px',
                    color: '#636e72',
                    maxWidth: '300px',
                    textAlign: 'center',
                    lineHeight: '1.6'
                }}>
                    We're currently polishing the final details. Check back soon for something amazing!
                </p>
            </div>
        </div>
    )
}