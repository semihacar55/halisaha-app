import { motion } from "framer-motion";
import { useMemo } from "react";

const VariableFontHoverByRandomLetter = ({
    label,
    className = "",
    fromFontVariationSettings = "'wght' 400, 'slnt' 0",
    toFontVariationSettings = "'wght' 900, 'slnt' 0",
    duration = 0.5,
}) => {
    // Split the label into characters safely
    const letters = useMemo(() => label.split(""), [label]);

    const container = {
        hidden: { opacity: 0 },
        visible: { opacity: 1 },
        hover: {
            transition: {
                staggerChildren: 0.05 // Base staggering, but we'll override or augment with random
            }
        }
    };

    return (
        <motion.span
            className={`${className} inline-block cursor-pointer select-none`}
            variants={container}
            initial="initial"
            whileHover="hover"
            animate="initial"
        >
            {letters.map((letter, i) => (
                <motion.span
                    key={i}
                    className="inline-block"
                    variants={{
                        initial: {
                            fontVariationSettings: fromFontVariationSettings,
                            opacity: 1,
                            transition: { duration: duration }
                        },
                        hover: {
                            fontVariationSettings: toFontVariationSettings,
                            opacity: 1,
                            // Randomizing delay or duration to create "random" feel per letter
                            transition: {
                                duration: duration,
                                delay: Math.random() * 0.2, // Random delay between 0 and 0.2s
                                type: "spring",
                                stiffnes: 300
                            },
                        },
                    }}
                >
                    {letter === " " ? "\u00A0" : letter}
                </motion.span>
            ))}
        </motion.span>
    );
};

export default VariableFontHoverByRandomLetter;
