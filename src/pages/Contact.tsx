import { useState } from 'react';
import SEOHead from '../components/SEOHead';
import { Mail, Phone, MapPin, Send } from 'lucide-react';
import axios from 'axios';
import {
  BROKERAGE_NAME,
  EMAIL,
  LOCATION_LABEL,
  PERSON_NAME,
  PERSON_TITLE,
  PHONE_DISPLAY,
  absoluteUrl,
} from '../constants/site';

const API_URL = 'https://realtorparth.ca';

interface ContactFormData {
  name: string;
  email: string;
  phone: string;
  message: string;
}

export default function Contact() {
  const [formData, setFormData] = useState<ContactFormData>({
    name: '',
    email: '',
    phone: '',
    message: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const { name, email, phone, message } = formData;

    // ✅ Validation
    if (!name.trim() || !email.trim() || !message.trim()) {
      alert('Please fill in all required fields.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      alert('Please enter a valid email address.');
      return;
    }

    const phoneRegex = /^[0-9()+\-\s]{7,15}$/;
    if (phone && !phoneRegex.test(phone)) {
      alert('Please enter a valid phone number.');
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await axios.post(
        `${API_URL}/api/contact/submissionContact`,
        {
          name,
          email,
          phone,
          subject: 'Website Contact Form',
          message,
          preferredContact: 'email'
        }
      );

      if (res.status === 200) {
        setIsSubmitted(true);
        setFormData({
          name: '',
          email: '',
          phone: '',
          message: ''
        });
      } else {
        alert('Something went wrong. Please try again.');
      }
    } catch (err) {
      console.error('Contact form error:', err);
      alert('Server error. Please try again later.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <SEOHead
        title="Contact Parth Brahmbhatt | Airdrie Realtor & Calgary Agent"
        description="Contact Parth Brahmbhatt, REALTOR® with Diamond Realty & Associates Ltd. Call (403) 439-1555 or email hello@realtorparth.ca for Airdrie and Calgary real estate help."
        url={absoluteUrl('/contact')}
        breadcrumbs={[
          { name: 'Home', url: absoluteUrl('/') },
          { name: 'Contact', url: absoluteUrl('/contact') },
        ]}
      />

      <main className="pt-48 pb-20 px-4 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold text-charcoal-dark mb-4">
            Contact an Airdrie realtor
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Reach {PERSON_NAME}, {PERSON_TITLE} with {BROKERAGE_NAME}, for buying or selling in Airdrie and Calgary.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-12 bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">

          {/* Contact Info */}
          <div className="bg-charcoal-dark text-white p-10 flex flex-col justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-6">Contact Information</h2>
              <p className="text-white font-semibold mb-2">
                {PERSON_NAME}, {PERSON_TITLE}
              </p>
              <p className="text-white/80 mb-4">{BROKERAGE_NAME}</p>
              <p className="text-white/70 mb-8">
                Fill out the form and I will get back to you within 24 hours.
              </p>

              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                    <Phone className="w-5 h-5 text-bronze" />
                  </div>
                  <a href="tel:+14034391555">{PHONE_DISPLAY}</a>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                    <Mail className="w-5 h-5 text-bronze" />
                  </div>
                  <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                    <MapPin className="w-5 h-5 text-bronze" />
                  </div>
                  <span>{LOCATION_LABEL} · Airdrie and Calgary</span>
                </div>
              </div>
            </div>

            <div className="mt-12">
              <div className="w-32 h-1 bg-bronze rounded-full"></div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="p-10">
            {isSubmitted ? (
              <div className="text-center">
                <h2 className="text-2xl font-bold text-charcoal-dark mb-4">
                  Thank you!
                </h2>
                <p className="text-gray-600">
                  Your message has been sent. I’ll get back to you shortly.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="John Doe"
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-bronze"
                    value={formData.name}
                    onChange={e =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="john@example.com"
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-bronze"
                      value={formData.email}
                      onChange={e =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Phone
                    </label>
                    <input
                      type="tel"
                      placeholder="(403) 555-0123"
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-bronze"
                      value={formData.phone}
                      onChange={e =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Message *
                  </label>
                  <textarea
                    required
                    rows={4}
                    placeholder="How can I help you?"
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-bronze"
                    value={formData.message}
                    onChange={e =>
                      setFormData({ ...formData, message: e.target.value })
                    }
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-charcoal-dark text-white py-4 rounded-lg font-semibold hover:bg-black transition flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isSubmitting ? 'Sending…' : 'Send Message'}
                  <Send className="w-5 h-5" />
                </button>

              </form>
            )}
          </div>
        </div>
      </main>
    </>
  );
}