import { motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

function CountUp({ target, duration = 1200 }) {
  const [value, setValue] = useState(0);
  const startRef = useRef(null);

  useEffect(() => {
    const numTarget = parseFloat(target) || 0;
    startRef.current = performance.now();

    const animate = (now) => {
      const elapsed = now - startRef.current;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.floor(eased * numTarget));
      if (progress < 1) requestAnimationFrame(animate);
      else setValue(numTarget);
    };

    requestAnimationFrame(animate);
  }, [target, duration]);

  return <>{typeof target === 'number' ? value.toLocaleString('en-IN') : target}</>;
}

export default function StatCard({ title, value, subtitle, icon, color = 'blue', delay = 0 }) {
  const colorMap = {
    blue: 'bg-blue-900/30 text-blue-400',
    green: 'bg-green-900/30 text-green-400',
    red: 'bg-red-900/30 text-red-400',
    orange: 'bg-orange-900/30 text-orange-400',
    purple: 'bg-purple-900/30 text-purple-400',
    yellow: 'bg-yellow-900/30 text-yellow-400',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="card p-5"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-400 font-medium">{title}</p>
          <p className="text-3xl font-bold text-slate-100 mt-1">
            {typeof value === 'number' ? <CountUp target={value} /> : value}
          </p>
          {subtitle && <p className="text-xs text-slate-500 mt-1">{subtitle}</p>}
        </div>
        {icon && (
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-lg ${colorMap[color] || colorMap.blue}`}>
            {icon}
          </div>
        )}
      </div>
    </motion.div>
  );
}
