import { motion } from 'framer-motion';
import { Sprout, ShoppingCart, Truck, BarChart3, Shield, Zap } from 'lucide-react';

const features = [
  {
    icon: Sprout,
    title: 'Farmer Produce Listings',
    description: 'Farmers list their harvest with real-time freshness tracking, quantity, and pricing — updated as they pick.',
  },
  {
    icon: ShoppingCart,
    title: 'Restaurant Ordering',
    description: 'Browse, filter by freshness and location, and order ultra-fresh produce with estimated delivery windows.',
  },
  {
    icon: Truck,
    title: 'Drone Delivery Tracking',
    description: 'Track every delivery from farm to kitchen. Real-time status, ETA, and route visualization.',
  },
  {
    icon: BarChart3,
    title: 'Analytics Dashboard',
    description: 'Monitor orders, revenue, delivery metrics, and supply trends with role-based dashboards.',
  },
  {
    icon: Shield,
    title: 'Quality Assurance',
    description: 'Freshness scoring ensures restaurants always receive produce at peak quality.',
  },
  {
    icon: Zap,
    title: 'Instant Coordination',
    description: 'Automated matching of supply, demand, and delivery — reducing waste and maximizing speed.',
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="py-20 lg:py-28">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <p className="text-sm font-semibold uppercase tracking-wider text-primary mb-3">Features</p>
          <h2 className="font-heading text-3xl font-bold text-foreground sm:text-4xl">
            Everything You Need to Move Fresh Produce Fast
          </h2>
          <p className="mt-4 max-w-2xl mx-auto text-muted-foreground text-lg">
            A complete platform bridging the gap between rural farms and urban kitchens.
          </p>
        </motion.div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="group rounded-2xl border border-border bg-card p-8 transition-all hover:shadow-lg hover:shadow-primary/5 hover:border-primary/20"
            >
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <f.icon className="h-6 w-6" />
              </div>
              <h3 className="font-heading text-lg font-semibold text-foreground mb-2">{f.title}</h3>
              <p className="text-muted-foreground leading-relaxed">{f.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
