import React, { useRef, useEffect } from 'react';
import { motion } from 'framer-motion';

const CategoryNav = ({ categories, activeCategory, onSelectCategory }) => {
    const scrollRef = useRef(null);


    useEffect(() => {
        if (scrollRef.current) {
            const activeBtn = scrollRef.current.querySelector(`[data-id="${activeCategory}"]`);
            if (activeBtn) {
                activeBtn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
            }
        }
    }, [activeCategory]);

    return (
        <nav className="py-2 bg-white border-b" style={{ borderColor: 'var(--border)' }}>
            <div
                ref={scrollRef}
                className="flex px-4 gap-2 overflow-x-auto no-scrollbar scroll-smooth items-center"
            >
                {categories.map((cat) => {
                    const isActive = activeCategory === cat.id;
                    return (
                        <motion.button
                            key={cat.id}
                            data-id={cat.id}
                            onClick={() => onSelectCategory(cat.id)}
                            whileTap={{ scale: 0.95 }}
                            className={`
                                group relative flex flex-col items-center gap-2 px-3 py-2 rounded-none transition-colors duration-150 min-w-22 outline-none
                                ${isActive
                                    ? 'text-violet bg-whisper'
                                    : 'text-midnight/65 hover:text-midnight bg-white'
                                }
                            `}
                        >
                            <motion.div
                                className={`
                                    relative z-10 w-14 h-14 rounded-lg overflow-hidden border transition-colors
                                    ${isActive
                                        ? 'border-violet/60'
                                        : 'border-periwinkle/40 group-hover:border-violet/50'
                                    }
                                `}
                            >
                                <motion.img
                                    src={cat.image}
                                    alt={cat.name}
                                    className="w-full h-full object-cover"
                                    initial={{ scale: 1 }}
                                    whileHover={{ scale: 1.02 }}
                                    transition={{ duration: 0.15 }}
                                    loading="lazy"
                                />
                            </motion.div>

                            <span
                                className="relative z-10 transition-colors"
                                style={{
                                    fontSize: '11px',
                                    fontWeight: 500,
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.6px',
                                    color: isActive ? 'var(--violet)' : 'var(--text-secondary)'
                                }}>
                                {cat.name}
                            </span>

                            {/* No extra active indicator dot in minimal mode */}
                        </motion.button>
                    );
                })}
            </div>
        </nav>
    );
};

export default CategoryNav;

