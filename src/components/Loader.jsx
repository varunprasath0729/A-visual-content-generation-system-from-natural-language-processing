import { Loader2 } from 'lucide-react';
import './Loader.css';

export const Loader = ({ text = "Processing..." }) => {
    return (
        <div className="loader-container">
            <Loader2 className="loader-spinner" size={48} />
            <p className="loader-text">{text}</p>
        </div>
    );
};
