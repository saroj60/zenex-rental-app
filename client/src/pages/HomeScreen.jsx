import React, { useEffect } from 'react';
import SeoHead from '../components/common/SeoHead';
import HeroSection from '../components/customer/HeroSection';
import RentalCategoriesSection from '../components/customer/RentalCategoriesSection';
import PopularVehiclesSection from '../components/customer/PopularVehiclesSection';
import IntercityRoutesSection from '../components/customer/IntercityRoutesSection';
import CityGallerySection from '../components/customer/CityGallerySection';
import OccasionsSection from '../components/customer/OccasionsSection';
import WhyChooseUsSection from '../components/customer/WhyChooseUsSection';
import ExploreNepalSection from '../components/customer/ExploreNepalSection';
import HowItWorksSection from '../components/customer/HowItWorksSection';
import SpecialOffersSection from '../components/customer/SpecialOffersSection';
import CustomerReviewsSection from '../components/customer/CustomerReviewsSection';
import HomeFaqSection from '../components/customer/HomeFaqSection';
import NewsletterContactSection from '../components/customer/NewsletterContactSection';
import CustomerFooter from '../components/customer/CustomerFooter';

export default function HomeScreen() {
  useEffect(() => {
    // Scroll to top on page load
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-[#F5F8FC] flex flex-col w-full selection:bg-[#EA580C] selection:text-white">
      <SeoHead
        title="Car Rental in Nepal | Self Drive, SUV & With Driver — Nepal On Wheel"
        description="Book reliable car rental in Nepal with Nepal On Wheel. Self drive car rental, jeep & SUV rental, car rental with driver, and Kathmandu airport transfer at transparent NPR rates."
        canonicalPath="/"
        keywords="Car Rental in Nepal, Car Rental in Kathmandu, Self Drive Car Rental Nepal, Jeep Rental Nepal, SUV Rental Nepal, Car Rental with Driver Nepal, Airport Transfer Kathmandu"
      />
      {/* 1. Hero Section & Car Search Widget */}
      <HeroSection />

      {/* 1b. Rental Categories */}
      <RentalCategoriesSection />

      {/* 2. Popular Vehicles Grid (Filtered from DB) */}
      <PopularVehiclesSection />

      {/* 3. Popular Intercity Routes */}
      <IntercityRoutesSection />

      {/* 4. Explore Nepal City by City */}
      <CityGallerySection />

      {/* 3. A Car for Every Occasion */}
      <OccasionsSection />

      {/* 4. Why Choose Nepal On Wheel */}
      <WhyChooseUsSection />

      {/* 4. Explore Nepal Destinations */}
      <ExploreNepalSection />

      {/* 5. How It Works (4-Step Process) */}
      <HowItWorksSection />

      {/* 6. Special Promotional Offers */}
      <SpecialOffersSection />

      {/* 7. Verified Customer Reviews & Testimonials */}
      <CustomerReviewsSection />

      {/* 7b. Frequently Asked Questions */}
      <HomeFaqSection />

      {/* 8. Newsletter Subscription & 24/7 Helpline */}
      <NewsletterContactSection />

      {/* 9. Comprehensive Directory Footer */}
      <CustomerFooter />
    </div>
  );
}
