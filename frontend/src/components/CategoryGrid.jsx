import React from 'react';

const CategoryGrid = ({ categories, activeCategory, onSelectCategory }) => {
    return (
        <div className="grid grid-cols-2 gap-4 px-4 py-6">
            {categories.map((cat) => (
                <button
                    key={cat.id}
                    onClick={() => onSelectCategory(cat.id)}
                    className={`relative h-24 rounded-xl overflow-hidden transition-transform active:scale-95 group ${activeCategory === cat.id ? 'ring-2 ring-violet ring-offset-2' : ''
                        }`}
                    style={{ boxShadow: 'var(--shadow-sm)' }}
                >
                    {/* Background Image */}
                    <img
                        src={cat.image}
                        alt={cat.name}
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />

                    {/* Overlay */}
                    <div className="absolute inset-0 bg-midnight/40 group-hover:bg-midnight/50 transition-colors" />

                    {/* Text */}
                    <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-white font-display font-700 text-lg tracking-wide uppercase drop-shadow-md">
                            {cat.name}
                        </span>
                    </div>
                </button>
            ))}
        </div>
    );
};

export default CategoryGrid;
