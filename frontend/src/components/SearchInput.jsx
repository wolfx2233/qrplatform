import React from 'react';
import { Search, X } from 'lucide-react';

const SearchInput = ({ value, onChange, placeholder = "Search for food or category..." }) => {
    return (
        <div style={{ padding: 'var(--space-lg)' }}>
            <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pointer-events-none"
                    style={{ paddingLeft: '18px' }}>
                    <Search size={18} style={{ color: value ? 'var(--violet)' : 'rgba(30,26,46,0.4)' }} />
                </div>
                <input
                    type="text"
                    className="block w-full"
                    style={{
                        paddingLeft: '52px',
                        paddingRight: value ? '52px' : '18px',
                        paddingTop: '14px',
                        paddingBottom: '14px',
                        minHeight: '52px',
                        border: '1.5px solid rgba(196,184,248,0.25)',
                        borderRadius: 'var(--radius-md)',
                        background: 'var(--white)',
                        fontFamily: 'var(--font-body)',
                        fontSize: '16px',
                        fontWeight: 400,
                        color: 'var(--midnight)',
                        outline: 'none',
                        transition: 'all 0.2s ease',
                        boxShadow: 'var(--shadow-sm)'
                    }}
                    placeholder={placeholder}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    onFocus={(e) => {
                        e.target.style.borderColor = 'var(--violet)';
                        e.target.style.boxShadow = '0 0 0 4px rgba(126, 110, 220, 0.12)';
                    }}
                    onBlur={(e) => {
                        e.target.style.borderColor = 'rgba(196,184,248,0.25)';
                        e.target.style.boxShadow = 'var(--shadow-sm)';
                    }}
                />
                {value && (
                    <button
                        onClick={() => onChange('')}
                        className="absolute inset-y-0 right-0 flex items-center"
                        style={{
                            paddingRight: '14px',
                            background: 'transparent',
                            border: 'none',
                            cursor: 'pointer'
                        }}
                        aria-label="Clear search"
                    >
                        <div style={{
                            background: 'var(--whisper)',
                            borderRadius: 'var(--radius-pill)',
                            padding: '8px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            transition: 'all 0.2s ease'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.background = 'var(--periwinkle)'}
                        onMouseLeave={(e) => e.currentTarget.style.background = 'var(--whisper)'}>
                            <X size={14} style={{ color: 'var(--midnight)' }} />
                        </div>
                    </button>
                )}
            </div>
        </div>
    );
};

export default SearchInput;
