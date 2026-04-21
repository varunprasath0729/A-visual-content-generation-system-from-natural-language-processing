import { Loader2 } from 'lucide-react';
import './Button.css';

/**
 * Reusable Button Component
 * @param {Object} props
 * @param {string} [props.variant='primary'] - primary, secondary, outline
 * @param {boolean} [props.isLoading=false] - Shows loading spinner
 * @param {React.ReactNode} props.children
 * @param {React.ButtonHTMLAttributes} props - Standard button attributes
 */
export const Button = ({
    variant = 'primary',
    isLoading = false,
    children,
    className = '',
    disabled,
    ...props
}) => {
    return (
        <button
            className={`btn btn-${variant} ${className}`}
            disabled={isLoading || disabled}
            {...props}
        >
            {isLoading && <Loader2 className="spinner" size={18} />}
            {children}
        </button>
    );
};
