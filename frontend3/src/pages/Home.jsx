import Section from "../components/common/Section";
import Hero from "../components/home/Hero";
import CategoriesSection from "../components/home/CategoriesSection";
import FeaturedRestaurants from "../components/home/FeaturedRestaurants";
import PopularDishes from "../components/home/PopularDishes";
import OffersSection from "../components/home/OffersSection";
import WhyChooseUs from "../components/home/WhyChooseUs";
import Testimonials from "../components/home/Testimonials";
import DownloadApp from "../components/home/DownloadApp";
import Newsletter from "../components/home/Newsletter";
import HelpSection from "../components/home/HelpSection";

export default function Home() {
  return (
    <>
      <Hero />

      <Section id="categories">
        <CategoriesSection />
      </Section>

      <Section id="featured-restaurants">
        <FeaturedRestaurants />
      </Section>

      <Section id="popular-dishes" className="bg-paper-dim/50">
        <PopularDishes />
      </Section>

      <Section id="offers">
        <OffersSection />
      </Section>

      <Section id="why-us">
        <WhyChooseUs />
      </Section>

      <Section id="testimonials">
        <Testimonials />
      </Section>

      <Section id="download-app">
        <DownloadApp />
      </Section>

      <Section id="help" className="scroll-mt-24">
        <HelpSection />
      </Section>

      <Section id="newsletter" className="pb-20">
        <Newsletter />
      </Section>
    </>
  );
}
