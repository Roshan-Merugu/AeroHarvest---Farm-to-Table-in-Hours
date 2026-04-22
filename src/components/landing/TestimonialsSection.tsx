import { motion } from 'framer-motion';

const testimonials = [
  {
    quote: "AeroHarvest cut our delivery time from 3 days to 4 hours. Our customers notice the difference in every dish.",
    name: 'Marcus Chen',
    role: 'Head Chef, Urban Plate',
    location: 'Singapore',
  },
  {
    quote: "I now sell directly to top restaurants without middlemen eating my profits. Revenue is up 40% since joining.",
    name: 'Somchai Patel',
    role: 'Owner, Green Valley Farm',
    location: 'Chiang Mai, Thailand',
  },
  {
    quote: "The freshness tracking is a game changer. We always know exactly when produce was harvested before ordering.",
    name: 'Anya Santos',
    role: 'Operations Lead, Cloud Kitchen Manila',
    location: 'Manila, Philippines',
  },
];

export function TestimonialsSection() {
  return (
    <section className="py-20 lg:py-28 bg-muted/50">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <p className="text-sm font-semibold uppercase tracking-wider text-primary mb-3">Testimonials</p>
          <h2 className="font-heading text-3xl font-bold text-foreground sm:text-4xl">
            Trusted by Farmers & Restaurants Across Southeast Asia
          </h2>
        </motion.div>

        <div className="grid gap-8 md:grid-cols-3">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="rounded-2xl border border-border bg-card p-8"
            >
              <div className="mb-4 flex gap-1">
                {[...Array(5)].map((_, j) => (
                  <span key={j} className="text-accent">★</span>
                ))}
              </div>
              <p className="text-foreground leading-relaxed italic">"{t.quote}"</p>
              <div className="mt-6 border-t border-border pt-4">
                <p className="font-heading font-semibold text-foreground">{t.name}</p>
                <p className="text-sm text-muted-foreground">{t.role}</p>
                <p className="text-xs text-muted-foreground">{t.location}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
