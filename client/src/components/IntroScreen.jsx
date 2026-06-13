import React from "react";
import { motion } from "framer-motion";

const IntroScreen = () => {
  const brandName = "Outfitly";
  const letters = brandName.split("");

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.3
      }
    }
  };

  const item = {
    hidden: { opacity: 0, x: -20 },
    show: { 
      opacity: 1, 
      x: 0,
      transition: {
        duration: 0.8,
        ease: [0.22, 1, 0.36, 1]
      }
    }
  };

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8, ease: "easeInOut" }}
      className="fixed inset-0 z-[100] bg-background flex items-center justify-center overflow-hidden"
    >
      {/* Background radial gradient for premium feel */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(200,169,106,0.06)_0%,transparent_50%)]" />

      <div className="relative flex flex-col items-center">
        <motion.h1
          variants={container}
          initial="hidden"
          animate="show"
          className="text-7xl md:text-9xl font-heading font-medium text-white tracking-wider flex items-baseline"
        >
          {letters.map((char, index) => (
            <motion.span 
              key={index} 
              variants={item}
              style={{ display: "inline-block" }}
            >
              {char}
            </motion.span>
          ))}
          <motion.span
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 1.5, duration: 0.5, type: "spring" }}
            className="text-primary"
          >
            .
          </motion.span>
        </motion.h1>

        {/* Premium Divider reveal */}
        <motion.div
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ delay: 1.8, duration: 1, ease: "easeInOut" }}
          className="w-48 h-[1px] bg-gradient-to-r from-transparent via-primary/50 to-transparent mt-12 origin-center"
        />
        
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 0.3, y: 0 }}
          transition={{ delay: 2.2, duration: 1 }}
          className="text-[10px] uppercase tracking-[0.4em] text-white mt-6 font-light"
        >
          Automated Style Curation
        </motion.p>
      </div>

      {/* Modern mesh gradient corner accents */}
      <div className="absolute -top-32 -left-32 w-[30rem] h-[30rem] bg-primary/5 rounded-full blur-[140px]" />
      <div className="absolute -bottom-32 -right-32 w-[30rem] h-[30rem] bg-primary/5 rounded-full blur-[140px]" />
    </motion.div>
  );
};

export default IntroScreen;
