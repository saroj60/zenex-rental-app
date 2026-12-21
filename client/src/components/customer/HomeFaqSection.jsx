import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, HelpCircle, ArrowRight } from 'lucide-react';

const HOME_FAQS = [
  {
    q: 'How can I book a car with Nepal On Wheel?',
    a: 'Choose your preferred vehicle, select pickup/drop-off location and dates, and tap Send Enquiry via WhatsApp (+977 9815769007) or use the Get a Rental Quote form for instant confirmation.',
  },
  {
    q: 'Do you offer both self-drive and car rental with driver?',
    a: 'Yes. You can book insured self-drive vehicles for independent travel or hire a car with an experienced local driver for city tours, highways, and mountain routes.',
  },
  {
    q: 'Which cities and routes do you serve in Nepal?',
    a: 'We serve Kathmandu, Lalitpur, Bhaktapur, Pokhara, Chitwan, Lumbini, Mustang (Jomsom), Nagarkot, Dhulikhel, Biratnagar, Janakpur, and major highway routes across Nepal.',
  },
  {
    q: 'How much does car rental in Nepal cost per day?',
    a: 'Indicative daily rates start from NPR 3,800/day for compact hatchbacks, NPR 7,000/day for SUVs, and NPR 9,000–16,500/day for 4WD jeeps and larger vehicles depending on season and rental mode.',
  },
  {
    q: 'What documents are required for self-drive car rental?',
    a: 'Nepali residents need a valid Nepal Driving Licence and Citizenship Card or Passport. Foreign visitors need a valid Passport and eligible International Driving Permit (IDP) or home-country licence.',
  },
  {
    q: 'Is Tribhuvan International Airport (TIA) pickup available 24/7?',
    a: 'Yes, pre-booked airport pickups and drop-offs at Kathmandu (TIA) operate 24/7 for both domestic and international flights.',
  },
];

export default function HomeFaqSection() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section id="faq" className="py-16 bg-[#F5F8FC] border-t border-slate-200/70">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-2 mb-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 text-[#EA580C] text-xs font-black uppercase tracking-wider">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>FAQs</span>
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-[#0A2A43] tracking-tight">
            Frequently Asked Questions
          </h2>
          <p className="text-sm text-slate-500 font-medium">
            Quick answers about pricing, documents, airport pickups, and booking in Nepal.
          </p>
        </div>

        <div className="space-y-3">
          {HOME_FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.q}
                className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden transition-all"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                >
                  <span className="text-sm sm:text-base font-extrabold text-[#0A2A43]">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#EA580C] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="text-center mt-8">
          <Link
            to="/faq"
            className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#EA580C] hover:text-[#C2410C] transition-colors"
          >
            <span>View All FAQs</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
