import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import heroBg from '@/assets/hero-bg.png';

export function HeroSection() {
  return (
    <section className="relative overflow-hidden pt-32 pb-20 lg:pt-40 lg:pb-32">
      {/* Hero background image */}
      <div className="absolute inset-0">
        <img src={heroBg} alt="" className="h-full w-full object-cover" loading="eager" />
        <div className="absolute inset-0 bg-background/70 dark:bg-background/80" />
      </div>

      <div className="container relative mx-auto px-4">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="text-center lg:text-left"
          >
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm font-medium text-primary">
              <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
              Now serving Southeast Asia
            </div>

            <h1 className="font-heading text-4xl font-extrabold leading-tight tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              Farm to Table —{' '}
              <span className="text-gradient">In Hours, Not Days.</span>
            </h1>

            <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted-foreground lg:text-xl">
              Connecting rural farmers across Southeast Asia with urban restaurants through
              drone-enabled logistics. Ultra-fresh produce, delivered at the speed of innovation.
            </p>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:justify-center lg:justify-start">
              <Link to="/signup">
                <Button size="lg" className="w-full bg-primary text-primary-foreground hover:bg-primary/90 sm:w-auto">
                  Get Started Free
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Button size="lg" variant="outline" className="w-full sm:w-auto">
                <Play className="mr-2 h-4 w-4" />
                View Demo
              </Button>
            </div>

            <div className="mt-10 flex items-center gap-8 justify-center lg:justify-start">
              <div>
                <p className="font-heading text-2xl font-bold text-foreground">150+</p>
                <p className="text-sm text-muted-foreground">Active Farmers</p>
              </div>
              <div className="h-8 w-px bg-border" />
              <div>
                <p className="font-heading text-2xl font-bold text-foreground">80+</p>
                <p className="text-sm text-muted-foreground">Restaurants</p>
              </div>
              <div className="h-8 w-px bg-border" />
              <div>
                <p className="font-heading text-2xl font-bold text-foreground">2hr</p>
                <p className="text-sm text-muted-foreground">Avg. Delivery</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="relative hidden lg:block"
          >
            {/* Floating cards over the transparent area */}
            <div className="grid grid-cols-2 gap-4">
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                className="rounded-xl bg-card/90 backdrop-blur p-5 shadow-lg border border-border"
              >
                <p className="font-heading text-sm font-semibold text-foreground">🚀 Just Delivered</p>
                <p className="text-xs text-muted-foreground mt-1">Thai Basil → Urban Plate, 47 min</p>
              </motion.div>
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
                className="rounded-xl bg-card/90 backdrop-blur p-5 shadow-lg border border-border"
              >
                <p className="font-heading text-sm font-semibold text-foreground">📦 New Order</p>
                <p className="text-xs text-muted-foreground mt-1">Dragon Fruit · 20kg · Da Lat</p>
              </motion.div>
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
                className="col-span-2 rounded-xl bg-card/90 backdrop-blur p-5 shadow-lg border border-border"
            >
              <p className="font-heading text-sm font-semibold text-foreground">🌿 Freshness Score</p>
              <p className="text-xs text-muted-foreground mt-1">Avg. 98.4% — harvested &lt;3hrs ago</p>
            </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
