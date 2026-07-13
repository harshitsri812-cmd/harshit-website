import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { Mail, MessageSquare, MapPin, Phone, Send, Film } from 'lucide-react';
import { useToast } from '../context/ToastContext';

interface ContactForm {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export default function Contact() {
  const { showToast } = useToast();
  const { register, handleSubmit, reset, formState: { errors } } = useForm<ContactForm>();

  const onSubmit = (data: ContactForm) => {
    showToast(`Thanks ${data.name}! We'll get back to you soon.`, 'success');
    reset();
  };

  const contactInfo = [
    { icon: Mail, label: 'Email', value: 'hello@cinematch.ai' },
    { icon: Phone, label: 'Phone', value: '+1 (555) 123-4567' },
    { icon: MapPin, label: 'Address', value: '123 Cinema St, Hollywood, CA 90028' },
  ];

  return (
    <div className="pt-16">
      <div className="relative h-[40vh] min-h-[300px] overflow-hidden flex items-center justify-center">
        <div className="absolute inset-0 bg-gradient-to-br from-ink via-ink-50 to-ink" />
        <div className="absolute inset-0 bg-red-glow opacity-40" />
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative text-center px-4">
          <div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center mx-auto mb-4">
            <Mail className="w-7 h-7 text-white" />
          </div>
          <h1 className="font-display text-4xl md:text-6xl text-white mb-3">CONTACT US</h1>
          <p className="text-ink-600">We'd love to hear from you</p>
        </motion.div>
      </div>

      <div className="max-w-5xl mx-auto px-4 lg:px-8 py-12">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Info */}
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-accent mb-4">Get in Touch</h2>
            <p className="text-ink-600 leading-relaxed mb-6">
              Have a question, suggestion, or just want to say hello? Send us a message and we'll respond within 24 hours.
            </p>
            {contactInfo.map((c) => {
              const Icon = c.icon;
              return (
                <div key={c.label} className="glass-card rounded-xl p-4 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-ink-500">{c.label}</p>
                    <p className="text-sm text-accent font-medium">{c.value}</p>
                  </div>
                </div>
              );
            })}
            <div className="glass-card rounded-xl p-4 flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Film className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-ink-500">Office Hours</p>
                <p className="text-sm text-accent font-medium">Mon - Fri, 9 AM - 6 PM</p>
              </div>
            </div>
          </div>

          {/* Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card rounded-2xl p-6"
          >
            <h2 className="text-xl font-bold text-accent mb-4 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-primary" />
              Send a Message
            </h2>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <input
                  type="text"
                  placeholder="Your name"
                  {...register('name', { required: 'Name is required' })}
                  className="input-field"
                />
                {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name.message}</p>}
              </div>
              <div>
                <input
                  type="email"
                  placeholder="Your email"
                  {...register('email', {
                    required: 'Email is required',
                    pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email' },
                  })}
                  className="input-field"
                />
                {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email.message}</p>}
              </div>
              <div>
                <input
                  type="text"
                  placeholder="Subject"
                  {...register('subject', { required: 'Subject is required' })}
                  className="input-field"
                />
                {errors.subject && <p className="text-xs text-red-400 mt-1">{errors.subject.message}</p>}
              </div>
              <div>
                <textarea
                  rows={5}
                  placeholder="Your message..."
                  {...register('message', { required: 'Message is required', minLength: { value: 10, message: 'Min 10 characters' } })}
                  className="input-field resize-none"
                />
                {errors.message && <p className="text-xs text-red-400 mt-1">{errors.message.message}</p>}
              </div>
              <button type="submit" className="btn-primary w-full flex items-center justify-center gap-2">
                <Send className="w-4 h-4" /> Send Message
              </button>
            </form>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
