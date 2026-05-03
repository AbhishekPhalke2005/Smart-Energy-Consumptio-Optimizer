import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Zap, BarChart3, Leaf } from 'lucide-react';
import FloatingIcons from '@/components/FloatingIcons';
import TypingEffect from '@/components/TypingEffect';

const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-background">
      <FloatingIcons />
      
      {/* Gradient orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-primary/3 rounded-full blur-3xl" />

      <motion.div
        className="relative z-10 text-center px-4 max-w-4xl mx-auto"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
      >
        {/* Badge */}
        <motion.div
          className="inline-flex items-center gap-2 glass-card px-4 py-2 mb-8"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Leaf className="w-4 h-4 text-primary" />
          <span className="text-sm text-muted-foreground">SDG 7 · Affordable & Clean Energy</span>
        </motion.div>

        {/* Heading */}
        <motion.h1
          className="text-5xl md:text-7xl font-bold tracking-tight mb-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <span className="glow-text">Smart Energy</span>
          <br />
          <span className="text-foreground">Optimizer</span>
        </motion.h1>

        {/* Typing subtitle */}
        <motion.div
          className="text-lg md:text-xl text-muted-foreground mb-12 h-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <TypingEffect
            texts={[
              'Monitor campus energy consumption in real-time',
              'Reduce carbon footprint with smart analytics',
              'Optimize appliance usage across departments',
              'Track CO₂ emissions and cost savings',
            ]}
          />
        </motion.div>

        {/* CTA Buttons */}
        <motion.div
          className="flex flex-col sm:flex-row gap-4 justify-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <button
            onClick={() => navigate('/form')}
            className="glow-button text-lg"
          >
            <Zap className="inline w-5 h-5 mr-2" />
            Get Started
          </button>
          <button
            onClick={() => navigate('/dashboard')}
            className="glass-card px-8 py-3 font-semibold text-foreground hover:bg-card/70 transition-all duration-300 text-lg"
          >
            <BarChart3 className="inline w-5 h-5 mr-2" />
            View Dashboard
          </button>
        </motion.div>

        {/* Feature cards */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-20"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
        >
          {[
            { icon: '⚡', title: 'Real-time Tracking', desc: 'Monitor energy usage across all campus buildings' },
            { icon: '📊', title: 'Smart Analytics', desc: 'AI-powered insights to optimize consumption' },
            { icon: '🌱', title: 'Carbon Footprint', desc: 'Track CO₂ emissions with tree equivalents' },
          ].map((f, i) => (
            <motion.div
              key={i}
              className="glass-card-hover p-6 text-left"
              whileHover={{ y: -4 }}
              transition={{ duration: 0.2 }}
            >
              <div className="text-3xl mb-3">{f.icon}</div>
              <h3 className="font-semibold text-foreground mb-1">{f.title}</h3>
              <p className="text-sm text-muted-foreground">{f.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Home;
