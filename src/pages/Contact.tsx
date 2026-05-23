import { MapPin, Phone, Mail, Clock, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.5 } }),
};

const contactInfo = [
  { icon: MapPin, label: "Store Address", value: "Maharana Pratap Setu Marg, Near Bus Stand, Chittorgarh, Rajasthan 312001", color: "text-primary", bg: "bg-primary/10" },
  { icon: Phone, label: "Phone", value: "+91 7230009090", href: "tel:7230009090", color: "text-secondary", bg: "bg-secondary/10" },
  { icon: MessageCircle, label: "WhatsApp", value: "+91 7230009090", href: "https://wa.me/917230009090", color: "text-secondary", bg: "bg-secondary/10" },
  { icon: Mail, label: "Email", value: "hello@thepethub.in", href: "mailto:hello@thepethub.in", color: "text-accent", bg: "bg-accent/10" },
  { icon: Clock, label: "Working Hours", value: "Mon–Sat: 9:00 AM – 8:00 PM\nSunday: 10:00 AM – 6:00 PM", color: "text-primary", bg: "bg-primary/10" },
];

export default function Contact() {
  return (
    <div className="min-h-screen pt-36 lg:pt-40 pb-20">
      <div className="container-custom max-w-5xl">
        {/* Header */}
        <div className="text-center mb-12">
          <span className="inline-block text-[10px] font-bold uppercase tracking-[0.2em] text-primary mb-3">Get in Touch</span>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-3">Visit Us or Say Hello</h1>
          <p className="text-muted-foreground text-lg max-w-lg mx-auto">We'd love to help you find the perfect products for your pets. Reach out anytime!</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 mb-12">
          {/* Contact Cards */}
          <div className="space-y-4">
            {contactInfo.map((item, i) => (
              <motion.div key={item.label} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={i}>
                {item.href ? (
                  <a href={item.href} target={item.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer"
                    className="card-premium p-5 flex items-start gap-4 hover:border-primary/30 transition-colors block"
                  >
                    <div className={`w-11 h-11 rounded-xl ${item.bg} flex items-center justify-center flex-shrink-0`}>
                      <item.icon className={`h-5 w-5 ${item.color}`} />
                    </div>
                    <div>
                      <p className="font-semibold text-sm text-foreground mb-0.5">{item.label}</p>
                      <p className="text-sm text-muted-foreground whitespace-pre-line">{item.value}</p>
                    </div>
                  </a>
                ) : (
                  <div className="card-premium p-5 flex items-start gap-4">
                    <div className={`w-11 h-11 rounded-xl ${item.bg} flex items-center justify-center flex-shrink-0`}>
                      <item.icon className={`h-5 w-5 ${item.color}`} />
                    </div>
                    <div>
                      <p className="font-semibold text-sm text-foreground mb-0.5">{item.label}</p>
                      <p className="text-sm text-muted-foreground whitespace-pre-line">{item.value}</p>
                    </div>
                  </div>
                )}
              </motion.div>
            ))}

            {/* WhatsApp CTA */}
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={5}>
              <a href="https://wa.me/917230009090" target="_blank" rel="noopener noreferrer">
                <Button className="w-full bg-secondary hover:bg-secondary/90 text-secondary-foreground rounded-xl h-12 font-semibold text-sm">
                  <MessageCircle className="h-4 w-4 mr-2" /> Chat on WhatsApp
                </Button>
              </a>
            </motion.div>
          </div>

          {/* Map */}
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={2}>
            <div className="card-premium overflow-hidden h-full min-h-[400px]">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3625.5!2d74.6269!3d24.8887!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMjTCsDUzJzE5LjMiTiA3NMKwMzcnMzYuOCJF!5e0!3m2!1sen!2sin!4v1"
                width="100%"
                height="100%"
                style={{ border: 0, minHeight: 400 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="The Pet Hub - Store Location"
                className="rounded-2xl"
              />
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
