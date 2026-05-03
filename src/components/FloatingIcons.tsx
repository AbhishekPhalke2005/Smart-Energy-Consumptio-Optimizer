import { Zap, Sun, Wind, Battery, Lightbulb, Plug } from 'lucide-react';
import { motion } from 'framer-motion';

const icons = [
  { Icon: Zap, x: '10%', y: '20%', delay: 0, size: 32 },
  { Icon: Sun, x: '80%', y: '15%', delay: 1, size: 40 },
  { Icon: Wind, x: '70%', y: '70%', delay: 2, size: 28 },
  { Icon: Battery, x: '15%', y: '75%', delay: 3, size: 36 },
  { Icon: Lightbulb, x: '50%', y: '10%', delay: 0.5, size: 30 },
  { Icon: Plug, x: '90%', y: '50%', delay: 1.5, size: 24 },
];

const FloatingIcons = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none">
    {icons.map(({ Icon, x, y, delay, size }, i) => (
      <motion.div
        key={i}
        className="absolute text-primary/10"
        style={{ left: x, top: y }}
        animate={{
          y: [0, -20, -10, 0],
          rotate: [0, 5, -3, 0],
        }}
        transition={{
          duration: 6 + i * 0.5,
          repeat: Infinity,
          delay,
          ease: 'easeInOut',
        }}
      >
        <Icon size={size} />
      </motion.div>
    ))}
  </div>
);

export default FloatingIcons;
