import './Input.css';

export const TextArea = ({ label, value, onChange, placeholder, maxLength, ...props }) => {
    return (
        <div className="input-field">
            {label && <label className="input-label">{label}</label>}
            <textarea
                className="input-textarea"
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                maxLength={maxLength}
                rows={6}
                {...props}
            />
            {maxLength && (
                <div className="char-count">
                    {value.length} / {maxLength}
                </div>
            )}
        </div>
    );
};
