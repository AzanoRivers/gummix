import gumixLogo from '@/assets/gumix-logo.svg';
import './LogoGumix.css';
interface LogoProps {
    size?: number;
    href?: string;
    link?: boolean;
    className?: string;
}
/**
 * LogoGumix Component - Reusable brand logo with hover effect
 * @author AzanoRivers | VibeCoding with Claude Sonnet 4.5
 */
export function LogoGumix({ size = 64, href = 'https://github.com/AzanoRivers/gumix', link = true, className = '' }: LogoProps) {
    return (
        <div className={`flex items-center justify-center ${className}`} style={{ width: size, height: size }}>
            {link ? (
                <a className="w-full h-full" href={href} target="_blank" rel="noopener noreferrer">
                    <img
                        src={gumixLogo}
                    className="logo-image w-full h-full object-contain"
                    alt="Gumix logo"
                />
            </a>
            ) : (
                <img
                    src={gumixLogo}
                    className={`logo-image w-full h-full object-contain ${className}`}
                    alt="Gumix logo"
                />
            )}
        </div>
    );
}
